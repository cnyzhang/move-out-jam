import { playBlocked, playExit, playGateUnlock, playLevelComplete, playSelect, playSlide, playUndo } from "./audio";
import { levels } from "./data/levels";
import { skins } from "./data/skins";
import { CanvasRenderer } from "./render/canvasRenderer";
import { coinEconomy } from "./constants";
import { PlaceholderAdProvider, type AdProvider } from "./ads";
import { loadSave, saveProgress } from "./storage";
import type { GameState, LevelDefinition, MovePreview, RuntimeVan, Snapshot } from "./types";
import { analyzeMove, cellKey, cloneVan, getOpenGateIds } from "./logic/rules";
import { findSolutionPath } from "./logic/solver";

function haptic(pattern: "select" | "move" | "blocked" | "complete" | "undo"): void {
  if (!navigator.vibrate) return;
  switch (pattern) {
    case "select": navigator.vibrate(8); break;
    case "move": navigator.vibrate(12); break;
    case "blocked": navigator.vibrate([20, 40, 20]); break;
    case "complete": navigator.vibrate([15, 30, 15, 30, 15]); break;
    case "undo": navigator.vibrate(6); break;
  }
}

type DomRefs = {
  canvas: HTMLCanvasElement;
  status: HTMLElement;
  score: HTMLElement;
  level: HTMLElement;
  moves: HTMLElement;
  coins: HTMLElement;
  chapter: HTMLElement;
  chapterRail: HTMLElement;
  overlay: HTMLElement;
  overlayKicker: HTMLElement;
  overlayTitle: HTMLElement;
  overlayBody: HTMLElement;
  overlayStars: HTMLElement;
  retryButton: HTMLButtonElement;
  nextButton: HTMLButtonElement;
  undoButton: HTMLButtonElement;
  hintButton: HTMLButtonElement;
  resetButton: HTMLButtonElement;
  mapButton: HTMLButtonElement;
  tutorialOverlay: HTMLElement;
  tutorialGotIt: HTMLButtonElement;
  shopButton: HTMLButtonElement;
  shopOverlay: HTMLElement;
  shopClose: HTMLButtonElement;
  shopCoinsDisplay: HTMLElement;
  shopTabSkins: HTMLButtonElement;
  shopTabPowerups: HTMLButtonElement;
  shopContent: HTMLElement;
};

export class MoveOutJamGame {
  private readonly refs: DomRefs;
  private readonly state: GameState;
  private readonly renderer: CanvasRenderer;
  private readonly adProvider: AdProvider;
  private tutorialShown = false;
  private resetConfirmTime = 0;

  constructor(refs: DomRefs) {
    const save = loadSave();
    this.refs = refs;
    this.state = {
      levelIndex: 0,
      vans: [],
      exits: [],
      blockers: [],
      gates: [],
      openGateIds: new Set(),
      unlockBursts: [],
      exitBursts: [],
      blockersSet: new Set(),
      selectedId: "",
      preview: null,
      completed: 0,
      moveCount: 0,
      boardRect: { x: 0, y: 0, size: 0, cell: 0 },
      animating: false,
      lastTime: 0,
      overlayOpen: false,
      history: [],
      blockedVanId: "",
      blockedFlash: 0,
      smokePuffs: [],
      coins: save.coins,
      starsByLevel: save.starsByLevel,
      equippedSkin: save.equippedSkin,
      ownedSkins: save.ownedSkins,
      hintsUsedThisLevel: 0,
      undosUsedThisLevel: 0,
      unlockingGates: [],
      shakeAmount: 0,
      shimmerAlpha: 0,
    };
    this.adProvider = new PlaceholderAdProvider();
    this.renderer = new CanvasRenderer({
      canvas: refs.canvas,
      state: this.state,
      getLevelTitle: () => this.getLevel().title,
    });
    this.renderer.setSkin(this.state.equippedSkin);
  }

  start(): void {
    this.bindEvents();
    this.renderer.resize();
    this.loadLevel(0);
    requestAnimationFrame((time) => this.loop(time));
  }

  private getLevel(): LevelDefinition {
    return levels[this.state.levelIndex];
  }

