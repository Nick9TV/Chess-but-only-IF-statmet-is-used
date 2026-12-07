// A strip above or below the board: who plays there, and whether it's their turn.
function PlayerBar({ color, name, active, note }) {
  let className = 'player-bar'
  if (active) {
    className = 'player-bar active'
  }

  let dotClass = 'player-color white'
  if (color === 'b') {
    dotClass = 'player-color black'
  }

  return (
    <div className={className}>
      <span className={dotClass} aria-hidden="true" />
      <span className="player-name">{name}</span>
      <span className="player-note">{note}</span>
    </div>
  )
}

export default PlayerBar
