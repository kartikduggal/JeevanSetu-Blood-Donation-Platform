import { readLocal, writeLocal } from '../utilities/storage'
import type { BloodGroup, Component, Urgency } from './bloodRequests'

/**
 * Live requests go through the backend. Without VITE_API_URL (for example on GitHub
 * Pages, which has no backend) the site keeps its browser-only demo behaviour.
 */
const apiUrl = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '')
export const liveMode = Boolean(apiUrl)

export const LIVE_STAGES = [
  'Submitted',
  'Confirmed',
  'Donors contacted',
  'Donor accepted',
  'Screened',
  'Fulfilled',
] as const
export type LiveStage = (typeof LIVE_STAGES)[number] | 'Rejected' | 'Cancelled'

export type LiveRequest = {
  reference: string
  patient_group: BloodGroup
  component: Component
  units: number
  urgency: Urgency
  hospital: string
  city: string
  needed_by: string | null
  stage: LiveStage
  created_at: string
  events: { stage: LiveStage; actor: 'requester' | 'centre'; at: string }[]
}
export type CentreRequest = LiveRequest & {
  contact_name: string
  contact_phone: string
  next_stages: LiveStage[]
}
export type NewLiveRequest = Omit<
  LiveRequest,
  'reference' | 'stage' | 'created_at' | 'events'
> & { contact_name: string; contact_phone: string }

/** This device's private keys. Without its key a request cannot be opened. */
export type TrackedRequest = { reference: string; trackingKey: string }
const STORAGE_KEY = 'raktmilan.trackedRequests'
export const loadTracked = () => readLocal<TrackedRequest[]>(STORAGE_KEY) ?? []
export const saveTracked = (tracked: TrackedRequest[]) => writeLocal(STORAGE_KEY, tracked)

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

async function call<T>(path: string, headers: Record<string, string>, body?: unknown): Promise<T> {
  let response: Response
  try {
    response = await fetch(apiUrl + path, {
      method: body === undefined ? 'GET' : 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, 'Could not reach Rakt Milan. Check your connection and try again.')
  }
  if (!response.ok) {
    const detail = await response.json().then((d) => d.detail, () => null)
    throw new ApiError(
      response.status,
      typeof detail === 'string'
        ? detail
        : response.status === 422
          ? 'Some details are missing or not valid. Check the form, including the phone number.'
          : 'Rakt Milan is not available right now. Please try again.',
    )
  }
  return response.json() as Promise<T>
}

const keyHeader = (t: TrackedRequest) => ({ 'X-Tracking-Key': t.trackingKey })
const staffHeader = (code: string) => ({ 'X-Staff-Code': code })

export const postRequest = (request: NewLiveRequest) =>
  call<LiveRequest & { tracking_key: string }>('/requests', {}, request)
export const trackRequest = (t: TrackedRequest) =>
  call<LiveRequest>(`/requests/${t.reference}`, keyHeader(t))
export const cancelRequest = (t: TrackedRequest) =>
  call<LiveRequest>(`/requests/${t.reference}/cancel`, keyHeader(t), {})
export const listCentreRequests = (code: string) =>
  call<CentreRequest[]>('/centre/requests', staffHeader(code))
export const changeStage = (code: string, reference: string, to: LiveStage) =>
  call<CentreRequest>(`/centre/requests/${reference}/stage`, staffHeader(code), { to })

export const isClosed = (stage: LiveStage) =>
  stage === 'Fulfilled' || stage === 'Rejected' || stage === 'Cancelled'
