
/*
  JOY TO THE WORLD
  GENERATIVE CHRISTMAS SNOW GLOBE

  FINAL DESIGN:
  Glossy 3D-style snow globe
  Flat, patterned Christmas tree blocks
  Vivid Christmas colors
  Textured paper and glass
  Interactive falling snow

  CONTROLS:
  CLICK GLOBE = Shake snow
  R = New variation
  SPACE = Pause / Play
  S = Export PNG

  CREDITS:
  p5.js — https://p5js.org/
  Caveat and DM Mono — Google Fonts
*/

const W = 800;
const H = 1100;

// ------------------------------------
// COLOR PALETTE
// ------------------------------------

const PAPER = "#FFF8E9";
const INK = "#20251E";

const RED = "#E21D2B";
const BRIGHT_RED = "#FF3038";
const DARK_RED = "#A90D19";

const GREEN = "#009B4D";
const EMERALD = "#00B85A";
const DARK_GREEN = "#005B36";

const GOLD = "#FFD21F";
const DARK_GOLD = "#A87308";

const CX = 400;
const CY = 445;
const RADIUS = 290;

// ------------------------------------
// GLOBAL VARIABLES
// ------------------------------------

let paperLayer;
let textureLayer;

let treeBlocks = [];
let snowflakes = [];
let sparkles = [];
let ornaments = [];

let seed = 30;
let motion = 0;
let paused = false;
let shakeEnergy = 0;

// ------------------------------------
// SETUP
// ------------------------------------

function setup() {
  const canvas = createCanvas(W, H);
  canvas.parent("canvas-container");

  pixelDensity(1);
  frameRate(30);

  paperLayer = createGraphics(W, H);
  textureLayer = createGraphics(W, H);

  paperLayer.pixelDensity(1);
  textureLayer.pixelDensity(1);

  generatePoster();
}

// ------------------------------------
// GENERATE NEW POSTER
// ------------------------------------

function generatePoster() {
  randomSeed(seed);
  noiseSeed(seed);

  motion = 0;
  shakeEnergy = 0;
  paused = false;

  treeBlocks = [];
  snowflakes = [];
  sparkles = [];
  ornaments = [];

  createPaperTexture();
  createTextureOverlay();

  generateTree();
  generateSnow();
  generateSparkles();
  generateOrnaments();
}

// ------------------------------------
// PAPER TEXTURE
// ------------------------------------

function createPaperTexture() {
  const g = paperLayer;

  g.background(PAPER);
  g.noStroke();

  for (let i = 0; i < 30000; i++) {
    const x = random(W);
    const y = random(H);

    if (random() < 0.5) {
      g.fill(110, 80, 50, random(4, 18));
    } else {
      g.fill(255, 255, 255, random(10, 40));
    }

    g.circle(x, y, random(0.4, 2));
  }
}

// ------------------------------------
// GLASS TEXTURE
// ------------------------------------

function createTextureOverlay() {
  const g = textureLayer;

  g.clear();
  g.noStroke();

  for (let i = 0; i < 16000; i++) {
    const x = random(W);
    const y = random(H);

    g.fill(40, 30, 20, random(2, 12));
    g.circle(x, y, random(0.5, 1.7));
  }
}

// ------------------------------------
// GENERATE FLAT CHRISTMAS BLOCKS
// ------------------------------------

