// オセロ（リバーシ）コアロジック（意図的にいくつかの穴を残しています）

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
  return row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE;
}

function getOpponent(player) {
  return player === BLACK ? WHITE : BLACK;
}

// 穴1: 横・縦（4方向）しか見ておらず、斜め4方向（[-1,-1], [-1,1], [1,-1], [1,1]）が抜けています
const DIRECTIONS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

function getFlippableDiscs(board, row, col, player) {
  if (!isInsideBoard(row, col) || board[row][col] !== EMPTY) {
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

// 穴2・穴3:
// - flippable が空（置けないマス）でもそのまま石を置いてしまう
// - 次の手番に合法手がない場合のパス処理がない
// - ゲーム終了・勝敗判定（isGameOver / winner）を返していない
function applyMove(state, row, col) {
  const nextBoard = state.board.map((r) => [...r]);
  const flippable = getFlippableDiscs(nextBoard, row, col, state.currentPlayer);

  nextBoard[row][col] = state.currentPlayer;
  for (const [r, c] of flippable) {
    nextBoard[r][c] = state.currentPlayer;
  }

  return {
    ...state,
    board: nextBoard,
    currentPlayer: getOpponent(state.currentPlayer),
    lastAction: `Placed disc at (${row}, ${col})`,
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

// 穴4: 盤面だけ作り直しており、currentPlayer や isGameOver / winner / lastAction が初期化されない
function resetGameState(state) {
  return {
    ...state,
    board: createInitialBoard(),
  };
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
