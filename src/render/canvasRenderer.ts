import { gridSize } from "../constants";
import type { BoardRect, ExitDefinition, FeedbackBurst, GameState, RuntimeVan, ShipSkin } from "../types";
import { getOpenGateIds } from "../logic/rules";
import { skins as defaultSkins } from "../data/skins";

type RenderOptions = {
  canvas: HTMLCanvasElement;
  state: GameState;
  getLevelTitle: () => string;
};

export class CanvasRenderer {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly state: GameState;
  private readonly getLevelTitle: () => string;
  private currentSkin: ShipSkin;

  constructor({ canvas, state, getLevelTitle }: RenderOptions) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas rendering context is not available.");
    this.canvas = canvas;
    this.ctx = ctx;
    this.state = state;
    this.getLevelTitle = getLevelTitle;
    this.currentSkin = defaultSkins[0];
  }

  setSkin(skinId: string): void {
    const found = defaultSkins.find((s) => s.id === skinId);
    if (found) this.currentSkin = found;
  }

  resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = Math.round(rect.width * dpr);
    this.canvas.height = Math.round(rect.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const size = Math.min(rect.width - 34, rect.height - 130);
    const cell = size / gridSize;
    this.state.boardRect = {
      x: (rect.width - size) / 2,
      y: (rect.height - size) / 2 + 38,
      size,
      cell,
    };
  }

  render(time: number): void {
    const rect = this.canvas.getBoundingClientRect();
    this.ctx.clearRect(0, 0, rect.width, rect.height);
    this.drawBackground(rect.width, rect.height, time);
    this.drawBoard(time);
  }

  pointToCell(clientX: number, clientY: number): { x: number; y: number } | null {
    const rect = this.canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const board = this.state.boardRect;

    if (
      x < board.x ||
      y < board.y ||
      x > board.x + board.size ||
      y > board.y + board.size
    ) {
      return null;
    }

    return {
      x: Math.floor((x - board.x) / board.cell),
      y: Math.floor((y - board.y) / board.cell),
    };
  }

  private roundedRect(x: number, y: number, w: number, h: number, r: number): void {
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  private drawBackground(width: number, height: number, time: number): void {
    const ctx = this.ctx;
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, "#bdf2ff");
    gradient.addColorStop(0.45, "#dff8ff");
    gradient.addColorStop(1, "#9bd5ed");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    for (let i = 0; i < 10; i += 1) {
      const px = 40 + i * 72;
      const py = 92 + Math.sin(time * 0.0012 + i) * 12;
      ctx.strokeStyle = "rgba(255,255,255,0.46)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(px, py, 28, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }

    for (let i = 0; i < 7; i += 1) {
      const px = 36 + i * 92;
      const py = height - 118 + Math.sin(time * 0.001 + i) * 8;
      ctx.fillStyle = i % 2 === 0 ? "rgba(20, 92, 128, 0.1)" : "rgba(255,255,255,0.18)";
      this.roundedRect(px, py, 54, 18, 9);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawBoard(time: number): void {
    const { x, y, size, cell } = this.state.boardRect;
    const ctx = this.ctx;

    // Apply screen shake
    const shakeX = this.state.shakeAmount > 0.01
      ? (Math.random() - 0.5) * this.state.shakeAmount * 2
      : 0;
    const shakeY = this.state.shakeAmount > 0.01
      ? (Math.random() - 0.5) * this.state.shakeAmount * 2
      : 0;

    ctx.save();
    ctx.translate(shakeX, shakeY);

    ctx.fillStyle = "rgba(255, 249, 229, 0.82)";
    this.roundedRect(x - 14, y - 14, size + 28, size + 28, 28);
    ctx.fill();

    ctx.fillStyle = "#b8d6e5";
    this.roundedRect(x, y, size, size, 22);
    ctx.fill();

    this.drawLevelTitle();
    for (const exit of this.state.exits) this.drawExit(exit);
    this.drawTiles(time);
    this.drawPreview();
    this.drawBursts(this.state.exitBursts);
    this.drawBlockers();
    this.drawGates(time);

    for (const van of this.state.vans) {
      if (!van.removed) this.drawVan(van, time);
    }

    this.drawSmokePuffs(time);
    this.drawBursts(this.state.unlockBursts);

    // Golden shimmer on level complete
    if (this.state.shimmerAlpha > 0.001) {
      ctx.fillStyle = `rgba(255,215,0,${this.state.shimmerAlpha.toFixed(3)})`;
      ctx.fillRect(x - 14, y - 14, size + 28, size + 28);
    }

    ctx.restore();
  }

  private drawLevelTitle(): void {
    const { x, y, size } = this.state.boardRect;
    const ctx = this.ctx;
    ctx.fillStyle = "rgba(17,48,77,0.64)";
    ctx.font = "700 16px Trebuchet MS";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(this.getLevelTitle(), x + size / 2, y - 34);
  }

  private drawTiles(time: number): void {
    const { x, y, cell } = this.state.boardRect;
    const ctx = this.ctx;
    for (let row = 0; row < gridSize; row += 1) {
      for (let col = 0; col < gridSize; col += 1) {
        const tileX = x + col * cell + 4;
        const tileY = y + row * cell + 4;
        const tileSize = cell - 8;
        const water = ctx.createLinearGradient(tileX, tileY, tileX, tileY + tileSize);
        water.addColorStop(0, (row + col) % 2 === 0 ? "#d9f9ff" : "#c9f0fb");
        water.addColorStop(1, (row + col) % 2 === 0 ? "#9bdcf0" : "#8fd2e8");
        ctx.fillStyle = water;
        this.roundedRect(
          tileX,
          tileY,
          tileSize,
          tileSize,
          16,
        );
        ctx.fill();

        this.drawWaterWave(tileX + tileSize * 0.33, tileY + tileSize * 0.38, tileSize * 0.18, 0.34, time, row, col);
        this.drawWaterWave(tileX + tileSize * 0.66, tileY + tileSize * 0.62, tileSize * 0.14, (row + col) % 3 === 0 ? 0.28 : 0.14, time, row + 1, col);
      }
    }
  }

  private drawWaterWave(cx: number, cy: number, radius: number, alpha: number, time: number, row: number, col: number): void {
    const ctx = this.ctx;
    const shimmer = Math.sin(time * 0.002 + row * 0.7 + col) * radius * 0.15;
    ctx.save();
    ctx.globalAlpha = alpha * (0.8 + Math.sin(time * 0.003 + row + col) * 0.2);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = Math.max(1, radius * 0.12);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(cx - radius * 0.42, cy + shimmer, radius * 0.42, Math.PI * 0.08, Math.PI * 0.92);
    ctx.arc(cx + radius * 0.42, cy + shimmer, radius * 0.42, Math.PI * 0.08, Math.PI * 0.92);
    ctx.stroke();
    ctx.restore();
  }

  private drawExit(exit: ExitDefinition): void {
    const { x, y, cell, size } = this.state.boardRect;
    const ctx = this.ctx;
    let px = x;
    let py = y;
    let w = cell;
    let h = cell * 0.28;

    if (exit.side === "top") {
      px += exit.lane * cell + cell * 0.12;
      py -= cell * 0.22;
      w = cell * 0.76;
    } else if (exit.side === "bottom") {
      px += exit.lane * cell + cell * 0.12;
      py += size - cell * 0.06;
      w = cell * 0.76;
    } else if (exit.side === "left") {
      py += exit.lane * cell + cell * 0.12;
      px -= cell * 0.22;
      h = cell * 0.76;
      w = cell * 0.28;
    } else {
      py += exit.lane * cell + cell * 0.12;
      px += size - cell * 0.06;
      h = cell * 0.76;
      w = cell * 0.28;
    }

    ctx.save();
    ctx.fillStyle = "rgba(255,255,255,0.82)";
    this.roundedRect(px - cell * 0.06, py - cell * 0.06, w + cell * 0.12, h + cell * 0.12, Math.min(w, h) * 0.55);
    ctx.fill();

    ctx.fillStyle = exit.color;
    this.roundedRect(px, py, w, h, Math.min(w, h) * 0.45);
    ctx.fill();

    ctx.fillStyle = "rgba(255,255,255,0.42)";
    const isHorizontal = exit.side === "top" || exit.side === "bottom";
    if (isHorizontal) {
      this.roundedRect(px + w * 0.18, py + h * 0.22, w * 0.64, h * 0.18, h * 0.09);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(px + w * 0.2, py + h * 0.5, Math.max(3, h * 0.22), 0, Math.PI * 2);
      ctx.arc(px + w * 0.8, py + h * 0.5, Math.max(3, h * 0.22), 0, Math.PI * 2);
      ctx.fill();
    } else {
      this.roundedRect(px + w * 0.22, py + h * 0.18, w * 0.18, h * 0.64, w * 0.09);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(px + w * 0.5, py + h * 0.2, Math.max(3, w * 0.22), 0, Math.PI * 2);
      ctx.arc(px + w * 0.5, py + h * 0.8, Math.max(3, w * 0.22), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawPreview(): void {
    const preview = this.state.preview;
    if (!preview || preview.blocked) return;

    const van = this.state.vans.find((item) => item.id === preview.vanId);
    if (!van || van.removed) return;

    const { x, y, cell } = this.state.boardRect;
    const startX = x + van.drawX * cell + cell * 0.5;
    const startY = y + van.drawY * cell + cell * 0.5;
    let endX = x + preview.targetX * cell + cell * 0.5;
    let endY = y + preview.targetY * cell + cell * 0.5;

    if (preview.canExit && preview.exit) {
      const edgePoint = this.getEdgePointForExit(preview.exit, this.state.boardRect);
      endX = edgePoint.x;
      endY = edgePoint.y;
    }

    const ctx = this.ctx;
    ctx.save();
    ctx.strokeStyle = "rgba(17, 48, 77, 0.28)";
    ctx.lineWidth = Math.max(10, cell * 0.16);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    ctx.fillStyle = "rgba(255,255,255,0.78)";
    ctx.beginPath();
    ctx.arc(endX, endY, Math.max(10, cell * 0.18), 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = van.color;
    ctx.beginPath();
    ctx.arc(endX, endY, Math.max(6, cell * 0.11), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private getEdgePointForExit(exit: ExitDefinition, boardRect: BoardRect): { x: number; y: number } {
    const { x, y, size, cell } = boardRect;
    if (exit.side === "top") return { x: x + exit.lane * cell + cell * 0.5, y: y - cell * 0.1 };
    if (exit.side === "bottom") return { x: x + exit.lane * cell + cell * 0.5, y: y + size + cell * 0.1 };
    if (exit.side === "left") return { x: x - cell * 0.1, y: y + exit.lane * cell + cell * 0.5 };
    return { x: x + size + cell * 0.1, y: y + exit.lane * cell + cell * 0.5 };
  }

  private drawContainerRibs(x: number, y: number, w: number, h: number): void {
    const ctx = this.ctx;
    ctx.strokeStyle = "rgba(17, 48, 77, 0.18)";
    ctx.lineWidth = Math.max(1, h * 0.045);
    for (let i = 1; i < 4; i += 1) {
      const px = x + (w * i) / 4;
      ctx.beginPath();
      ctx.moveTo(px, y + h * 0.12);
      ctx.lineTo(px, y + h * 0.88);
      ctx.stroke();
    }
  }

  private drawBlockers(): void {
    const { x, y, cell } = this.state.boardRect;
    const ctx = this.ctx;
    for (const blocker of this.state.blockers) {
      const bx = x + blocker.x * cell;
      const by = y + blocker.y * cell;
      const cx = bx + cell * 0.5;
      const cy = by + cell * 0.48;

      ctx.save();
      ctx.shadowColor = "rgba(42, 65, 89, 0.2)";
      ctx.shadowBlur = cell * 0.1;
      ctx.shadowOffsetY = cell * 0.05;

      ctx.fillStyle = "rgba(255,255,255,0.38)";
      ctx.beginPath();
      ctx.ellipse(cx, cy + cell * 0.18, cell * 0.35, cell * 0.12, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.shadowBlur = cell * 0.045;
      ctx.fillStyle = "#2f4358";
      ctx.beginPath();
      ctx.arc(cx, cy, cell * 0.26, 0, Math.PI * 2);
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.fillStyle = "#4f6d86";
      ctx.beginPath();
      ctx.arc(cx - cell * 0.04, cy - cell * 0.07, cell * 0.18, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ffcf58";
      ctx.beginPath();
      ctx.moveTo(cx, cy - cell * 0.4);
      ctx.lineTo(cx + cell * 0.06, cy - cell * 0.26);
      ctx.lineTo(cx - cell * 0.06, cy - cell * 0.26);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#27384b";
      for (let i = 0; i < 8; i += 1) {
        const angle = (Math.PI * 2 * i) / 8;
        const sx = cx + Math.cos(angle) * cell * 0.29;
        const sy = cy + Math.sin(angle) * cell * 0.29;
        ctx.beginPath();
        ctx.arc(sx, sy, cell * 0.03, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = "#ff7356";
      this.roundedRect(cx - cell * 0.19, cy - cell * 0.04, cell * 0.38, cell * 0.09, cell * 0.045);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.74)";
      this.roundedRect(cx - cell * 0.12, cy - cell * 0.035, cell * 0.08, cell * 0.08, cell * 0.03);
      ctx.fill();
      this.roundedRect(cx + cell * 0.04, cy - cell * 0.035, cell * 0.08, cell * 0.08, cell * 0.03);
      ctx.fill();

      ctx.fillStyle = "#fff7d7";
      ctx.beginPath();
      ctx.arc(cx, cy + cell * 0.01, cell * 0.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#e94f37";
      ctx.lineWidth = Math.max(2, cell * 0.035);
      ctx.beginPath();
      ctx.arc(cx, cy + cell * 0.01, cell * 0.07, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - cell * 0.05, cy + cell * 0.06);
      ctx.lineTo(cx + cell * 0.05, cy - cell * 0.04);
      ctx.stroke();

      ctx.fillStyle = "rgba(255,255,255,0.42)";
      ctx.beginPath();
      ctx.arc(cx - cell * 0.09, cy - cell * 0.11, cell * 0.055, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawGates(time: number): void {
    if (this.state.gates.length === 0) return;

    const { x, y, cell } = this.state.boardRect;
    const ctx = this.ctx;
    const openGateIds = this.state.openGateIds ?? getOpenGateIds(this.state.gates, this.state.vans);

    for (const gate of this.state.gates) {
      // Check if this gate is currently in its unlock animation
      const unlocking = this.state.unlockingGates.find((ug) => ug.id === gate.id);
      if (openGateIds.has(gate.id) && !unlocking) continue;

      const cx = x + gate.x * cell + cell * 0.5;
      const cy = y + gate.y * cell + cell * 0.5;
      const pulse = 1 + Math.sin(time * 0.006 + gate.x * 1.7 + gate.y) * 0.035;

      ctx.save();
      ctx.translate(cx, cy);

      if (unlocking) {
        const progress = Math.min(1, unlocking.age / 0.55);
        ctx.globalAlpha = 1 - progress;
        ctx.scale(1 - progress * 0.5, 1);
        ctx.rotate(progress * 0.3);
      }

      ctx.scale(pulse, pulse);

      ctx.fillStyle = "rgba(255,255,255,0.46)";
      ctx.beginPath();
      ctx.ellipse(0, cell * 0.2, cell * 0.42, cell * 0.15, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `${gate.color}88`;
      ctx.lineWidth = Math.max(4, cell * 0.08);
      ctx.beginPath();
      ctx.arc(0, 0, cell * 0.37, Math.PI * 0.18, Math.PI * 1.68);
      ctx.stroke();

      ctx.strokeStyle = "rgba(36, 52, 71, 0.55)";
      ctx.lineWidth = Math.max(2, cell * 0.035);
      ctx.setLineDash([cell * 0.06, cell * 0.045]);
      ctx.beginPath();
      ctx.arc(0, 0, cell * 0.31, Math.PI * 0.15, Math.PI * 1.7);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.shadowColor = "rgba(26, 46, 66, 0.26)";
      ctx.shadowBlur = cell * 0.1;
      ctx.shadowOffsetY = cell * 0.04;
      ctx.fillStyle = gate.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, cell * 0.23, cell * 0.29, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.fillStyle = "rgba(255,255,255,0.28)";
      ctx.beginPath();
      ctx.ellipse(-cell * 0.06, -cell * 0.09, cell * 0.1, cell * 0.12, -0.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#f8fcff";
      this.roundedRect(-cell * 0.15, -cell * 0.03, cell * 0.3, cell * 0.1, cell * 0.05);
      ctx.fill();

      ctx.strokeStyle = "#243447";
      ctx.lineWidth = Math.max(2, cell * 0.035);
      ctx.beginPath();
      ctx.moveTo(0, -cell * 0.15);
      ctx.lineTo(0, cell * 0.16);
      ctx.moveTo(-cell * 0.11, cell * 0.05);
      ctx.quadraticCurveTo(0, cell * 0.2, cell * 0.11, cell * 0.05);
      ctx.moveTo(-cell * 0.08, -cell * 0.04);
      ctx.lineTo(cell * 0.08, -cell * 0.04);
      ctx.stroke();

      ctx.fillStyle = "rgba(255,255,255,0.78)";
      ctx.beginPath();
      ctx.arc(cell * 0.19, -cell * 0.2, cell * 0.04, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawBursts(bursts: FeedbackBurst[]): void {
    const { x, y, cell } = this.state.boardRect;
    const ctx = this.ctx;

    for (const burst of bursts) {
      const progress = Math.min(1, burst.age / burst.duration);
      const cx = x + burst.x * cell + cell * 0.5;
      const cy = y + burst.y * cell + cell * 0.5;
      const alpha = 1 - progress;
      const radius = cell * (0.22 + progress * 0.65);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = burst.color;
      ctx.lineWidth = Math.max(3, cell * 0.07 * alpha);
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = burst.color;
      for (let i = 0; i < 6; i += 1) {
        const angle = i * (Math.PI / 3) + progress * 0.8;
        const px = cx + Math.cos(angle) * radius * 0.8;
        const py = cy + Math.sin(angle) * radius * 0.8;
        ctx.beginPath();
        ctx.arc(px, py, Math.max(2, cell * 0.04 * alpha), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // ── Ship rendering ────────────────────────────────────────────

  private drawVan(van: RuntimeVan, time: number): void {
    const { x, y, cell } = this.state.boardRect;
    const isSelected = this.state.selectedId === van.id;
    const isBlocked = this.state.blockedVanId === van.id && this.state.blockedFlash > 0;
    const shake = isBlocked ? Math.sin(time * 0.04) * 4 : 0;
    const cx = x + van.drawX * cell + cell * 0.5 + shake;
    const cy = y + van.drawY * cell + cell * 0.5;
    const bounce = isSelected ? Math.sin(time * 0.012) * 3 : 0;
    const ctx = this.ctx;
    const sW = cell * 0.86;
    const sH = cell * 0.62;

    ctx.save();
    ctx.translate(cx, cy + bounce);

    // Selection glow
    if (isSelected) {
      ctx.fillStyle = "rgba(255,255,255,0.72)";
      ctx.beginPath();
      ctx.arc(0, 0, cell * 0.46, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 214, 102, 0.72)";
      ctx.lineWidth = Math.max(3, cell * 0.045);
      ctx.beginPath();
      ctx.arc(0, 0, cell * 0.43, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Orient ship to face its travel direction
    if (van.dir === "left") ctx.scale(-1, 1);
    else if (van.dir === "up") ctx.rotate(-Math.PI / 2);
    else if (van.dir === "down") ctx.rotate(Math.PI / 2);

    // Simplified rendering for tiny cells — solid rect + giant arrow
    if (cell < 50) {
      ctx.fillStyle = van.color;
      ctx.fillRect(-sW * 0.42, -sH * 0.40, sW * 0.84, sH * 0.80);
      ctx.strokeStyle = "rgba(255,255,255,0.30)";
      ctx.lineWidth = Math.max(1, cell * 0.02);
      ctx.strokeRect(-sW * 0.42, -sH * 0.40, sW * 0.84, sH * 0.80);
      // Large direction text
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.font = `bold ${sH * 0.55}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("▶", 0, 0);
    } else {
      this.drawHull(ctx, van, sW, sH, cell);
      this.drawSuperstructure(ctx, van, sW, sH, cell, time);
      this.drawCargo(ctx, sW, sH, cell, van.color);
      this.drawDirectionArrow(ctx, sW, sH);
    }

    // Animated direction pulse glow extending from the bow
    const pulseAlpha = 0.10 + Math.sin(time * 0.004) * 0.06;
    const glowGrad = ctx.createRadialGradient(sW * 0.42, 0, sW * 0.05, sW * 0.49, 0, sW * 0.30);
    glowGrad.addColorStop(0, `rgba(255, 255, 255, ${pulseAlpha + 0.05})`);
    glowGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(sW * 0.42, 0, sW * 0.28, -0.35, 0.35);
    ctx.fill();

    ctx.restore();
  }

  /** Hull shadow, main body, waterline band, and portholes. */
  private drawHull(ctx: CanvasRenderingContext2D, van: RuntimeVan, sW: number, sH: number, cell: number): void {
    // Shadow on water
    ctx.fillStyle = "rgba(20, 92, 128, 0.15)";
    ctx.beginPath();
    ctx.ellipse(0, sH * 0.30, sW * 0.44, sH * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowColor = "rgba(12, 52, 82, 0.22)";
    ctx.shadowBlur = cell * 0.07;
    ctx.shadowOffsetY = cell * 0.03;

    // Main hull body — raked bow, flat stern
    const hullColor = this.currentSkin.palette.hull?.[van.color] ?? van.color;
    ctx.fillStyle = hullColor;
    ctx.beginPath();
    ctx.moveTo(-sW * 0.43, -sH * 0.08);         // stern deck
    ctx.lineTo(sW * 0.34, -sH * 0.16);           // bow deck start
    ctx.lineTo(sW * 0.47, -sH * 0.04);           // bow upper rake
    ctx.lineTo(sW * 0.49, sH * 0.04);            // bow tip
    ctx.lineTo(sW * 0.36, sH * 0.16);            // bow lower
    ctx.quadraticCurveTo(0, sH * 0.25, -sW * 0.43, sH * 0.18); // keel
    ctx.closePath();
    ctx.fill();

    ctx.shadowBlur = 0;

    // Hull outline
    ctx.strokeStyle = "rgba(35, 55, 76, 0.25)";
    ctx.lineWidth = Math.max(1.5, cell * 0.022);
    ctx.stroke();

    // Waterline band — painted darker
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.beginPath();
    ctx.moveTo(-sW * 0.43, sH * 0.04);
    ctx.lineTo(sW * 0.37, sH * 0.04);
    ctx.lineTo(sW * 0.36, sH * 0.17);
    ctx.quadraticCurveTo(0, sH * 0.25, -sW * 0.43, sH * 0.18);
    ctx.closePath();
    ctx.fill();

    // Portholes along the waterline
    ctx.fillStyle = "#f8fcff";
    for (let i = 0; i < 4; i++) {
      const px = -sW * 0.26 + i * sW * 0.18;
      const py = sH * 0.10;
      ctx.beginPath();
      ctx.arc(px, py, Math.max(2.5, sH * 0.032), 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(35, 55, 76, 0.22)";
      ctx.lineWidth = Math.max(0.8, cell * 0.01);
      ctx.stroke();
    }

    // Bright bow tip marker — anchors "this end goes first"
    const bright = this.lightenColor(van.color, 50);
    ctx.fillStyle = bright;
    ctx.beginPath();
    ctx.arc(sW * 0.46, sH * 0.0, sH * 0.09, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.60)";
    ctx.lineWidth = Math.max(1, cell * 0.015);
    ctx.stroke();
  }

  /** Lighten a hex color by a percentage (0–100). */
  private lightenColor(hex: string, pct: number): string {
    const num = parseInt(hex.replace("#", ""), 16);
    const r = Math.min(255, ((num >> 16) & 0xff) + Math.round(2.55 * pct));
    const g = Math.min(255, ((num >> 8) & 0xff) + Math.round(2.55 * pct));
    const b = Math.min(255, (num & 0xff) + Math.round(2.55 * pct));
    return `rgb(${r},${g},${b})`;
  }

  /** Cabin/bridge, funnel with smoke, mast and flag, deck railing. */
  private drawSuperstructure(
    ctx: CanvasRenderingContext2D,
    van: RuntimeVan,
    sW: number,
    sH: number,
    cell: number,
    time: number,
  ): void {
    const deckY = -sH * 0.10;

    // --- Deck railing ---
    const detailColor = this.currentSkin.palette.details ?? "rgba(255,255,255,0.55)";
    ctx.strokeStyle = detailColor;
    ctx.lineWidth = Math.max(1, cell * 0.014);
    ctx.beginPath();
    ctx.moveTo(-sW * 0.38, deckY - sH * 0.03);
    ctx.lineTo(sW * 0.34, deckY - sH * 0.06);
    ctx.stroke();
    // Railing posts
    for (let i = 0; i < 7; i++) {
      const px = -sW * 0.35 + i * sW * 0.11;
      ctx.beginPath();
      ctx.moveTo(px, deckY - (i < 2 ? sH * 0.01 : sH * 0.05));
      ctx.lineTo(px, deckY - sH * 0.09);
      ctx.stroke();
    }

    // --- Cabin / bridge ---
    const cabinL = -sW * 0.22;
    const cabinR = sW * 0.10;
    const cabinW = cabinR - cabinL;
    const cabinTop = deckY - sH * 0.28;
    const cabinBot = deckY - sH * 0.02;

    // Main cabin body
    ctx.fillStyle = this.currentSkin.palette.cabin ?? "#f4f7fa";
    ctx.shadowColor = "rgba(12, 52, 82, 0.15)";
    ctx.shadowBlur = cell * 0.04;
    ctx.shadowOffsetY = cell * 0.02;
    this.roundedRect(cabinL, cabinTop, cabinW, cabinBot - cabinTop, cell * 0.03);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(35, 55, 76, 0.2)";
    ctx.lineWidth = Math.max(1, cell * 0.014);
    ctx.stroke();

    // Cabin windows with warm glow
    const winY = cabinTop + sH * 0.05;
    const winH = sH * 0.07;
    ctx.fillStyle = "#fff7d7";
    for (let i = 0; i < 3; i++) {
      const wx = cabinL + sW * 0.02 + i * sW * 0.085;
      this.roundedRect(wx, winY, sW * 0.06, winH, cell * 0.012);
      ctx.fill();
      ctx.strokeStyle = "rgba(35, 55, 76, 0.15)";
      ctx.lineWidth = Math.max(0.6, cell * 0.008);
      ctx.stroke();
    }

    // Upper bridge tier
    const ubL = cabinL + sW * 0.02;
    const ubW = cabinW * 0.65;
    const ubTop = cabinTop - sH * 0.12;
    const ubBot = cabinTop + sH * 0.01;
    ctx.fillStyle = "#eef2f6";
    this.roundedRect(ubL, ubTop, ubW, ubBot - ubTop, cell * 0.022);
    ctx.fill();
    ctx.strokeStyle = "rgba(35, 55, 76, 0.18)";
    ctx.lineWidth = Math.max(1, cell * 0.012);
    ctx.stroke();
    // Upper windows
    const uwY = ubTop + sH * 0.025;
    ctx.fillStyle = "#fff7d7";
    for (let i = 0; i < 2; i++) {
      const wx = ubL + sW * 0.015 + i * sW * 0.08;
      this.roundedRect(wx, uwY, sW * 0.05, sH * 0.05, cell * 0.01);
      ctx.fill();
    }

    // --- Funnel / smokestack ---
    const funnelX = -sW * 0.34;
    const funnelW = sW * 0.10;
    const funnelTop = deckY - sH * 0.34;
    const funnelBot = deckY - sH * 0.02;
    const funnelH = funnelBot - funnelTop;

    // Funnel body
    ctx.fillStyle = "#3a4048";
    this.roundedRect(funnelX, funnelTop, funnelW, funnelH, cell * 0.015);
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.3)";
    ctx.lineWidth = Math.max(1, cell * 0.012);
    ctx.stroke();

    // Colored band on funnel
    const funnelColor = this.currentSkin.palette.funnel?.[van.color] ?? van.color;
    ctx.fillStyle = funnelColor;
    ctx.fillRect(funnelX, funnelTop + funnelH * 0.3, funnelW, funnelH * 0.18);

    // Funnel top rim
    ctx.fillStyle = "#1a1d22";
    this.roundedRect(funnelX - sW * 0.012, funnelTop - sH * 0.02, funnelW + sW * 0.024, sH * 0.04, cell * 0.012);
    ctx.fill();

    // --- Mast and flag ---
    const mastX = sW * 0.30;
    const mastTop = deckY - sH * 0.36;
    ctx.strokeStyle = this.currentSkin.palette.details ?? "rgba(60, 70, 85, 0.6)";
    ctx.lineWidth = Math.max(1.2, cell * 0.014);
    ctx.beginPath();
    ctx.moveTo(mastX, deckY - sH * 0.04);
    ctx.lineTo(mastX, mastTop);
    ctx.stroke();

    // Triangular pennant flag
    const flagY = mastTop + sH * 0.04;
    const flagColor = this.currentSkin.palette.hull?.[van.color] ?? van.color;
    ctx.fillStyle = flagColor;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.moveTo(mastX, flagY);
    ctx.lineTo(mastX - sW * 0.13, flagY - sH * 0.05);
    ctx.lineTo(mastX - sW * 0.12, flagY);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  /** Stacked cargo containers on the forward deck. */
  private drawCargo(ctx: CanvasRenderingContext2D, sW: number, sH: number, cell: number, vanColor: string): void {
    const deckY = -sH * 0.10;
    const contL = sW * 0.12;
    const contW = sW * 0.20;
    const contH = sH * 0.14;
    const gap = cell * 0.02;

    // Two stacks of containers — use skin palette if available
    const defaultContainers: Record<string, string[]> = {
      "#e63946": ["#ff8f3d", "#ffd166"],
      "#457b9d": ["#7fd7ff"],
      "#2a9d8f": ["#7fd7ff", "#c0f0c0"],
      "#f4a261": ["#ffd166"],
      "#9b5de5": ["#c9a0e8", "#e0c8f0"],
    };
    const skinContainers = this.currentSkin.palette.container;
    // Pick container colors from current van color's skin override, or defaults
    const c1 = skinContainers?.[vanColor] ?? defaultContainers[vanColor] ?? ["#7fd7ff"];
    const c2 = ["#a0d8ef"];
    const stacks = [
      { x: contL, colors: c1 },
      { x: contL + contW + gap, colors: c2.length > 0 ? c2 : ["#a0d8ef"] },
    ];

    for (const stack of stacks) {
      for (let tier = 0; tier < stack.colors.length; tier++) {
        const cx = stack.x;
        const cy = deckY - sH * 0.02 - (tier + 1) * contH;
        ctx.fillStyle = stack.colors[tier];
        this.roundedRect(cx, cy, contW, contH, cell * 0.018);
        ctx.fill();
        // 3D edge lines
        ctx.strokeStyle = "rgba(0,0,0,0.15)";
        ctx.lineWidth = Math.max(0.8, cell * 0.009);
        ctx.stroke();
        // Container door line
        ctx.strokeStyle = "rgba(255,255,255,0.3)";
        ctx.beginPath();
        ctx.moveTo(cx + contW * 0.45, cy + contH * 0.15);
        ctx.lineTo(cx + contW * 0.45, cy + contH * 0.85);
        ctx.stroke();
      }
    }

    // Navigation lights at bow
    const bowX = sW * 0.44;
    const bowY = -sH * 0.04;
    // Green (starboard, lower)
    ctx.fillStyle = "#4cdf8b";
    ctx.beginPath();
    ctx.arc(bowX, bowY + sH * 0.08, Math.max(2, sH * 0.04), 0, Math.PI * 2);
    ctx.fill();
    // Red (port, upper)
    ctx.fillStyle = "#ff5c4c";
    ctx.beginPath();
    ctx.arc(bowX - sW * 0.02, bowY + sH * 0.03, Math.max(2, sH * 0.04), 0, Math.PI * 2);
    ctx.fill();
  }

  /** Large directional chevron spanning most of the hull — readable at small cell sizes. */
  private drawDirectionArrow(ctx: CanvasRenderingContext2D, sW: number, sH: number): void {
    const hh = sH * 0.30;  // half-height of chevron
    const tipX = sW * 0.35;
    const midX = sW * 0.08;
    const tailX = -sW * 0.32;

    ctx.save();
    ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
    ctx.strokeStyle = "rgba(255, 255, 255, 0.90)";
    ctx.lineWidth = Math.max(1.2, sH * 0.03);
    ctx.beginPath();
    // Arrowhead point
    ctx.moveTo(tipX, 0);
    ctx.lineTo(midX, -hh);
    ctx.lineTo(midX, -sH * 0.10);
    ctx.lineTo(tailX, -sH * 0.10);
    ctx.lineTo(tailX, sH * 0.10);
    ctx.lineTo(midX, sH * 0.10);
    ctx.lineTo(midX, hh);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  /** Smoke particles rising from funnels. */
  private drawSmokePuffs(time: number): void {
    const { x, y, cell } = this.state.boardRect;
    const ctx = this.ctx;

    for (const puff of this.state.smokePuffs) {
      const progress = Math.min(1, puff.age / puff.duration);
      const px = x + puff.x * cell + cell * 0.5;
      // Smoke rises and drifts
      const py = y + puff.y * cell + cell * 0.5 - progress * cell * 0.45;
      const drift = Math.sin(time * 0.003 + puff.x * 2 + puff.y) * progress * cell * 0.12;
      const radius = cell * (0.04 + progress * 0.10);
      const alpha = (1 - progress) * 0.45;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = puff.color;
      ctx.beginPath();
      ctx.arc(px + drift, py, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}
