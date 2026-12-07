import { useState } from 'react'
import { LEVELS } from '../bot/engine.js'

function LevelButton({ level, onStart }) {
  return (
    <button type="button" className="menu-button" onClick={() => onStart(level)}>
      <span className="menu-label">{LEVELS[level].label}</span>
      <span className="menu-info">{LEVELS[level].name}</span>
    </button>
  )
}

// The first screen: Bot or Friend. Bot asks for the difficulty, then the game starts.
function StartScreen({ onStart }) {
  const [step, setStep] = useState('mode')

  if (step === 'level') {
    return (
      <section className="start" aria-labelledby="start-title">
        <h1 id="start-title" className="start-title">
          Choose difficulty
        </h1>
        <div className="menu">
          <LevelButton level="bot500" onStart={onStart} />
          <LevelButton level="bot1500" onStart={onStart} />
          <LevelButton level="bot2000" onStart={onStart} />
        </div>
        <button type="button" className="menu-back" onClick={() => setStep('mode')}>
          ← Back
        </button>
      </section>
    )
  }

  return (
    <section className="start" aria-labelledby="start-title">
      <p className="start-eyebrow">Chess but only IF statement is used</p>
      <h1 id="start-title" className="start-title">
        New game
      </h1>
      <div className="menu">
        <button type="button" className="menu-button" onClick={() => setStep('level')}>
          <span className="menu-label">Bot</span>
          <span className="menu-info">Play against the computer</span>
        </button>
        <button type="button" className="menu-button" onClick={() => onStart('human')}>
          <span className="menu-label">Friend</span>
          <span className="menu-info">Two players on one screen</span>
        </button>
      </div>
    </section>
  )
}

export default StartScreen
