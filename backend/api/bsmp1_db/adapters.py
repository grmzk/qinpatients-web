import datetime
from collections import defaultdict
from itertools import product
from typing import Any, TypedDict

from django.core.cache import cache

from qinpatients.settings import CACHE_TTL, CACHE_TTL_LONG, CACHE_TTL_SHORT

from .classes.case_diseases import CaseDisease
from .classes.diagnosis_mkb import DiagnosisMkb
from .classes.doctors import Doctor
from .classes.movements import Movement
from .classes.notices import Notice
from .classes.patients import Patient
from .classes.surgeries import Surgery
from .firebird_db import (
    fb_cursor,
    fb_fetch_in_chunks,
    fb_select_data,
    make_cache_key,
)
from .utils import (
    get_address_from_array,
    get_diary_today,
    strip_undigitalize_string,
)

PatientCase = TypedDict(
    "PatientCase",
    {
        "patient": Patient,
        "case_disease": CaseDisease,
    },
)


def _format_fio(
    last_name: str | None,
    first_name: str | None,
    middle_name: str | None,
) -> str | None:
    parts = [
        part.strip()
        for part in (last_name, first_name, middle_name)
        if part and part.strip()
    ]
    return " ".join(parts) if parts else None


def _load_addresses(cursor: Any, addr_ids: list[int]) -> dict[int, str]:
    if not addr_ids:
        return {}
    query = (
        "SELECT addr_id, ord, field_value "
        "FROM person_address_fields "
        "WHERE addr_id IN ({placeholders}) "
        "  AND ord BETWEEN 1 AND 10"
    )
    rows = fb_fetch_in_chunks(cursor, query, addr_ids)
    raw_addresses: dict[int, list[str]] = {}
    for addr_id, ord_num, field_value in rows:
        if addr_id not in raw_addresses:
            raw_addresses[addr_id] = [""] * 10
        if field_value:
            raw_addresses[addr_id][ord_num - 1] = field_value.strip()
    return {
        addr_id: get_address_from_array(parts)
        for addr_id, parts in raw_addresses.items()
    }


def _load_movements(
    cursor: Any,
    card_ids: list[int],
) -> dict[int, list[Movement]]:
    query = (
        "SELECT movement.id, "
        "       movement.visit_id, "
        "       movement.nn, "
        "       movement_department.short, "
        "       movement_bed_type.name, "
        "       movement.d_in, "
        "       movement.d_out "
        "FROM dvigenie movement "
        "   LEFT JOIN priemnic movement_department "
        "       ON movement.kod_otd = movement_department.id "
        "   LEFT JOIN bed_type movement_bed_type "
        "       ON movement.kod_prof = movement_bed_type.bed_type_id "
        "WHERE movement.id IN ({placeholders}) "
        "ORDER BY movement.id, movement.nn"
    )
    rows = fb_fetch_in_chunks(cursor, query, card_ids)
    movements_map: dict[int, list[Movement]] = defaultdict(list)
    seen_visits: dict[int, set[int]] = defaultdict(set)
    for row in rows:
        card_id, visit_id = row[0], row[1]
        if visit_id and visit_id not in seen_visits[card_id]:
            seen_visits[card_id].add(visit_id)
            movements_map[card_id].append(Movement(*row[2:7]))
    for items in movements_map.values():
        items.sort(key=lambda movement: movement.order or 0)
    return movements_map


