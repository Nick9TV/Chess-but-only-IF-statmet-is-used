import { useState } from 'react'
import Board from './components/Board.jsx'
import MoveList from './components/MoveList.jsx'
import PromotionPicker from './components/PromotionPicker.jsx'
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
import { describeAttempt, describePromotion, describeSelection, describeStatus } from './demo/codeEvents.js'
import { sendCode } from './demo/sendCode.js'

function colorName(color) {
  if (color === 'w') {
    return 'White'
  }
  return 'Black'
}

function App() {
  const [position, setPosition] = useState(initialPosition)
  const [selected, setSelected] = useState(-1)
  // When a pawn reaches the last rank we wait here for the player to pick a piece.
  const [pendingPromotion, setPendingPromotion] = useState(null)
  // Every earlier position (for undo) and every move written down (for the history).
  const [past, setPast] = useState([])
  const [moves, setMoves] = useState([])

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

  function handleSquareClick(index) {
    if (gameOver) {
      return
    }
    if (pendingPromotion !== null) {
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

    const next = makeMove(position, from, to, promotion)
    sendCode(describePromotion(position, from, to, promotion))
    sendCode(describeStatus(next))

    setPast(newPast)
    setMoves(newMoves)
    setPosition(next)
    setSelected(-1)
  }

  function choosePromotion(pieceType) {
    playMove(pendingPromotion.from, pendingPromotion.to, pieceType)
    setPendingPromotion(null)
  }

  function undo() {
    if (past.length === 0) {
      return
    }
    setPosition(past[past.length - 1])
    setPast(past.slice(0, past.length - 1))
    setMoves(moves.slice(0, moves.length - 1))
    setSelected(-1)
    setPendingPromotion(null)
  }

  function cancelPromotion() {
    setPendingPromotion(null)
    setSelected(-1)
  }

  function newGame() {
    setPosition(initialPosition())
    setSelected(-1)
    setPendingPromotion(null)
    setPast([])
    setMoves([])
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

  let statusText = colorName(turn) + ' to move'
  if (status === 'check') {
    statusText = colorName(turn) + ' to move — check!'
  }
  if (status === 'checkmate') {
    statusText = 'Checkmate! ' + colorName(otherColor(turn)) + ' wins'
  }
  if (status === 'stalemate') {
    statusText = 'Stalemate — draw'
  }

  let statusClass = 'status'
  if (gameOver) {
    statusClass = 'status game-over'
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
      <h1>Chess but only IF statement is used</h1>
      <p className={statusClass}>{statusText}</p>
      <div className="game">
        <div className="board-wrap">
          <Board
            board={board}
            selected={selected}
            targets={targets}
            checkedKing={checkedKing}
            onSquareClick={handleSquareClick}
          />
          {promotionPicker}
        </div>
        <MoveList moves={moves} />
      </div>
      <div className="buttons">
        <button className="undo" onClick={undo} disabled={!canUndo}>
          Undo
        </button>
        <button className="new-game" onClick={newGame}>
          New game
        </button>
      </div>
    </main>
  )
}

export default App
