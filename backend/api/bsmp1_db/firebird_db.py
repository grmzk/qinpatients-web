import hashlib
import logging
import os
from collections.abc import Generator, Sequence
from contextlib import contextmanager
from itertools import batched
from typing import Any

import fdb
from django.core.cache import cache
from dotenv import load_dotenv
from fdb.fbcore import Connection

from qinpatients.settings import CACHE_TTL

from .error_db import error_db
from .exceptions import FirebirdException

load_dotenv()

FB_DSN = os.getenv("FB_DSN", "")
FB_USER = os.getenv("FB_USER")
FB_PASSWORD = os.getenv("FB_PASSWORD")
FB_LIBRARY_NAME = os.getenv("FB_LIBRARY_NAME")

# В Firebird 2.1 оператор IN (...) ограничен 1499 элементами
FB_IN_CHUNK_SIZE = 1000


def make_cache_key(prefix: str, *parts: Any) -> str:
    raw = "|".join(repr(part) for part in parts).encode("utf-8")
    digest = hashlib.sha256(raw).hexdigest()
    return f"fdb:{prefix}:{digest}"


def connect_fdb() -> Connection:
    try:
        connection = fdb.connect(
            dsn=FB_DSN,
            sql_dialect=1,
            charset="WIN1251",
            user=FB_USER,
            password=FB_PASSWORD,
            connection_class=Connection,
            fb_library_name=FB_LIBRARY_NAME,
        )
    except Exception as e:
        error_db.error_access = True
        raise FirebirdException(e) from e
    return connection


@contextmanager
def fb_cursor() -> Generator[Any]:
    connection = connect_fdb()
    cursor = connection.cursor()
    try:
        yield cursor
    except FirebirdException:
        raise
    except Exception as error:
        logging.error(f"FDB QUERY: {error}")
        raise FirebirdException(error) from error
    finally:
        try:
            cursor.close()
            connection.close()
        except Exception as error:
            logging.error(f"FDB CLOSE: {error}")


def fb_fetch_in_chunks(
    cursor: Any,
    query_template: str,
    ids: Sequence[int],
    chunk_size: int = FB_IN_CHUNK_SIZE,
) -> list[Any]:
    """
    Выполняет запрос с шаблоном '{placeholders}' чанками,
    не превышая ограничение Firebird 2.1 на 1499 элементов в IN (...).
    """
    if not ids:
        return []
    result: list[Any] = []
    for batch in batched(ids, chunk_size):
        chunk = list(batch)
        placeholders = ", ".join("?" for _ in chunk)
        cursor.execute(query_template.format(placeholders=placeholders), chunk)
        result.extend(cursor.fetchall())
    return result


def fb_select_data(
    select_query: str,
    parameters: Sequence[Any] | None = None,
    cache_ttl: int = CACHE_TTL,
) -> list[Any]:
    cache_key = make_cache_key("sql", select_query, parameters)
    data = cache.get(cache_key)
    if data is not None:
        return data

    with fb_cursor() as cursor:
        if parameters is not None:
            cursor.execute(select_query, parameters=list(parameters))
        else:
            cursor.execute(select_query)
        data = cursor.fetchall()

    cache.set(cache_key, data, timeout=cache_ttl)
    logging.info("FDB QUERY SUCCESS")
    return data