function generateTree() {
  const counts = [1, 2, 3, 4, 5];

  const widths = [
    70,
    145,
    225,
    310,
    380
  ];

  const palette = [
    RED,
    BRIGHT_RED,
    GREEN,
    EMERALD,
    DARK_GREEN
  ];

  for (let row = 0; row < counts.length; row++) {
    const count = counts[row];
    const total = widths[row];

    // Positive gaps prevent excessive overlap
    const gap = random(5, 9);
    const available = total - gap * (count - 1);

    let weights = [];
    let sum = 0;

    for (let j = 0; j < count; j++) {
      const weight = random(0.85, 1.15);

      weights.push(weight);
      sum += weight;
    }

    let x = CX - total / 2;

    for (let j = 0; j < count; j++) {
      const w = available * weights[j] / sum;
      const h = random(49, 57);

      treeBlocks.push({
        x: x + w / 2,
        y: 305 + row * 68 + random(-2, 2),

        w: w,
        h: h,

        baseColor: color(random(palette)),
        pattern: floor(random(6)),

        angle: random(-0.025, 0.025),

        phase: random(TWO_PI),
        floatAmount: random(0.2, 0.6),

        textureSeed: random(1000)
      });

      x += w + gap;
    }
  }
}

// ------------------------------------
// GENERATE SNOW
// ------------------------------------

function generateSnow() {
  for (let i = 0; i < 270; i++) {
    const angle = random(TWO_PI);
    const distance = sqrt(random()) * (RADIUS - 18);

    snowflakes.push({
      x: cos(angle) * distance,
      y: sin(angle) * distance,

      vx: random(-0.3, 0.3),
      vy: random(0.3, 1.1),

      size: random(1.3, 5),
      opacity: random(110, 255),

      phase: random(TWO_PI),
      depth: random()
    });
  }
}

// ------------------------------------
// GENERATE SPARKLES
// ------------------------------------

function generateSparkles() {
  for (let i = 0; i < 28; i++) {
    const angle = random(TWO_PI);
    const d = random(125, 245);

    sparkles.push({
      x: CX + cos(angle) * d,
      y: CY + sin(angle) * d,
      size: random(2, 7),
      phase: random(TWO_PI)
    });
  }
}

// ------------------------------------
// GENERATE ORNAMENTS
// ------------------------------------

function generateOrnaments() {
  const widths = [70, 145, 225, 310, 380];

  for (let i = 0; i < 15; i++) {
    const row = floor(random(1, 5));

    ornaments.push({
      x: CX + random(
        -widths[row] * 0.4,
        widths[row] * 0.4
      ),

      y: 305 + row * 68 + random(-18, 18),

      size: random(4, 7),

      col: color(
        random([GOLD, "#FFFFFF", BRIGHT_RED])
      )
    });
  }
}

// ------------------------------------
// MAIN DRAW LOOP
// ------------------------------------

function draw() {
  image(paperLayer, 0, 0);

  drawHeader();
  drawGlobeShadow();
  drawGlassDome();
  drawBase();
  drawTypography();
  drawFooter();

  if (!paused) {
    updateSnow();

    motion++;
    shakeEnergy *= 0.96;

    if (shakeEnergy < 0.01) {
      shakeEnergy = 0;
    }
  }
}

// ------------------------------------
// HEADER
// ------------------------------------

function drawHeader() {
  push();

  fill(DARK_RED);
  noStroke();

  textFont("DM Mono");
  textSize(13);
  textAlign(CENTER, CENTER);

  stroke(DARK_RED);
  strokeWeight(1.5);

  line(110, 86, 690, 86);

  pop();
}

// ------------------------------------
// GLOBE SHADOW
// ------------------------------------

function drawGlobeShadow() {
  push();

  noStroke();

  for (let i = 30; i > 0; i--) {
    fill(40, 40, 35, 0.7);

    ellipse(
      CX + 10,
      750,
      490 + i * 3,
      65 + i * 1.5
    );
  }

  pop();
}

// ------------------------------------
// GLASS DOME
// ------------------------------------

