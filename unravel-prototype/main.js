const svg = document.getElementById("game");
const levelLabel = document.getElementById("level-label");
const movesLabel = document.getElementById("moves-label");
const crossingsLabel = document.getElementById("crossings-label");
const statusEl = document.getElementById("status");
const resetButton = document.getElementById("reset-button");
const hintButton = document.getElementById("hint-button");
const nextButton = document.getElementById("next-button");
const overlay = document.getElementById("overlay");
const overlayKicker = document.getElementById("overlay-kicker");
const overlayTitle = document.getElementById("overlay-title");
const overlayBody = document.getElementById("overlay-body");
const overlayReset = document.getElementById("overlay-reset");
const overlayNext = document.getElementById("overlay-next");

const levels = [
  {
    id: 1,
    name: "Warm Knot",
    anchors: [
      { x: 170, y: 280, color: "#ff6b6b" },
      { x: 170, y: 480, color: "#5cc8ff" },
      { x: 170, y: 680, color: "#ffd166" },
    ],
    sockets: [
      { x: 730, y: 650, color: "#ff6b6b" },
      { x: 730, y: 290, color: "#5cc8ff" },
      { x: 730, y: 490, color: "#ffd166" },
    ],
    initial: [0, 1, 2],
    hint: "Drag the plugs into the same-color sockets until no cords cross.",
  },
  {
    id: 2,
    name: "Double Switch",
    anchors: [
      { x: 170, y: 220, color: "#8bdf8b" },
      { x: 170, y: 390, color: "#ff6b6b" },
      { x: 170, y: 560, color: "#5cc8ff" },
      { x: 170, y: 730, color: "#ffd166" },
    ],
    sockets: [
      { x: 730, y: 710, color: "#8bdf8b" },
      { x: 730, y: 260, color: "#ffd166" },
      { x: 730, y: 560, color: "#ff6b6b" },
      { x: 730, y: 410, color: "#5cc8ff" },
    ],
    initial: [0, 1, 2, 3],
    hint: "Watch the middle pair first. Small swaps untangle most of the mess.",
  },
  {
    id: 3,
    name: "Courier Loop",
    anchors: [
      { x: 170, y: 200, color: "#ff6b6b" },
      { x: 170, y: 355, color: "#5cc8ff" },
      { x: 170, y: 510, color: "#ffd166" },
      { x: 170, y: 665, color: "#8bdf8b" },
      { x: 170, y: 820, color: "#c78bff" },
    ],
    sockets: [
      { x: 730, y: 690, color: "#ff6b6b" },
      { x: 730, y: 230, color: "#c78bff" },
      { x: 730, y: 560, color: "#5cc8ff" },
      { x: 730, y: 390, color: "#8bdf8b" },
      { x: 730, y: 820, color: "#ffd166" },
    ],
    initial: [0, 1, 2, 3, 4],
    hint: "Use the top and bottom plugs to make space for the center lines.",
  },
  {
    id: 4,
    name: "Master Coil",
    anchors: [
      { x: 170, y: 180, color: "#ff6b6b" },
      { x: 170, y: 320, color: "#5cc8ff" },
      { x: 170, y: 460, color: "#ffd166" },
      { x: 170, y: 600, color: "#8bdf8b" },
      { x: 170, y: 740, color: "#c78bff" },
      { x: 170, y: 880, color: "#ff9f6b" },
    ],
    sockets: [
      { x: 730, y: 760, color: "#ff6b6b" },
      { x: 730, y: 220, color: "#8bdf8b" },
      { x: 730, y: 500, color: "#ff9f6b" },
      { x: 730, y: 900, color: "#5cc8ff" },
      { x: 730, y: 350, color: "#ffd166" },
      { x: 730, y: 640, color: "#c78bff" },
    ],
    initial: [0, 1, 2, 3, 4, 5],
    hint: "This board cleans up from the outside in. Reduce the worst crossings first.",
  },
];

const state = {
  levelIndex: 0,
  connections: [],
  moveCount: 0,
  crossings: 0,
  dragging: null,
  dragPoint: null,
  hoverSocket: -1,
  hintAnchor: -1,
  solved: false,
  history: [],
};

const ns = "http://www.w3.org/2000/svg";

function makeSvg(tag, attrs = {}) {
  const node = document.createElementNS(ns, tag);
  Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
  return node;
}

function getLevel() {
  return levels[state.levelIndex];
}

function getSocketCenter(index) {
  const socket = getLevel().sockets[index];
  return { x: socket.x, y: socket.y };
}

