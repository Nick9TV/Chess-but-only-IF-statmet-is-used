import { test } from 'node:test'
import assert from 'node:assert/strict'
import { LANG, TEXT_TABLES, bothLanguages, showMove, t } from '../src/i18n.js'

const keys = (obj) => Object.keys(obj).sort()

test('every text exists in Polish and English', () => {
  assert.deepEqual(keys(TEXT_TABLES.UI.pl), keys(TEXT_TABLES.UI.en))
  assert.deepEqual(keys(TEXT_TABLES.CODE.pl), keys(TEXT_TABLES.CODE.en))
  for (const lang of ['pl', 'en']) {
    for (const form of ['whose', 'into']) {
      assert.deepEqual(keys(TEXT_TABLES.PIECES[lang][form]), ['B', 'K', 'N', 'P', 'Q', 'R'])
    }
  }
})

test('placeholders are the same in both languages', () => {
  const holes = (text) => (text.match(/\{\w+\}/g) || []).sort()
  for (const table of [TEXT_TABLES.UI, TEXT_TABLES.CODE]) {
    for (const key of Object.keys(table.pl)) {
      assert.deepEqual(holes(table.pl[key]), holes(table.en[key]), key)
    }
  }
})

test('outside a browser the language is Polish', () => {
  assert.equal(LANG, 'pl')
  assert.equal(t('undo'), 'Cofnij')
  assert.equal(t('botWins', { name: 'Bot 500' }), 'Bot 500 wygrywa')
})

test('code titles come in both languages', () => {
  assert.deepEqual(bothLanguages('enPassant'), { pl: 'Bicie w przelocie', en: 'En passant' })
})

test('Polish notation uses S, G, W, H', () => {
  assert.equal(showMove('Nf3'), 'Sf3')
  assert.equal(showMove('Bxc6+'), 'Gxc6+')
  assert.equal(showMove('Qh4#'), 'Hh4#')
  assert.equal(showMove('exd8=R'), 'exd8=W')
  assert.equal(showMove('O-O'), 'O-O')
  assert.equal(showMove('Kf1'), 'Kf1')
})
