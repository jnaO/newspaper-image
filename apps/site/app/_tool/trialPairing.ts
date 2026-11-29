// The ?fonts trial of pairings (b) and (c) (#67), removed before merge.
export type TrialPairing = 'b' | 'c'

export function trialPairing(
  search: string
): TrialPairing | null {
  const value = new URLSearchParams(search).get('fonts')
  return value === 'b' || value === 'c' ? value : null
}
