(() => {
  const $ = (s, p = document) => p.querySelector(s);
  const itemsEl = $("#items");
  const btnDraw = $("#btn-draw");
  const btnSpin = $("#btn-spin");
  const btnSample = $("#btn-sample");
  const btnClear = $("#btn-clear");
  const removeWinnerChk = $("#remove-winner");
  const errorEl = $("#error");
  const modal = $("#winner-modal");
  const winnerNameEl = $("#winner-name");
  const canvas = $("#wheel");
  const ctx = canvas.getContext("2d");

  const state = { items: [], rotation: 0, spinning: false };

  function parseInput(raw) {
    return raw
      .replace(/,/g, "\n")
      .split(/\n/)
      .map(s => s.trim())
      .filter(Boolean);
  }

  function setError(msg) {
    if (!msg) { errorEl.hidden = true; errorEl.textContent = ""; return; }
    errorEl.hidden = false; errorEl.textContent = msg;
  }

  function drawWheel() {
    const { width, height } = canvas;
    const cx = width / 2;
    const cy = height / 2;
    const r = Math.min(cx, cy) - 8;
    ctx.clearRect(0, 0, width, height);

    if (state.items.length === 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = "#263444";
      ctx.lineWidth = 6;
      ctx.stroke();
      return;
    }

    const n = state.items.length;
    const angle = (Math.PI * 2) / n;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(state.rotation);
    for (let i = 0; i < n; i++) {
      const start = i * angle;
      const end = start + angle;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, start, end);
      ctx.closePath();
      const hue = (i * 137.508) % 360;
      ctx.fillStyle = `hsl(${hue} 70% 60%)`;
      ctx.fill();
      ctx.strokeStyle = "#0b0d10";
      ctx.stroke();

      ctx.save();
      const mid = start + angle / 2;
      ctx.rotate(mid);
      ctx.textAlign = "right";
      ctx.fillStyle = "#0b0d10";
      ctx.font = "16px sans-serif";
      ctx.fillText(state.items[i].slice(0, 20), r - 10, 6);
      ctx.restore();
    }
    ctx.restore();
  }

  function computeWinnerIndex(finalRotation) {
    const n = state.items.length;
    const anglePer = (Math.PI * 2) / n;
    const pointerAngle = -Math.PI / 2;
    const a = (finalRotation - pointerAngle) % (Math.PI * 2);
    const norm = (a + Math.PI * 2) % (Math.PI * 2);
    return (n - 1 - Math.floor(norm / anglePer) + n) % n;
  }

  function easeOutCubic(t) {
    const p = 1 - t;
    return 1 - p * p * p;
  }

  function animateTo(targetRotation, duration = 4000) {
    state.spinning = true;
    btnSpin.disabled = true;
    const start = performance.now();
    const startRot = state.rotation;

    function frame(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = easeOutCubic(t);
      state.rotation = startRot + (targetRotation - startRot) * eased;
      drawWheel();
      if (t < 1) {
        requestAnimationFrame(frame);
      } else {
        state.spinning = false;
        btnSpin.disabled = false;
        const idx = computeWinnerIndex(state.rotation);
        const name = state.items[idx];
        winnerNameEl.textContent = name;
        modal.showModal();
        if (removeWinnerChk.checked) {
          state.items.splice(idx, 1);
          itemsEl.value = state.items.join("\n");
          drawWheel();
        }
      }
    }
    requestAnimationFrame(frame);
  }

  function doSpin() {
    const turns = 3 + Math.random() * 3;
    const offset = Math.random() * Math.PI * 2;
    const target = state.rotation + turns * Math.PI * 2 + offset;
    animateTo(target);
  }

  function refreshFromTextarea() {
    state.items = parseInput(itemsEl.value);
    if (state.items.length < 2) {
      setError("Please enter at least two items.");
      btnSpin.disabled = true;
    } else {
      setError("");
      btnSpin.disabled = false;
    }
    drawWheel();
  }

  btnDraw.addEventListener("click", refreshFromTextarea);
  btnSpin.addEventListener("click", () => {
    if (state.spinning || state.items.length < 2) return;
    doSpin();
  });
  btnSample.addEventListener("click", () => {
    itemsEl.value = "Alice\nBob\nCharlie\nDana";
    refreshFromTextarea();
  });
  btnClear.addEventListener("click", () => {
    itemsEl.value = "";
    refreshFromTextarea();
  });
  itemsEl.addEventListener("input", refreshFromTextarea);

  refreshFromTextarea();
})();