def _load_surgeries(
    cursor: Any,
    card_ids: list[int],
) -> dict[int, list[Surgery]]:
    query = (
        "SELECT operations.case_id, "
        "       operations.surgery_id, "
        "       operations.reg_surgery_name, "
        "       operations.d, "
        "       operation_department.short, "
        "       operation_doctor.last_name, "
        "       operation_doctor.first_name, "
        "       operation_doctor.middle_name "
        "FROM operations "
        "   LEFT JOIN priemnic operation_department "
        "       ON operations.kod_otd = operation_department.id "
        "   LEFT JOIN doctor operation_doctor "
        "       ON operations.doctor_id = operation_doctor.doctor_id "
        "WHERE operations.case_id IN ({placeholders})"
    )
    rows = fb_fetch_in_chunks(cursor, query, card_ids)
    surgeries_map: dict[int, list[Surgery]] = defaultdict(list)
    seen_surgeries: dict[int, set[int]] = defaultdict(set)
    for row in rows:
        card_id, surgery_id = row[0], row[1]
        if surgery_id and surgery_id not in seen_surgeries[card_id]:
            seen_surgeries[card_id].add(surgery_id)
            title = row[2].strip().capitalize() if row[2] else None
            doctor_fio = _format_fio(row[5], row[6], row[7])
            surgeries_map[card_id].append(
                Surgery(title, row[3], row[4], doctor_fio)
            )
    for items in surgeries_map.values():
        items.sort(key=lambda surgery: surgery.date or datetime.datetime.min)
    return surgeries_map


def _load_diagnoses(
    cursor: Any,
    card_ids: list[int],
) -> dict[int, list[DiagnosisMkb]]:
    query = (
        "SELECT inpatient_mkb.id, "
        "       inpatient_mkb.kod_ds, "
        "       inpatient_mkb.ds, "
        "       inpatient_diagnosis.script "
        "FROM diagnoz inpatient_mkb "
        "   LEFT JOIN mkb10 inpatient_diagnosis "
        "       ON inpatient_mkb.ds = inpatient_diagnosis.name "
        "WHERE inpatient_mkb.id IN ({placeholders})"
    )
    rows = fb_fetch_in_chunks(cursor, query, card_ids)
    diagnoses_map: dict[int, list[DiagnosisMkb]] = defaultdict(list)
    seen_codes: dict[int, set[int]] = defaultdict(set)
    for row in rows:
        card_id, kod_ds = row[0], row[1]
        if kod_ds and kod_ds not in seen_codes[card_id]:
            seen_codes[card_id].add(kod_ds)
            diagnoses_map[card_id].append(DiagnosisMkb(*row[1:4]))
    for items in diagnoses_map.values():
        items.sort(key=lambda diagnosis: diagnosis.order or 0)
    return diagnoses_map


def _load_notices(
    cursor: Any,
    card_ids: list[int],
) -> dict[int, list[Notice]]:
    query = (
        "SELECT notice.id, "
        "       notice.nn, "
        "       notice.date_soob, "
        "       notice_where.name, "
        "       notice.kto_soob, "
        "       notice.kto_pr "
        "FROM soob notice "
        "   LEFT JOIN dvig notice_where "
        "       ON notice.kod_kuda = notice_where.id "
        "WHERE notice.id IN ({placeholders})"
    )
    rows = fb_fetch_in_chunks(cursor, query, card_ids)
    notices_map: dict[int, list[Notice]] = defaultdict(list)
    seen_notices: dict[int, set[int]] = defaultdict(set)
    for row in rows:
        card_id, notice_nn = row[0], row[1]
        if notice_nn and notice_nn not in seen_notices[card_id]:
            seen_notices[card_id].add(notice_nn)
            notices_map[card_id].append(Notice(*row[2:6]))
    for items in notices_map.values():
        items.sort(key=lambda notice: notice.date or datetime.datetime.min)
    return notices_map