  private bindEvents(): void {
    this.refs.canvas.addEventListener("pointerdown", (event) => this.handlePointer(event));
    this.refs.retryButton.addEventListener("click", () => this.resetLevel());
    this.refs.nextButton.addEventListener("click", () => this.nextLevel());
    this.refs.undoButton.addEventListener("click", () => this.undoMove());
    this.refs.hintButton.addEventListener("click", () => this.requestHint());
    this.refs.resetButton.addEventListener("click", () => this.resetLevel());
    this.refs.mapButton.addEventListener("click", () => this.toggleChapterRail());
    this.refs.tutorialGotIt.addEventListener("click", () => this.hideTutorial());
    this.refs.shopButton.addEventListener("click", () => this.openShop());
    this.refs.shopClose.addEventListener("click", () => this.closeShop());
    this.refs.shopOverlay.addEventListener("click", (e) => {
      if (e.target === this.refs.shopOverlay) this.closeShop();
    });
    this.refs.shopTabSkins.addEventListener("click", () => {
      this.refs.shopTabSkins.classList.add("active");
      this.refs.shopTabPowerups.classList.remove("active");
      this.renderShopSkins();
    });
    this.refs.shopTabPowerups.addEventListener("click", () => {
      this.refs.shopTabPowerups.classList.add("active");
      this.refs.shopTabSkins.classList.remove("active");
      this.refs.shopContent.innerHTML = "<p style='color:#8899a4;text-align:center;padding:20px'>Power-ups coming soon!<br/>Watch ads to earn extra hints and undos.</p>";
    });

    window.addEventListener("keydown", (event) => {
      if (event.code === "KeyR") this.resetLevel();
      if (event.code === "KeyN") this.nextLevel();
      if (event.code === "KeyU") this.undoMove();
      if (event.code === "KeyH") this.requestHint();
    });

    window.addEventListener("resize", () => this.renderer.resize());
  }

  private loadLevel(index: number): void {
    const level = levels[index];
    this.state.levelIndex = index;
    this.state.exits = level.exits.map((exit) => ({ ...exit }));
    this.state.blockers = level.blockers.map((blocker) => ({ ...blocker }));
    this.state.gates = (level.gates ?? []).map((gate) => ({ ...gate }));
    this.state.blockersSet = new Set(level.blockers.map((blocker) => cellKey(blocker.x, blocker.y)));
    this.state.vans = level.vans.map(cloneVan);
    this.state.openGateIds = getOpenGateIds(this.state.gates, this.state.vans);
    this.state.unlockBursts = [];
    this.state.exitBursts = [];
    this.state.smokePuffs = [];
    this.state.unlockingGates = [];
    this.state.shakeAmount = 0;
    this.state.shimmerAlpha = 0;
    this.state.selectedId = "";
    this.state.preview = null;
    this.state.completed = 0;
    this.state.moveCount = 0;
    this.state.animating = false;
    this.state.history = [];
    this.state.blockedVanId = "";
    this.state.blockedFlash = 0;
    this.state.hintsUsedThisLevel = 0;
    this.state.undosUsedThisLevel = 0;
    this.resetConfirmTime = 0;
    this.hideOverlay();
    this.updateHud();
    this.drawChapterRail();
    this.refs.status.textContent = level.tutorial ?? level.hint;
    if (index === 0 && !this.tutorialShown) {
      this.showTutorial();
    }
  }

  private resetLevel(): void {
    if (this.state.moveCount > 0 && this.state.history.length > 0) {
      const now = Date.now();
      if (now - this.resetConfirmTime > 1500) {
        this.resetConfirmTime = now;
        this.refs.status.textContent = "Press R again to confirm reset.";
        return;
      }
    }
    this.resetConfirmTime = 0;
    this.loadLevel(this.state.levelIndex);
    this.refs.status.textContent = this.getLevel().hint;
  }

  private nextLevel(): void {
    const next = (this.state.levelIndex + 1) % levels.length;
    this.loadLevel(next);
    this.refs.status.textContent = levels[next].tutorial ?? levels[next].hint;
  }

  private snapshotState(): Snapshot {
    return {
      vans: this.state.vans.map((van) => ({
        x: van.x,
        y: van.y,
        drawX: van.drawX,
        drawY: van.drawY,
        targetX: van.targetX,
        targetY: van.targetY,
        removed: van.removed,
      })),
      completed: this.state.completed,
      moveCount: this.state.moveCount,
      selectedId: this.state.selectedId,
    };
  }

