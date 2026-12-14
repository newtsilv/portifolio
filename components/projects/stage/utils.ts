/** 1 → "01". */
export function pad(value: number) {
  return String(value).padStart(2, "0");
}