def get_from_db(
    where: str,
    params: list,
    order_by: str | None = None,
    rows: int | None = None,
    cache_ttl: int = CACHE_TTL,
    *,
    join_stat_card_inner: bool = False,
    join_patient_inner: bool = False,
) -> list[PatientCase]:
    cache_key = make_cache_key(
        "cases",
        where,
        params,
        order_by,
        rows,
        join_stat_card_inner,
        join_patient_inner,
    )
    cached_data = cache.get(cache_key)
    if cached_data is not None:
        return cached_data

    if join_stat_card_inner:
        from_clause = (
            "FROM stat_card "
            "   INNER JOIN main_card ON main_card.id = stat_card.id "
            f"  {'INNER' if join_patient_inner else 'LEFT'} "
            "   JOIN pacient patient "
            "       ON main_card.id_pac = patient.id "
        )
    else:
        from_clause = (
            "FROM main_card "
            f"  {'INNER' if join_patient_inner else 'LEFT'} "
            "   JOIN pacient patient "
            "       ON main_card.id_pac = patient.id "
            "   LEFT JOIN stat_card ON main_card.id = stat_card.id "
        )

    main_query = (
        "SELECT patient.id, "
        "       patient.fm, "
        "       patient.im, "
        "       patient.ot, "
        "       patient.dtr, "
        "       patient.pol, "
        "       workplace.rab, "
        "       patient.rodst, "
        "       patient.id_adr, "
        "       main_card.id, "
        "       main_card.d_in, "
        "       main_card.d_out, "
        "       department.short, "
        "       main_card.remzal, "
        "       main_card.dsnapr, "
        "       main_card.dspriem, "
        "       main_card.id_dvig, "
        "       main_card.id_otkaz, "
        "       inpatient_department.short, "
        "       main_card.n_card2, "
        "       main_card.n_card1, "
        "       doctor.last_name, "
        "       doctor.first_name, "
        "       doctor.middle_name, "
        "       stat_card.d_vip, "
        "       result.name, "
        "       inpatient_doctor.last_name, "
        "       inpatient_doctor.first_name, "
        "       inpatient_doctor.middle_name, "
        "       trauma_type.name, "
        "       directed.name, "
        "       directed_from.name "
        + from_clause
        + "   LEFT JOIN rabota workplace ON main_card.id_rab = workplace.id "
        "   LEFT JOIN priemnic department "
        "       ON main_card.id_priem = department.id "
        "   LEFT JOIN priemnic inpatient_department "
        "       ON main_card.id_gotd = inpatient_department.id "
        "   LEFT JOIN doctor ON main_card.amb_doc_id = doctor.doctor_id "
        "   LEFT JOIN dvig result ON stat_card.id_ishod = result.id "
        "   LEFT JOIN doctor inpatient_doctor "
        "       ON stat_card.hosp_doc_id = inpatient_doctor.doctor_id "
        "   LEFT JOIN tr trauma_type ON main_card.id_tr = trauma_type.id "
        "   LEFT JOIN napr directed ON main_card.id_napr = directed.id "
        "   LEFT JOIN lpu directed_from "
        "       ON main_card.id_lpufrom = directed_from.id "
        f"WHERE {where}"
    )
    if order_by:
        main_query += f" ORDER BY {order_by}"
    if rows:
        main_query += f" ROWS {rows}"

    with fb_cursor() as cursor:
        cursor.execute(main_query, parameters=params)
        main_rows = cursor.fetchall()
        if not main_rows:
            cache.set(cache_key, [], timeout=cache_ttl)
            return []

        card_ids = list(dict.fromkeys(row[9] for row in main_rows))
        addr_ids = list(
            dict.fromkeys(row[8] for row in main_rows if row[8] is not None)
        )

        addresses_map = _load_addresses(cursor, addr_ids)
        movements_map = _load_movements(cursor, card_ids)
        surgeries_map = _load_surgeries(cursor, card_ids)
        diagnoses_map = _load_diagnoses(cursor, card_ids)
        notices_map = _load_notices(cursor, card_ids)

    data: list[PatientCase] = []
    for row in main_rows:
        card_id = row[9]
        patient = Patient(
            patient_id=row[0],
            family=row[1],
            name=row[2],
            surname=row[3],
            birthday=row[4],
            sex=row[5],
            workplace=row[6],
            extra_info=row[7],
            address=(
                addresses_map.get(row[8], "") if row[8] is not None else ""
            ),
        )
        case_disease = CaseDisease(
            card_id=card_id,
            admission_income_date=row[10],
            admission_outcome_date=row[11],
            admission_department=row[12],
            reanimation_hole=row[13],
            incoming_diagnosis=row[14],
            admission_diagnosis=row[15],
            status=row[16],
            reject=row[17],
            inpatient_department=row[18],
            outpatient_id=row[19],
            inpatient_id=row[20],
            admission_doctor=_format_fio(row[21], row[22], row[23]),
            movements=movements_map.get(card_id, []),
            surgeries=surgeries_map.get(card_id, []),
            inpatient_diagnosis=diagnoses_map.get(card_id, []),
            notices=notices_map.get(card_id, []),
            inpatient_outcome_date=row[24],
            inpatient_result=row[25],
            inpatient_doctor=_format_fio(row[26], row[27], row[28]),
            trauma_type=row[29],
            directed=row[30],
            directed_from=row[31],
        )
        data.append({"patient": patient, "case_disease": case_disease})

    cache.set(cache_key, data, timeout=cache_ttl)
    return data


