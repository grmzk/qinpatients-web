type Year = `${number}${number}${number}${number}`;
type Month = `${number}${number}`;
type Day = `${number}${number}`;
type Hours = `${number}${number}`;
type Minutes = `${number}${number}`;
type Seconds = `${number}${number}`;
// type Milliseconds = `${number}${number}${number}`;

export type ISODate = `${Year}-${Month}-${Day}`;
// export type ISOTime = `${Hours}:${Minutes}:${Seconds}.${Milliseconds}`;
export type ISOTime = `${Hours}:${Minutes}:${Seconds}`;
export type ISODateTime = `${ISODate}T${ISOTime}`;

export function isISODate(entity: unknown): entity is ISODate {
  const dateISO: string = entity as string;
  return typeof dateISO === "string" && !!dateISO.match(/^\d{4}-[0-1]\d-[0-3]\d$/);
}

export function isISODateTime(entity: unknown): entity is ISODateTime {
  const dateTimeISO: string = entity as string;
  return typeof dateTimeISO === "string" && !!dateTimeISO.match(/^\d{4}-[0-1]\d-[0-3]\dT[0-2]\d:[0-5]\d:[0-5]\d$/);
}

export function shiftISODate(isoString: ISODate, days: number): ISODate;
export function shiftISODate(isoString: ISODateTime, days: number): ISODateTime;
export function shiftISODate(isoString: ISODate | ISODateTime, days: number): ISODate | ISODateTime {
  // Extract the date part (YYYY-MM-DD)
  const datePart = isoString.substring(0, 10);
  const [year, month, day] = datePart.split("-").map(Number);

  // Create a date and shift it
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + days);

  const shiftedDate = formatISODate(date);

  // If input was just a date, return date
  if (!isoString.includes("T")) {
    return shiftedDate;
  }

  // If input was datetime, append the time part back
  const timePart = isoString.substring(10);
  return (shiftedDate + timePart) as ISODateTime;
}

export function formatISODate(date: Date): ISODate {
  const year = date.getFullYear().toString().padStart(4, "0");
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const day = date.getDate().toString().padStart(2, "0");
  return `${year}-${month}-${day}` as ISODate;
}
