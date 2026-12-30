import { useCallback, useEffect, useState } from 'react'
import { CircleX, Heart, ShieldCheck, Trash2 } from 'lucide-react'
import {
  ApiError,
  cancelRequest,
  isClosed,
  trackRequest,
  type LiveRequest,
  type TrackedRequest,
} from '../services/liveRequests'
import { LiveRequestCard } from './LiveRequestCard'

const REFRESH_MS = 4000

/** Requests posted from this device, refreshed while the page is open. */
export function LiveRequests({
  tracked,
  onForget,
}: {
  tracked: TrackedRequest[]
  onForget: (reference: string) => void
}) {
  const [requests, setRequests] = useState<Record<string, LiveRequest>>({})
  const [missing, setMissing] = useState<string[]>([])
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    const results = await Promise.allSettled(tracked.map(trackRequest))
    const found: Record<string, LiveRequest> = {}
    const gone: string[] = []
    let problem = ''
    results.forEach((result, i) => {
      if (result.status === 'fulfilled') found[tracked[i].reference] = result.value
      else if (result.reason instanceof ApiError && result.reason.status === 404)
        gone.push(tracked[i].reference)
      else problem = (result.reason as Error).message
    })
    // Keep the last known status on screen when the connection drops.
    setRequests((old) => ({ ...old, ...found }))
    setMissing(gone)
    setError(problem)
  }, [tracked])

  useEffect(() => {
    const first = window.setTimeout(refresh, 0)
    const timer = window.setInterval(refresh, REFRESH_MS)
    return () => {
      window.clearTimeout(first)
      window.clearInterval(timer)
    }
  }, [refresh])

  const cancel = async (item: TrackedRequest) => {
    if (!window.confirm(`Cancel request ${item.reference}?`)) return
    try {
      const updated = await cancelRequest(item)
      setRequests((old) => ({ ...old, [item.reference]: updated }))
    } catch (e) {
      setError((e as Error).message)
    }
  }

  return (
    <section className="request-list" aria-labelledby="my-requests">
      <div className="results-head">
        <div>
          <h2 id="my-requests">My requests</h2>
          <p>Updates by itself when the blood centre acts. Keep using this browser to track.</p>
        </div>
      </div>
      {error && <p className="journey-status" role="alert">{error}</p>}
      {tracked.length === 0 && (
        <div className="empty-state">
          <Heart size={22} />
          <h3>No requests yet</h3>
          <p>Requests you post appear here with a live status tracker.</p>
        </div>
      )}
      {tracked.map((item) => {
        const request = requests[item.reference]
        const forget = (
          <button className="btn outline small danger-btn" onClick={() => onForget(item.reference)}>
            <Trash2 size={14} /> Remove from this device
          </button>
        )
        if (missing.includes(item.reference))
          return (
            <div className="empty-state" key={item.reference}>
              <h3>{item.reference} is no longer available</h3>
              {forget}
            </div>
          )
        if (!request) return null
        return (
          <LiveRequestCard
            key={item.reference}
            request={request}
            actions={
              isClosed(request.stage) ? (
                forget
              ) : (
                <button className="btn outline small" onClick={() => cancel(item)}>
                  <CircleX size={14} /> Cancel
                </button>
              )
            }
          >
            <div className="official-note">
              <ShieldCheck size={15} />{' '}
              {request.stage === 'Submitted'
                ? 'Waiting for the blood centre to confirm. No donor is contacted before that.'
                : request.stage === 'Rejected'
                  ? 'The blood centre could not accept this request. Please call the centre or 112.'
                  : request.stage === 'Cancelled'
                    ? 'You cancelled this request.'
                    : 'Updated by the blood centre.'}
            </div>
          </LiveRequestCard>
        )
      })}
    </section>
  )
}
