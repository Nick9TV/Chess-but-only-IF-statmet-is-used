import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { SNIPPETS } from '../src/codeSnippets.js'
import { initialPosition, isLegalMove, makeMove } from '../src/logic/rules.js'
import {
  describeAttempt,
  describePromotion,
  describeSelection,
  describeStatus,
} from '../src/demo/codeEvents.js'

const trimLines = (text) => text.split('\n').map((line) => line.trim())

for (const [name, snippet] of Object.entries(SNIPPETS)) {
  test(`snippet "${name}" is real code from ${snippet.file}`, () => {
    const source = trimLines(readFileSync(new URL('../' + snippet.file, import.meta.url), 'utf8'))
    const code = trimLines(snippet.code)
    const found = source.some((_, start) => code.every((line, i) => source[start + i] === line))
    assert.ok(found, `snippet "${name}" no longer matches ${snippet.file} — update src/codeSnippets.js`)
  })

  test(`snippet "${name}" is 3–15 lines and its highlight lines exist`, () => {
    const count = snippet.code.split('\n').length
    assert.ok(count >= 3 && count <= 15, `${name} has ${count} lines`)
    for (const [lineName, line] of Object.entries(snippet.lines)) {
      assert.ok(line >= 0 && line < count, `${name}.${lineName} = ${line}`)
    }
  })
}

// ---------- which snippet explains which move ----------

const sq = (n) => (8 - Number(n[1])) * 8 + (n.charCodeAt(0) - 97)

function play(moves) {
  let p = initialPosition()
  for (const m of moves) {
    const [from, to] = m.split('-')
    assert.ok(isLegalMove(p, sq(from), sq(to)), m)
    p = makeMove(p, sq(from), sq(to), 'Q')
  }
  return p
}

// `title` = the Polish title; the English one must be there too.
function check(event, title, snippet, line) {
  assert.equal(event.title.pl, title)
  assert.equal(typeof event.title.en, 'string')
  assert.ok(event.title.en.length > 0)
  assert.ok(!event.title.en.includes('{'), 'placeholder left in: ' + event.title.en)
  assert.equal(event.snippet, snippet)
  assert.equal(event.line, line)
  assert.ok(SNIPPETS[event.snippet].lines[event.line] !== undefined, 'line name exists')
}

test('picking up a piece', () => {
  check(describeSelection(initialPosition(), sq('g1')), 'Sprawdzam ruchy skoczka', 'knight', 'oneRowTwoCols')
})

test('knight, pawn and bishop moves', () => {
  const p = initialPosition()
  check(describeAttempt(p, sq('g1'), sq('f3')), 'Sprawdzam ruch skoczka', 'knight', 'twoRowsOneCol')
  check(describeAttempt(p, sq('g1'), sq('g3')), 'Niedozwolony ruch skoczka', 'knight', 'notAnL')
  check(describeAttempt(p, sq('e2'), sq('e4')), 'Sprawdzam ruch pionka', 'pawnDouble', 'twoSteps')
  check(describeAttempt(p, sq('e2'), sq('e3')), 'Sprawdzam ruch pionka', 'pawnStep', 'oneStep')
  check(describeAttempt(p, sq('e2'), sq('d3')), 'Niedozwolony ruch pionka', 'pawnCapture', 'needsPiece')
  check(describeAttempt(p, sq('c1'), sq('e3')), 'Droga gońca jest zablokowana', 'path', 'blocked')
  check(describeAttempt(p, sq('a1'), sq('b3')), 'Niedozwolony ruch wieży', 'rook', 'notStraight')
})

test('pinned piece / king in check', () => {
  const p = play(['e2-e4', 'f7-f6', 'd1-h5'])
  check(describeAttempt(p, sq('a7'), sq('a6')), 'Ten ruch zostawiłby króla w szachu', 'kingSafety', 'kingInCheck')
  check(describeStatus(p), 'Szach!', 'status', 'check')
})

test('castling, en passant, promotion, mate', () => {
  const castle = play(['e2-e4', 'e7-e5', 'g1-f3', 'b8-c6', 'f1-c4', 'g8-f6'])
  check(describeAttempt(castle, sq('e1'), sq('g1')), 'Roszada krótka', 'castlingShort', 'rights')

  const ep = play(['e2-e4', 'a7-a6', 'e4-e5', 'd7-d5'])
  check(describeAttempt(ep, sq('e5'), sq('d6')), 'Bicie w przelocie', 'enPassant', 'rightSquare')

  const promo = play(['e2-e4', 'a7-a6', 'e4-e5', 'f7-f5', 'e5-f6', 'a6-a5', 'f6-g7', 'a5-a4'])
  check(describePromotion(promo, sq('g7'), sq('h8'), 'N'), 'Promocja pionka na skoczka', 'promotion', 'rank8')
  assert.equal(describePromotion(promo, sq('a1'), sq('a2'), 'Q'), null)

  check(describeStatus(play(['f2-f3', 'e7-e5', 'g2-g4', 'd8-h4'])), 'Mat! Wygrywają czarne', 'status', 'checkmate')
  assert.equal(describeStatus(initialPosition()), null)
})

test('code titles in English', () => {
  const p = initialPosition()
  assert.equal(describeSelection(p, sq('g1')).title.en, 'Checking knight moves')
  assert.equal(describeAttempt(p, sq('g1'), sq('f3')).title.en, 'Checking knight move')
  assert.equal(describeAttempt(p, sq('c1'), sq('e3')).title.en, "The bishop's path is blocked")
  const mate = play(['f2-f3', 'e7-e5', 'g2-g4', 'd8-h4'])
  assert.equal(describeStatus(mate).title.en, 'Checkmate! Black wins')
  const promo = play(['e2-e4', 'a7-a6', 'e4-e5', 'f7-f5', 'e5-f6', 'a6-a5', 'f6-g7', 'a5-a4'])
  assert.deepEqual(describePromotion(promo, sq('g7'), sq('h8'), 'R').title, {
    pl: 'Promocja pionka na wieżę',
    en: 'Pawn promotion to rook',
  })
})
