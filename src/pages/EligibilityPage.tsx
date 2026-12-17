import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CalendarCheck,
  CircleHelp,
  CircleX,
  ShieldCheck,
  Stethoscope,
  CheckCircle2,
} from 'lucide-react'
import { PageHero } from '../components'

type Verdict = 'ok' | 'wait' | 'discuss'
type Check = { label: string; verdict: Verdict; detail: string }

const DAY = 24 * 60 * 60 * 1000

function addDays(date: Date, days: number) {
  return new Date(date.getTime() + days * DAY)
}

const fmt = (d: Date) =>
  d.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

/**
 * Indicative checks based on India's national whole-blood donor selection criteria.
 * Only a blood centre can decide eligibility; this just helps people know what to expect.
 */
function evaluate(a: {
  age: string
  weight: string
  sex: string
  firstTime: boolean
  lastDonation: string
  lastType: string
  tattoo: boolean
  feelingWell: string
  pregnancy: boolean
  antibiotics: boolean
}) {
  const checks: Check[] = []
  const age = Number(a.age)
  const weight = Number(a.weight)
  let earliest: Date | null = null

  if (!a.age)
    checks.push({
      label: 'Age',
      verdict: 'discuss',
      detail: 'Enter your age.',
    })
  else if (age < 18)
    checks.push({
      label: 'Age',
      verdict: 'wait',
      detail: 'Donors must be at least 18.',
    })
  else if (age > 65)
    checks.push({
      label: 'Age',
      verdict: 'discuss',
      detail: 'The usual upper limit is 65 years.',
    })
  else if (a.firstTime && age >= 60)
    checks.push({
      label: 'Age',
      verdict: 'discuss',
      detail: 'First-time donors are generally expected to be under 60.',
    })
  else
    checks.push({
      label: 'Age',
      verdict: 'ok',
      detail: 'Within the usual 18–65 range.',
    })

  if (!a.weight)
    checks.push({
      label: 'Weight',
      verdict: 'discuss',
      detail: 'Enter your weight.',
    })
  else if (weight < 45)
    checks.push({
      label: 'Weight',
      verdict: 'wait',
      detail: 'At least 45 kg is needed for a 350 ml donation.',
    })
  else
    checks.push({
      label: 'Weight',
      verdict: 'ok',
      detail:
        weight > 55
          ? 'Suitable for a 350 ml or 450 ml collection.'
          : 'Suitable for a 350 ml collection.',
    })

  if (!a.firstTime && a.lastDonation) {
    const last = new Date(a.lastDonation)
    const apheresis = a.lastType === 'apheresis'
    const gap = apheresis ? 2 : a.sex === 'female' ? 120 : 90
    const next = addDays(last, gap)
    if (next > new Date()) {
      earliest = next
      checks.push({
        label: 'Donation interval',
        verdict: 'wait',
        detail: `${apheresis ? '48 hours' : gap + ' days'} after your last donation → from ${fmt(next)}.`,
      })
    } else
      checks.push({
        label: 'Donation interval',
        verdict: 'ok',
        detail: 'Enough time has passed since your last donation.',
      })
  }

  if (a.tattoo)
    checks.push({
      label: 'Tattoo, piercing or acupuncture',
      verdict: 'wait',
      detail: 'Usually a 12-month wait. Tell the centre the date.',
    })
  if (a.antibiotics)
    checks.push({
      label: 'Medicines',
      verdict: 'discuss',
      detail:
        'Antibiotics in the last 7 days or current medicines need review.',
    })
  if (a.pregnancy)
    checks.push({
      label: 'Pregnancy or breastfeeding',
      verdict: 'wait',
      detail:
        'Deferred during pregnancy, breastfeeding, and for a period after delivery.',
    })
  if (a.feelingWell === 'no')
    checks.push({
      label: 'Feeling well today',
      verdict: 'wait',
      detail: 'Please donate only when you feel healthy.',
    })
  else if (a.feelingWell === 'yes')
    checks.push({
      label: 'Feeling well today',
      verdict: 'ok',
      detail: 'Good — keep hydrated and eat beforehand.',
    })

  const overall: Verdict = checks.some((c) => c.verdict === 'wait')
    ? 'wait'
    : checks.some((c) => c.verdict === 'discuss')
      ? 'discuss'
      : 'ok'
  return { checks, overall, earliest }
}

const icon = {
  ok: <CheckCircle2 />,
  wait: <CircleX />,
  discuss: <CircleHelp />,
}
const headline = {
  ok: 'You look ready to register as a donor.',
  wait: 'You may need to wait before donating.',
  discuss: 'A blood centre should review a few things.',
}

