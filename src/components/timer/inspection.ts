export const inspectionLimit = 15_000
export const inspectionDnfLimit = 17_000

export function inspectionPenalty(elapsed: number) {
  if (elapsed >= inspectionDnfLimit) return 'dnf'
  if (elapsed >= inspectionLimit) return '+2'
  return 'ok'
}
