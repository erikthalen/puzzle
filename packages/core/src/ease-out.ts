// Turns steady progress from 0 to 1 into progress that starts fast and slows down at the end.
export function easeOut(progress: number): number {
  return 1 - (1 - progress) ** 3
}