  private applySnapshot(snapshot: Snapshot, animate = false): void {
    this.state.vans.forEach((van, index) => {
      const saved = snapshot.vans[index];
      if (animate) {
        // Animate: keep current draw position, set target to snapshot position
        van.targetX = saved.x;
        van.targetY = saved.y;
      } else {
        van.drawX = saved.drawX;
        van.drawY = saved.drawY;
        van.targetX = saved.targetX;
        van.targetY = saved.targetY;
      }
      van.x = saved.x;
      van.y = saved.y;
      van.removed = saved.removed;
      van.exiting = false;
    });
    this.state.completed = snapshot.completed;
    this.state.moveCount = snapshot.moveCount;
    this.state.selectedId = snapshot.selectedId;
    this.state.preview = this.state.selectedId ? this.computePreviewForId(this.state.selectedId) : null;
    this.state.openGateIds = getOpenGateIds(this.state.gates, this.state.vans);
    this.state.unlockBursts = [];
    this.state.exitBursts = [];
    this.state.smokePuffs = [];
    this.state.animating = animate;
    this.updateHud();
  }

  private updateHud(): void {
    const level = this.getLevel();
    this.refs.score.textContent = `Sailed out: ${this.state.completed} / ${level.vans.length}`;
    this.refs.level.textContent = `Level ${level.id} / ${levels.length} - ${level.title}`;
    this.refs.moves.textContent = `Moves: ${this.state.moveCount}  Par: ${level.par}`;
    this.refs.coins.textContent = `${this.state.coins}`;
    this.refs.chapter.textContent = level.chapter;
    this.refs.undoButton.disabled = this.state.history.length === 0 || this.state.animating || this.state.overlayOpen;
    this.refs.hintButton.disabled = this.state.animating || this.state.overlayOpen;
  }

  private drawChapterRail(): void {
    this.refs.chapterRail.replaceChildren();
    for (const level of levels) {
      const button = document.createElement("button");
      button.className = "level-node";
      if (level.id - 1 === this.state.levelIndex) button.classList.add("active");
      button.type = "button";
      button.textContent = String(level.id);
      button.title = `${level.title} - ${level.difficulty}`;
      button.addEventListener("click", () => this.loadLevel(level.id - 1));
      const stars = this.state.starsByLevel[level.id] ?? 0;
      if (stars > 0) {
        button.dataset.stars = "*".repeat(stars);
      }
      this.refs.chapterRail.appendChild(button);
    }
  }

  private toggleChapterRail(): void {
    this.refs.chapterRail.classList.toggle("collapsed");
  }

  private computePreviewForId(vanId: string): MovePreview | null {
    const van = this.state.vans.find((item) => item.id === vanId && !item.removed);
    if (!van) return null;
    return analyzeMove(van, this.state.vans, this.state.exits, this.state.blockersSet, this.getLevel().gates);
  }

  private handlePointer(event: PointerEvent): void {
    if (this.state.overlayOpen || this.state.animating) return;

    const cell = this.renderer.pointToCell(event.clientX, event.clientY);
    if (!cell) {
      this.state.selectedId = "";
      this.state.preview = null;
      return;
    }

    const van = this.state.vans.find(
      (item) => !item.removed && item.x === cell.x && item.y === cell.y,
    );

    if (!van) {
      this.state.selectedId = "";
      this.state.preview = null;
      if (this.state.blockersSet.has(cellKey(cell.x, cell.y))) {
        this.refs.status.textContent = "Hazard buoy fixed. Open another channel around it.";
        return;
      }
      this.refs.status.textContent = "Tap a ship to preview its channel. Hazards never move.";
      return;
    }

    if (this.state.selectedId === van.id && this.state.preview && !this.state.preview.blocked) {
      this.executeMove(van, this.state.preview);
      return;
    }

    this.previewVan(van);
  }

  private executeMove(van: RuntimeVan, preview: MovePreview): void {
    if (!preview || preview.blocked || this.state.animating || this.state.overlayOpen) return;

    this.hideTutorial();
    this.state.history.push(this.snapshotState());
    this.state.moveCount += 1;
    this.state.selectedId = van.id;
    this.state.preview = preview;
    van.x = preview.targetX;
    van.y = preview.targetY;
    van.targetX = preview.targetX;
    van.targetY = preview.targetY;
    van.exiting = preview.canExit;
    if (preview.canExit) {
      this.state.shakeAmount = Math.max(this.state.shakeAmount, 3);
      this.state.exitBursts.push({
        x: preview.targetX,
        y: preview.targetY,
        color: van.color,
        age: 0,
        duration: 0.55,
      });
    }
    this.state.animating = true;
    haptic("move");
    playSlide();
    if (preview.canExit) playExit();
    this.updateHud();
    this.refs.status.textContent = preview.canExit
      ? "Channel clear. Tap into the next chain."
      : "Good move. Now use the new channel.";
  }

