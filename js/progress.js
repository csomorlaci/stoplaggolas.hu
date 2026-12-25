const HALF_TIME = 15 // seconds to reach 50%

/** Progress between 0 and 1 that approaches 1 but never gets there. */
export const progressAt = (seconds) => seconds / (HALF_TIME + seconds)

/** Formats progress, adding decimals past 99% instead of rounding up to 100%. */
export function formatProgress(progress) {
  const digits = Math.max(0, Math.floor(-Math.log10(1 - progress)) - 1)
  return progress.toLocaleString('hu', {
    style: 'percent',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
    roundingMode: 'floor',
  })
}
