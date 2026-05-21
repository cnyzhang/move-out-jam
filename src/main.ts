import "./styles.css";
import { MoveOutJamGame } from "./game";

function getElement<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing required element: ${id}`);
  return element as T;
}

const game = new MoveOutJamGame({
  canvas: getElement<HTMLCanvasElement>("game"),
  status: getElement("status"),
  score: getElement("score"),
  level: getElement("level"),
  moves: getElement("moves"),
  coins: getElement("coins"),
  chapter: getElement("chapter"),
  chapterRail: getElement("chapter-rail"),
  overlay: getElement("overlay"),
  overlayKicker: getElement("overlay-kicker"),
  overlayTitle: getElement("overlay-title"),
  overlayBody: getElement("overlay-body"),
  overlayStars: getElement("overlay-stars"),
  retryButton: getElement<HTMLButtonElement>("retry-button"),
  nextButton: getElement<HTMLButtonElement>("next-button"),
  undoButton: getElement<HTMLButtonElement>("undo-button"),
  hintButton: getElement<HTMLButtonElement>("hint-button"),
  resetButton: getElement<HTMLButtonElement>("reset-button"),
  mapButton: getElement<HTMLButtonElement>("map-button"),
  tutorialOverlay: getElement("tutorial-overlay"),
  tutorialGotIt: getElement<HTMLButtonElement>("tutorial-got-it"),
  shopButton: getElement<HTMLButtonElement>("shop-button"),
  shopOverlay: getElement("shop-overlay"),
  shopClose: getElement<HTMLButtonElement>("shop-close"),
  shopCoinsDisplay: getElement("shop-coins-display"),
  shopTabSkins: getElement<HTMLButtonElement>("shop-tab-skins"),
  shopTabPowerups: getElement<HTMLButtonElement>("shop-tab-powerups"),
  shopContent: getElement("shop-content"),
});

game.start();
