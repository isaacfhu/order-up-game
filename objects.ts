import * as scoreUtils from "./scoreUtils.ts";
import * as recipe from "./recipe.ts";
import * as sounds from "./sounds.ts";

// sounds
import collectUrl from "./sfx/collect.mp3";
import completeUrl from "./sfx/complete.mp3";
import missUrl from "./sfx/miss.mp3";
const sCollect = new Audio(collectUrl);
const sComplete = new Audio(completeUrl);
const sMiss = new Audio(missUrl);

//types / classes
type FruitType = { color: string; radius: number };

class Fruit {
  constructor(
    public name: string,
    public x: number,
    public y: number,
    public vx: number,
    public vy: number,
    public radius: number,
    public color: string,
  ) {}
}

class Piece {
  constructor(
    public x: number,
    public y: number,
    public vx: number,
    public vy: number,
    public radius: number,
    public color: string,
    public cutAngle: number,
    public side: 0 | 1,
    public spin: number, // radian/s
    public rotation: number = 0,
    public age: number = 0,
  ) {}
}

// constants
const SPAWN_EVERY_SECONDS = 0.9;
const DO_NOT_CUT_CHANCE = 0.3;
const DO_NOT_CUT_PENALTY = 20;
const RECIPE_BONUS = 50;
const GRAVITY_FACTOR = 0.75;
const TRAIL_RADIUS = 5;
const PIECE_LIFE = 1.0;
const SPLIT_PUSH = 150; // px/s

const FRUIT_TYPES: Record<string, FruitType> = {
  apple: { color: "red", radius: 30 },
  blueberry: { color: "blue", radius: 20 },
  orange: { color: "orange", radius: 30 },
  grape: { color: "purple", radius: 25 },
  coconut: { color: "saddlebrown", radius: 40 },
  cherry: { color: "crimson", radius: 20 },
};

const DEFAULT_TYPE: FruitType = { color: "gray", radius: 25 };

//variables
let fruits: Fruit[] = [];
let pieces: Piece[] = [];
let spawnTimer = 0;
let lastTime = performance.now();

// helper

function pickName(): string | undefined {
  const needed = recipe.getNeededNames();
  const forbidden = recipe.getDoNotCutNames();

  const wantForbidden = Math.random() < DO_NOT_CUT_CHANCE;
  const pool = wantForbidden || needed.length === 0 ? forbidden : needed;

  return pool[Math.floor(Math.random() * pool.length)];
}

function spawnFruit(canvasW: number, canvasH: number) {
  const name = pickName();
  if (!name) return;
  const type = FRUIT_TYPES[name] ?? DEFAULT_TYPE;

  // launch on x
  const x = canvasW * (0.2 + Math.random() * 0.6);
  const y = canvasH + type.radius;
  const vx = (Math.random() - 0.5) * canvasW * 0.3;

  // launch on y
  const height = 0.6 + Math.random() * 0.25;
  const vy = -canvasH * Math.sqrt(2 * GRAVITY_FACTOR * height);

  fruits.push(new Fruit(name, x, y, vx, vy, type.radius, type.color));
}

