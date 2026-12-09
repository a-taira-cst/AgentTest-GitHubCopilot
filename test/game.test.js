const test = require("node:test");
const assert = require("node:assert/strict");
const {
  BLACK,
  WHITE,
  createGameState,
  getValidMoves,
  applyMove,
  resetGameState,
  countDiscs,
} = require("../src/game.js");

test("初期盤面では黒が先手で4つの合法手を持つ", () => {
  const state = createGameState();
  assert.equal(state.currentPlayer, BLACK);
  assert.deepEqual(countDiscs(state.board), { black: 2, white: 2 });
  assert.equal(getValidMoves(state.board, BLACK).length, 4);
});

test("初期状態から (2, 3) に黒を置くと (3, 3) の白が反転して白の手番になる", () => {
  const initial = createGameState();
  const next = applyMove(initial, 2, 3);
  assert.equal(next.board[2][3], BLACK);
  assert.equal(next.board[3][3], BLACK);
  assert.equal(next.currentPlayer, WHITE);
});

// 穴: 斜め反転・不正な着手・パス・勝敗判定・リセットのテストがまだありません
test("リセット後に初期盤面へ戻る", () => {
  const initial = createGameState();
  const moved = applyMove(initial, 2, 3);
  const reset = resetGameState(moved);
  assert.deepEqual(countDiscs(reset.board), { black: 2, white: 2 });
});
