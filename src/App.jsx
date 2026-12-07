import { useEffect, useRef, useState } from 'react'
import Board from './components/Board.jsx'
import GameOver from './components/GameOver.jsx'
import MoveList from './components/MoveList.jsx'
import PlayerBar from './components/PlayerBar.jsx'
import PromotionPicker from './components/PromotionPicker.jsx'
import StartScreen from './components/StartScreen.jsx'
import { colorOf, otherColor } from './logic/board.js'
import {
  findKing,
  gameStatus,
  initialPosition,
  isLegalMove,
  isPromotion,
  legalTargets,
  makeMove,
} from './logic/rules.js'
import { moveToText } from './logic/notation.js'
import { LEVELS } from './bot/engine.js'
import {
  describeAttempt,
  describeBotMove,
  describePromotion,
  describeSelection,
  describeStatus,
} from './demo/codeEvents.js'
import { sendCode } from './demo/sendCode.js'
import { t } from './i18n.js'

// A bot answers after at least this long, so its move doesn't appear out of nowhere.
const MIN_BOT_DELAY_MS = 600

function colorName(color) {
  if (color === 'w') {
    return t('white')
  }
  return t('black')
}

function startBotWorker() {
  return new Worker(new URL('./bot/bot.worker.js', import.meta.url), { type: 'module' })
}

