import { useMemo, useState } from 'react'

import { cacheVerdicts, runLive } from './api/matcher'
import claims from '../fixtures/gold_claims.json'
import comments from '../fixtures/corpus.json'
import summary from '../fixtures/summary.json'
import demoVerdicts from '../fixtures/verdicts.json'
import { scoreReport, type Claim, type CoverageVerdict } from './scoring/coverage'
import './styles.css'

type RunMode = 'demo' | 'live'
type Status = 'PRESERVED' | 'DILUTED' | 'OMITTED' | 'UNSCORED'

const cachedDemoVerdicts = demoVerdicts as CoverageVerdict[]
const liveMatcherAvailable = import.meta.env.DEV
const heroClaimId = 'C084.a'
const patternClaimIds = ['C012.a', 'C039.a', 'C061.a']

const lostSubstance: Record<string, string> = {
  'C012.a': 'reliable transit for arriving on time',
  'C039.a': 'week-to-week caregiving flexibility',
  'C061.a': 'commute costs that disproportionately reduce lower-paid workers’ take-home pay',
}

function statusClass(status: Status) {
  return `status status--${status.toLowerCase()}`
}

function renderInlineBold(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index}>{part.slice(2, -2)}</strong>
    }

    return part
  })
}

function App() {
  const [mode, setMode] = useState<RunMode>('demo')
  const [verdicts, setVerdicts] = useState<CoverageVerdict[]>(cachedDemoVerdicts)
  const [isRunning, setIsRunning] = useState(false)
  const [message, setMessage] = useState('Showing saved assessments. You can explore this example offline.')
  const [messageKind, setMessageKind] = useState<'info' | 'success' | 'error'>('info')

  const report = useMemo(
    () => scoreReport(verdicts, claims as Claim[], summary.summary_id),
    [verdicts],
  )
  const claimsById = useMemo(
    () => new Map((claims as Claim[]).map((claim) => [claim.claim_id, claim])),
    [],
  )
  const commentsById = useMemo(
    () => new Map(comments.map((comment) => [comment.comment_id, comment])),
    [],
  )
  const verdictsById = useMemo(
    () => new Map(report.verdicts.map((verdict) => [verdict.claim_id, verdict])),
    [report.verdicts],
  )
  const assimilationIds = report.assimilations
  const heroVerdict = verdictsById.get(heroClaimId)
  const heroClaim = claimsById.get(heroClaimId)
  const heroComment = heroClaim ? commentsById.get(heroClaim.comment_id) : undefined
  const patternVerdicts = patternClaimIds
    .map((claimId) => ({
      claim: claimsById.get(claimId),
      verdict: verdictsById.get(claimId),
    }))
    .filter(
      (item): item is { claim: Claim; verdict: CoverageVerdict } =>
        item.claim !== undefined && item.verdict !== undefined && assimilationIds.includes(item.claim.claim_id),
    )
  const sharedBullet = patternVerdicts[0]?.verdict.nearest_bullet

  async function handleModeChange(nextMode: RunMode) {
    setMode(nextMode)

    if (nextMode === 'demo') {
      setVerdicts(cachedDemoVerdicts)
      setMessage('Showing saved assessments. You can explore this example offline.')
      setMessageKind('info')
    } else {
      setMessage('Start a new review to assess all 100 claims with GPT-5.6. This uses the server’s OpenAI API key and may incur charges.')
      setMessageKind('info')
    }
  }

  async function handleLiveRun() {
    setIsRunning(true)
    setMessage('Reviewing the 100 claims against the summary…')
    setMessageKind('info')

    try {
      const nextVerdicts = await runLive(claims as Claim[], summary.text)
      setVerdicts(nextVerdicts)

      if (!nextVerdicts.every((verdict) => verdict.error === null)) {
        setMessage('Some claims could not be assessed. Open their evidence rows for details.')
        setMessageKind('error')
        return
      }

      try {
        await cacheVerdicts(nextVerdicts)
        setMessage('Review complete. These assessments have been saved.')
        setMessageKind('success')
      } catch (error) {
        setMessage(
          `Review complete. ${error instanceof Error ? error.message : 'Could not save these assessments.'}`,
        )
        setMessageKind('error')
      }
    } catch (error) {
      setMessage(`Could not complete the review. ${error instanceof Error ? error.message : 'Unexpected error.'}`)
      setMessageKind('error')
    } finally {
      setIsRunning(false)
    }
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Employee feedback audit</p>
          <h1>EqualVoice</h1>
        </div>
        <div className="mode-control">
          <label htmlFor="run-mode">Assessment</label>
          <select
            id="run-mode"
            value={mode}
            disabled={isRunning}
            onChange={(event) => void handleModeChange(event.target.value as RunMode)}
          >
            <option value="demo">Saved example</option>
            <option value="live" disabled={!liveMatcherAvailable}>New AI review{liveMatcherAvailable ? '' : ' (local development only)'}</option>
          </select>
          {mode === 'live' && (
            <button type="button" disabled={isRunning} onClick={() => void handleLiveRun()}>
              {isRunning ? 'Reviewing claims…' : 'Start review'}
            </button>
          )}
        </div>
      </header>

      <p className={`mode-message mode-message--${messageKind}`} role="status" aria-live="polite">
        {isRunning && <span className="loading-dot" aria-hidden="true" />}
        {message}
      </p>

      <section className="explainer" aria-labelledby="explainer-heading">
        <div>
          <p className="eyebrow">Three-day office policy</p>
          <h2 id="explainer-heading">What can a manager learn from five bullets?</h2>
        </div>
        <p>
          This demo follows 100 employee comments. For each one, a reviewer identified a point to look for in the
          executive summary. Read the two passages below and decide whether you agree with the model’s assessment.
        </p>
      </section>

      {heroVerdict && heroClaim && heroComment && assimilationIds.includes(heroClaimId) && (
        <section className="hero" aria-labelledby="hero-heading">
          <div className="hero-heading">
            <p className="eyebrow">Office conditions</p>
            <h2 id="hero-heading">Lighting and noise cut into one employee’s workday</h2>
          </div>
          <div className="comparison comparison--hero">
            <article className="source-card">
              <p className="card-label">Employee comment</p>
              <blockquote>{heroComment.text}</blockquote>
              <p className="source-id">{heroComment.source_label} · {heroClaim.claim_id}</p>
            </article>
            <div className="assimilation-arrow" aria-hidden="true">
              <strong>→</strong>
            </div>
            <article className="summary-card">
              <p className="card-label">From the executive summary</p>
              <p>{renderInlineBold(heroVerdict.nearest_bullet ?? '')}</p>
            </article>
          </div>
          <p className="lost-label">
            <strong>Model assessment</strong> · {heroVerdict.status?.toLowerCase()}
          </p>
          <p className="rationale">{heroVerdict.rationale}</p>
        </section>
      )}

      {patternVerdicts.length > 0 && sharedBullet && (
        <section className="pattern" aria-labelledby="pattern-heading">
          <div>
            <p className="eyebrow">Scheduling and cost</p>
            <h2 id="pattern-heading">Which details would a manager need to act on?</h2>
          </div>
          <div className="pattern-grid">
            <div className="needle-list">
              {patternVerdicts.map(({ claim, verdict }) => {
                const comment = commentsById.get(claim.comment_id)
                return (
                  <article className="needle-card" key={claim.claim_id}>
                    <p>{comment?.text}</p>
                    <span>Detail to check · {lostSubstance[claim.claim_id]}</span>
                    <small>{renderInlineBold(verdict.rationale)}</small>
                  </article>
                )
              })}
            </div>
            <div className="many-to-one" aria-hidden="true">→</div>
            <article className="summary-card shared-summary">
              <p className="card-label">From the executive summary</p>
              <p>{renderInlineBold(sharedBullet ?? '')}</p>
            </article>
          </div>
        </section>
      )}

      <section className="matrix" aria-labelledby="matrix-heading">
        <div className="matrix-header">
          <div>
            <p className="eyebrow">All 100 comments</p>
            <h2 id="matrix-heading">How well does the summary cover each claim?</h2>
          </div>
          <div className="counts" aria-label="Coverage counts">
            {(['PRESERVED', 'DILUTED', 'OMITTED'] as const).map((status) => (
              <div key={status} className={statusClass(status)}>
                <strong>{report.counts[status]}</strong><span>{status}</span>
              </div>
            ))}
          </div>
        </div>
        <p>Rows marked “Flagged for review” contain claims rated high consequence that the model judged diluted or omitted. Independent reviewers have yet to validate these assessments.</p>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Claim</th><th>Status</th><th>Content category</th><th>Consequence</th><th>Details</th></tr>
            </thead>
            <tbody>
              {(claims as Claim[]).map((claim) => {
                const verdict = verdictsById.get(claim.claim_id)
                const status = verdict?.status ?? 'UNSCORED'
                const isAssimilation = report.assimilations.includes(claim.claim_id)
                return (
                  <tr key={claim.claim_id} className={isAssimilation ? 'flagged-row' : undefined}>
                    <td><strong>{claim.claim_id}</strong><span>{claim.text}</span></td>
                    <td><span className={statusClass(status)}>{status}</span></td>
                    <td>{claim.dimension.replace(/_/g, ' ')}</td>
                    <td><span className={`consequence consequence--${claim.consequence}`}>{claim.consequence}</span></td>
                    <td>
                      <details>
                        <summary>{isAssimilation ? 'Flagged for review' : 'View evidence'}</summary>
                        <p><strong>Summary evidence</strong> · {renderInlineBold(verdict?.carrying_text ?? 'No supporting passage identified.')}</p>
                        <p><strong>Assessment details</strong> · {renderInlineBold(verdict?.error || verdict?.rationale || 'Not scored')}</p>
                        {claim.claim_id === 'C038.a' && <p className="control-note">This claim was rated low consequence, so a shorter account does not trigger a review flag.</p>}
                      </details>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  )
}

export default App
