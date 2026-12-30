import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  TriangleAlert,
  ArrowRight,
  CheckCircle2,
  Droplets,
  Heart,
  MapPin,
  Phone,
  ShieldCheck,
  Trash2,
  CircleX,
} from 'lucide-react'
import { PageHero } from '../components'
import { LiveRequests } from '../components/LiveRequests'
import {
  liveMode,
  loadTracked,
  postRequest,
  saveTracked,
  type TrackedRequest,
} from '../services/liveRequests'
import {
  BLOOD_GROUPS,
  COMPONENTS,
  REQUEST_STAGES,
  URGENCIES,
  compatibleDonorGroups,
  loadRequests,
  matchDonors,
  nextStage,
  saveRequests,
  type BloodGroup,
  type BloodRequest,
  type Component,
  type RequestStage,
  type Urgency,
} from '../services/bloodRequests'

const emptyForm = {
  patientGroup: 'O+' as BloodGroup,
  component: 'Whole blood' as Component,
  units: '1',
  hospital: '',
  city: 'New Delhi',
  neededBy: '',
  urgency: URGENCIES[1] as Urgency,
  contactName: '',
  contactPhone: '',
}

export function RequestBlood() {
  const [requests, setRequests] = useState<BloodRequest[]>(() => loadRequests())
  const [form, setForm] = useState(emptyForm)
  const [radius, setRadius] = useState(10)
  const [status, setStatus] = useState('')
  const [tracked, setTracked] = useState<TrackedRequest[]>(() => loadTracked())
  const [sending, setSending] = useState(false)
  const set = <K extends keyof typeof emptyForm>(
    key: K,
    value: (typeof emptyForm)[K],
  ) => setForm((f) => ({ ...f, [key]: value }))

  const compatible = compatibleDonorGroups(form.patientGroup, form.component)
  const preview = matchDonors(form, radius)

  const persist = (next: BloodRequest[], message: string) => {
    setRequests(next)
    setStatus(
      saveRequests(next)
        ? message
        : 'This browser could not save requests locally.',
    )
  }

  const updateTracked = (next: TrackedRequest[]) => {
    setTracked(next)
    return saveTracked(next)
  }

  const submitLive = async () => {
    setSending(true)
    setStatus('')
    try {
      const created = await postRequest({
        patient_group: form.patientGroup,
        component: form.component,
        units: Number(form.units),
        urgency: form.urgency,
        hospital: form.hospital,
        city: form.city,
        needed_by: form.neededBy ? new Date(form.neededBy).toISOString() : null,
        contact_name: form.contactName,
        contact_phone: form.contactPhone,
      })
      const saved = updateTracked([
        { reference: created.reference, trackingKey: created.tracking_key },
        ...tracked,
      ])
      setStatus(
        `Request ${created.reference} was sent to the blood centre.` +
          (saved ? '' : ' This browser cannot save it, so keep this page open.'),
      )
      setForm({ ...emptyForm, city: form.city })
    } catch (error) {
      setStatus((error as Error).message)
    } finally {
      setSending(false)
    }
  }

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (liveMode) {
      void submitLive()
      return
    }
    const now = new Date().toISOString()
    const { contactPhone: _, ...details } = form
    const req: BloodRequest = {
      id: crypto.randomUUID(),
      ...details,
      units: Math.max(1, Math.min(20, Number(form.units) || 1)),
      stage: 'Posted',
      createdAt: now,
      history: [{ stage: 'Posted', at: now }],
    }
    persist(
      [req, ...requests],
      "Request posted on this device. Call the hospital's blood centre as well.",
    )
    setForm({ ...emptyForm, city: form.city })
  }

  const moveTo = (id: string, stage: RequestStage) =>
    persist(
      requests.map((r) =>
        r.id === id
          ? {
              ...r,
              stage,
              history: [...r.history, { stage, at: new Date().toISOString() }],
            }
          : r,
      ),
      `Request marked “${stage}”.`,
    )

  const remove = (id: string) =>
    persist(
      requests.filter((r) => r.id !== id),
      'Request removed from this device.',
    )

  const active = requests.filter(
    (r) => r.stage !== 'Fulfilled' && r.stage !== 'Cancelled',
  )
  const closed = requests.filter(
    (r) => r.stage === 'Fulfilled' || r.stage === 'Cancelled',
  )

  return (
    <>
      <PageHero
        tag="EMERGENCY BLOOD REQUEST"
        title="Ask your community for help, fast."
        desc="Post a blood requirement, see which donor groups can help, and track the request until it is fulfilled."
      />
      <main className="wrap page-content">
        <div className="admin-alert urgent-alert">
          <TriangleAlert /> In a life-threatening emergency, call{' '}
          <a href="tel:112">112</a> or the hospital's blood centre first.{' '}
          {liveMode
            ? 'This is a working prototype for demonstration. Please enter made-up details only.'
            : 'This prototype keeps requests in your browser and notifies only fictional sample donors.'}
        </div>

        <div className="request-layout">
          <form className="search-panel" onSubmit={submit}>
            <div className="form-title">
              <span className="service-icon red">
                <Droplets />
              </span>
              <div>
                <h2>Request details</h2>
                <p>
                  {liveMode
                    ? 'A blood centre confirms your request before any donor is contacted.'
                    : 'Only the blood group, component, units and city are shared with donors.'}
                </p>
              </div>
            </div>
            <div className="form-grid">
              <label>
                Patient blood group *
                <select
                  value={form.patientGroup}
                  onChange={(e) =>
                    set('patientGroup', e.target.value as BloodGroup)
                  }
                >
                  {BLOOD_GROUPS.map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
              </label>
              <label>
                Component *
                <select
                  value={form.component}
                  onChange={(e) =>
                    set('component', e.target.value as Component)
                  }
                >
                  {COMPONENTS.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label>
                Units needed *
                <input
                  type="number"
                  min="1"
                  max="20"
                  required
                  value={form.units}
                  onChange={(e) => set('units', e.target.value)}
                />
              </label>
              <label>
                Urgency *
                <select
                  value={form.urgency}
                  onChange={(e) => set('urgency', e.target.value as Urgency)}
                >
                  {URGENCIES.map((u) => (
                    <option key={u}>{u}</option>
                  ))}
                </select>
              </label>
              <label>
                Hospital *
                <input
                  required
                  placeholder="e.g. AIIMS, New Delhi"
                  value={form.hospital}
                  onChange={(e) => set('hospital', e.target.value)}
                />
              </label>
              <label>
                City *
                <input
                  required
                  value={form.city}
                  onChange={(e) => set('city', e.target.value)}
                />
              </label>
              <label>
                Needed by
                <input
                  type="datetime-local"
                  value={form.neededBy}
                  onChange={(e) => set('neededBy', e.target.value)}
                />
              </label>
              <label>
                Your name *
                <input
                  required
                  placeholder="Attendant or family member"
                  value={form.contactName}
                  onChange={(e) => set('contactName', e.target.value)}
                />
              </label>
              {liveMode && (
                <label>
                  Your phone number *
                  <input
                    type="tel"
                    required
                    placeholder="The blood centre calls this number"
                    value={form.contactPhone}
                    onChange={(e) => set('contactPhone', e.target.value)}
                  />
                </label>
              )}
            </div>

            <div className="compat-box">
              <b>
                Donors who can help a {form.patientGroup} patient (
                {form.component.toLowerCase()}):
              </b>
              <div className="compat-chips">
                {BLOOD_GROUPS.map((g) => (
                  <span
                    key={g}
                    className={compatible.includes(g) ? 'chip ok' : 'chip'}
                  >
                    {g}
                  </span>
                ))}
              </div>
              <small>
                {form.component === 'Platelets'
                  ? 'Platelets are best matched to the same ABO group; the blood centre may accept others.'
                  : 'Guidance only. The blood centre always cross-matches before transfusion.'}
              </small>
            </div>

            <label className="check-label donor-consent">
              <input type="checkbox" required />{' '}
              {liveMode
                ? 'I consent to share these details, including my name and phone number, with blood centre staff so that they can confirm the request.'
                : 'I consent to share the blood group, component, units, and city with opted-in donors. The hospital and my name stay private until I choose to share them.'}
            </label>
            <div className="search-foot">
              {liveMode ? (
                <span className="muted">You can track the request on this page.</span>
              ) : (
              <label className="radius-inline">
                Notify donors within
                <select
                  value={radius}
                  onChange={(e) => setRadius(Number(e.target.value))}
                >
                  <option value={5}>5 km</option>
                  <option value={10}>10 km</option>
                  <option value={25}>25 km</option>
                </select>
                <span className="muted">
                  · {preview.length} sample donors match
                </span>
              </label>
              )}
              <button className="btn primary" type="submit" disabled={sending}>
                {sending ? 'Sending…' : 'Post request'} <ArrowRight size={16} />
              </button>
            </div>
          </form>

          <aside className="soft-card request-aside">
            <span className="eyebrow red">WHILE YOU WAIT</span>
            <h2>Speed things up</h2>
            <ul className="check-list">
              <li>
                <CheckCircle2 /> Get the requisition form signed by the treating
                doctor.
              </li>
              <li>
                <CheckCircle2 /> Ask the blood centre whether replacement donors
                are needed.
              </li>
              <li>
                <CheckCircle2 /> Share the patient's blood group report with
                donors who respond.
              </li>
              <li>
                <CheckCircle2 /> Check live stock on the official{' '}
                <a
                  className="text-link"
                  href="https://eraktkosh.mohfw.gov.in/"
                  target="_blank"
                  rel="noreferrer"
                >
                  e-RaktKosh portal ↗
                </a>
              </li>
            </ul>
            <Link to="/find-blood" className="btn outline full">
              Find blood centres nearby
            </Link>
          </aside>
        </div>

        {status && (
          <p className="journey-status" role="status">
            {status}
          </p>
        )}

        {liveMode ? (
          <LiveRequests
            tracked={tracked}
            onForget={(reference) =>
              updateTracked(tracked.filter((t) => t.reference !== reference))
            }
          />
        ) : (
        <section className="request-list" aria-labelledby="my-requests">
          <div className="results-head">
            <div>
              <h2 id="my-requests">My requests</h2>
              <p>
                {active.length} active · {closed.length} closed · saved on this
                device only
              </p>
            </div>
          </div>
          {requests.length === 0 && (
            <div className="empty-state">
              <Heart size={22} />
              <h3>No requests yet</h3>
              <p>Requests you post appear here with a live status tracker.</p>
            </div>
          )}
          {[...active, ...closed].map((r) => (
            <RequestCard key={r.id} req={r} onMove={moveTo} onRemove={remove} />
          ))}
        </section>
        )}
      </main>
    </>
  )
}

function RequestCard({
  req,
  onMove,
  onRemove,
}: {
  req: BloodRequest
  onMove: (id: string, stage: RequestStage) => void
  onRemove: (id: string) => void
}) {
  const cancelled = req.stage === 'Cancelled'
  const idx = REQUEST_STAGES.indexOf(
    req.stage as (typeof REQUEST_STAGES)[number],
  )
  const next = nextStage(req.stage)
  const donors = matchDonors(req, 25).slice(0, 3)
  const critical = req.urgency.startsWith('Critical')

  return (
    <article
      className={'search-panel request-card' + (cancelled ? ' cancelled' : '')}
    >
      <div className="request-card-head">
        <span className="blood-badge">{req.patientGroup}</span>
        <div>
          <h3>
            {req.units} unit{req.units > 1 ? 's' : ''} of{' '}
            {req.component.toLowerCase()}
          </h3>
          <p>
            <MapPin size={14} /> {req.hospital}, {req.city}
            {req.neededBy && (
              <> · needed by {new Date(req.neededBy).toLocaleString()}</>
            )}
          </p>
        </div>
        <span
          className={
            critical && !cancelled ? 'urgency-tag critical' : 'urgency-tag'
          }
        >
          {cancelled ? 'Cancelled' : req.urgency.split(' (')[0]}
        </span>
      </div>

      {!cancelled && (
        <div
          className="journey-steps tracker"
          role="list"
          aria-label="Request progress"
        >
          {REQUEST_STAGES.map((s, i) => (
            <div
              key={s}
              role="listitem"
              aria-current={i === idx ? 'step' : undefined}
              className={
                i === idx
                  ? 'journey-step active'
                  : i < idx
                    ? 'journey-step earlier'
                    : 'journey-step'
              }
            >
              <span>{i < idx ? '✓' : i + 1}</span>
              <small>{s}</small>
            </div>
          ))}
        </div>
      )}

      {!cancelled && req.stage !== 'Fulfilled' && donors.length > 0 && (
        <div className="request-donors">
          <b>Nearest compatible sample donors</b>
          {donors.map((d) => (
            <span key={d.name} className="donor-pill">
              {d.name} · {d.group} · {d.km} km
              {d.exactMatch ? ' · exact match' : ''}
            </span>
          ))}
        </div>
      )}

      <div className="request-actions">
        <small className="muted">
          Posted {new Date(req.createdAt).toLocaleString()}
        </small>
        <div>
          {next && !cancelled && (
            <button
              className="btn primary small"
              onClick={() => onMove(req.id, next)}
            >
              {next === 'Fulfilled' ? (
                <CheckCircle2 size={14} />
              ) : (
                <Phone size={14} />
              )}{' '}
              Mark “{next}”
            </button>
          )}
          {!cancelled && req.stage !== 'Fulfilled' && (
            <button
              className="btn outline small"
              onClick={() => onMove(req.id, 'Cancelled')}
            >
              <CircleX size={14} /> Cancel
            </button>
          )}
          {(cancelled || req.stage === 'Fulfilled') && (
            <button
              className="btn outline small danger-btn"
              onClick={() => onRemove(req.id)}
            >
              <Trash2 size={14} /> Remove
            </button>
          )}
        </div>
      </div>
      <div className="official-note">
        <ShieldCheck size={15} /> Status changes are tracked by you. No real
        donor has been contacted.
      </div>
    </article>
  )
}
