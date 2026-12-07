import Avatar from './Avatar.jsx'

// Shown over the board when the game ends.
function GameOver({ who, title, subtitle, onRematch, onNewGame, onClose }) {
  return (
    <div className="result-overlay">
      <div className="result-box" role="dialog" aria-labelledby="result-title">
        <button type="button" className="result-close" aria-label="Show the board" onClick={onClose}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        </button>
        <Avatar who={who} label="" />
        <p id="result-title" className="result-title">
          {title}
        </p>
        <p className="result-subtitle">{subtitle}</p>
        <div className="result-buttons">
          <button type="button" className="play small" onClick={onRematch}>
            Rematch
          </button>
          <button type="button" className="secondary" onClick={onNewGame}>
            New game
          </button>
        </div>
      </div>
    </div>
  )
}

export default GameOver
