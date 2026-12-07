const DECEMBER = 11;

/** The year a pie is cut "for": a December ceremony already belongs to the coming year. */
export function ceremonyYear(date: Date): number {
  return date.getMonth() === DECEMBER ? date.getFullYear() + 1 : date.getFullYear();
}
