
/** What is earned, and the running counts some achievements need across sessions and seasons. */
export type Progress = {
  /** Achievement id to when it was earned. */
  earned: { [id: string]: number }
  /** Tracks raced on, in any career. */
  tracks: string[]
  /** The slowest lap speed used in a season, by the season's seed. */
  slowest: { [seed: string]: number }
  /** Flawless sessions in a weekend, by season seed and weekend. */
  flawlessWeekends: { [seedWeekend: string]: number }
  /** Seasons won in a row, by save slot. */
  streaks: { [slot: string]: number }
  /** Seeds of seasons already counted as ended, so a season is only counted once. */
  ended: string[]
}
