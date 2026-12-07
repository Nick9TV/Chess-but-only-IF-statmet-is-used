# Chess-but-only-IF-statmet-is-used

A web chess game written in React where every decision in the game logic is made with plain `if` statements. :)

## The rule

The only control flow allowed is `if` / `else`. That means:

- no `for`, `while` or `do...while` loops
- no `switch`
- no ternary operator `? :`
- no `&&`, `||` or `??` (nest your ifs instead)
- no hidden loops like `.map()`, `.forEach()`, `.filter()` and friends

When something needs repeating, recursion and an `if` for the stop condition do the job.

The rule is enforced by ESLint (see `eslint.config.js`). Run `npm run lint` and it will
complain loudly about anything that isn't an `if`.

The rule applies to the game itself (`src/`). The tests in `tests/` are allowed to use
normal JavaScript, since they only check that the if-only code works.

## Tech stack

- [React](https://react.dev)
- [Vite](https://vite.dev)

## Getting started

```bash
npm install
npm run dev
```

Then open the address Vite prints (usually http://localhost:5173).

## Scripts

| Command           | What it does                          |
| ----------------- | ------------------------------------- |
| `npm run dev`     | Start the dev server                  |
| `npm run build`   | Build for production into `dist/`     |
| `npm run preview` | Preview the production build locally  |
| `npm run lint`    | Check that only `if` statements are used |
| `npm test`        | Run the chess rules tests             |

## Embedding on a website

`npm run build` creates a self-contained `dist/` folder: all paths are relative
(`base: './'`), and the chess piece font ships inside it, so there are no CDNs or
Google Fonts. Copy the contents of `dist/` to any folder on your server, for example
`/demos/szachy/`, and embed it:

```html
<iframe src="/demos/szachy/?lang=pl" style="width: 100%; height: 600px; border: 0"></iframe>
```

### Language

Add `?lang=pl` or `?lang=en` to the address. Anything else (or nothing) means Polish.
Every text of the game lives in one file, `src/i18n.js`, in both languages. Polish also
gets Polish chess notation in the move list (S = skoczek, G = goniec, W = wieża, H = hetman).

The game fills the whole frame and works from 320 px wide. In wide frames the move list
sits next to the board, in narrow ones it is a single line under the board.

### Live code preview

When the game runs inside a frame, it tells the parent page which `if` just made a
decision (checking a piece move, check, mate, castling, en passant, promotion...):

```js
window.addEventListener('message', (event) => {
  const data = event.data
  if (data && data.source === 'mikotech-demo' && data.type === 'code') {
    // data.title – short description in both languages, whatever the game's language:
    //              { pl: "Sprawdzam ruch skoczka", en: "Checking knight move" }
    // data.code  – the real code fragment that ran (3–15 lines)
    // data.line  – which line of `code` to highlight (counted from 0)
  }
})
```

Opened on its own (not in a frame), the game sends nothing.

- `src/codeSnippets.js` holds the code fragments, copied word for word from `src/logic/` and `src/bot/`.
- `src/demo/codeEvents.js` decides which fragment and line explain each move
  (bot moves too: "Bot 2000 sprawdza 5 posunięć naprzód", "Bot 500 gra losowy ruch").
- `npm test` fails if a fragment no longer matches the real code, so after changing the
  game logic, update `src/codeSnippets.js` too.

## Features

- Full chess rules: every piece moves correctly
- Check, checkmate and stalemate
- Castling (both sides), en passant and pawn promotion (pick queen, rook, bishop or knight)
- Possible moves shown as dots when you select a piece
- Move history in standard chess notation (`e4`, `Nf3`, `O-O`, `exd6`, `Qh4#`)
- Undo and New game buttons
- A simple New game menu: Bot (then Easy / Medium / Hard) or Friend on the same screen
- Player bars above and below the board, and a result box with Rematch

## Bots

| Difficulty      | How it plays |
| --------------- | ------------ |
| Easy (Bot 500)  | Looks one move ahead with a lot of random "noise", and almost half the time just plays any legal move. Hangs pieces like a beginner. |
| Medium (Bot 1500) | Looks 3 half-moves ahead (its move, yours, its move) and finishes all captures before judging a position, with a little noise. |
| Hard (Bot 2000) | Thinks up to 2.5 s, looking deeper and deeper (usually 5–6 half-moves), finishes all captures, almost no noise. |

You play White against the bots.

The numbers are rough club-player strengths, not official ratings.

The bot engine lives in `src/bot/` and follows the same rule as the rest of the game:
only `if` statements and recursion. It has its own fast move generator (checked with the
standard "perft" move counts in `tests/bot.test.js`), judges positions by material and
piece-square tables, and searches with alpha-beta. It runs in a Web Worker, so the page
never freezes while a bot thinks.

Not included: draw by threefold repetition, the 50-move rule and insufficient material.

## Stats

- `if` statements in the game: **422**
- loops, `switch`es and ternaries: **0**
