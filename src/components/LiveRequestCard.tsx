import type { ReactNode } from 'react'
import { MapPin } from 'lucide-react'
import { LIVE_STAGES, isClosed, type LiveRequest } from '../services/liveRequests'

/** One request with its progress. Used by the family's list and the blood centre desk. */
export function LiveRequestCard({
  request,
  children,
  actions,
}: {
  request: LiveRequest
  children?: ReactNode
  actions?: ReactNode
}) {
  const stopped = request.stage === 'Rejected' || request.stage === 'Cancelled'
  const current = LIVE_STAGES.indexOf(request.stage as (typeof LIVE_STAGES)[number])
  const critical = request.urgency.startsWith('Critical') && !isClosed(request.stage)
  const latest = request.events[request.events.length - 1]

  return (
    <article className={'search-panel request-card' + (stopped ? ' cancelled' : '')}>
      <div className="request-card-head">
        <span className="blood-badge">{request.patient_group}</span>
        <div>
          <h3>
            {request.units} unit{request.units > 1 ? 's' : ''} of{' '}
            {request.component.toLowerCase()} · {request.reference}
          </h3>
          <p>
            <MapPin size={14} /> {request.hospital}, {request.city}
            {request.needed_by && (
              <> · needed by {new Date(request.needed_by).toLocaleString()}</>
            )}
          </p>
        </div>
        <span className={critical ? 'urgency-tag critical' : 'urgency-tag'}>
          {stopped ? request.stage : request.urgency.split(' (')[0]}
        </span>
      </div>
      {!stopped && (
        <div className="journey-steps tracker live" role="list" aria-label="Request progress">
          {LIVE_STAGES.map((stage, i) => {
            const done = i < current || request.stage === 'Fulfilled'
            // A request filled from stock never contacts a donor, so do not tick those steps.
            const skipped = done && !request.events.some((e) => e.stage === stage)
            return (
              <div
                key={stage}
                role="listitem"
                aria-current={i === current ? 'step' : undefined}
                className={
                  'journey-step' +
                  (i === current ? ' active' : done && !skipped ? ' earlier' : '')
                }
              >
                <span>{skipped ? '–' : done ? '✓' : i + 1}</span>
                <small>{stage}</small>
              </div>
            )
          })}
        </div>
      )}
      {children}
      <div className="request-actions">
        <small className="muted">
          {latest.stage} at {new Date(latest.at).toLocaleString()}
        </small>
        <div>{actions}</div>
      </div>
    </article>
  )
}
