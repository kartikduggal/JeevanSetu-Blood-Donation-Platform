import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { ClipboardList, LockKeyhole, Phone } from 'lucide-react'
import { LiveRequestCard } from '../components/LiveRequestCard'
import { compatibleDonorGroups } from '../services/bloodRequests'
import {
  ApiError,
  changeStage,
  isClosed,
  listCentreRequests,
  liveMode,
  type CentreRequest,
  type LiveStage,
} from '../services/liveRequests'

const REFRESH_MS = 4000

/** Moving back to "Donors contacted" means that the previous donor could not donate. */
function actionLabel(from: LiveStage, to: LiveStage): string {
  if (to === 'Donors contacted' && from !== 'Confirmed') return 'Find another donor'
  if (to === 'Fulfilled' && from === 'Confirmed') return 'Fulfil from stock'
  return {
    Submitted: 'Submit',
    Confirmed: 'Confirm request',
    'Donors contacted': 'Mark donors contacted',
    'Donor accepted': 'Donor accepted',
    Screened: 'Donor passed screening',
    Fulfilled: 'Mark fulfilled',
    Rejected: 'Reject',
    Cancelled: 'Cancel',
  }[to]
}

function averageMinutesToConfirm(requests: CentreRequest[]): string {
  const minutes = requests.flatMap((r) => {
    const confirmed = r.events.find((e) => e.stage === 'Confirmed')
    return confirmed ? [(Date.parse(confirmed.at) - Date.parse(r.created_at)) / 60000] : []
  })
  if (minutes.length === 0) return '–'
  const average = minutes.reduce((a, b) => a + b, 0) / minutes.length
  return average < 1 ? 'Under 1 min' : `${Math.round(average)} min`
}

export function CentreDesk() {
  // Kept in memory only, so closing or reloading the page signs the desk out.
  const [code, setCode] = useState('')
  const [entered, setEntered] = useState('')
  const [requests, setRequests] = useState<CentreRequest[]>([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')

  const refresh = useCallback(async (withCode: string) => {
    try {
      setRequests(await listCentreRequests(withCode))
      setError('')
      return true
    } catch (e) {
      setError((e as Error).message)
      if (e instanceof ApiError && e.status === 401) setCode('')
      return false
    }
  }, [])

  useEffect(() => {
    if (!code) return
    const timer = window.setInterval(() => refresh(code), REFRESH_MS)
    return () => window.clearInterval(timer)
  }, [code, refresh])

  const open = async (e: FormEvent) => {
    e.preventDefault()
    if (await refresh(entered)) setCode(entered)
    setEntered('')
  }

  const move = async (request: CentreRequest, to: LiveStage) => {
    if (to === 'Rejected' && !window.confirm(`Reject request ${request.reference}?`)) return
    setBusy(request.reference)
    try {
      await changeStage(code, request.reference, to)
      await refresh(code)
    } catch (e) {
      await refresh(code)
      setError((e as Error).message)
    } finally {
      setBusy('')
    }
  }

  const waiting = requests.filter((r) => r.stage === 'Submitted')
  const active = requests.filter((r) => r.stage !== 'Submitted' && !isClosed(r.stage))
  const closed = requests.filter((r) => isClosed(r.stage))

  return (
    <>
      <div className="portal-head">
        <div className="wrap portal-title">
          <div>
            <span className="eyebrow">RAKT MILAN · BLOOD CENTRE</span>
            <h1>Blood centre desk</h1>
            <p>Confirm each request before any donor is contacted.</p>
          </div>
        </div>
      </div>
      <main className="wrap page-content">
        {!liveMode ? (
          <div className="empty-state">
            <ClipboardList size={22} />
            <h3>The desk needs the Rakt Milan server</h3>
            <p>This public preview has no server, so requests stay in each visitor's browser.</p>
          </div>
        ) : !code ? (
          <form className="search-panel desk-login" onSubmit={open}>
            <h2>
              <LockKeyhole size={18} /> Staff access
            </h2>
            <div className="form-grid">
              <label>
                Access code
                <input
                  type="password"
                  required
                  autoComplete="off"
                  value={entered}
                  onChange={(e) => setEntered(e.target.value)}
                />
              </label>
            </div>
            {error && <p className="journey-status" role="alert">{error}</p>}
            <button className="btn primary" type="submit">Open desk</button>
          </form>
        ) : (
          <>
            <div className="portal-stats admin-stats">
              {[
                [waiting.length, 'Waiting for confirmation'],
                [active.length, 'In progress'],
                [requests.filter((r) => r.stage === 'Fulfilled').length, 'Fulfilled'],
                [averageMinutesToConfirm(requests), 'Average time to confirm'],
              ].map(([value, label]) => (
                <div className="stat" key={label}>
                  <b>{value}</b>
                  <span>{label}</span>
                </div>
              ))}
            </div>
            {error && <p className="journey-status" role="alert">{error}</p>}
            {requests.length === 0 && (
              <div className="empty-state">
                <ClipboardList size={22} />
                <h3>No requests yet</h3>
                <p>New requests appear here within a few seconds.</p>
              </div>
            )}
            {(
              [
                ['Waiting for confirmation', waiting],
                ['In progress', active],
                ['Closed', closed],
              ] as const
            ).map(
              ([title, group]) =>
                group.length > 0 && (
                  <section className="request-list" key={title} aria-label={title}>
                    <h2>{title}</h2>
                    {group.map((r) => (
                      <LiveRequestCard
                        key={r.reference}
                        request={r}
                        actions={r.next_stages.map((to, i) => (
                          <button
                            key={to}
                            className={i === 0 ? 'btn primary small' : 'btn outline small'}
                            disabled={busy === r.reference}
                            onClick={() => move(r, to)}
                          >
                            {actionLabel(r.stage, to)}
                          </button>
                        ))}
                      >
                        {!isClosed(r.stage) && (
                          <div className="request-donors">
                            <a className="donor-pill" href={'tel:' + r.contact_phone.replace(/[ -]/g, '')}>
                              <Phone size={12} /> {r.contact_name} · {r.contact_phone}
                            </a>
                            <b>Donor groups to consider:</b>
                            {compatibleDonorGroups(r.patient_group, r.component).map((g) => (
                              <span className="donor-pill" key={g}>{g}</span>
                            ))}
                          </div>
                        )}
                      </LiveRequestCard>
                    ))}
                  </section>
                ),
            )}
            <div className="official-note">
              Group guidance only. The blood centre screens every donor and cross-matches
              before transfusion.
            </div>
          </>
        )}
      </main>
    </>
  )
}
