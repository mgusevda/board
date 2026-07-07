const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

export function formatUtcDateTime(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  const month = MONTHS[date.getUTCMonth()];
  const day = date.getUTCDate();
  const hours = pad(date.getUTCHours());
  const minutes = pad(date.getUTCMinutes());
  return `${month} ${day}, ${hours}:${minutes} UTC`;
}

export function formatUtcTime(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  return `${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}`;
}