def get_doctors_from_db() -> dict[str, list[Doctor]]:
    query = (
        "SELECT doctor.last_name, "
        "       doctor.first_name, "
        "       doctor.middle_name, "
        "       department_unit.name, "
        "       doctor.work_start_date, "
        "       doctor.work_end_date "
        "FROM doctor "
        "   LEFT JOIN department_unit "
        "       ON doctor.spec_id = department_unit.speciality_id "
        "ORDER BY doctor_id"
    )
    response = fb_select_data(query)
    result: dict[str, list[Doctor]] = {}
    for item in response:
        doctor = Doctor(
            strip_undigitalize_string(item[0]),
            strip_undigitalize_string(item[1]),
            strip_undigitalize_string(item[2]),
            *item[3:],
        )
        key = doctor.get_full_name().upper()
        result.setdefault(key, []).append(doctor)
    return result


def get_summary_data(
    start_datetime: datetime.datetime,
    end_datetime: datetime.datetime,
) -> list[PatientCase]:
    cache_ttl = (
        CACHE_TTL_SHORT
        if (
            (start_datetime.date() == get_diary_today())
            or (
                start_datetime.date()
                == get_diary_today() + datetime.timedelta(days=1)
            )
        )
        else CACHE_TTL_LONG
    )
    return get_from_db(
        where="main_card.d_in BETWEEN ? AND ?",
        order_by="main_card.id",
        params=[start_datetime - datetime.timedelta(days=1), end_datetime],
        cache_ttl=cache_ttl,
    )


def get_inpatients_data(
    start_datetime: datetime.datetime,
    end_datetime: datetime.datetime,
) -> list[PatientCase]:
    where = (
        "(stat_card.d_vip > ? "
        "   OR stat_card.d_vip IS NULL "
        "   OR stat_card.d_vip < ?) "
        "AND main_card.d_out <= ?"
    )
    return get_from_db(
        where=where,
        order_by="main_card.id",
        params=[
            start_datetime,
            datetime.datetime(year=1900, month=1, day=1),
            end_datetime,
        ],
        cache_ttl=CACHE_TTL_LONG,
        join_stat_card_inner=True,
    )