function drawGlassDome() {
  push();

  // Outer shadow
  noStroke();
  fill(50, 60, 55, 35);

  circle(
    CX + 9,
    CY + 9,
    RADIUS * 2 + 12
  );

  const ctx = drawingContext;

  // Radial glass gradient
  const gradient = ctx.createRadialGradient(
    CX - 110,
    CY - 130,
    20,
    CX,
    CY,
    RADIUS
  );

  gradient.addColorStop(0, "#F3FFF9");
  gradient.addColorStop(0.55, "#D8F0E8");
  gradient.addColorStop(1, "#8EB7AC");

  ctx.fillStyle = gradient;

  noStroke();
  circle(CX, CY, RADIUS * 2);

  // Clip contents to glass
  ctx.save();
  ctx.beginPath();

  ctx.arc(
    CX,
    CY,
    RADIUS - 5,
    0,
    TWO_PI
  );

  ctx.clip();

  drawWinterLandscape();
  drawTree();
  drawOrnaments();
  drawSnowParticles();
  drawSparkles();

  // Subtle glass grain
  image(textureLayer, 0, 0);

  ctx.restore();

  drawGlassReflections();

  // Outer outline
  noFill();
  stroke(INK);
  strokeWeight(4);

  circle(CX, CY, RADIUS * 2);

  // Inner reflection rim
  stroke(255, 255, 255, 95);
  strokeWeight(3);

  circle(
    CX - 1,
    CY - 1,
    RADIUS * 2 - 12
  );

  pop();
}

// ------------------------------------
// WINTER LANDSCAPE
// ------------------------------------

function drawWinterLandscape() {
  push();

  noStroke();

  fill("#C7E5D7");
  ellipse(CX - 120, 670, 500, 150);
  ellipse(CX + 150, 680, 520, 170);

  fill("#FFFFFF");
  ellipse(CX, 695, 630, 160);

  fill(195, 220, 215, 110);
  ellipse(CX, 738, 650, 95);

  // Deterministic snow texture
  randomSeed(seed + 800);

  for (let i = 0; i < 180; i++) {
    const x = random(CX - 260, CX + 260);
    const y = random(655, 740);

    stroke(
      200,
      220,
      215,
      random(20, 65)
    );

    strokeWeight(random(0.5, 2));
    point(x, y);
  }

  pop();
}

// ------------------------------------
// DRAW CHRISTMAS TREE
// ------------------------------------

function drawTree() {
  push();

  // Ground shadow
  noStroke();
  fill(0, 0, 0, 30);

  ellipse(CX + 10, 690, 150, 25);

  // Tree trunk
  rectMode(CENTER);

  fill("#A34E27");
  stroke(INK);
  strokeWeight(2.5);

  rect(CX, 650, 55, 105);

  // Trunk highlight
  noStroke();
  fill(255, 220, 170, 70);

  rect(CX - 15, 650, 9, 98);

  // Flat patterned blocks
  for (const b of treeBlocks) {
    drawTreeBlock(b);
  }

  drawStar();

  pop();
}

// ------------------------------------
// FLAT PATTERNED TREE BLOCK
// ------------------------------------

function drawTreeBlock(b) {
  push();

  const floatY =
    sin(motion * 0.018 + b.phase) *
    b.floatAmount;

  translate(b.x, b.y + floatY);
  rotate(b.angle);

  const l = -b.w / 2;
  const t = -b.h / 2;

  rectMode(CORNER);

  // Flat front face
  fill(b.baseColor);
  stroke(INK);
  strokeWeight(2.5);
  strokeJoin(ROUND);

  rect(l, t, b.w, b.h);

  // Clip patterns and texture
  drawingContext.save();
  drawingContext.beginPath();

  drawingContext.rect(
    l,
    t,
    b.w,
    b.h
  );

  drawingContext.clip();

  drawBlockPattern(b);
  drawBlockTexture(b);

  drawingContext.restore();

  pop();
}

// ------------------------------------
// ORIGINAL GEOMETRIC PATTERNS
// ------------------------------------

