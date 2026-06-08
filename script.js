// --- Elements ---
const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');
const resetBtn = document.getElementById('reset');
const cells = [...boardEl.querySelectorAll('.cell')];
const modeBtns = [...document.querySelectorAll('.mode-btn')];
const scoreboardEl = document.getElementById('scoreboard');
const difficultyEl = document.getElementById('difficulty');
const difficultyBtns = [...difficultyEl.querySelectorAll('.mode-btn')];
const scoreEls = {
  you: document.getElementById('score-you'),
  draws: document.getElementById('score-draws'),
  cpu: document.getElementById('score-cpu'),
};

// --- State ---
let board, currentPlayer, gameOver, mode, difficulty;
let scores = { you: 0, draws: 0, cpu: 0 };
let scored; // guards against double-counting a finished game
const HUMAN = 'X';
const CPU = 'O';

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
  [0, 4, 8], [2, 4, 6],            // diagonals
];

// --- Win / draw detection ---
// Returns { winner, line } or null. winner is 'X'/'O', line is the winning indices.
function getWinner(b) {
  for (const line of LINES) {
    const [a, c, d] = line;
    if (b[a] && b[a] === b[c] && b[a] === b[d]) {
      return { winner: b[a], line };
    }
  }
  return null;
}

function isDraw(b) {
  return b.every(Boolean) && !getWinner(b);
}

// --- Rendering ---
function render() {
  cells.forEach((cell, i) => {
    cell.textContent = board[i] || '';
    cell.classList.toggle('x', board[i] === 'X');
    cell.classList.toggle('o', board[i] === 'O');
    cell.classList.remove('win');
    cell.disabled = Boolean(board[i]) || gameOver;
  });
}

function setStatus(text) {
  statusEl.textContent = text;
}

function highlightWin(line) {
  line.forEach(i => cells[i].classList.add('win'));
}

// --- Game flow ---
function endIfOver() {
  const result = getWinner(board);
  if (result) {
    gameOver = true;
    render();
    highlightWin(result.line);
    setStatus(`${result.winner} wins!`);
    recordResult(result.winner);
    return true;
  }
  if (isDraw(board)) {
    gameOver = true;
    render();
    setStatus('Draw!');
    recordResult(null);
    return true;
  }
  return false;
}

// Tally the result of a finished vs-computer game (once).
function recordResult(winner) {
  if (mode !== 'cpu' || scored) return;
  scored = true;
  if (winner === HUMAN) scores.you++;
  else if (winner === CPU) scores.cpu++;
  else scores.draws++;
  renderScores();
}

function renderScores() {
  scoreEls.you.textContent = scores.you;
  scoreEls.draws.textContent = scores.draws;
  scoreEls.cpu.textContent = scores.cpu;
}

function place(index, player) {
  board[index] = player;
}

function handleCellClick(e) {
  const index = Number(e.currentTarget.dataset.index);
  if (gameOver || board[index]) return;
  if (mode === 'cpu' && currentPlayer !== HUMAN) return;

  place(index, currentPlayer);
  render();
  if (endIfOver()) return;

  currentPlayer = currentPlayer === 'X' ? 'O' : 'X';

  if (mode === 'cpu' && currentPlayer === CPU) {
    setStatus('Computer thinking…');
    boardEl.classList.add('locked');
    cells.forEach(c => (c.disabled = true));
    setTimeout(computerMove, 300);
  } else {
    setStatus(`${currentPlayer}'s turn`);
  }
}

function computerMove() {
  boardEl.classList.remove('locked');
  const index = difficulty === 'easy' ? randomMove(board) : bestMove(board);
  place(index, CPU);
  render();
  if (endIfOver()) return;
  currentPlayer = HUMAN;
  setStatus(`${currentPlayer}'s turn`);
}

// --- Easy AI: pick a random empty cell ---
function randomMove(b) {
  const open = b.map((v, i) => (v ? null : i)).filter(i => i !== null);
  return open[Math.floor(Math.random() * open.length)];
}

// --- Unbeatable AI (minimax) ---
// CPU ('O') maximizes; HUMAN ('X') minimizes. Depth makes it prefer faster wins.
function bestMove(b) {
  let bestScore = -Infinity;
  let move = -1;
  for (let i = 0; i < 9; i++) {
    if (!b[i]) {
      b[i] = CPU;
      const score = minimax(b, 0, false);
      b[i] = '';
      if (score > bestScore) {
        bestScore = score;
        move = i;
      }
    }
  }
  return move;
}

function minimax(b, depth, isMaximizing) {
  const result = getWinner(b);
  if (result) return result.winner === CPU ? 10 - depth : depth - 10;
  if (b.every(Boolean)) return 0;

  if (isMaximizing) {
    let best = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (!b[i]) {
        b[i] = CPU;
        best = Math.max(best, minimax(b, depth + 1, false));
        b[i] = '';
      }
    }
    return best;
  } else {
    let best = Infinity;
    for (let i = 0; i < 9; i++) {
      if (!b[i]) {
        b[i] = HUMAN;
        best = Math.min(best, minimax(b, depth + 1, true));
        b[i] = '';
      }
    }
    return best;
  }
}

// --- Reset / mode ---
function reset() {
  board = Array(9).fill('');
  currentPlayer = 'X';
  gameOver = false;
  scored = false;
  boardEl.classList.remove('locked');
  render();
  setStatus("X's turn");
}

function setMode(newMode) {
  mode = newMode;
  modeBtns.forEach(btn => btn.classList.toggle('active', btn.dataset.mode === mode));
  scoreboardEl.hidden = mode !== 'cpu';
  difficultyEl.hidden = mode !== 'cpu';
  scores = { you: 0, draws: 0, cpu: 0 };
  renderScores();
  reset();
}

function setDifficulty(newDifficulty) {
  difficulty = newDifficulty;
  difficultyBtns.forEach(btn =>
    btn.classList.toggle('active', btn.dataset.difficulty === difficulty)
  );
  scores = { you: 0, draws: 0, cpu: 0 };
  renderScores();
  reset();
}

// --- Wiring ---
cells.forEach(cell => cell.addEventListener('click', handleCellClick));
resetBtn.addEventListener('click', reset);
modeBtns.forEach(btn => btn.addEventListener('click', () => setMode(btn.dataset.mode)));
difficultyBtns.forEach(btn =>
  btn.addEventListener('click', () => setDifficulty(btn.dataset.difficulty))
);

difficulty = 'easy';
setMode('2p');
