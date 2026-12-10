// オセロ（リバーシ）コアロジック

const BOARD_SIZE = 8;
const EMPTY = 0;
const BLACK = 1; // 先手（黒）
const WHITE = 2; // 後手（白）

function createInitialBoard() {
  const board = Array.from({ length: BOARD_SIZE }, () =>
    Array(BOARD_SIZE).fill(EMPTY)
  );
  const mid = BOARD_SIZE / 2;
  board[mid - 1][mid - 1] = WHITE;
  board[mid - 1][mid] = BLACK;
  board[mid][mid - 1] = BLACK;
  board[mid][mid] = WHITE;
  return board;
}

function isInsideBoard(row, col) {
  return (
    Number.isInteger(row) &&
    Number.isInteger(col) &&
    row >= 0 &&
    row < BOARD_SIZE &&
    col >= 0 &&
    col < BOARD_SIZE
  );
}

function getOpponent(player) {
  if (player === BLACK) return WHITE;
  if (player === WHITE) return BLACK;
  return null;
}

const DIRECTIONS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
  [-1, -1],
  [-1, 1],
  [1, -1],
  [1, 1],
];

function getFlippableDiscs(board, row, col, player) {
  if (
    !Array.isArray(board) ||
    !isInsideBoard(row, col) ||
    getOpponent(player) === null ||
    !Array.isArray(board[row]) ||
    board[row][col] !== EMPTY
  ) {
    return [];
  }

  const opponent = getOpponent(player);
  const flippable = [];

  for (const [dRow, dCol] of DIRECTIONS) {
    let r = row + dRow;
    let c = col + dCol;
    const line = [];

    while (isInsideBoard(r, c) && board[r][c] === opponent) {
      line.push([r, c]);
      r += dRow;
      c += dCol;
    }

    if (line.length > 0 && isInsideBoard(r, c) && board[r][c] === player) {
      flippable.push(...line);
    }
  }

  return flippable;
}

function getValidMoves(board, player) {
  if (!Array.isArray(board) || getOpponent(player) === null) return [];

  const moves = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (getFlippableDiscs(board, r, c, player).length > 0) {
        moves.push({ row: r, col: c });
      }
    }
  }
  return moves;
}

function countDiscs(board) {
  let black = 0;
  let white = 0;
  for (const row of board) {
    for (const cell of row) {
      if (cell === BLACK) black++;
      else if (cell === WHITE) white++;
    }
  }
  return { black, white };
}

function applyMove(state, row, col) {
  if (!state || state.isGameOver || !state.board) return state;

  const player = state.currentPlayer;
  const flippable = getFlippableDiscs(state.board, row, col, player);
  if (flippable.length === 0) return state;

  const nextBoard = state.board.map((r) => [...r]);
  nextBoard[row][col] = state.currentPlayer;
  for (const [r, c] of flippable) {
    nextBoard[r][c] = state.currentPlayer;
  }

  const opponent = getOpponent(player);
  const moveDescription = `Placed disc at (${row}, ${col})`;
  const nextState = {
    ...state,
    board: nextBoard,
    currentPlayer: opponent,
    lastAction: moveDescription,
  };

  if (getValidMoves(nextBoard, opponent).length > 0) return nextState;

  if (getValidMoves(nextBoard, player).length > 0) {
    return {
      ...nextState,
      currentPlayer: player,
      lastAction: `${moveDescription}. ${opponent === BLACK ? "Black" : "White"} has no legal moves; ${player === BLACK ? "Black" : "White"} plays again.`,
    };
  }

  const { black, white } = countDiscs(nextBoard);
  const winner = black > white ? BLACK : white > black ? WHITE : null;
  return {
    ...nextState,
    isGameOver: true,
    winner,
    lastAction: winner === null
      ? "Game over. The game is a draw."
      : `Game over. ${winner === BLACK ? "Black" : "White"} wins.`,
  };
}

function createGameState() {
  return {
    board: createInitialBoard(),
    currentPlayer: BLACK,
    isGameOver: false,
    winner: null,
    lastAction: "Game started",
  };
}

function resetGameState() {
  return createGameState();
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    BOARD_SIZE,
    EMPTY,
    BLACK,
    WHITE,
    createInitialBoard,
    getFlippableDiscs,
    getValidMoves,
    countDiscs,
    applyMove,
    createGameState,
    resetGameState,
  };
}

if (typeof window !== "undefined") {
  window.OthelloGame = {
    BOARD_SIZE,
    EMPTY,
    BLACK,
    WHITE,
    createInitialBoard,
    getFlippableDiscs,
    getValidMoves,
    countDiscs,
    applyMove,
    createGameState,
    resetGameState,
  };
}
