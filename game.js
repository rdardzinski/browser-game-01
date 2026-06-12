"use strict";

const canvas = document.getElementById("game");
const context = canvas.getContext("2d");
const scoreElement = document.getElementById("score");
const overlay = document.getElementById("overlay");
const overlayKicker = document.getElementById("overlayKicker");
const overlayTitle = document.getElementById("overlayTitle");
const overlayText = document.getElementById("overlayText");
const startButton = document.getElementById("startButton");
const controlButtons = document.querySelectorAll("[data-direction]");

const GRID_SIZE = 20;
const CELL_SIZE = canvas.width / GRID_SIZE;
const TICK_TIME = 115;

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
  resetGame();
  gameState = "running";
  overlay.hidden = true;
  timerId = window.setInterval(gameLoop, TICK_TIME);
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
    showOverlay(
      "Pauza",
      "Gra zatrzymana",
      "Naciśnij spację lub przycisk, aby wrócić do gry.",
      "Wznów",
    );
  } else if (gameState === "paused") {
    gameState = "running";
    overlay.hidden = true;
    timerId = window.setInterval(gameLoop, TICK_TIME);
  }
}

function endGame(won = false) {
  window.clearInterval(timerId);
  gameState = "over";
  showOverlay(
    won ? "Zwycięstwo" : "Koniec gry",
    won ? "Cała plansza jest Twoja!" : `Wynik: ${score}`,
    won
      ? "Nie ma już wolnego pola. To idealna rozgrywka."
      : "Spróbuj ponownie i pobij swój wynik.",
    "Zagraj ponownie",
  );
}

function showOverlay(kicker, title, text, buttonLabel) {
  overlayKicker.textContent = kicker;
  overlayTitle.textContent = title;
  overlayText.textContent = text;
  startButton.textContent = buttonLabel;
  overlay.hidden = false;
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
      food.x * CELL_SIZE + 7,
      food.y * CELL_SIZE + 7,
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
    const position = i * CELL_SIZE + 0.5;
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
  const x = cell.x * CELL_SIZE + padding;
  const y = cell.y * CELL_SIZE + padding;
  const size = CELL_SIZE - padding * 2;

  context.fillStyle = color;
  context.beginPath();
  context.roundRect(x, y, size, size, radius);
  context.fill();
}

document.addEventListener("keydown", (event) => {
  if (KEY_DIRECTIONS[event.key]) {
    event.preventDefault();
    setDirection(KEY_DIRECTIONS[event.key]);
  } else if (event.code === "Space") {
    event.preventDefault();
    togglePause();
  } else if (event.key === "Enter" && gameState !== "running") {
    gameState === "paused" ? togglePause() : startGame();
  }
});

startButton.addEventListener("click", () => {
  gameState === "paused" ? togglePause() : startGame();
});

controlButtons.forEach((button) => {
  button.addEventListener("pointerdown", () => {
    setDirection(button.dataset.direction);
  });
});

resetGame();
