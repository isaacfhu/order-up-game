import * as scoreUtils from "./scoreUtils.ts";
import * as timer from "./timer.ts";
import * as recipe from "./recipe.ts";
import * as objects from "./objects.ts";
import * as sounds from "./sounds.ts";
import * as intro from "./intro.ts";

// canvas
const canvas = document.getElementById("game-canvas") as HTMLCanvasElement;
const ctx = canvas.getContext("2d")!;

// constants
const COLOR_CREAM_RGB = "255, 255, 240";
const TRAIL_RGB = "66, 66, 66";
const TRAIL_WIDTH = 10;

const GAME_MS = 60_000;
const FADE_MS = 1_000;

const trailSet = new Set<TrailPoint>();

// classes
class TrailPoint {
  constructor(
    public x: number,
    public y: number,
    public prevX: number,
    public prevY: number,
    public creationTime: number = Date.now(),
  ) {}
}

// variables
let gameState: "intro" | "playing" = "intro";
let is_drawing = false;
let prevPos: { x: number; y: number } = { x: 0, y: 0 };

// functions
function initCanvas() {
  canvas.style.border = "2px solid red";
  canvas.style.display = "block";

  canvas.style.width = "100vw";
  canvas.style.height = "100vh";

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  ctx.fillStyle = `rgb(${COLOR_CREAM_RGB})`;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  scoreUtils.initScoreCanvas(
    ctx,
    150,
    75,
    "rgba(155, 250, 155, 0.85)",
    "purple",
    "Score: 0",
    "HighScore: 0",
  );
}

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function resetGame() {
  trailSet.clear();
  prevPos = { x: 0, y: 0 };
  scoreUtils.resetScore();
  recipe.newRecipe();
  objects.clear();
  timer.startTimer(GAME_MS, resetGame);
}

function getMousePos(e: MouseEvent) {
  // in canvas
  const rect = canvas.getBoundingClientRect();

  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;

  return {
    x: (e.clientX - rect.left) * scaleX,
    y: (e.clientY - rect.top) * scaleY,
  };
}
function resetPrevPos() {
  prevPos = { x: 0, y: 0 };
  is_drawing = false;
  console.log("down");
}

function clearCanvas() {
  ctx.fillStyle = `rgb(${COLOR_CREAM_RGB})`;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawSegment(
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  opacity: number,
) {
  ctx.beginPath();
  ctx.lineWidth = TRAIL_WIDTH;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = `rgba(${TRAIL_RGB}, ${opacity})`;
  ctx.moveTo(fromX, fromY);
  ctx.lineTo(toX + 1, toY + 1);
  ctx.stroke();
}

function paint(x: number, y: number) {
  const from = prevPos.x === 0 && prevPos.y === 0 ? { x, y } : prevPos;

  const point: TrailPoint = new TrailPoint(x, y, from.x, from.y);
  trailSet.add(point);
  objects.cutAlong(from.x, from.y, x, y);
  prevPos = { x, y };
}

function updateTrailFade() {
  const currentTime = Date.now();

  clearCanvas();

  trailSet.forEach((trail) => {
    const ms = currentTime - trail.creationTime;

    if (ms >= FADE_MS) {
      trailSet.delete(trail);
      return;
    }

    const alpha = 1 - ms / FADE_MS;
    drawSegment(trail.prevX, trail.prevY, trail.x, trail.y, alpha);
  });
}

// execute

initCanvas();
recipe.newRecipe();

function loop() {
  if (gameState === "intro") {
    clearCanvas();
    intro.drawIntro(ctx, canvas.width, canvas.height, GAME_MS / 1000);
    requestAnimationFrame(loop);
    return;
  }

  updateTrailFade();
  objects.update(canvas.width, canvas.height);
  objects.draw(ctx);
  scoreUtils.drawScoreZone(ctx);
  recipe.drawRecipe(ctx, canvas.width * 0.95, canvas.height * 0.95);
  timer.updateTimer();
  timer.drawTimer(ctx, canvas.width * 0.95, canvas.height * 0.05);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// events

canvas.addEventListener("mousedown", (e) => {
  sounds.startMusic();

  if (gameState === "intro") {
    gameState = "playing";
    resetGame();
    return;
  }

  is_drawing = true;
});

canvas.addEventListener("mousemove", (e) => {
  if (!is_drawing) return;
  const pos = getMousePos(e);
  paint(pos.x, pos.y);
});

canvas.addEventListener("mouseup", () => resetPrevPos());

window.addEventListener("keydown", (e) => {
  if (e.key === "m" || e.key === "M") sounds.toggleMute();
});
/*
const RADIUS = 1;

function paint(x: number, y: number) {
  ctx.beginPath();
  ctx.fillStyle = "blue";

  ctx.arc(x, y, RADIUS, 0, 2 * Math.PI);
  ctx.fill();

  ctx.closePath();
}
*/

/*
function drawstuff() {
  ctx.fillStyle = "black";
  ctx.beginPath();
  ctx.lineWidth = 20;
  ctx.strokeStyle = "blue";

  ctx.moveTo(10, 10);
  ctx.lineTo(500, 500);
  ctx.lineTo(500, 250);
  ctx.lineTo(510, 250);
  ctx.stroke();

  ctx.closePath();
}

drawstuff()
*/
