"use strict";

const canvas = document.getElementById("game");
const context = canvas.getContext("2d");
const scoreElement = document.getElementById("score");
const difficultyLabel = document.getElementById("difficultyLabel");
const restartButton = document.getElementById("restartButton");
const scoresButton = document.getElementById("scoresButton");
const backToGameButton = document.getElementById("backToGameButton");
const gameScreen = document.querySelector("[data-screen='game']");
const scoresScreen = document.querySelector("[data-screen='scores']");
const boardStage = document.querySelector(".board-stage");
const boardWrap = document.querySelector(".board-wrap");
const overlay = document.getElementById("overlay");
const overlayBadge = document.getElementById("overlayBadge");
const overlayKicker = document.getElementById("overlayKicker");
const overlayTitle = document.getElementById("overlayTitle");
const overlayText = document.getElementById("overlayText");
const overlaySummary = document.getElementById("overlaySummary");
const startSteps = document.querySelector(".start-steps");
const startButton = document.getElementById("startButton");
const difficultyPicker = document.getElementById("difficultyPicker");
const difficultyInputs = document.querySelectorAll("[name='difficulty']");
const highScoresList = document.getElementById("highScoresList");
const controlButtons = document.querySelectorAll("[data-direction]");

const GRID_SIZE = 20;
const TICK_TIME = 115;
const SWIPE_THRESHOLD = 24;
const HIGH_SCORES_KEY = "snake-high-scores";
const MAX_HIGH_SCORES = 10;

const DIFFICULTIES = {
  easy: { label: "Łatwy", speed: 0.25 },
  medium: { label: "Średni", speed: 0.5 },
  normal: { label: "Normalny", speed: 1 },
};

const DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const KEY_DIRECTIONS = {
  ArrowUp: "up",
  w: "up",
  W: "up",
  ArrowDown: "down",
  s: "down",
  S: "down",
  ArrowLeft: "left",
  a: "left",
  A: "left",
  ArrowRight: "right",
  d: "right",
  D: "right",
};

let snake;
let food;
let direction;
let nextDirection;
let score;
let timerId = null;
let gameState = "ready";
let canChangeDirection;
let difficulty = "normal";
let highScores = loadHighScores();
let swipeStart = null;
let cellSize = 20;
let boardSize = 400;
let pausedByScreen = false;
let activeScreen = "game";

function resetGame() {
  snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 },
  ];
  direction = DIRECTIONS.right;
  nextDirection = DIRECTIONS.right;
  canChangeDirection = true;
  score = 0;
  scoreElement.textContent = score;
  placeFood();
  draw();
}

function startGame() {
  window.clearInterval(timerId);
  difficulty =
    document.querySelector("[name='difficulty']:checked")?.value || "normal";
  difficultyLabel.textContent = `${DIFFICULTIES[difficulty].label} · Punkty`;
  pausedByScreen = false;
  showGameScreen();
  restartGame();
}

function restartGame() {
  window.clearInterval(timerId);
  resetGame();
  gameState = "running";
  overlay.dataset.state = "hidden";
  overlay.hidden = true;
  startTimer();
}

function showStartScreen() {
  pausedByScreen = false;
  setActiveScreen("game");
  resizeBoard();
  gameState = "ready";
  resetGame();
  overlay.dataset.state = "start";
  showOverlay(
    "Gotowy?",
    "Zacznij od razu",
    "Zjedz jak najwięcej owoców, rośnij i nie daj się zamknąć w rogach planszy.",
    "Rozpocznij grę",
  );
}

function startTimer() {
  const tickTime = TICK_TIME / DIFFICULTIES[difficulty].speed;
  timerId = window.setInterval(gameLoop, tickTime);
}

function setActiveScreen(screenName) {
  activeScreen = screenName;
  gameScreen.hidden = screenName !== "game";
  scoresScreen.hidden = screenName !== "scores";
}

function showGameScreen() {
  setActiveScreen("game");
  resizeBoard();

  if (pausedByScreen && gameState === "screen-paused") {
    pausedByScreen = false;
    gameState = "running";
    startTimer();
  }

  overlay.hidden = gameState === "running" || gameState === "screen-paused";
}

function showScoresScreen() {
  if (gameState === "running") {
    window.clearInterval(timerId);
    gameState = "screen-paused";
    pausedByScreen = true;
  } else {
    pausedByScreen = false;
  }

  overlay.hidden = true;
  setActiveScreen("scores");
  renderHighScores();
}

function resizeBoard() {
  if (activeScreen !== "game") {
    return;
  }

  const availableWidth = Math.floor(boardStage.clientWidth);
  const availableHeight = Math.floor(boardStage.clientHeight);
  const outerSize = Math.floor(Math.min(availableWidth, availableHeight));
  if (outerSize <= 2) {
    return;
  }

  const nextSize = outerSize - 2;

  if (nextSize === boardSize) {
    return;
  }

  boardSize = nextSize;
  cellSize = boardSize / GRID_SIZE;
  boardWrap.style.width = `${outerSize}px`;
  boardWrap.style.height = `${outerSize}px`;
  canvas.width = boardSize;
  canvas.height = boardSize;
  draw();
}