function drawBlockPattern(b) {
  const l = -b.w / 2;
  const r = b.w / 2;
  const t = -b.h / 2;
  const bt = b.h / 2;

  stroke(INK);
  strokeWeight(1.8);
  noFill();

  // Horizontal stripes
  if (b.pattern === 0) {
    for (let y = t + 10; y < bt; y += 11) {
      line(l, y, r, y);
    }
  }

  // Vertical stripes
  else if (b.pattern === 1) {
    for (let x = l + 10; x < r; x += 12) {
      line(x, t, x, bt);
    }
  }

  // Diagonal stripes
  else if (b.pattern === 2) {
    for (
      let x = l - b.h;
      x < r + b.h;
      x += 14
    ) {
      line(
        x,
        bt,
        x + b.h,
        t
      );
    }
  }

  // Four-square grid
  else if (b.pattern === 3) {
    line(0, t, 0, bt);
    line(l, 0, r, 0);
  }

  // Dots
  else if (b.pattern === 4) {
    noStroke();
    fill(INK);

    for (let x = l + 10; x < r; x += 15) {
      for (let y = t + 10; y < bt; y += 15) {
        circle(x, y, 3);
      }
    }
  }

  // Double horizontal stripes
  else {
    for (let y = t + 10; y < bt; y += 20) {
      line(l, y, r, y);
      line(l, y + 5, r, y + 5);
    }
  }
}

// ------------------------------------
// SUBTLE PRINTED TEXTURE ON BLOCKS
// ------------------------------------

function drawBlockTexture(b) {
  randomSeed(floor(b.textureSeed));

  noStroke();

  for (let i = 0; i < 90; i++) {
    const x = random(-b.w / 2, b.w / 2);
    const y = random(-b.h / 2, b.h / 2);

    if (random() < 0.5) {
      fill(
        255,
        255,
        255,
        random(8, 30)
      );
    } else {
      fill(
        0,
        0,
        0,
        random(4, 18)
      );
    }

    circle(
      x,
      y,
      random(0.5, 1.8)
    );
  }
}

// ------------------------------------
// SMALL ORNAMENTS
// ------------------------------------

function drawOrnaments() {
  push();

  for (const o of ornaments) {
    noStroke();

    // Shadow
    fill(0, 0, 0, 35);
    circle(
      o.x + 1,
      o.y + 2,
      o.size + 1
    );

    // Ornament
    fill(o.col);
    stroke(INK);
    strokeWeight(0.8);

    circle(
      o.x,
      o.y,
      o.size
    );

    // Highlight
    noStroke();
    fill(255, 255, 255, 180);

    circle(
      o.x - o.size * 0.15,
      o.y - o.size * 0.15,
      o.size * 0.2
    );
  }

  pop();
}

// ------------------------------------
// GOLD STAR
// ------------------------------------

function drawStar() {
  push();

  translate(
    CX,
    238 + sin(motion * 0.02) * 2
  );

  // Dimensional shadow
  fill(DARK_GOLD);
  stroke(INK);
  strokeWeight(2);

  drawStarShape(4, 5, 34, 14);

  // Bright gold front
  fill(GOLD);
  stroke(INK);
  strokeWeight(2.5);

  drawStarShape(0, 0, 32, 13);

  // Small highlight
  noStroke();
  fill(255, 255, 255, 120);

  circle(-8, -10, 7);

  pop();
}

function drawStarShape(x, y, outer, inner) {
  beginShape();

  for (let i = 0; i < 10; i++) {
    const a = -HALF_PI + i * PI / 5;
    const r = i % 2 === 0 ? outer : inner;

    vertex(
      x + cos(a) * r,
      y + sin(a) * r
    );
  }

  endShape(CLOSE);
}

// ------------------------------------
// SNOW PHYSICS
// ------------------------------------