function distanceToSegment(
  px: number, // fruit coords
  py: number,
  x1: number, // swipe start
  y1: number,
  x2: number, // swipe end
  y2: number,
) {
  const dx = x2 - x1; // distance swipe
  const dy = y2 - y1;
  const lengthSq = dx * dx + dy * dy;

  // t = closest point (0 = start, 1 = end)
  let t = lengthSq === 0 ? 0 : ((px - x1) * dx + (py - y1) * dy) / lengthSq;
  t = Math.max(0, Math.min(1, t));

  // straight line distance
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function applyCutRules(name: string) {
  if (recipe.isDoNotCut(name)) {
    scoreUtils.addScore(-DO_NOT_CUT_PENALTY);
    sounds.playSound(sMiss);
  } else if (recipe.needs(name)) {
    scoreUtils.addScore(recipe.getPoints(name));
    recipe.removeIngredient(name);
    sounds.playSound(sCollect);

    if (recipe.isComplete()) {
      scoreUtils.addScore(RECIPE_BONUS);
      recipe.newRecipe();
      fruits = [];
      sounds.playSound(sComplete);
    }
  }
}

function splitFruit(fruit: Fruit, angle: number) {
  const nx = -Math.sin(angle);
  const ny = Math.cos(angle);

  for (const side of [0, 1] as const) {
    const dir = side === 0 ? 1 : -1;
    pieces.push(
      new Piece(
        fruit.x,
        fruit.y,
        fruit.vx + nx * SPLIT_PUSH * dir,
        fruit.vy + ny * SPLIT_PUSH * dir,
        fruit.radius,
        fruit.color,
        angle,
        side,
        dir * (2 + Math.random() * 2),
      ),
    );
  }
}

// export

export function update(canvasW: number, canvasH: number) {
  const now = performance.now();
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  spawnTimer += dt;
  if (spawnTimer >= SPAWN_EVERY_SECONDS) {
    spawnTimer = 0;
    spawnFruit(canvasW, canvasH);
  }

  const gravity = canvasH * GRAVITY_FACTOR;
  for (const fruit of fruits) {
    fruit.vy += gravity * dt;
    fruit.x += fruit.vx * dt;
    fruit.y += fruit.vy * dt;
  }
  // rm bottom fruits
  fruits = fruits.filter((f) => f.y - f.radius < canvasH || f.vy <= 0);

  for (const piece of pieces) {
    piece.vy += gravity * dt;
    piece.x += piece.vx * dt;
    piece.y += piece.vy * dt;
    piece.rotation += piece.spin * dt;
    piece.age += dt;
  }
  pieces = pieces.filter((p) => p.age < PIECE_LIFE && p.y - p.radius < canvasH);
}

export function draw(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 14px Arial";

  for (const fruit of fruits) {
    // body
    ctx.beginPath();
    ctx.arc(fruit.x, fruit.y, fruit.radius, 0, Math.PI * 2);
    ctx.fillStyle = fruit.color;
    ctx.fill();
    ctx.strokeStyle = "black"; //add or remove later **
    ctx.lineWidth = 2;
    ctx.stroke();

    //label
    ctx.font = `bold 14px arial`;

    const maxWidth = fruit.radius * 2;
    let fontSize = 14;
    const width = ctx.measureText(fruit.name).width;
    if (width > maxWidth) {
      fontSize = Math.max(9, Math.floor((fontSize * maxWidth) / width));
      ctx.font = `bold ${fontSize}px Arial`;
    }

    ctx.lineWidth = 3;
    ctx.strokeStyle = "white";
    ctx.strokeText(fruit.name, fruit.x, fruit.y);
    ctx.fillStyle = "black";
    ctx.fillText(fruit.name, fruit.x, fruit.y);
    //ctx.restore();
  }

  for (const piece of pieces) {
    ctx.save();
    ctx.globalAlpha = 1 - piece.age / PIECE_LIFE;
    ctx.translate(piece.x, piece.y);
    ctx.rotate(piece.cutAngle + piece.rotation);

    const start = piece.side === 0 ? 0 : Math.PI;
    ctx.beginPath();
    ctx.arc(0, 0, piece.radius, start, start + Math.PI);
    ctx.closePath();
    ctx.fillStyle = piece.color;
    ctx.fill();
    ctx.strokeStyle = "black";
    ctx.lineWidth = 2;
    ctx.stroke();

    // pale line
    ctx.beginPath();
    ctx.moveTo(-piece.radius, 0);
    ctx.lineTo(piece.radius, 0);
    ctx.strokeStyle = "rgba(255, 255, 220, 0.9)";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

export function clear() {
  fruits = [];
  pieces = [];
  spawnTimer = 0;
}

export function cutAlong(
  x1: number, // swipe start
  y1: number,
  x2: number, // swipe end
  y2: number,
) {
  const dx = x2 - x1;
  const dy = y2 - y1;

  let angle: number;

  if (dx === 0 && dy === 0) {
    angle = Math.random() * Math.PI;
  } else {
    angle = Math.atan2(dy, dx);
  }

  const cutNames: string[] = [];
  const survivors: Fruit[] = [];

  for (const fruit of fruits) {
    const distance = distanceToSegment(fruit.x, fruit.y, x1, y1, x2, y2);
    if (distance <= fruit.radius + TRAIL_RADIUS) {
      cutNames.push(fruit.name);
      splitFruit(fruit, angle);
    } else survivors.push(fruit);
  }

  fruits = survivors;
  for (const name of cutNames) applyCutRules(name);
}