  private previewVan(van: RuntimeVan): void {
    this.state.selectedId = van.id;
    this.state.preview = this.computePreviewForId(van.id);

    if (!this.state.preview || this.state.preview.blocked) {
      haptic("blocked");
      playBlocked();
      this.triggerBlockedFeedback(van.id);
      this.refs.status.textContent = "Blocked here. Try another channel or use Undo.";
      return;
    }

    haptic("select");
    playSelect();
    this.refs.status.textContent = this.state.preview.canExit
      ? "Preview ready. Tap the same ship again to send it out."
      : "Preview ready. Tap the same ship again to confirm the slide.";
  }

  private undoMove(): void {
    if (this.state.animating || this.state.history.length === 0) return;
    if (this.state.undosUsedThisLevel >= coinEconomy.freeUndosPerLevel) {
      if (this.state.coins < coinEconomy.undoCost) {
        if (this.adProvider.isRewardedAvailable("rewarded_undo")) {
          this.showAdForUndo();
          return;
        }
        this.refs.status.textContent = `Need ${coinEconomy.undoCost} coins for extra undo.`;
        return;
      }
      this.state.coins -= coinEconomy.undoCost;
      this.updateHud();
    }
    this.state.undosUsedThisLevel++;
    this.hideOverlay();
    const snapshot = this.state.history.pop();
    if (!snapshot) return;
    playUndo();
    this.applySnapshot(snapshot, true);
    this.refs.status.textContent = "Step undone. Try a cleaner channel.";
  }

  private requestHint(): void {
    if (this.state.animating || this.state.overlayOpen) return;

    if (this.state.hintsUsedThisLevel >= coinEconomy.freeHintsPerLevel) {
      if (this.state.coins < coinEconomy.hintCost) {
        if (this.adProvider.isRewardedAvailable("rewarded_hint")) {
          this.showAdForHint();
          return;
        }
        this.refs.status.textContent = `Need ${coinEconomy.hintCost} coins for extra hint.`;
        return;
      }
      this.state.coins -= coinEconomy.hintCost;
      this.updateHud();
    }
    this.state.hintsUsedThisLevel++;

    const solution = findSolutionPath(
      this.getLevel(),
      this.state.blockersSet,
      this.state.vans.map((van) => ({ x: van.x, y: van.y, removed: van.removed })),
    );

    if (!solution || solution.length === 0) {
      this.refs.status.textContent = "No clean channel from here. Undo or retry this board.";
      return;
    }

    const targetIndex = solution[0];
    const targetId = this.state.vans[targetIndex].id;
    const van = this.state.vans.find((item) => item.id === targetId);
    if (!van || van.removed) {
      this.refs.status.textContent = "Hint is refreshing. Try again.";
      return;
    }

    this.previewVan(van);

    if (solution.length >= 2) {
      const secondId = this.state.vans[solution[1]].id;
      this.refs.status.textContent = `Hint: ${targetId.replace("-", " ")} first, then ${secondId.replace("-", " ")}.`;
    } else {
      this.refs.status.textContent = `Hint: the next strong ship is ${targetId.replace("-", " ")}.`;
    }
  }

  private triggerBlockedFeedback(vanId: string): void {
    this.state.blockedVanId = vanId;
    this.state.blockedFlash = 0.35;
  }

  private updateGateFeedback(): void {
    const nextOpenGateIds = getOpenGateIds(this.state.gates, this.state.vans);
    let anyUnlocked = false;
    for (const gate of this.state.gates) {
      if (!this.state.openGateIds.has(gate.id) && nextOpenGateIds.has(gate.id)) {
        anyUnlocked = true;
        this.state.unlockBursts.push({
          x: gate.x,
          y: gate.y,
          color: gate.color,
          age: 0,
          duration: 0.72,
        });
        this.state.unlockingGates.push({ id: gate.id, age: 0 });
      }
    }
    if (anyUnlocked) playGateUnlock();
    this.state.openGateIds = nextOpenGateIds;
  }

