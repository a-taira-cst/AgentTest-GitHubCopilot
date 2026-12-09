// 簡易UI描画（意図的にパス通知や勝敗表示・合法手ハイライトが簡素／未完全です）

(function () {
  if (typeof document === "undefined" || !window.OthelloGame) return;

  const {
    BOARD_SIZE,
    BLACK,
    WHITE,
    createGameState,
    applyMove,
    resetGameState,
    countDiscs,
  } = window.OthelloGame;

  let state = createGameState();

  const boardEl = document.getElementById("board");
  const scoreEl = document.getElementById("score");
  const turnEl = document.getElementById("turn");
  const messageEl = document.getElementById("message");
  const resetBtn = document.getElementById("reset-btn");

  if (!boardEl) return;

  function render() {
    boardEl.innerHTML = "";
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "cell";
        btn.dataset.row = String(r);
        btn.dataset.col = String(c);

        const val = state.board[r][c];
        if (val === BLACK || val === WHITE) {
          const disc = document.createElement("span");
          disc.className = `disc ${val === BLACK ? "black" : "white"}`;
          btn.appendChild(disc);
        }

        btn.addEventListener("click", () => {
          state = applyMove(state, r, c);
          render();
        });

        boardEl.appendChild(btn);
      }
    }

    const { black, white } = countDiscs(state.board);
    scoreEl.textContent = `黒: ${black} / 白: ${white}`;
    turnEl.textContent = `現在の手番: ${state.currentPlayer === BLACK ? "黒" : "白"}`;
    messageEl.textContent = `状態: ${state.lastAction}`;
  }

  resetBtn.addEventListener("click", () => {
    state = resetGameState(state);
    render();
  });

  render();
})();
