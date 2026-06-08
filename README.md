# Tic-Tac-Toe

A browser-based tic-tac-toe game built with vanilla HTML, CSS, and JavaScript — no
frameworks and no build step. Open `index.html` in a browser to play.

## Features

- **Two-player local** — two humans alternate turns on the same screen.
- **Vs computer** — play as X against an AI that moves as O.
- **Difficulty toggle** (vs-computer only):
  - **Easy** — the computer plays a random open cell, so it's beatable.
  - **Hard** — an unbeatable minimax AI; the best you can do is draw.
- **Scoreboard** (vs-computer only) — tracks You / Draws / Computer across a series.
- **Reset** — starts a new game while keeping the running score.

## Files

| File | Responsibility |
|------|----------------|
| `index.html` | Markup: mode toggle, difficulty toggle, scoreboard, status line, 3×3 board, reset button. |
| `style.css`  | Dark-themed card layout, CSS-grid board, X/O colors, win highlight, show/hide rules. |
| `script.js`  | All game logic: state, rendering, win detection, the AI, and event wiring. |

## How it works

### State
The game is driven by a few module-level variables in `script.js`:

- `board` — an array of 9 strings (`'X'`, `'O'`, or `''`) representing the grid.
- `currentPlayer` — `'X'` or `'O'`.
- `gameOver` — true once someone wins or the board fills.
- `mode` — `'2p'` or `'cpu'`.
- `difficulty` — `'easy'` or `'hard'` (used only in cpu mode).
- `scores` — `{ you, draws, cpu }` tallies.
- `scored` — a guard flag so a finished game is only counted once.

### Turn flow
1. A click on a cell fires `handleCellClick`, which ignores the click if the cell is
   filled, the game is over, or it isn't the human's turn in cpu mode.
2. The mark is placed, the board re-renders, and `endIfOver` checks for a win or draw.
3. If the game continues, `currentPlayer` flips. In cpu mode, when it becomes the
   computer's turn the board locks briefly and `computerMove` runs after a short delay.

### Win detection
`getWinner(board)` checks the 8 winning lines (3 rows, 3 columns, 2 diagonals) and
returns the winning mark plus the winning cell indices (used to highlight them).
`isDraw(board)` is true when every cell is filled and there's no winner.

### The AI
`computerMove` chooses a cell based on difficulty:

- **Easy** → `randomMove` picks uniformly among empty cells.
- **Hard** → `bestMove` runs **minimax**: it simulates every possible continuation,
  scoring a computer win as positive and a human win as negative, with a depth term so
  it prefers faster wins and slower losses. Because it explores the full game tree, it
  never loses.

### Scoring
When a cpu-mode game ends, `recordResult` increments the appropriate tally (guarded by
`scored` so it can't double-count) and re-renders the scoreboard. **Reset** starts a new
game but preserves the score; **switching mode or difficulty** clears it, since you're
effectively facing a different opponent.

## Running it

Open the file directly, or serve it locally:

```bash
cd claude_demo
python3 -m http.server 8000
# then visit http://localhost:8000
```
