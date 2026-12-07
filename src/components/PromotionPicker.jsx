import { pieceSymbol } from '../logic/board.js'

// Four buttons written out by hand, because .map() is not allowed.
function PromotionPicker({ color, onChoose, onCancel }) {
  let pieceClass = 'piece black'
  if (color === 'w') {
    pieceClass = 'piece white'
  }

  return (
    <div className="promotion-overlay" onClick={onCancel}>
      <div className="promotion-box" onClick={(event) => event.stopPropagation()}>
        <p>Promote to:</p>
        <div className="promotion-choices">
          <button title="Queen" onClick={() => onChoose('Q')}>
            <span className={pieceClass}>{pieceSymbol(color + 'Q')}</span>
          </button>
          <button title="Rook" onClick={() => onChoose('R')}>
            <span className={pieceClass}>{pieceSymbol(color + 'R')}</span>
          </button>
          <button title="Bishop" onClick={() => onChoose('B')}>
            <span className={pieceClass}>{pieceSymbol(color + 'B')}</span>
          </button>
          <button title="Knight" onClick={() => onChoose('N')}>
            <span className={pieceClass}>{pieceSymbol(color + 'N')}</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default PromotionPicker
