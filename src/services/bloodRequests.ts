import { sampleDonors } from './demoData'
import { readLocal, writeLocal } from '../utilities/storage'

export const BLOOD_GROUPS = [
  'A+',
  'A−',
  'B+',
  'B−',
  'AB+',
  'AB−',
  'O+',
  'O−',
] as const
export type BloodGroup = (typeof BLOOD_GROUPS)[number]

export const COMPONENTS = [
  'Whole blood',
  'Red cells',
  'Platelets',
  'Plasma',
] as const
export type Component = (typeof COMPONENTS)[number]

/**
 * Donor groups that are compatible with a recipient, per component.
 * Red cells / whole blood follow ABO+Rh red-cell compatibility; plasma follows the
 * reverse (AB is the universal plasma donor). Platelets are ideally ABO-identical, so
 * we only suggest identical groups. This is guidance for outreach only — the blood
 * centre always performs cross-matching.
 */
const RED_CELL_DONORS: Record<BloodGroup, BloodGroup[]> = {
  'O−': ['O−'],
  'O+': ['O+', 'O−'],
  'A−': ['A−', 'O−'],
  'A+': ['A+', 'A−', 'O+', 'O−'],
  'B−': ['B−', 'O−'],
  'B+': ['B+', 'B−', 'O+', 'O−'],
  'AB−': ['AB−', 'A−', 'B−', 'O−'],
  'AB+': [...BLOOD_GROUPS],
}
const PLASMA_DONORS: Record<BloodGroup, BloodGroup[]> = {
  'O−': ['O−', 'O+', 'A−', 'A+', 'B−', 'B+', 'AB−', 'AB+'],
  'O+': ['O−', 'O+', 'A−', 'A+', 'B−', 'B+', 'AB−', 'AB+'],
  'A−': ['A−', 'A+', 'AB−', 'AB+'],
  'A+': ['A−', 'A+', 'AB−', 'AB+'],
  'B−': ['B−', 'B+', 'AB−', 'AB+'],
  'B+': ['B−', 'B+', 'AB−', 'AB+'],
  'AB−': ['AB−', 'AB+'],
  'AB+': ['AB−', 'AB+'],
}

export function compatibleDonorGroups(
  recipient: BloodGroup,
  component: Component,
): BloodGroup[] {
  if (component === 'Plasma') return PLASMA_DONORS[recipient]
  if (component === 'Platelets') return [recipient]
  return RED_CELL_DONORS[recipient]
}

export type Urgency =
  'Critical (within 6 hours)' | 'Urgent (within 24 hours)' | 'Planned (2+ days)'
export const URGENCIES: Urgency[] = [
  'Critical (within 6 hours)',
  'Urgent (within 24 hours)',
  'Planned (2+ days)',
]

export const REQUEST_STAGES = [
  'Posted',
  'Donors notified',
  'Donor responded',
  'Fulfilled',
] as const
export type RequestStage = (typeof REQUEST_STAGES)[number] | 'Cancelled'

export type BloodRequest = {
  id: string
  patientGroup: BloodGroup
  component: Component
  units: number
  hospital: string
  city: string
  neededBy: string
  urgency: Urgency
  contactName: string
  stage: RequestStage
  createdAt: string
  history: { stage: RequestStage; at: string }[]
}

const STORAGE_KEY = 'jeevansetu.bloodRequests'

export function loadRequests(): BloodRequest[] {
  return readLocal<BloodRequest[]>(STORAGE_KEY) ?? []
}

export function saveRequests(requests: BloodRequest[]): boolean {
  return writeLocal(STORAGE_KEY, requests)
}

export function nextStage(stage: RequestStage): RequestStage | null {
  const i = REQUEST_STAGES.indexOf(stage as (typeof REQUEST_STAGES)[number])
  return i >= 0 && i < REQUEST_STAGES.length - 1 ? REQUEST_STAGES[i + 1] : null
}

/** Opted-in sample donors whose registered group can help this request, nearest first. */
export function matchDonors(
  req: Pick<BloodRequest, 'patientGroup' | 'component' | 'city'>,
  radiusKm: number,
) {
  const groups = compatibleDonorGroups(req.patientGroup, req.component)
  return sampleDonors
    .filter(
      (d) =>
        d.optedIn &&
        d.availableNow &&
        d.km <= radiusKm &&
        groups.includes(d.group as BloodGroup) &&
        d.city.toLowerCase().includes(req.city.trim().toLowerCase()),
    )
    .map((d) => ({ ...d, exactMatch: d.group === req.patientGroup }))
    .sort((a, b) => Number(b.exactMatch) - Number(a.exactMatch) || a.km - b.km)
}
