import { useState } from 'react'
import Avatar from './Avatar.jsx'
import { OPPONENTS } from './opponents.js'

function OpponentTile({ id, picked, onPick }) {
  const info = OPPONENTS[id]
  let className = 'opponent-tile'
  let isPicked = false
  if (picked === id) {
    className = 'opponent-tile picked'
    isPicked = true
  }
  return (
    <button type="button" className={className} aria-pressed={isPicked} onClick={() => onPick(id)}>
      <Avatar who={id} label="" />
      <span className="tile-name">{info.name}</span>
      <span className="tile-rating">{info.rating}</span>
    </button>
  )
}

function ColorButton({ value, label, icon, picked, onPick }) {
  let className = 'color-button'
  let isPicked = false
  if (picked === value) {
    className = 'color-button picked'
    isPicked = true
  }
  return (
    <button type="button" className={className} aria-pressed={isPicked} onClick={() => onPick(value)}>
      {icon}
      <span>{label}</span>
    </button>
  )
}

// The first screen: pick a bot (or a friend), pick your colour, press Play.
function StartScreen({ initialOpponent, initialColor, onStart }) {
  const [opponent, setOpponent] = useState(initialOpponent)
  const [color, setColor] = useState(initialColor)
  const info = OPPONENTS[opponent]

  function start() {
    let finalColor = color
    if (color === 'random') {
      finalColor = 'w'
      if (Math.random() < 0.5) {
        finalColor = 'b'
      }
    }
    onStart(opponent, finalColor)
  }

  // Colour only matters against a bot; for a friend the row stays (hidden) so nothing jumps.
  let colorRowClass = 'color-row'
  if (opponent === 'human') {
    colorRowClass = 'color-row hidden'
  }

  return (
    <section className="start" aria-labelledby="start-title">
      <p className="start-eyebrow">Chess but only IF statement is used</p>
      <h1 id="start-title" className="start-title">
        New game
      </h1>

      <div className="hero">
        <Avatar who={opponent} label={info.name} />
        <div className="bubble">
          <p className="bubble-name">
            {info.name} <span className="rating">{info.rating}</span>
          </p>
          <p className="bubble-quote">{info.quote}</p>
        </div>
      </div>

      <div className="opponents" role="group" aria-label="Choose your opponent">
        <OpponentTile id="bot500" picked={opponent} onPick={setOpponent} />
        <OpponentTile id="bot1500" picked={opponent} onPick={setOpponent} />
        <OpponentTile id="bot2000" picked={opponent} onPick={setOpponent} />
        <OpponentTile id="human" picked={opponent} onPick={setOpponent} />
      </div>

      <div className={colorRowClass} role="group" aria-label="Play as">
        <ColorButton value="w" label="White" picked={color} onPick={setColor} icon={<span className="color-icon white" />} />
        <ColorButton value="random" label="Random" picked={color} onPick={setColor} icon={<span className="color-icon random" />} />
        <ColorButton value="b" label="Black" picked={color} onPick={setColor} icon={<span className="color-icon black" />} />
      </div>

      <button type="button" className="play" onClick={start}>
        Play
      </button>
    </section>
  )
}

export default StartScreen
