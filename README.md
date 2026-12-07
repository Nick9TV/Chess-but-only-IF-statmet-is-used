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

## Status

Work in progress: right now this is an empty React skeleton. The chess game comes next.
