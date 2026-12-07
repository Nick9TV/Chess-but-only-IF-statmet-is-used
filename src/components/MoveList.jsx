import { useEffect, useRef } from 'react'
import { showMove, t } from '../i18n.js'

// Shows the moves as "1. e4 e5  2. Nf3 Nc6 ...". Two moves per row, built with recursion.
function renderRows(moves, index, rows) {
  if (index >= moves.length) {
    return rows
  }

  let blackMove = ''
  if (index + 1 < moves.length) {
    blackMove = moves[index + 1]
  }

  rows.push(
    <li key={index}>
      <span className="move-number">{index / 2 + 1}.</span>
      <span className="move">{showMove(moves[index])}</span>
      <span className="move">{showMove(blackMove)}</span>
    </li>,
  )
  return renderRows(moves, index + 2, rows)
}

function MoveList({ moves }) {
  const panel = useRef(null)

  // Keep the newest move in view (scrolls down in the side panel, right in the strip).
  useEffect(() => {
    panel.current.scrollTop = panel.current.scrollHeight
    panel.current.scrollLeft = panel.current.scrollWidth
  }, [moves])

  let content = <p className="no-moves">{t('noMoves')}</p>
  if (moves.length > 0) {
    content = <ol className="move-list">{renderRows(moves, 0, [])}</ol>
  }

  return (
    <aside className="history" ref={panel}>
      <h2>{t('moves')}</h2>
      {content}
    </aside>
  )
}

export default MoveList