  private updateBursts(delta: number): void {
    const keepActive = (burst: { age: number; duration: number }) => {
      burst.age += delta;
      return burst.age < burst.duration;
    };
    this.state.exitBursts = this.state.exitBursts.filter(keepActive);
    this.state.unlockBursts = this.state.unlockBursts.filter(keepActive);
    this.state.smokePuffs = this.state.smokePuffs.filter(keepActive);
    this.state.unlockingGates = this.state.unlockingGates.filter((g) => {
      g.age += delta;
      return g.age < 0.55;
    });
  }

  private getStarCount(): number {
    const par = this.getLevel().par;
    if (this.state.moveCount <= par) return 3;
    if (this.state.moveCount <= par + 2) return 2;
    return 1;
  }

  private grantLevelReward(stars: number): void {
    const levelId = this.getLevel().id;
    const previousStars = this.state.starsByLevel[levelId] ?? 0;
    if (stars > previousStars) {
      this.state.starsByLevel[levelId] = stars;
      this.state.coins += 20 + stars * 10;
    }
    saveProgress({
      unlockedLevel: Math.max(levelId + 1, 1),
      coins: this.state.coins,
      starsByLevel: this.state.starsByLevel,
      equippedSkin: this.state.equippedSkin,
      ownedSkins: this.state.ownedSkins,
    });
  }

  private showOverlay(kicker: string, title: string, body: string, stars: number, nextLabel = "Next"): void {
    this.refs.overlayKicker.textContent = kicker;
    this.refs.overlayTitle.textContent = title;
    this.refs.overlayBody.textContent = body;
    this.refs.overlayStars.textContent = `[${"*".repeat(Math.max(1, stars))}]`;
    this.refs.nextButton.textContent = nextLabel;
    this.refs.overlay.classList.remove("hidden");
    this.state.overlayOpen = true;
  }

  private hideOverlay(): void {
    this.refs.overlay.classList.add("hidden");
    this.state.overlayOpen = false;
  }

  private showTutorial(): void {
    this.tutorialShown = true;
    this.refs.tutorialOverlay.classList.remove("hidden");
  }

  private hideTutorial(): void {
    this.refs.tutorialOverlay.classList.add("hidden");
  }

  private update(delta: number): void {
    let stillAnimating = false;

    for (const van of this.state.vans) {
      if (van.removed) continue;

      const speed = 9 * delta;
      van.drawX += (van.targetX - van.drawX) * Math.min(1, speed);
      van.drawY += (van.targetY - van.drawY) * Math.min(1, speed);

      if (
        Math.abs(van.drawX - van.targetX) > 0.01 ||
        Math.abs(van.drawY - van.targetY) > 0.01
      ) {
        stillAnimating = true;
        continue;
      }

      van.drawX = van.targetX;
      van.drawY = van.targetY;

      if (van.exiting) {
        van.removed = true;
        van.exiting = false;
        this.state.completed += 1;
        this.updateGateFeedback();
        this.updateHud();

        if (this.state.completed === this.getLevel().vans.length) {
          playLevelComplete();
          this.state.shimmerAlpha = 0.55;
          const stars = this.getStarCount();
          this.grantLevelReward(stars);
          this.drawChapterRail();
          this.refs.status.textContent = "Harbor cleared.";
          if (this.state.levelIndex < levels.length - 1) {
            this.showOverlay(
              "Level Clear",
              "Shipping wave cleared.",
              `You finished in ${this.state.moveCount} moves. Par is ${this.getLevel().par}.`,
              stars,
            );
          } else {
            this.showOverlay(
              "Chapter Clear",
              "All ocean channels completed.",
              `You cleared the current harbor set with ${this.state.coins} coins banked.`,
              stars,
              "Play Again",
            );
          }
        } else if (!stillAnimating) {
          const solution = findSolutionPath(
            this.getLevel(),
            this.state.blockersSet,
            this.state.vans.map((item) => ({ x: item.x, y: item.y, removed: item.removed })),
          );
          if (!solution) this.refs.status.textContent = "No channel from here. Undo or retry this board.";
        }
      }
    }

    this.state.animating = stillAnimating;

    if (!stillAnimating && this.state.completed < this.getLevel().vans.length) {
      this.updateHud();
    }

    if (this.state.blockedFlash > 0) {
      this.state.blockedFlash = Math.max(0, this.state.blockedFlash - delta);
      if (this.state.blockedFlash === 0) this.state.blockedVanId = "";
    }

    // Emit smoke puffs from each visible van's funnel
    for (const van of this.state.vans) {
      if (van.removed) continue;
      // Only emit occasionally per van (random chance per frame ~15%)
      if (Math.random() > 0.15) continue;
      const smokeX = van.drawX + (van.dir === "right" ? -0.25 : van.dir === "left" ? 0.25 : 0);
      const smokeY = van.drawY + (van.dir === "down" ? -0.25 : van.dir === "up" ? 0.25 : 0) - 0.18;
      this.state.smokePuffs.push({
        x: smokeX,
        y: smokeY,
        color: "rgba(220,225,230,0.6)",
        age: 0,
        duration: 0.55 + Math.random() * 0.2,
      });
    }

    this.updateBursts(delta);

    // Shake decay
    if (this.state.shakeAmount > 0.01) {
      this.state.shakeAmount *= Math.pow(0.008, delta);
    } else {
      this.state.shakeAmount = 0;
    }

    // Shimmer fade
    if (this.state.shimmerAlpha > 0.001) {
      this.state.shimmerAlpha *= Math.pow(0.02, delta);
    } else {
      this.state.shimmerAlpha = 0;
    }
  }

