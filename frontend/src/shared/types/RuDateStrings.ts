type Year = `${number}${number}${number}${number}`;
type Month = `${number}${number}`;
type Day = `${number}${number}`;
type Hours = `${number}${number}`;
type Minutes = `${number}${number}`;

type RuDate = `${Day}.${Month}.${Year}`;
type RuTime = `${Hours}:${Minutes}`;

export type RuDateTime = `${RuDate} ${RuTime}`;

export function isRuDateTime(entity: unknown): entity is RuDateTime {
  const dateISO: string = entity as string;
  return typeof dateISO === "string" && !!dateISO.match(/^(\d{2})\.(\d{2})\.(\d{4}) +(\d{2}):(\d{2})$/);
}

export function parseRuDateTime(ruDateTime: RuDateTime): Date {
  const match = /^(\d{2})\.(\d{2})\.(\d{4}) +(\d{2}):(\d{2})$/.exec(ruDateTime);
  if (!match) return new Date(NaN);

  const [, day, month, year, hour, minute] = match;
  const date = new Date(
    Number(year),
    Number(month) - 1, // месяцы в JS начинаются с 0
    Number(day),
    Number(hour),
    Number(minute)
  );

  // Защита от автокоррекции вроде "32.13.2026"
  if (
    date.getFullYear() !== Number(year) ||
    date.getMonth() !== Number(month) - 1 ||
    date.getDate() !== Number(day) ||
    date.getHours() !== Number(hour) ||
    date.getMinutes() !== Number(minute)
  ) {
    return new Date(NaN);
  }

  return date;
}