function updateSnow() {
  for (const s of snowflakes) {
    s.vx +=
      sin(motion * 0.02 + s.phase) *
      0.006;

    s.vy += 0.006;

    // Swirl after clicking
    if (shakeEnergy > 0.01) {
      const a =
        atan2(s.y, s.x) + HALF_PI;

      s.vx +=
        cos(a) *
        shakeEnergy *
        0.045;

      s.vy +=
        sin(a) *
        shakeEnergy *
        0.045;
    }

    // Friction
    s.vx *= 0.985;
    s.vy *= 0.985;

    s.vx = constrain(s.vx, -6, 6);
    s.vy = constrain(s.vy, -5, 5);

    s.x += s.vx;
    s.y += s.vy;

    // Recycle falling flakes
    if (s.y > RADIUS - 15) {
      s.y = -RADIUS + 15;

      s.x = random(
        -RADIUS * 0.65,
        RADIUS * 0.65
      );

      s.vy = random(0.3, 1);
    }

    // Keep particles inside globe
    const distance = sqrt(
      s.x * s.x + s.y * s.y
    );

    const limit = RADIUS - 12;

    if (distance > limit) {
      const nx = s.x / distance;
      const ny = s.y / distance;

      s.x = nx * limit;
      s.y = ny * limit;

      const dot =
        s.vx * nx + s.vy * ny;

      if (dot > 0) {
        s.vx -= 1.5 * dot * nx;
        s.vy -= 1.5 * dot * ny;
      }
    }
  }
}

// ------------------------------------
// SNOW WITH DEPTH
// ------------------------------------

function drawSnowParticles() {
  push();

  noStroke();

  for (const s of snowflakes) {
    if (s.depth > 0.75) {
      // Foreground snow
      fill(
        255,
        255,
        255,
        s.opacity
      );

      circle(
        CX + s.x,
        CY + s.y,
        s.size * 1.5
      );

      // Soft glow
      fill(255, 255, 255, 30);

      circle(
        CX + s.x,
        CY + s.y,
        s.size * 3
      );
    } else {
      // Background snow
      fill(
        255,
        255,
        255,
        s.opacity * 0.7
      );

      circle(
        CX + s.x,
        CY + s.y,
        s.size
      );
    }
  }

  pop();
}

// ------------------------------------
// SPARKLES
// ------------------------------------

function drawSparkles() {
  push();

  stroke(255, 255, 255, 210);
  strokeWeight(1.5);

  for (const s of sparkles) {
    const twinkle =
      0.5 +
      0.5 *
      sin(motion * 0.04 + s.phase);

    const size = s.size * twinkle;

    line(
      s.x - size,
      s.y,
      s.x + size,
      s.y
    );

    line(
      s.x,
      s.y - size,
      s.x,
      s.y + size
    );
  }

  pop();
}

// ------------------------------------
// GLOSSY GLASS REFLECTIONS
// ------------------------------------

function drawGlassReflections() {
  push();

  noFill();
  strokeCap(ROUND);

  // Wide soft reflection
  stroke(255, 255, 255, 105);
  strokeWeight(24);

  arc(
    CX,
    CY,
    510,
    510,
    PI + 0.2,
    PI + 0.75
  );

  // Sharp glass reflection
  stroke(255, 255, 255, 210);
  strokeWeight(5);

  arc(
    CX,
    CY,
    548,
    548,
    PI + 0.12,
    PI + 0.92
  );

  // Right-side reflection
  stroke(255, 255, 255, 90);
  strokeWeight(13);

  arc(
    CX,
    CY,
    535,
    535,
    -0.5,
    0.25
  );

  // Highlight
  noStroke();
  fill(255, 255, 255, 90);

  ellipse(
    CX - 145,
    CY - 185,
    70,
    20
  );

  pop();
}

// ------------------------------------
// 3D METALLIC RED BASE
// ------------------------------------

