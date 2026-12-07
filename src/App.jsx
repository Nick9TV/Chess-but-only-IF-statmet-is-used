import { useState } from 'react'
import Board from './components/Board.jsx'
import { colorOf, initialBoard, movePiece, otherColor } from './logic/board.js'

function App() {
  const [board, setBoard] = useState(initialBoard)
  const [turn, setTurn] = useState('w')
  const [selected, setSelected] = useState(-1)

  function handleSquareClick(index) {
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

    // Otherwise move there (no chess rules yet, that comes next).
    setBoard(movePiece(board, selected, index))
    setTurn(otherColor(turn))
    setSelected(-1)
  }

  let turnText = 'Black to move'
  if (turn === 'w') {
    turnText = 'White to move'
  }

  return (
    <main className="app">
      <h1>Chess but only IF statement is used</h1>
      <p className="status">{turnText}</p>
      <Board board={board} selected={selected} onSquareClick={handleSquareClick} />
    </main>
  )
}

export default App