function gameLoop() {
  direction = nextDirection;
  canChangeDirection = true;

  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y,
  };
  const ateFood = head.x === food.x && head.y === food.y;
  const bodyToCheck = ateFood ? snake : snake.slice(0, -1);

  if (hitWall(head) || hitSnake(head, bodyToCheck)) {
    endGame();
    return;
  }

  snake.unshift(head);

  if (ateFood) {
    score += 10;
    scoreElement.textContent = score;
    placeFood();
  } else {
    snake.pop();
  }

  draw();
}

function hitWall(position) {
  return (
    position.x < 0 ||
    position.x >= GRID_SIZE ||
    position.y < 0 ||
    position.y >= GRID_SIZE
  );
}

function hitSnake(position, body) {
  return body.some(
    (segment) => segment.x === position.x && segment.y === position.y,
  );
}

function placeFood() {
  const freeCells = [];

  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      if (!snake.some((segment) => segment.x === x && segment.y === y)) {
        freeCells.push({ x, y });
      }
    }
  }

  if (freeCells.length === 0) {
    endGame(true);
    return;
  }

  food = freeCells[Math.floor(Math.random() * freeCells.length)];
}

function setDirection(directionName) {
  if (gameState !== "running" || !canChangeDirection) {
    return;
  }

  const candidate = DIRECTIONS[directionName];
  const isOpposite =
    candidate.x + direction.x === 0 && candidate.y + direction.y === 0;

  if (!isOpposite && candidate !== direction) {
    nextDirection = candidate;
    canChangeDirection = false;
  }
}

function togglePause() {
  if (gameState === "running") {
    window.clearInterval(timerId);
    gameState = "paused";
    overlay.dataset.state = "pause";
    showOverlay(
      "Pauza",
      "Gra zatrzymana",
      "Naciśnij spację lub przycisk, aby wrócić do gry.",
      "Wznów",
      false,
    );
  } else if (gameState === "paused") {
    gameState = "running";
    overlay.hidden = true;
    startTimer();
  }
}

function endGame(won = false) {
  window.clearInterval(timerId);
  gameState = "over";
  overlay.dataset.state = won ? "victory" : "gameover";
  saveHighScore();
  showOverlay(
    won ? "Wygrana" : "Przegrałeś",
    won ? "Cała plansza jest Twoja!" : `Twój wynik: ${score}`,
    won
      ? "Nie ma już wolnego pola. To idealna rozgrywka."
      : "Spróbuj ponownie i pobij swój wynik.",
    "Zagraj ponownie",
  );
}

function showOverlay(kicker, title, text, buttonLabel, showDifficulty = true) {
  overlayKicker.textContent = kicker;
  overlayTitle.textContent = title;
  overlayText.textContent = text;
  startButton.textContent = buttonLabel;
  const state = overlay.dataset.state;
  const isStart = state === "start";
  const isGameOver = state === "gameover" || state === "victory";
  const badgeLabel =
    state === "victory"
      ? "Wygrana"
      : state === "gameover"
        ? "Koniec gry"
      : state === "pause"
        ? "Pauza"
        : "Ekran startowy";

  overlay.classList.toggle("is-start", isStart);
  overlay.classList.toggle("is-gameover", isGameOver);
  overlayBadge.textContent = badgeLabel;
  startSteps.hidden = !isStart;
  overlaySummary.hidden = !isGameOver;
  overlaySummary.textContent = isGameOver
    ? state === "victory"
      ? `Cała plansza jest Twoja. Wynik: ${score} pkt.`
      : `Twój wynik: ${score} pkt. Najlepsze próby zapisują się lokalnie.`
    : "";
  difficultyPicker.hidden = !showDifficulty || !isStart;
  overlay.hidden = false;
}

function loadHighScores() {
  try {
    const savedScores = JSON.parse(localStorage.getItem(HIGH_SCORES_KEY));

    if (!Array.isArray(savedScores)) {
      return [];
    }

    return savedScores
      .filter(
        (entry) =>
          Number.isFinite(entry.score) &&
          typeof entry.difficulty === "string" &&
          DIFFICULTIES[entry.difficulty],
      )
      .sort((first, second) => second.score - first.score)
      .slice(0, MAX_HIGH_SCORES);
  } catch {
    return [];
  }
}

function saveHighScore() {
  highScores.push({ score, difficulty });
  highScores.sort((first, second) => second.score - first.score);
  highScores = highScores.slice(0, MAX_HIGH_SCORES);

  try {
    localStorage.setItem(HIGH_SCORES_KEY, JSON.stringify(highScores));
  } catch {
    // The current session still shows results when storage is unavailable.
  }

  renderHighScores();
}

