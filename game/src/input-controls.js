// Mouse and keyboard input. Translates raw events into logical
// 1280x800 coordinates and hands them to the app's action handlers.

import { VIEW_H, VIEW_W, getHitboxes } from "./render-screens.js";

export function attachInput(canvas, app) {
  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
      y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
    };
  }

  function hitAt(x, y) {
    const boxes = getHitboxes(app.run, app.ui);
    for (let i = boxes.length - 1; i >= 0; i--) {
      const b = boxes[i];
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b;
    }
    return null;
  }

  canvas.addEventListener("mousemove", (event) => {
    const { x, y } = toLogical(event);
    const hit = hitAt(x, y);
    app.ui.hoverId = hit ? hit.id : null;
    canvas.style.cursor = hit ? "pointer" : "default";
  });

  canvas.addEventListener("click", (event) => {
    const { x, y } = toLogical(event);
    const hit = hitAt(x, y);
    if (hit) app.onAction(hit.id, hit.data);
    else app.onAction("empty", null);
  });

  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    // Holding a key down must not spam card plays or end turns;
    // only target cycling may repeat.
    if (event.repeat && key !== "arrowleft" && key !== "arrowright") return;
    if (key === "escape") app.onAction("escape", null);
    else if (key === "d") app.onAction("toggleDeck", null);
    else if (key === "h" || key === "?") app.onAction("toggleHelp", null);
    else if (key === "e" || key === " ") { event.preventDefault(); app.onAction("endTurnKey", null); }
    else if (key === "enter") app.onAction("confirmKey", null);
    else if (key === "arrowleft" || key === "a") app.onAction("cycleTarget", -1);
    else if (key === "arrowright") app.onAction("cycleTarget", 1);
    else if (/^[1-9]$/.test(key)) app.onAction("numberKey", Number(key) - 1);
  });
}
