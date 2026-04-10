/** Generate Apertura / Clausura season labels for the current and past N years */
export function getSeasonOptions(yearsBack = 2): string[] {
  const year = new Date().getFullYear()
  const options: string[] = []
  for (let y = year; y >= year - yearsBack; y--) {
    options.push(`Apertura ${y}`)
    options.push(`Clausura ${y}`)
  }
  return options
}

/** The default season when none is stored */
export const DEFAULT_SEASON = `Apertura ${new Date().getFullYear()}`