function renderHighScores() {
  highScoresList.replaceChildren();

  if (highScores.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.className = "empty-score";
    emptyItem.textContent = "Brak zapisanych wyników";
    highScoresList.append(emptyItem);
    return;
  }

  highScores.forEach((entry) => {
    const item = document.createElement("li");
    const content = document.createElement("span");
    const level = document.createElement("span");
    const points = document.createElement("strong");

    content.className = "score-entry";
    level.textContent = DIFFICULTIES[entry.difficulty].label;
    points.textContent = `${entry.score} pkt`;
    content.append(level, points);
    item.append(content);
    highScoresList.append(item);
  });
}

function draw() {
  context.fillStyle = "#131d1a";
  context.fillRect(0, 0, canvas.width, canvas.height);
  drawGrid();

  if (food) {
    drawCell(food, "#ff6b6b", 7);
    context.fillStyle = "rgba(255, 255, 255, 0.5)";
    context.beginPath();
    context.arc(
      food.x * cellSize + 7,
      food.y * cellSize + 7,
      2,
      0,
      Math.PI * 2,
    );
    context.fill();
  }

  snake.forEach((segment, index) => {
    drawCell(segment, index === 0 ? "#a1ffb9" : "#62dc84", 5);
  });
}

function drawGrid() {
  context.strokeStyle = "#1c2925";
  context.lineWidth = 1;

  for (let i = 1; i < GRID_SIZE; i += 1) {
    const position = i * cellSize + 0.5;
    context.beginPath();
    context.moveTo(position, 0);
    context.lineTo(position, canvas.height);
    context.stroke();
    context.beginPath();
    context.moveTo(0, position);
    context.lineTo(canvas.width, position);
    context.stroke();
  }
}

function drawCell(cell, color, radius) {
  const padding = 2;
  const x = cell.x * cellSize + padding;
  const y = cell.y * cellSize + padding;
  const size = cellSize - padding * 2;

  context.fillStyle = color;
  context.beginPath();
  context.roundRect(x, y, size, size, radius);
  context.fill();
}

function handleSwipeEnd(event) {
  if (!swipeStart || swipeStart.pointerId !== event.pointerId) {
    return;
  }

  const deltaX = event.clientX - swipeStart.x;
  const deltaY = event.clientY - swipeStart.y;
  swipeStart = null;

  if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) < SWIPE_THRESHOLD) {
    return;
  }

  if (Math.abs(deltaX) > Math.abs(deltaY)) {
    setDirection(deltaX > 0 ? "right" : "left");
    return;
  }

  setDirection(deltaY > 0 ? "down" : "up");
}

document.addEventListener("keydown", (event) => {
  if (activeScreen !== "game") {
    if (event.key === "Escape") {
      event.preventDefault();
      showGameScreen();
    }
    return;
  }

  if (KEY_DIRECTIONS[event.key]) {
    event.preventDefault();
    setDirection(KEY_DIRECTIONS[event.key]);
  } else if (event.code === "Space") {
    event.preventDefault();
    togglePause();
  } else if (event.key === "r" || event.key === "R") {
    event.preventDefault();
    startGame();
  } else if (event.key === "Enter" && gameState !== "running") {
    gameState === "paused" ? togglePause() : startGame();
  }
});

startButton.addEventListener("click", () => {
  gameState === "paused" ? togglePause() : startGame();
});

restartButton.addEventListener("click", () => {
  startGame();
});

scoresButton.addEventListener("click", () => {
  showScoresScreen();
});

backToGameButton.addEventListener("click", () => {
  showGameScreen();
});

controlButtons.forEach((button) => {
  button.addEventListener("pointerdown", () => {
    setDirection(button.dataset.direction);
  });
});

canvas.addEventListener("pointerdown", (event) => {
  if (gameState !== "running" || event.pointerType === "mouse") {
    return;
  }

  swipeStart = {
    x: event.clientX,
    y: event.clientY,
    pointerId: event.pointerId,
  };

  canvas.setPointerCapture(event.pointerId);
});

canvas.addEventListener("pointerup", handleSwipeEnd);
canvas.addEventListener("pointercancel", () => {
  swipeStart = null;
});
canvas.addEventListener("lostpointercapture", () => {
  swipeStart = null;
});

difficultyInputs.forEach((input) => {
  input.addEventListener("change", () => {
    difficultyLabel.textContent = `${DIFFICULTIES[input.value].label} · Punkty`;
  });
});

const resizeObserver = new ResizeObserver(() => {
  resizeBoard();
});

resizeObserver.observe(boardStage);
window.addEventListener("resize", resizeBoard);

renderHighScores();

showStartScreen();