export function Eligibility() {
  const [a, setA] = useState({
    age: '',
    weight: '',
    sex: 'male',
    firstTime: true,
    lastDonation: '',
    lastType: 'whole',
    tattoo: false,
    feelingWell: '',
    pregnancy: false,
    antibiotics: false,
  })
  const set = (patch: Partial<typeof a>) => setA((x) => ({ ...x, ...patch }))
  const { checks, overall, earliest } = evaluate(a)
  const started = a.age !== '' || a.weight !== ''

  return (
    <>
      <PageHero
        tag="CAN I DONATE?"
        title="Check your donation readiness in a minute."
        desc="A quick, private self-check based on India's national donor selection criteria. Nothing you enter leaves this page."
      />
      <main className="wrap page-content two-col">
        <form className="search-panel" onSubmit={(e) => e.preventDefault()}>
          <div className="form-title">
            <span className="service-icon red">
              <Stethoscope />
            </span>
            <div>
              <h2>About you</h2>
              <p>Answers update the result instantly.</p>
            </div>
          </div>
          <div className="form-grid">
            <label>
              Age (years)
              <input
                type="number"
                min="0"
                max="120"
                value={a.age}
                onChange={(e) => set({ age: e.target.value })}
              />
            </label>
            <label>
              Weight (kg)
              <input
                type="number"
                min="0"
                max="300"
                value={a.weight}
                onChange={(e) => set({ weight: e.target.value })}
              />
            </label>
            <label>
              Sex (affects donation interval)
              <select
                value={a.sex}
                onChange={(e) => set({ sex: e.target.value })}
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </label>
            <label>
              Donated before?
              <select
                value={a.firstTime ? 'no' : 'yes'}
                onChange={(e) => set({ firstTime: e.target.value === 'no' })}
              >
                <option value="no">No, first time</option>
                <option value="yes">Yes</option>
              </select>
            </label>
            {!a.firstTime && (
              <>
                <label>
                  Last donation date
                  <input
                    type="date"
                    value={a.lastDonation}
                    onChange={(e) => set({ lastDonation: e.target.value })}
                  />
                </label>
                <label>
                  Last donation type
                  <select
                    value={a.lastType}
                    onChange={(e) => set({ lastType: e.target.value })}
                  >
                    <option value="whole">Whole blood</option>
                    <option value="apheresis">
                      Platelets / plasma (apheresis)
                    </option>
                  </select>
                </label>
              </>
            )}
            <label>
              Feeling well today?
              <select
                value={a.feelingWell}
                onChange={(e) => set({ feelingWell: e.target.value })}
              >
                <option value="">Select</option>
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>
            </label>
          </div>
          <label className="check-label">
            <input
              type="checkbox"
              checked={a.tattoo}
              onChange={(e) => set({ tattoo: e.target.checked })}
            />{' '}
            Tattoo, piercing or acupuncture in the last 12 months
          </label>
          <label className="check-label">
            <input
              type="checkbox"
              checked={a.antibiotics}
              onChange={(e) => set({ antibiotics: e.target.checked })}
            />{' '}
            Taking medicines, or antibiotics in the last 7 days
          </label>
          {a.sex === 'female' && (
            <label className="check-label">
              <input
                type="checkbox"
                checked={a.pregnancy}
                onChange={(e) => set({ pregnancy: e.target.checked })}
              />{' '}
              Pregnant, breastfeeding, or delivered in the last 12 months
            </label>
          )}
        </form>

        <section
          className={
            'search-panel eligibility-result ' + (started ? overall : '')
          }
          aria-live="polite"
        >
          {!started ? (
            <div className="empty-state">
              <CalendarCheck size={24} />
              <h3>Your result appears here</h3>
              <p>Start with your age and weight.</p>
            </div>
          ) : (
            <>
              <span className="eyebrow red">INDICATIVE RESULT</span>
              <h2>{headline[overall]}</h2>
              {earliest && (
                <p className="next-date">
                  <CalendarCheck size={16} /> Earliest next donation:{' '}
                  <b>{fmt(earliest)}</b>
                </p>
              )}
              <ul className="verdict-list">
                {checks.map((c) => (
                  <li key={c.label} className={c.verdict}>
                    {icon[c.verdict]}
                    <span>
                      <b>{c.label}</b>
                      <small>{c.detail}</small>
                    </span>
                  </li>
                ))}
              </ul>
              <div className="hero-actions">
                <Link className="btn primary" to="/donate">
                  Register interest <ArrowRight size={16} />
                </Link>
                <Link className="btn outline" to="/camps">
                  Find a camp
                </Link>
              </div>
            </>
          )}
          <div className="official-note">
            <ShieldCheck size={16} /> Haemoglobin (≥12.5 g/dL), blood pressure,
            pulse and medical history are checked on site. Only an authorized
            blood centre decides eligibility.
          </div>
        </section>
      </main>
    </>
  )
}
