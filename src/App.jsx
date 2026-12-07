import { useState } from 'react'
import Board from './components/Board.jsx'
import { initialBoard } from './logic/board.js'

function App() {
  const [board] = useState(initialBoard)

  return (
    <main className="app">
      <h1>Chess but only IF statement is used</h1>
      <Board board={board} />
    </main>
  )
}

export default App
