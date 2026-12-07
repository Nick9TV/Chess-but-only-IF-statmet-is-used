import { pieceSymbol } from '../logic/board.js'
import { t } from '../i18n.js'

// Four buttons written out by hand, because .map() is not allowed.
function PromotionPicker({ color, onChoose, onCancel }) {
  let pieceClass = 'piece black'
  if (color === 'w') {
    pieceClass = 'piece white'
  }

  return (
    <div className="promotion-overlay" onClick={onCancel}>
      <div className="promotion-box" onClick={(event) => event.stopPropagation()}>
        <p>{t('promoteTo')}</p>
        <div className="promotion-choices">
          <button title={t('queen')} aria-label={t('queen')} onClick={() => onChoose('Q')}>
            <span className={pieceClass}>{pieceSymbol(color + 'Q')}</span>
          </button>
          <button title={t('rook')} aria-label={t('rook')} onClick={() => onChoose('R')}>
            <span className={pieceClass}>{pieceSymbol(color + 'R')}</span>
          </button>
          <button title={t('bishop')} aria-label={t('bishop')} onClick={() => onChoose('B')}>
            <span className={pieceClass}>{pieceSymbol(color + 'B')}</span>
          </button>
          <button title={t('knight')} aria-label={t('knight')} onClick={() => onChoose('N')}>
            <span className={pieceClass}>{pieceSymbol(color + 'N')}</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default PromotionPicker
