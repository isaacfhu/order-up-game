const TITLE = "Order Up Fruits";
const TITLE_SCALE = 1.6;

function getRules(seconds: number): string[] {
  return [
    "Hold the mouse button and swipe to slice the fruit.",
    "Slice the fruits under Ingredients (bottom right) to score points.",
    'Never slice the fruits under "Do not cut:" , you lose points',
    "Finish a recipe for a bonus and a new recipe",
    `You have ${seconds} seconds. Your high score is kept between rounds.`,
  ];
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const lines: string[] = [];
  let line = "";

  for (const word of text.split(" ")) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }

  if (line) lines.push(line);
  return lines;
}

export function drawIntro(
  ctx: CanvasRenderingContext2D,
  canvasW: number,
  canvasH: number,
  seconds: number,
) {
  const fontSize = Math.max(16, Math.round(canvasH * 0.03));
  const lineHeight = fontSize * 1.4;
  const ruleGap = fontSize * 0.5;
  const titleGap = fontSize * 0.8;
  const padding = fontSize * 1.2;
  const panelW = Math.min(720, canvasW * 0.9);
  const textW = panelW - padding * 2;

  ctx.save();
  ctx.textAlign = "left";
  ctx.textBaseline = "top";

  // wrap rules
  ctx.font = `${fontSize}px Arial`;
  const rules = getRules(seconds).map((rule) =>
    wrapText(ctx, `- ${rule}`, textW),
  );
  const rulesH = rules.reduce(
    (sum, lines) => sum + lines.length * lineHeight + ruleGap,
    0,
  );

  const titleH = fontSize * 2;
  const promptH = lineHeight * 1.5;
  const panelH = padding * 2 + titleH + titleGap + rulesH + promptH;
  const panelX = (canvasW - panelW) / 2;
  const panelY = (canvasH - panelH) / 2;

  // bg , panel
  ctx.fillStyle = "rgba(0,0,0, 0.35)";
  ctx.fillRect(0, 0, canvasW, canvasH);
  ctx.fillStyle = "rgba(255,255,255, 0.95)";
  ctx.fillRect(panelX, panelY, panelW, panelH);
  ctx.strokeStyle = "black";
  ctx.lineWidth = 2;
  ctx.strokeRect(panelX, panelY, panelW, panelH);

  // title
  let y = panelY + padding;
  ctx.fillStyle = "black";
  ctx.textAlign = "center";
  ctx.font = `bold ${fontSize * TITLE_SCALE}px Arial`;
  ctx.fillText(TITLE, canvasW / 2, y);
  y += titleH + titleGap;

  // rules
  ctx.textAlign = "left";
  ctx.font = `${fontSize}px Arial`;
  for (const lines of rules) {
    for (const line of lines) {
      ctx.fillText(line, panelX + padding, y);
      y += lineHeight;
    }
    y += ruleGap;
  }

  // prompt
  ctx.textAlign = "center";
  ctx.globalAlpha = 0.65 + 0.35 * Math.sin(Date.now() / 300);
  ctx.font = `bold ${fontSize * 1.2}px Arial`;
  ctx.fillText("Click anywhere to start", canvasW / 2, y + lineHeight * 0.25);

  ctx.restore();
}
