export interface Bank { name: string; city: string; distance: string; phone: string; groups: string; updated: string }

export interface Camp { title: string; place: string; date: string; time: string; tag: string }

export interface SampleDonor { name: string; group: string; city: string; km: number; availableNow: boolean; optedIn: boolean; status: string }

export type JourneyStepId = 'learn' | 'notto' | 'family' | 'prepare' | 'visit' | 'pledged'
export interface JourneyEntry { step: JourneyStepId; note: string; reminderDate: string; pledgeDeclared: boolean; savedAt: string }

export interface ThemePreference { mode: 'light' | 'dark' }
