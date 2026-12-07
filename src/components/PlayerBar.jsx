import Avatar from './Avatar.jsx'

// A strip above or below the board: who plays there, and whether it's their turn.
function PlayerBar({ who, name, rating, active, note }) {
  let className = 'player-bar'
  if (active) {
    className = 'player-bar active'
  }

  let ratingTag = null
  if (rating !== '') {
    ratingTag = <span className="player-rating">{rating}</span>
  }

  return (
    <div className={className}>
      <Avatar who={who} label="" />
      <span className="player-name">{name}</span>
      {ratingTag}
      <span className="player-note">{note}</span>
    </div>
  )
}

export default PlayerBar