def get_patient_data(patient_id: int) -> list[dict[str, Patient]]:
    cache_key = make_cache_key("patient", patient_id)
    cached_data = cache.get(cache_key)
    if cached_data is not None:
        return cached_data

    query = (
        "SELECT patient.id, "
        "       patient.fm, "
        "       patient.im, "
        "       patient.ot, "
        "       patient.dtr, "
        "       patient.pol, "
        "       workplace.rab, "
        "       patient.rodst, "
        "       patient.id_adr "
        "FROM pacient patient "
        "   LEFT JOIN rabota workplace ON patient.id_rab = workplace.id "
        "WHERE patient.id = ?"
    )
    with fb_cursor() as cursor:
        cursor.execute(query, parameters=[patient_id])
        row = cursor.fetchone()
        if not row:
            cache.set(cache_key, [], timeout=CACHE_TTL_LONG)
            return []
        addresses_map = (
            _load_addresses(cursor, [row[8]]) if row[8] is not None else {}
        )

    patient = Patient(
        patient_id=row[0],
        family=row[1],
        name=row[2],
        surname=row[3],
        birthday=row[4],
        sex=row[5],
        workplace=row[6],
        extra_info=row[7],
        address=addresses_map.get(row[8], "") if row[8] is not None else "",
    )
    result = [{"patient": patient}]
    cache.set(cache_key, result, timeout=CACHE_TTL_LONG)
    return result


def get_patient_history_data(patient_id: int) -> list[PatientCase]:
    return get_from_db(
        where="main_card.id_pac = ?",
        order_by="main_card.id",
        params=[patient_id],
        cache_ttl=CACHE_TTL,
    )


def _expand_yo_variants(word: str, max_variants: int = 8) -> list[str]:
    """
    Разворачивает варианты написания Е/Ё для индексного STARTING WITH
    без использования SQL-функции REPLACE.
    """
    normalized = word.upper().replace("Ё", "Е")
    e_positions = [i for i, ch in enumerate(normalized) if ch == "Е"]
    if not e_positions:
        return [normalized]
    if 2 ** len(e_positions) > max_variants:
        return []

    variants: list[str] = []
    chars = list(normalized)
    for combo in product(("Е", "Ё"), repeat=len(e_positions)):
        for pos, letter in zip(e_positions, combo, strict=True):
            chars[pos] = letter
        variants.append("".join(chars))
    return variants


def get_search_data(
    fullname: str,
    start_date: datetime.datetime,
    end_date: datetime.datetime,
    department: str | None = None,
) -> list[PatientCase]:
    parts = fullname.strip().upper().split()
    conditions: list[str] = []
    params: list[Any] = []

    if parts:
        variants = _expand_yo_variants(parts[0])
        if variants:
            if len(variants) == 1:
                conditions.append("UPPER(patient.fm) STARTING WITH ?")
            else:
                or_clause = " OR ".join(
                    "UPPER(patient.fm) STARTING WITH ?" for _ in variants
                )
                conditions.append(f"({or_clause})")
            params.extend(variants)

        if len(parts) > 1 or not variants:
            full_like = (
                "%".join(parts).replace("Е", "_").replace("Ё", "_") + "%"
            )
            conditions.append(
                "UPPER("
                "  (CASE WHEN patient.fm IS NULL "
                "        THEN CAST('' AS VARCHAR(24)) "
                "        ELSE patient.fm END) "
                "  || ' ' || "
                "  (CASE WHEN patient.im IS NULL "
                "        THEN CAST('' AS VARCHAR(24)) "
                "        ELSE patient.im END) "
                "  || ' ' || "
                "  (CASE WHEN patient.ot IS NULL "
                "        THEN CAST('' AS VARCHAR(24)) "
                "        ELSE patient.ot END)"
                ") LIKE ?"
            )
            params.append(full_like)

    conditions.append("main_card.d_in BETWEEN ? AND ?")
    params.extend([start_date, end_date])

    if department and department != "ВСЕ ОТДЕЛЕНИЯ":
        if department == "РЕАН ЗАЛ":
            conditions.append("main_card.remzal = 'T'")
        else:
            conditions.append("department.short = ?")
            params.append(department)

    return get_from_db(
        where=" AND ".join(conditions),
        order_by="main_card.id",
        params=params,
        cache_ttl=CACHE_TTL_LONG,
        join_patient_inner=bool(parts),
    )


def get_last_case_disease_data(main_card_last_id: int) -> list[PatientCase]:
    return get_from_db(
        where="main_card.id > ?",
        order_by="main_card.id",
        params=[main_card_last_id],
    )