function getPointerPosition(event) {
  const rect = svg.getBoundingClientRect();
  const scaleX = 900 / rect.width;
  const scaleY = 1400 / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function showOverlay(kicker, title, body) {
  overlayKicker.textContent = kicker;
  overlayTitle.textContent = title;
  overlayBody.textContent = body;
  overlay.classList.remove("hidden");
}

function hideOverlay() {
  overlay.classList.add("hidden");
}

function snapshot() {
  return {
    connections: [...state.connections],
    moveCount: state.moveCount,
  };
}

function restore(snapshotData) {
  state.connections = [...snapshotData.connections];
  state.moveCount = snapshotData.moveCount;
  state.dragging = null;
  state.dragPoint = null;
  state.hoverSocket = -1;
  state.hintAnchor = -1;
  state.solved = false;
  recalculateBoard();
}

function loadLevel(index) {
  state.levelIndex = index;
  state.connections = [...getLevel().initial];
  state.moveCount = 0;
  state.dragging = null;
  state.dragPoint = null;
  state.hoverSocket = -1;
  state.hintAnchor = -1;
  state.solved = false;
  state.history = [];
  hideOverlay();
  recalculateBoard();
  statusEl.textContent = getLevel().hint;
}

function resetLevel() {
  loadLevel(state.levelIndex);
  statusEl.textContent = "Board reset. Untangle the bundle again.";
}

function nextLevel() {
  const next = (state.levelIndex + 1) % levels.length;
  loadLevel(next);
  statusEl.textContent = getLevel().hint;
}

function findSocketAt(point) {
  const sockets = getLevel().sockets;
  for (let i = 0; i < sockets.length; i += 1) {
    if (distance(point, sockets[i]) < 44) return i;
  }
  return -1;
}

function findPlugAt(point) {
  const level = getLevel();
  for (let i = 0; i < level.anchors.length; i += 1) {
    const socketIndex = state.connections[i];
    const plugPoint = getSocketCenter(socketIndex);
    if (distance(point, plugPoint) < 42) return i;
  }
  return -1;
}

function getSegments() {
  const level = getLevel();
  return level.anchors.map((anchor, index) => {
    const socketIndex = state.connections[index];
    const socket = level.sockets[socketIndex];
    return {
      from: { x: anchor.x, y: anchor.y },
      to: { x: socket.x, y: socket.y },
      color: anchor.color,
      index,
      correct: anchor.color.toLowerCase() === socket.color.toLowerCase(),
    };
  });
}

function ccw(a, b, c) {
  return (c.y - a.y) * (b.x - a.x) > (b.y - a.y) * (c.x - a.x);
}

function intersects(segA, segB) {
  if (segA.index === segB.index) return false;
  if (
    segA.from.x === segB.from.x && segA.from.y === segB.from.y
  ) return false;
  if (
    segA.to.x === segB.to.x && segA.to.y === segB.to.y
  ) return false;

  return (
    ccw(segA.from, segB.from, segB.to) !== ccw(segA.to, segB.from, segB.to) &&
    ccw(segA.from, segA.to, segB.from) !== ccw(segA.from, segA.to, segB.to)
  );
}

function recalculateBoard() {
  const level = getLevel();
  const segments = getSegments();
  let crossings = 0;
  for (let i = 0; i < segments.length; i += 1) {
    for (let j = i + 1; j < segments.length; j += 1) {
      if (intersects(segments[i], segments[j])) crossings += 1;
    }
  }

  const allCorrect = level.anchors.every((anchor, index) => {
    const socket = level.sockets[state.connections[index]];
    return anchor.color.toLowerCase() === socket.color.toLowerCase();
  });

  state.crossings = crossings;
  state.solved = allCorrect && crossings === 0;

  levelLabel.textContent = `${level.id} / ${levels.length}`;
  movesLabel.textContent = String(state.moveCount);
  crossingsLabel.textContent = String(crossings);
  nextButton.textContent = state.levelIndex === levels.length - 1 ? "Restart Set" : "Next Level";

  if (state.solved) {
    statusEl.textContent = "Perfect. All cords match and the board is clean.";
    if (state.levelIndex === levels.length - 1) {
      showOverlay(
        "Prototype Clear",
        "Everything is untangled.",
        `You cleared the full prototype in ${state.moveCount} moves on the final board.`,
      );
    } else {
      showOverlay(
        "Level Clear",
        "Board untangled.",
        `No crossings left. You solved ${level.name} in ${state.moveCount} moves.`,
      );
    }
  }

  draw();
}

function drawBackground() {
  svg.appendChild(makeSvg("rect", {
    x: "0",
    y: "0",
    width: "900",
    height: "1400",
    rx: "40",
    fill: "url(#boardGradient)",
  }));

  for (let i = 0; i < 16; i += 1) {
    const y = 170 + i * 70;
    svg.appendChild(makeSvg("line", {
      x1: "120",
      y1: String(y),
      x2: "780",
      y2: String(y),
      stroke: "rgba(20,52,79,0.05)",
      "stroke-width": "2",
    }));
  }
}

function drawDefs() {
  const defs = makeSvg("defs");

  const gradient = makeSvg("linearGradient", {
    id: "boardGradient",
    x1: "0%",
    y1: "0%",
    x2: "0%",
    y2: "100%",
  });
  gradient.appendChild(makeSvg("stop", { offset: "0%", "stop-color": "#ffffff" }));
  gradient.appendChild(makeSvg("stop", { offset: "100%", "stop-color": "#ecf8ff" }));
  defs.appendChild(gradient);

  const shadow = makeSvg("filter", {
    id: "softShadow",
    x: "-20%",
    y: "-20%",
    width: "140%",
    height: "140%",
  });
  shadow.appendChild(makeSvg("feDropShadow", {
    dx: "0",
    dy: "10",
    stdDeviation: "12",
    "flood-color": "rgba(20, 58, 92, 0.18)",
  }));
  defs.appendChild(shadow);

  svg.appendChild(defs);
}

function drawDock() {
  svg.appendChild(makeSvg("rect", {
    x: "90",
    y: "110",
    width: "120",
    height: "1180",
    rx: "34",
    fill: "rgba(20,52,79,0.06)",
  }));

  svg.appendChild(makeSvg("rect", {
    x: "690",
    y: "110",
    width: "120",
    height: "1180",
    rx: "34",
    fill: "rgba(20,52,79,0.06)",
  }));
}

function drawSockets() {
  const level = getLevel();
  level.sockets.forEach((socket, index) => {
    const highlighted = index === state.hoverSocket;
    svg.appendChild(makeSvg("circle", {
      cx: String(socket.x),
      cy: String(socket.y),
      r: highlighted ? "34" : "30",
      fill: "#ffffff",
      stroke: socket.color,
      "stroke-width": highlighted ? "12" : "10",
      filter: "url(#softShadow)",
    }));

    svg.appendChild(makeSvg("circle", {
      cx: String(socket.x),
      cy: String(socket.y),
      r: "11",
      fill: socket.color,
      opacity: "0.95",
    }));
  });
}

function drawAnchors() {
  const level = getLevel();
  level.anchors.forEach((anchor) => {
    svg.appendChild(makeSvg("circle", {
      cx: String(anchor.x),
      cy: String(anchor.y),
      r: "30",
      fill: "#14344f",
      opacity: "0.14",
    }));

    svg.appendChild(makeSvg("circle", {
      cx: String(anchor.x),
      cy: String(anchor.y),
      r: "22",
      fill: anchor.color,
      filter: "url(#softShadow)",
    }));
  });
}

function drawCords() {
  const segments = getSegments();
  const level = getLevel();

  segments.forEach((segment) => {
    const crossed = segments.some((other) => other.index !== segment.index && intersects(segment, other));
    const path = makeSvg("path", {
      d: `M ${segment.from.x} ${segment.from.y} C 360 ${segment.from.y}, 540 ${segment.to.y}, ${segment.to.x} ${segment.to.y}`,
      fill: "none",
      stroke: segment.color,
      "stroke-width": crossed ? "18" : "14",
      "stroke-linecap": "round",
      opacity: crossed ? "0.82" : "0.96",
    });
    svg.appendChild(path);
  });

  level.anchors.forEach((anchor, index) => {
    const socket = level.sockets[state.connections[index]];
    const correct = anchor.color.toLowerCase() === socket.color.toLowerCase();

    svg.appendChild(makeSvg("g", {}));
    svg.appendChild(makeSvg("rect", {
      x: String(socket.x - 28),
      y: String(socket.y - 26),
      width: "56",
      height: "52",
      rx: "18",
      fill: correct ? anchor.color : "#ffffff",
      stroke: anchor.color,
      "stroke-width": "6",
      filter: "url(#softShadow)",
    }));

    svg.appendChild(makeSvg("circle", {
      cx: String(socket.x),
      cy: String(socket.y),
      r: "9",
      fill: correct ? "#ffffff" : anchor.color,
    }));
  });
}

function drawLabels() {
  const title = makeSvg("text", {
    x: "450",
    y: "92",
    "text-anchor": "middle",
    "font-size": "34",
    "font-weight": "700",
    fill: "#14344f",
  });
  title.textContent = getLevel().name;
  svg.appendChild(title);
}

function drawHintPulse() {
  const activeAnchor = state.dragging !== null ? state.dragging : state.hintAnchor;
  if (activeAnchor < 0) return;
  const level = getLevel();
  const anchor = level.anchors[activeAnchor];
  const correctIndex = level.sockets.findIndex(
    (socket) => socket.color.toLowerCase() === anchor.color.toLowerCase(),
  );
  const socket = level.sockets[correctIndex];
  svg.appendChild(makeSvg("circle", {
    cx: String(socket.x),
    cy: String(socket.y),
    r: "48",
    fill: "none",
    stroke: anchor.color,
    "stroke-width": "6",
    opacity: "0.3",
  }));
}

function draw() {
  svg.replaceChildren();
  drawDefs();
  drawBackground();
  drawDock();
  drawLabels();
  drawSockets();
  drawHintPulse();
  drawCords();
  drawAnchors();
}

function swapConnections(anchorIndex, socketIndex) {
  const oldSocketIndex = state.connections[anchorIndex];
  const otherAnchorIndex = state.connections.findIndex((value, idx) => idx !== anchorIndex && value === socketIndex);
  state.connections[anchorIndex] = socketIndex;
  if (otherAnchorIndex >= 0) {
    state.connections[otherAnchorIndex] = oldSocketIndex;
  }
}

function startDrag(event) {
  if (state.solved) return;
  const point = getPointerPosition(event);
  const plugIndex = findPlugAt(point);
  if (plugIndex < 0) return;

  state.hintAnchor = -1;
  state.dragging = plugIndex;
  state.dragPoint = point;
  state.hoverSocket = state.connections[plugIndex];
  svg.setPointerCapture(event.pointerId);
  statusEl.textContent = "Drop the plug onto a socket. Same color is the winning route.";
  draw();
}

function moveDrag(event) {
  if (state.dragging === null) return;
  const point = getPointerPosition(event);
  state.dragPoint = point;
  state.hoverSocket = findSocketAt(point);
  draw();
}

function endDrag(event) {
  if (state.dragging === null) return;
  const point = getPointerPosition(event);
  const socketIndex = findSocketAt(point);
  svg.releasePointerCapture(event.pointerId);

  if (socketIndex >= 0) {
    state.history.push(snapshot());
    swapConnections(state.dragging, socketIndex);
    state.moveCount += 1;
    statusEl.textContent = "Good swap. Keep reducing the crossings.";
  } else {
    statusEl.textContent = "No socket there. Drag a plug onto the right dock.";
  }

  state.dragging = null;
  state.dragPoint = null;
  state.hoverSocket = -1;
  state.hintAnchor = -1;
  recalculateBoard();
}

function undo() {
  const last = state.history.pop();
  if (!last) {
    statusEl.textContent = "No moves to undo yet.";
    return;
  }
  restore(last);
  statusEl.textContent = "Move undone. Try a cleaner swap.";
}

function requestHint() {
  const level = getLevel();
  const mismatchedAnchorIndex = level.anchors.findIndex((anchor, index) => {
    const socket = level.sockets[state.connections[index]];
    return anchor.color.toLowerCase() !== socket.color.toLowerCase();
  });

  if (mismatchedAnchorIndex < 0 && state.crossings === 0) {
    statusEl.textContent = "This board is already clean.";
    return;
  }

  if (mismatchedAnchorIndex >= 0) {
    const anchor = level.anchors[mismatchedAnchorIndex];
    const socket = level.sockets.find((item) => item.color.toLowerCase() === anchor.color.toLowerCase());
    statusEl.textContent = `Hint: move the ${anchor.color} plug toward the socket around y ${Math.round(socket.y)}.`;
    state.hintAnchor = mismatchedAnchorIndex;
    state.hoverSocket = level.sockets.indexOf(socket);
    draw();
    return;
  }

  statusEl.textContent = "Colors match already. Focus on the lines with the heaviest crossings.";
}

svg.addEventListener("pointerdown", startDrag);
svg.addEventListener("pointermove", moveDrag);
svg.addEventListener("pointerup", endDrag);
svg.addEventListener("pointercancel", endDrag);

resetButton.addEventListener("click", resetLevel);
hintButton.addEventListener("click", requestHint);
nextButton.addEventListener("click", nextLevel);
overlayReset.addEventListener("click", resetLevel);
overlayNext.addEventListener("click", nextLevel);

window.addEventListener("keydown", (event) => {
  if (event.code === "KeyR") resetLevel();
  if (event.code === "KeyH") requestHint();
  if (event.code === "KeyU") undo();
  if (event.code === "KeyN") nextLevel();
});

loadLevel(0);
