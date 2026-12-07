import { useState } from 'react'
import Board from './components/Board.jsx'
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
      return
    }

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

    setPosition(makeMove(position, selected, index, 'Q'))
    setSelected(-1)
  }

  function choosePromotion(pieceType) {
    setPosition(makeMove(position, pendingPromotion.from, pendingPromotion.to, pieceType))
    setPendingPromotion(null)
    setSelected(-1)
  }

  function cancelPromotion() {
    setPendingPromotion(null)
    setSelected(-1)
  }

  function newGame() {
    setPosition(initialPosition())
    setSelected(-1)
    setPendingPromotion(null)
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

  return (
    <main className="app">
      <h1>Chess but only IF statement is used</h1>
      <p className={statusClass}>{statusText}</p>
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
      <button className="new-game" onClick={newGame}>
        New game
      </button>
    </main>
  )
}

export default App