function App() {
  // 'start' = choosing an opponent, 'game' = playing.
  const [screen, setScreen] = useState('start')
  const [position, setPosition] = useState(initialPosition)
  const [selected, setSelected] = useState(-1)
  // When a pawn reaches the last rank we wait here for the player to pick a piece.
  const [pendingPromotion, setPendingPromotion] = useState(null)
  // Every earlier position (for undo), every move written down (for the history)
  // and the squares of every move (to highlight the last one).
  const [past, setPast] = useState([])
  const [moves, setMoves] = useState([])
  const [lastMoves, setLastMoves] = useState([])
  // 'human' (two players on one screen) or one of the bots: 'bot500', 'bot1500', 'bot2000'.
  const [opponent, setOpponent] = useState('human')
  // You always play White against a bot (the board code also supports Black).
  const playerColor = 'w'
  // The result box can be closed to look at the final position.
  const [resultClosedFor, setResultClosedFor] = useState(null)

  const worker = useRef(null)
  const botRequest = useRef({ id: 0, startedAt: 0 })
  const onBotMove = useRef(null)

  const board = position.board
  const turn = position.turn
  const status = gameStatus(position)

  let gameOver = false
  if (status === 'checkmate') {
    gameOver = true
  }
  if (status === 'stalemate') {
    gameOver = true
  }

  let playingBot = false
  if (opponent !== 'human') {
    playingBot = true
  }

  let botTurn = false
  if (screen !== 'game') {
    playingBot = false
  }
  if (playingBot) {
    if (turn !== playerColor) {
      if (!gameOver) {
        botTurn = true
      }
    }
  }

  // ---------- the bot ----------

  useEffect(() => {
    worker.current = startBotWorker()
    return () => worker.current.terminate()
  }, [])

  // Forget any answer the bot is still working on (after undo, new game...).
  function cancelBot() {
    botRequest.current.id = botRequest.current.id + 1
    worker.current.terminate()
    worker.current = startBotWorker()
  }

  // Ask the bot for a move whenever it is its turn.
  useEffect(() => {
    if (!botTurn) {
      return
    }
    const id = botRequest.current.id + 1
    botRequest.current = { id, startedAt: Date.now() }
    worker.current.onmessage = (event) => {
      if (event.data.id !== botRequest.current.id) {
        return
      }
      const wait = Math.max(0, MIN_BOT_DELAY_MS - (Date.now() - botRequest.current.startedAt))
      setTimeout(() => {
        if (event.data.id === botRequest.current.id) {
          onBotMove.current(event.data.move)
        }
      }, wait)
    }
    worker.current.postMessage({ id, position, level: opponent })
  }, [botTurn, position, opponent])

  function playBotMove(move) {
    if (move === null) {
      return
    }
    sendCode(describeBotMove(opponent, move))
    sendCode(describeAttempt(position, move.from, move.to))
    playMove(move.from, move.to, move.promotion)
  }

  // The worker's answer arrives later; this always points at the newest playBotMove.
  useEffect(() => {
    onBotMove.current = playBotMove
  })

  // ---------- the player ----------

  function handleSquareClick(index) {
    if (gameOver) {
      return
    }
    if (pendingPromotion !== null) {
      return
    }
    if (botTurn) {
      return
    }

    const clickedColor = colorOf(board[index])

    // Nothing selected yet: pick up one of your own pieces.
    if (selected === -1) {
      if (clickedColor === turn) {
        setSelected(index)
        sendCode(describeSelection(position, index))
      }
      return
    }

    // Clicking the selected piece again puts it back down.
    if (index === selected) {
      setSelected(-1)
      return
    }

    // Clicking another of your own pieces switches the selection.
    if (clickedColor === turn) {
      setSelected(index)
      sendCode(describeSelection(position, index))
      return
    }

    // Show the website which `if` decided about this move (allowed or not).
    sendCode(describeAttempt(position, selected, index))

    // Illegal move (including leaving your king in check): drop the selection.
    if (!isLegalMove(position, selected, index)) {
      setSelected(-1)
      return
    }

    // Pawn reached the last rank: ask which piece it becomes.
    if (isPromotion(position, selected, index)) {
      setPendingPromotion({ from: selected, to: index })
      return
    }

    playMove(selected, index, 'Q')
  }

  // Remembers the current position for undo, writes the move down, then plays it.
  function playMove(from, to, promotion) {
    const newPast = past.slice()
    newPast.push(position)
    const newMoves = moves.slice()
    newMoves.push(moveToText(position, from, to, promotion))
    const newLastMoves = lastMoves.slice()
    newLastMoves.push({ from, to })

    const next = makeMove(position, from, to, promotion)
    sendCode(describePromotion(position, from, to, promotion))
    sendCode(describeStatus(next))

    setPast(newPast)
    setMoves(newMoves)
    setLastMoves(newLastMoves)
    setPosition(next)
    setSelected(-1)
  }

  function choosePromotion(pieceType) {
    playMove(pendingPromotion.from, pendingPromotion.to, pieceType)
    setPendingPromotion(null)
  }

  function cancelPromotion() {
    setPendingPromotion(null)
    setSelected(-1)
  }

  // Against a bot, undo takes back your move AND the bot's answer, so it's your turn again.
  function undo() {
    if (past.length === 0) {
      return
    }
    let steps = 1
    if (playingBot) {
      if (turn === playerColor) {
        if (past.length >= 2) {
          steps = 2
        }
      }
      cancelBot()
    }
    const keep = past.length - steps
    setPosition(past[keep])
    setPast(past.slice(0, keep))
    setMoves(moves.slice(0, keep))
    setLastMoves(lastMoves.slice(0, keep))
    setSelected(-1)
    setPendingPromotion(null)
  }

  function resetBoard() {
    cancelBot()
    setPosition(initialPosition())
    setSelected(-1)
    setPendingPromotion(null)
    setPast([])
    setMoves([])
    setLastMoves([])
    setResultClosedFor(null)
  }

  // From the start screen: 'human' or one of the bots.
  function startGame(newOpponent) {
    setOpponent(newOpponent)
    resetBoard()
    setScreen('game')
  }

  function rematch() {
    resetBoard()
  }

  function backToStart() {
    resetBoard()
    setScreen('start')
  }

  // ---------- what to show ----------

  if (screen === 'start') {
    return (
      <main className="app">
        <StartScreen onStart={startGame} />
      </main>
    )
  }

  let targets = {}
  if (selected !== -1) {
    targets = legalTargets(position, selected, 0, {})
  }

  // Red glow on the king when it is in check (or mated).
  let checkedKing = -1
  if (status === 'check') {
    checkedKing = findKing(board, turn, 0)
  }
  if (status === 'checkmate') {
    checkedKing = findKing(board, turn, 0)
  }

  let lastMove = null
  if (lastMoves.length > 0) {
    lastMove = lastMoves[lastMoves.length - 1]
  }

  // Your colour sits at the bottom (Black at the bottom when you play Black against a bot).
  let bottomColor = 'w'
  if (playingBot) {
    bottomColor = playerColor
  }
  let flipped = false
  if (bottomColor === 'b') {
    flipped = true
  }
  const topColor = otherColor(bottomColor)

  // ---------- the two player bars ----------

  let topName = colorName(topColor)
  let bottomName = colorName(bottomColor)
  if (playingBot) {
    topName = LEVELS[opponent].name
    bottomName = t('you')
  }

  // The note next to the player whose turn it is.
  let turnNote = t('toMove')
  if (playingBot) {
    turnNote = t('yourMove')
  }
  if (botTurn) {
    turnNote = t('thinking')
  }
  if (status === 'check') {
    turnNote = t('check')
    if (botTurn) {
      turnNote = t('checkThinking')
    }
  }

  let topActive = false
  let topNote = ''
  let bottomActive = false
  let bottomNote = ''
  if (!gameOver) {
    if (turn === topColor) {
      topActive = true
      topNote = turnNote
    }
    if (turn === bottomColor) {
      bottomActive = true
      bottomNote = turnNote
    }
  }

  // ---------- the result ----------

  let resultTitle = ''
  let resultSubtitle = ''
  if (status === 'checkmate') {
    // The player to move is mated, so the other side wins.
    resultTitle = t('whiteWins')
    if (turn === 'w') {
      resultTitle = t('blackWins')
    }
    resultSubtitle = t('byCheckmate')
    if (playingBot) {
      resultTitle = t('youWon')
      resultSubtitle = t('youMated', { name: LEVELS[opponent].name })
      if (turn === playerColor) {
        resultTitle = t('botWins', { name: LEVELS[opponent].name })
        resultSubtitle = t('byCheckmate')
      }
    }
  }
  if (status === 'stalemate') {
    resultTitle = t('draw')
    resultSubtitle = t('byStalemate')
  }

  let resultBox = null
  if (gameOver) {
    if (resultClosedFor !== position) {
      resultBox = (
        <GameOver
          title={resultTitle}
          subtitle={resultSubtitle}
          onRematch={rematch}
          onNewGame={backToStart}
          onClose={() => setResultClosedFor(position)}
        />
      )
    }
  }

  // Read out loud by screen readers when it changes.
  let statusText = t('statusToMove', { color: colorName(turn) })
  if (botTurn) {
    statusText = t('statusThinking', { name: LEVELS[opponent].name })
  }
  if (status === 'check') {
    statusText = statusText + t('statusCheck')
  }
  if (gameOver) {
    statusText = resultTitle + ', ' + resultSubtitle
  }

  let promotionPicker = null
  if (pendingPromotion !== null) {
    promotionPicker = (
      <PromotionPicker color={turn} onChoose={choosePromotion} onCancel={cancelPromotion} />
    )
  }

  let canUndo = true
  if (past.length === 0) {
    canUndo = false
  }

  return (
    <main className="app">
      <p className="visually-hidden" aria-live="polite">
        {statusText}
      </p>
      <div className="game">
        <div className="board-column">
          <PlayerBar color={topColor} name={topName} active={topActive} note={topNote} />
          <div className="board-wrap">
            <Board
              board={board}
              selected={selected}
              targets={targets}
              checkedKing={checkedKing}
              lastMove={lastMove}
              flipped={flipped}
              onSquareClick={handleSquareClick}
            />
            {promotionPicker}
            {resultBox}
          </div>
          <PlayerBar color={bottomColor} name={bottomName} active={bottomActive} note={bottomNote} />
        </div>
        <div className="side">
          <MoveList moves={moves} />
          <div className="buttons">
            <button className="secondary" onClick={undo} disabled={!canUndo}>
              {t('undo')}
            </button>
            <button className="secondary" onClick={backToStart}>
              {t('newGame')}
            </button>
          </div>
        </div>
      </div>
    </main>
  )
}

export default App
