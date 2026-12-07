// All the words of the game, in Polish and English, in one place.
// The language comes from the address: ?lang=pl or ?lang=en (anything else = Polish).

// ---------- what the player sees ----------

const UI = {
  pl: {
    gameTitle: 'Szachy, ale tylko z instrukcją IF',
    newGame: 'Nowa gra',
    bot: 'Bot',
    botInfo: 'Zagraj z komputerem',
    friend: 'Kolega',
    friendInfo: 'Dwóch graczy na jednym ekranie',
    chooseDifficulty: 'Wybierz poziom',
    easy: 'Łatwy',
    medium: 'Średni',
    hard: 'Trudny',
    back: '← Wstecz',
    white: 'Białe',
    black: 'Czarne',
    you: 'Ty',
    yourMove: 'Twój ruch',
    toMove: 'na ruchu',
    thinking: 'myśli…',
    check: 'Szach!',
    checkThinking: 'Szach! myśli…',
    undo: 'Cofnij',
    moves: 'Ruchy',
    noMoves: 'Brak ruchów',
    promoteTo: 'Promuj na:',
    queen: 'Hetman',
    rook: 'Wieża',
    bishop: 'Goniec',
    knight: 'Skoczek',
    rematch: 'Rewanż',
    showBoard: 'Pokaż planszę',
    whiteWins: 'Wygrywają białe',
    blackWins: 'Wygrywają czarne',
    byCheckmate: 'szach-mat',
    youWon: 'Wygrana!',
    youMated: 'Dajesz mata: {name}',
    botWins: '{name} wygrywa',
    draw: 'Remis',
    byStalemate: 'pat',
    statusToMove: '{color}: ruch',
    statusThinking: '{name} myśli',
    statusCheck: ', szach',
  },
  en: {
    gameTitle: 'Chess but only IF statement is used',
    newGame: 'New game',
    bot: 'Bot',
    botInfo: 'Play against the computer',
    friend: 'Friend',
    friendInfo: 'Two players on one screen',
    chooseDifficulty: 'Choose difficulty',
    easy: 'Easy',
    medium: 'Medium',
    hard: 'Hard',
    back: '← Back',
    white: 'White',
    black: 'Black',
    you: 'You',
    yourMove: 'Your move',
    toMove: 'to move',
    thinking: 'thinking…',
    check: 'Check!',
    checkThinking: 'Check! thinking…',
    undo: 'Undo',
    moves: 'Moves',
    noMoves: 'No moves yet',
    promoteTo: 'Promote to:',
    queen: 'Queen',
    rook: 'Rook',
    bishop: 'Bishop',
    knight: 'Knight',
    rematch: 'Rematch',
    showBoard: 'Show the board',
    whiteWins: 'White wins',
    blackWins: 'Black wins',
    byCheckmate: 'by checkmate',
    youWon: 'You won!',
    youMated: 'You checkmated {name}',
    botWins: '{name} wins',
    draw: 'Draw',
    byStalemate: 'by stalemate',
    statusToMove: '{color} to move',
    statusThinking: '{name} is thinking',
    statusCheck: ', check',
  },
}

// ---------- titles of the code preview (sent in both languages at once) ----------

