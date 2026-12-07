import { useState } from 'react'
import Board from './components/Board.jsx'
import { colorOf, initialBoard, movePiece, otherColor } from './logic/board.js'
import { findKing, gameStatus, isLegalMove, legalTargets } from './logic/rules.js'

function colorName(color) {
  if (color === 'w') {
    return 'White'
  }
  return 'Black'
}

function App() {
  const [board, setBoard] = useState(initialBoard)
  const [turn, setTurn] = useState('w')
  const [selected, setSelected] = useState(-1)

  const status = gameStatus(board, turn)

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
    if (!isLegalMove(board, selected, index)) {
      setSelected(-1)
      return
    }

    setBoard(movePiece(board, selected, index))
    setTurn(otherColor(turn))
    setSelected(-1)
  }

  function newGame() {
    setBoard(initialBoard())
    setTurn('w')
    setSelected(-1)
  }

  let targets = {}
  if (selected !== -1) {
    targets = legalTargets(board, selected, 0, {})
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

  return (
    <main className="app">
      <h1>Chess but only IF statement is used</h1>
      <p className={statusClass}>{statusText}</p>
      <Board
        board={board}
        selected={selected}
        targets={targets}
        checkedKing={checkedKing}
        onSquareClick={handleSquareClick}
      />
      <button className="new-game" onClick={newGame}>
        New game
      </button>
    </main>
  )
}

export default App