  private loop(timestamp: number): void {
    if (!this.state.lastTime) this.state.lastTime = timestamp;
    const delta = Math.min((timestamp - this.state.lastTime) / 1000, 0.05);
    this.state.lastTime = timestamp;

    this.update(delta);
    this.renderer.render(timestamp);
    requestAnimationFrame((time) => this.loop(time));
  }

  // ── Shop ──────────────────────────────────────────

  private openShop(): void {
    this.state.overlayOpen = true;
    this.refs.shopOverlay.classList.remove("hidden");
    this.refs.shopCoinsDisplay.textContent = String(this.state.coins);
    this.renderShopSkins();
  }

  private closeShop(): void {
    this.state.overlayOpen = false;
    this.refs.shopOverlay.classList.add("hidden");
  }

  // ── Ads ──────────────────────────────────────────

  private showAdForHint(): void {
    this.adProvider.showRewarded(
      "rewarded_hint",
      (reward) => {
        this.state.hintsUsedThisLevel = Math.max(0, this.state.hintsUsedThisLevel - (reward.hints ?? 3));
        this.refs.status.textContent = "Ad complete! 3 extra hints granted.";
        this.requestHint();
      },
      () => { this.refs.status.textContent = "Ad skipped. Earn coins to buy hints."; },
    );
  }

  private showAdForUndo(): void {
    this.adProvider.showRewarded(
      "rewarded_undo",
      (reward) => {
        this.state.undosUsedThisLevel = Math.max(0, this.state.undosUsedThisLevel - (reward.undos ?? 3));
        this.refs.status.textContent = "Ad complete! 3 extra undos granted.";
        this.undoMove();
      },
      () => { this.refs.status.textContent = "Ad skipped. Earn coins to buy undos."; },
    );
  }