function drawBase() {
  push();

  rectMode(CENTER);

  // Ground shadow
  noStroke();
  fill(0, 0, 0, 35);

  ellipse(
    CX + 12,
    866,
    520,
    38
  );

  // Gold collar
  fill(DARK_GOLD);
  stroke(INK);
  strokeWeight(3);

  rect(
    CX,
    728,
    360,
    42,
    10
  );

  fill(GOLD);
  noStroke();

  rect(
    CX,
    718,
    350,
    15,
    6
  );

  // Red pedestal gradient
  const ctx = drawingContext;

  const redGradient = ctx.createLinearGradient(
    175,
    0,
    625,
    0
  );

  redGradient.addColorStop(0, "#850915");
  redGradient.addColorStop(0.18, RED);
  redGradient.addColorStop(0.48, BRIGHT_RED);
  redGradient.addColorStop(0.8, RED);
  redGradient.addColorStop(1, "#790713");

  ctx.fillStyle = redGradient;

  stroke(INK);
  strokeWeight(3.5);

  rect(
    CX,
    793,
    450,
    110,
    18
  );

  // Glossy highlight
  noStroke();
  fill(255, 255, 255, 45);

  rect(
    CX,
    754,
    400,
    9,
    5
  );

  // Metallic trim
  fill(GOLD);

  rect(
    CX,
    769,
    426,
    8
  );

  fill(DARK_GOLD);

  rect(
    CX,
    775,
    426,
    3
  );

  // Nameplate shadow
  fill(0, 0, 0, 35);

  rect(
    CX + 3,
    807,
    310,
    53,
    7
  );

  // Gold nameplate gradient
  const goldGradient = ctx.createLinearGradient(
    250,
    780,
    550,
    825
  );

  goldGradient.addColorStop(0, "#A87308");
  goldGradient.addColorStop(0.3, "#FFE56C");
  goldGradient.addColorStop(0.55, GOLD);
  goldGradient.addColorStop(1, "#A87308");

  ctx.fillStyle = goldGradient;

  stroke(DARK_GOLD);
  strokeWeight(2);

  rect(
    CX,
    802,
    300,
    48,
    7
  );

  // Nameplate text
  noStroke();
  fill(INK);

  textFont("DM Mono");
  textAlign(CENTER, CENTER);
  textSize(15);

  text(
    "MERRY CHRISTMAS",
    CX,
    802
  );

  // Bottom pedestal lip
  const bottomGradient = ctx.createLinearGradient(
    150,
    0,
    650,
    0
  );

  bottomGradient.addColorStop(0, "#680611");
  bottomGradient.addColorStop(0.5, "#D71920");
  bottomGradient.addColorStop(1, "#680611");

  ctx.fillStyle = bottomGradient;

  stroke(INK);
  strokeWeight(3);

  rect(
    CX,
    855,
    490,
    28,
    8
  );

  // Fine pedestal texture
  randomSeed(seed + 999);

  noStroke();

  for (let i = 0; i < 900; i++) {
    const x = random(180, 620);
    const y = random(745, 843);

    fill(
      255,
      255,
      255,
      random(3, 18)
    );

    circle(
      x,
      y,
      random(0.5, 1.5)
    );
  }

  pop();
}

// ------------------------------------
// HANDWRITTEN TYPOGRAPHY
// ------------------------------------

function drawTypography() {
  push();

  fill(INK);
  noStroke();

  textFont("Caveat");
  textAlign(CENTER, CENTER);
  textSize(88);

  pop();
}


// ------------------------------------
// CLICK TO SHAKE SNOW
// ------------------------------------

function mousePressed() {
  const d = dist(
    mouseX,
    mouseY,
    CX,
    CY
  );

  if (d < RADIUS) {
    shakeEnergy = 13;
    paused = false;

    for (const s of snowflakes) {
      s.vx += random(-4, 4);
      s.vy += random(-4, 4);
    }
  }
}

// ------------------------------------
// BUTTON FUNCTIONS
// ------------------------------------

function newVariation() {
  seed++;
  generatePoster();
}

function toggleAnimation() {
  paused = !paused;
}

function exportPoster() {
  saveCanvas(
    "christmas-snowglobe-" + seed,
    "png"
  );
}

// ------------------------------------
// KEYBOARD CONTROLS
// ------------------------------------

function keyPressed() {
  if (key === "r" || key === "R") {
    newVariation();
  }

  if (key === " ") {
    toggleAnimation();
    return false;
  }

  if (key === "s" || key === "S") {
    exportPoster();
  }
}









