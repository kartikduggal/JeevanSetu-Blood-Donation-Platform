import type { JourneyEntry, JourneyStepId } from '../types'
import { readLocal, removeLocal, writeLocal } from '../utilities/storage'

export const journeyStorageKey = 'jeevansetu.organDonationJourney'

export const journeySteps = [
  { id: 'learn', label: 'Learn about organ donation' },
  { id: 'notto', label: 'Read official NOTTO information' },
  { id: 'family', label: 'Discuss donation with family' },
  { id: 'prepare', label: 'Prepare for official registration' },
  { id: 'visit', label: 'Visit the NOTTO pledge portal' },
  { id: 'pledged', label: 'I have completed my official pledge' },
] as const satisfies readonly { id: JourneyStepId; label: string }[]

export function loadJourney(): JourneyEntry | null {
  const entry = readLocal<JourneyEntry>(journeyStorageKey)
  return entry && journeySteps.some(({ id }) => id === entry.step) ? entry : null
}

export function saveJourney(entry: JourneyEntry): boolean { return writeLocal(journeyStorageKey, entry) }
export function deleteJourney(): void { removeLocal(journeyStorageKey) }