  private renderShopSkins(): void {
    const container = this.refs.shopContent;
    container.innerHTML = "";

    for (const skin of skins) {
      const item = document.createElement("div");
      item.className = "shop-item";

      const owned = this.state.ownedSkins.includes(skin.id);
      const equipped = this.state.equippedSkin === skin.id;

      item.innerHTML = `
        <canvas class="skin-preview" width="120" height="50"></canvas>
        <div class="skin-name">${skin.name}</div>
        <div class="skin-rarity ${skin.rarity}">${skin.rarity}</div>
      `;

      const canvas = item.querySelector("canvas")!;
      this.renderSkinPreview(canvas, skin);

      const actionBtn = document.createElement("button");
      actionBtn.className = "shop-action";

      if (equipped) {
        actionBtn.textContent = "Equipped";
        actionBtn.classList.add("owned");
      } else if (owned) {
        actionBtn.textContent = "Equip";
        actionBtn.classList.add("equip");
        actionBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          this.equipSkin(skin.id);
        });
      } else {
        actionBtn.textContent = `${skin.price} coins`;
        actionBtn.classList.add("buy");
        if (this.state.coins < skin.price) actionBtn.style.opacity = "0.5";
        actionBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          this.purchaseSkin(skin.id);
        });
      }

      item.appendChild(actionBtn);
      container.appendChild(item);
    }
  }

  private renderSkinPreview(canvas: HTMLCanvasElement, skin: import("./types").ShipSkin): void {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = 120 * dpr;
    canvas.height = 50 * dpr;
    canvas.style.width = "120px";
    canvas.style.height = "50px";
    ctx.scale(dpr, dpr);

    // Draw a mini ship facing right
    const cx = 60, cy = 25;
    const sW = 50, sH = 28;
    const hullColor = skin.palette.hull?.["#e63946"] ?? "#e63946";

    ctx.save();
    ctx.translate(cx, cy);

    // Mini hull
    ctx.fillStyle = hullColor;
    ctx.beginPath();
    ctx.moveTo(-sW * 0.43, -sH * 0.08);
    ctx.lineTo(sW * 0.34, -sH * 0.16);
    ctx.lineTo(sW * 0.47, -sH * 0.04);
    ctx.lineTo(sW * 0.49, sH * 0.04);
    ctx.lineTo(sW * 0.36, sH * 0.16);
    ctx.quadraticCurveTo(0, sH * 0.25, -sW * 0.43, sH * 0.18);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.30)";
    ctx.lineWidth = 1;
    ctx.stroke();

    // Mini cabin
    const cabinColor = skin.palette.cabin ?? "#f4f7fa";
    ctx.fillStyle = cabinColor;
    ctx.fillRect(-sW * 0.15, -sH * 0.28, sW * 0.20, sH * 0.18);
    ctx.strokeStyle = "rgba(255,255,255,0.20)";
    ctx.strokeRect(-sW * 0.15, -sH * 0.28, sW * 0.20, sH * 0.18);

    // Mini funnel
    const funnelColor = skin.palette.funnel?.["#e63946"] ?? "#e63946";
    ctx.fillStyle = funnelColor;
    ctx.fillRect(-sW * 0.05, -sH * 0.22, sW * 0.08, sH * 0.14);
    ctx.strokeStyle = "rgba(255,255,255,0.20)";
    ctx.strokeRect(-sW * 0.05, -sH * 0.22, sW * 0.08, sH * 0.14);

    // Direction chevron
    ctx.fillStyle = "rgba(255,255,255,0.60)";
    ctx.beginPath();
    ctx.moveTo(sW * 0.28, 0);
    ctx.lineTo(sW * 0.08, -sH * 0.25);
    ctx.lineTo(sW * 0.08, -sH * 0.08);
    ctx.lineTo(-sW * 0.25, -sH * 0.08);
    ctx.lineTo(-sW * 0.25, sH * 0.08);
    ctx.lineTo(sW * 0.08, sH * 0.08);
    ctx.lineTo(sW * 0.08, sH * 0.25);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  private purchaseSkin(skinId: import("./types").SkinId): void {
    const skin = skins.find((s) => s.id === skinId);
    if (!skin) return;
    if (this.state.ownedSkins.includes(skinId)) return;
    if (this.state.coins < skin.price) return;

    this.state.coins -= skin.price;
    this.state.ownedSkins.push(skinId);
    this.state.equippedSkin = skinId;
    this.renderer.setSkin(skinId);
    this.renderShopSkins();
    this.refs.shopCoinsDisplay.textContent = String(this.state.coins);
    this.updateHud();

    saveProgress({
      unlockedLevel: this.state.levelIndex + 1,
      coins: this.state.coins,
      starsByLevel: this.state.starsByLevel,
      equippedSkin: this.state.equippedSkin,
      ownedSkins: this.state.ownedSkins,
    });
  }

  private equipSkin(skinId: import("./types").SkinId): void {
    if (!this.state.ownedSkins.includes(skinId)) return;
    this.state.equippedSkin = skinId;
    this.renderer.setSkin(skinId);
    this.renderShopSkins();

    saveProgress({
      unlockedLevel: this.state.levelIndex + 1,
      coins: this.state.coins,
      starsByLevel: this.state.starsByLevel,
      equippedSkin: this.state.equippedSkin,
      ownedSkins: this.state.ownedSkins,
    });
  }
}