const CODE = {
  pl: {
    checkingMoves: 'Sprawdzam ruchy {piece}',
    checkingMove: 'Sprawdzam ruch {piece}',
    illegalMove: 'Niedozwolony ruch {piece}',
    pathBlocked: 'Droga {piece} jest zablokowana',
    kingInCheck: 'Ten ruch zostawiłby króla w szachu',
    castleShort: 'Roszada krótka',
    castleLong: 'Roszada długa',
    enPassant: 'Bicie w przelocie',
    promotion: 'Promocja pionka na {piece}',
    check: 'Szach!',
    checkmate: 'Mat! Wygrywają {color}',
    stalemate: 'Pat — remis',
    botRandom: '{name} gra losowy ruch',
    botMate: '{name} widzi mata!',
    botSearch: '{name} sprawdza {count} naprzód',
  },
  en: {
    checkingMoves: 'Checking {piece} moves',
    checkingMove: 'Checking {piece} move',
    illegalMove: 'Illegal {piece} move',
    pathBlocked: "The {piece}'s path is blocked",
    kingInCheck: 'This move would leave the king in check',
    castleShort: 'Kingside castling',
    castleLong: 'Queenside castling',
    enPassant: 'En passant',
    promotion: 'Pawn promotion to {piece}',
    check: 'Check!',
    checkmate: 'Checkmate! {color} wins',
    stalemate: 'Stalemate — draw',
    botRandom: '{name} plays a random move',
    botMate: '{name} sees a checkmate!',
    botSearch: '{name} looks {count} ahead',
  },
}

// Piece names as the code titles need them.
// Polish: "ruch skoczka" (whose move) and "promocja na skoczka" (into what).
const PIECES = {
  pl: {
    whose: { P: 'pionka', N: 'skoczka', B: 'gońca', R: 'wieży', Q: 'hetmana', K: 'króla' },
    into: { P: 'pionka', N: 'skoczka', B: 'gońca', R: 'wieżę', Q: 'hetmana', K: 'króla' },
  },
  en: {
    whose: { P: 'pawn', N: 'knight', B: 'bishop', R: 'rook', Q: 'queen', K: 'king' },
    into: { P: 'pawn', N: 'knight', B: 'bishop', R: 'rook', Q: 'queen', K: 'king' },
  },
}

// ---------- which language ----------

function readLanguage() {
  if (typeof location === 'undefined') {
    return 'pl' // not in a browser (tests)
  }
  const lang = new URLSearchParams(location.search).get('lang')
  if (lang === 'en') {
    return 'en'
  }
  return 'pl'
}

export const LANG = readLanguage()

// ---------- filling in {placeholders} ----------

function fillKeys(text, values, keys, i) {
  if (i === keys.length) {
    return text
  }
  const filled = text.replace('{' + keys[i] + '}', values[keys[i]])
  return fillKeys(filled, values, keys, i + 1)
}

function fill(text, values) {
  if (values === undefined) {
    return text
  }
  return fillKeys(text, values, Object.keys(values), 0)
}

// A text for the player, in the page's language: t('undo'), t('botWins', { name: 'Bot 500' }).
export function t(key, values) {
  return fill(UI[LANG][key], values)
}

// A code-preview title in both languages: { pl: '…', en: '…' }.
// `values` gives each language its own words: { pl: { piece: 'skoczka' }, en: { piece: 'knight' } }.
export function bothLanguages(key, values) {
  let pl = undefined
  let en = undefined
  if (values !== undefined) {
    pl = values.pl
    en = values.en
  }
  return { pl: fill(CODE.pl[key], pl), en: fill(CODE.en[key], en) }
}

// A piece name in both languages, e.g. pieceWords('N', 'whose') = { pl: 'skoczka', en: 'knight' }.
export function pieceWords(type, form) {
  return { pl: PIECES.pl[form][type], en: PIECES.en[form][type] }
}

// ---------- chess notation ----------

// Polish notation uses other piece letters: S = skoczek, G = goniec, W = wieża, H = hetman.
function polishLetter(letter) {
  if (letter === 'N') { return 'S' }
  if (letter === 'B') { return 'G' }
  if (letter === 'R') { return 'W' }
  if (letter === 'Q') { return 'H' }
  return letter
}

function translateLetters(text, i, result) {
  if (i === text.length) {
    return result
  }
  return translateLetters(text, i + 1, result + polishLetter(text[i]))
}

// "Nf3" stays "Nf3" in English and becomes "Sf3" in Polish.
export function showMove(text) {
  if (LANG === 'pl') {
    return translateLetters(text, 0, '')
  }
  return text
}

// For tests: every key must exist in both languages.
export const TEXT_TABLES = { UI, CODE, PIECES }
