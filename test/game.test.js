const test = require("node:test");
const assert = require("node:assert/strict");
const {
  EMPTY,
  BLACK,
  WHITE,
  createGameState,
  getFlippableDiscs,
  getValidMoves,
  applyMove,
  resetGameState,
  countDiscs,
} = require("../src/game.js");

function stateWithBoard(board, currentPlayer = BLACK) {
  return {
    ...createGameState(),
    board,
    currentPlayer,
  };
}

test("初期盤面では黒が先手で4つの合法手を持つ", () => {
  const state = createGameState();
  assert.equal(state.currentPlayer, BLACK);
  assert.deepEqual(countDiscs(state.board), { black: 2, white: 2 });
  assert.equal(getValidMoves(state.board, BLACK).length, 4);
  assert.equal(getValidMoves(state.board, WHITE).length, 4);
});

test("初期状態から (2, 3) に黒を置くと (3, 3) の白が反転して白の手番になる", () => {
  const initial = createGameState();
  const next = applyMove(initial, 2, 3);
  assert.equal(next.board[2][3], BLACK);
  assert.equal(next.board[3][3], BLACK);
  assert.equal(next.currentPlayer, WHITE);
  assert.equal(initial.board[2][3], EMPTY);
  assert.equal(initial.board[3][3], WHITE);
});

test("斜めを含む8方向の相手石をすべて反転する", () => {
  const board = Array.from({ length: 8 }, () => Array(8).fill(EMPTY));
  const directions = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
    [-1, -1],
    [-1, 1],
    [1, -1],
    [1, 1],
  ];

  for (const [dRow, dCol] of directions) {
    board[3 + dRow][3 + dCol] = WHITE;
    board[3 + 2 * dRow][3 + 2 * dCol] = BLACK;
  }

  assert.equal(getFlippableDiscs(board, 3, 3, BLACK).length, 8);
  const next = applyMove(stateWithBoard(board), 3, 3);
  for (const [dRow, dCol] of directions) {
    assert.equal(next.board[3 + dRow][3 + dCol], BLACK);
  }
});

test("相手石の先に自分の石がなければ反転せず、合法手にならない", () => {
  const board = Array.from({ length: 8 }, () => Array(8).fill(EMPTY));
  board[2][3] = WHITE;
  assert.deepEqual(getFlippableDiscs(board, 1, 3, BLACK), []);
  assert.equal(
    getValidMoves(board, BLACK).some(({ row, col }) => row === 1 && col === 3),
    false
  );
});

test("不正な着手では盤面・手番を含む状態を変更しない", () => {
  const state = createGameState();
  for (const [row, col] of [[0, 0], [3, 3], [-1, 3], [8, 8], [2.5, 3]]) {
    assert.equal(applyMove(state, row, col), state);
  }
});

test("相手に合法手がなければ自動パスして着手した側の手番を維持する", () => {
  const board = Array.from({ length: 8 }, () => Array(8).fill(BLACK));
  board[0][0] = EMPTY;
  board[0][1] = WHITE;
  board[7][7] = EMPTY;
  board[7][6] = WHITE;

  const next = applyMove(stateWithBoard(board), 0, 0);
  assert.equal(next.isGameOver, false);
  assert.equal(next.currentPlayer, BLACK);
  assert.equal(getValidMoves(next.board, WHITE).length, 0);
  assert.equal(getValidMoves(next.board, BLACK).length, 1);
  assert.match(next.lastAction, /no legal moves/);
});

test("両者に合法手がない場合は石数で勝者を決めて終局する", () => {
  const board = Array.from({ length: 8 }, () => Array(8).fill(BLACK));
  board[0][0] = EMPTY;
  board[0][1] = WHITE;

  const next = applyMove(stateWithBoard(board), 0, 0);
  assert.equal(next.isGameOver, true);
  assert.equal(next.winner, BLACK);
  assert.deepEqual(countDiscs(next.board), { black: 64, white: 0 });
});

test("終局時に同数なら引き分けとして winner を null にする", () => {
  const board = Array.from({ length: 8 }, () => Array(8).fill(WHITE));
  board[0][0] = EMPTY;
  board[0][2] = BLACK;
  let blackDiscs = 1;
  for (let row = 0; row < 8 && blackDiscs < 30; row++) {
    for (let col = 0; col < 8 && blackDiscs < 30; col++) {
      if (row === 0 && col <= 2) continue;
      board[row][col] = BLACK;
      blackDiscs++;
    }
  }

  const next = applyMove(stateWithBoard(board), 0, 0);
  assert.equal(next.isGameOver, true);
  assert.equal(next.winner, null);
  assert.deepEqual(countDiscs(next.board), { black: 32, white: 32 });
});

test("終局後の着手を拒否する", () => {
  const state = createGameState();
  state.isGameOver = true;
  assert.equal(applyMove(state, 2, 3), state);
});

test("リセット後に手番・終局情報・直近アクションも初期化される", () => {
  const state = createGameState();
  state.currentPlayer = WHITE;
  state.isGameOver = true;
  state.winner = BLACK;
  state.lastAction = "Game over";

  const reset = resetGameState(state);
  assert.deepEqual(reset, createGameState());
  assert.deepEqual(countDiscs(reset.board), { black: 2, white: 2 });
});
