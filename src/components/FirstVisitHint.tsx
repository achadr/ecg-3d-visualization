import { HINT_TEXT_MOUSE, HINT_TEXT_TOUCH } from '../constants/onboarding'
import './FirstVisitHint.css'

interface FirstVisitHintProps {
  /** Touch screen: "Tap…" text instead of "Hover… click…" */
  touch?: boolean
  /** 'floating' (desktop, default): fixed at the bottom centre. 'inline' (phone): placed by its parent. */
  variant?: 'floating' | 'inline'
  onDismiss: () => void
}

/**
 * FirstVisitHint Component
 * One line telling a new visitor how to use the points, with a ✕ to dismiss it.
 * Whether it shows is decided by useFirstVisitHint.
 */
function FirstVisitHint({ touch = false, variant = 'floating', onDismiss }: FirstVisitHintProps) {
  return (
    <div className={`first-visit-hint first-visit-hint-${variant}`} role="status">
      <span className="first-visit-hint-text">{touch ? HINT_TEXT_TOUCH : HINT_TEXT_MOUSE}</span>
      <button type="button" className="first-visit-hint-close" aria-label="Dismiss hint" onClick={onDismiss}>
        ✕
      </button>
    </div>
  )
}

export default FirstVisitHint
