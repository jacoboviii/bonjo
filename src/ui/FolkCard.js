// ---------------------------------------------------------------------------
// Raw folk-print Lumbral UI:
// a hot, limited palette, cut-paper cards, hard ink shadows, starburst paw
// stamps and hand-cut display type.
// ---------------------------------------------------------------------------

import { SCALE } from '../scale.js';

const U = SCALE / 2;

export const FOLK = {
  ink: 0x1b1028,
  paper: 0xf4dcae,
  paperLight: 0xfff0cc,
  coral: 0xf24a2e,
  terracotta: 0xd6532d,
  marigold: 0xffb000,
  teal: 0x008c8c,
  mint: 0x62c58c,
  magenta: 0xd72d78,
  cobalt: 0x1f3f9f,
  cream: 0xfff6dc,
  muted: 0x806047,
  danger: 0xe5263e,
};

// CSS-string and type tokens for Phaser Text styles. Keep menu copy in this
// palette instead of giving each screen its own near-matching color.
export const FOLK_CSS = {
  ink: '#1b1028',
  paper: '#f4dcae',
  paperLight: '#fff0cc',
  coral: '#f24a2e',
  terracotta: '#d6532d',
  marigold: '#ffb000',
  teal: '#008c8c',
  mint: '#62c58c',
  magenta: '#d72d78',
  cobalt: '#1f3f9f',
  cream: '#fff6dc',
  muted: '#806047',
  gold: '#ffc21a',
  night: '#9ce8f0',
  danger: '#e5263e',
  dawn: '#f26a32',
};

export const FONT =
  '"Pixelify Sans", "Trebuchet MS", "Segoe UI", Arial, sans-serif';
export const DISPLAY_FONT =
  '"Bangers", "Pixelify Sans", "Trebuchet MS", "Segoe UI", Arial, sans-serif';

// Menu type uses a compact three-step role scale: display, heading and body.
// The mobile body floor is 19.5 px internally, which lands at roughly 17.5 CSS
// px on a 390 px-tall landscape phone.
export const MENU_TEXT = {
  display: 14 * SCALE,
  heading: 8 * SCALE,
  body: 6.5 * SCALE,
};

// In-game type uses the same role logic at a slightly tighter display size.
// HUD and prompt copy share the 18 px body floor so it stays readable on a
// 390 px-tall landscape phone.
export const GAME_TEXT = {
  display: 12 * SCALE,
  heading: 8 * SCALE,
  body: 6 * SCALE,
};

const BUTTON_STYLES = {
  primary: {
    fill: FOLK.coral,
    text: FOLK_CSS.cream,
    border: FOLK.ink,
    textStroke: FOLK_CSS.ink,
  },
  secondary: {
    fill: FOLK.paperLight,
    text: FOLK_CSS.ink,
    border: FOLK.ink,
  },
  dark: {
    fill: FOLK.ink,
    text: FOLK_CSS.cream,
    border: FOLK.ink,
    textStroke: FOLK_CSS.ink,
  },
};

/**
 * Shared paper/folk menu button. Keeping the fill, border, type and touch
 * padding in one place prevents the title, map and end screens from drifting
 * into slightly different button styles.
 */
export function addMenuButton(
  scene,
  {
    x = 0,
    y = 0,
    label = '',
    variant = 'primary',
    fontSize = MENU_TEXT.body,
    minWidth = 0,
    height = 0,
    paddingX = 12 * U,
    paddingY = 7 * U,
    depth = 20,
    scrollFactor = 0,
    onClick = null,
  } = {},
) {
  const style = BUTTON_STYLES[variant] || BUTTON_STYLES.primary;
  const textStyle = {
    fontFamily: FONT,
    fontStyle: 'bold',
    fontSize,
    color: style.text,
    align: 'center',
  };
  if (style.textStroke) {
    textStyle.stroke = style.textStroke;
    textStyle.strokeThickness = 1.5 * U;
  }

  const text = scene.add
    .text(x, y, label, textStyle)
    .setOrigin(0.5)
    .setScrollFactor(scrollFactor)
    .setDepth(depth + 1);

  const w = Math.max(minWidth, Math.ceil(text.width + paddingX * 2));
  const h = height || Math.ceil(text.height + paddingY * 2);
  const shadow = scene.add
    .rectangle(x + 3 * U, y + 3.5 * U, w, h, FOLK.ink, 1)
    .setScrollFactor(scrollFactor)
    .setDepth(depth - 0.5);
  const bg = scene.add
    .rectangle(x, y, w, h, style.fill, 1)
    .setStrokeStyle(2 * U, style.border, 1)
    .setScrollFactor(scrollFactor)
    .setDepth(depth);

  if (onClick) {
    bg.setInteractive({ useHandCursor: true });
    bg.on('pointerdown', (pointer, localX, localY, event) => {
      event?.stopPropagation?.();
      onClick(pointer);
    });
  }

  const button = { bg, text, shadow, w, h, variant };
  button.setPosition = (nextX, nextY) => {
    bg.setPosition(nextX, nextY);
    shadow.setPosition(nextX + 3 * U, nextY + 3.5 * U);
    text.setPosition(nextX, nextY);
    return button;
  };
  button.setVisible = (visible) => {
    bg.setVisible(visible);
    shadow.setVisible(visible);
    text.setVisible(visible);
    return button;
  };
  button.setAlpha = (alpha) => {
    bg.setAlpha(alpha);
    shadow.setAlpha(alpha);
    text.setAlpha(alpha);
    return button;
  };
  button.setEnabled = (enabled) => {
    if (bg.input) bg.input.enabled = enabled;
    button.setAlpha(enabled ? 1 : 0.72);
    return button;
  };
  button.setLabel = (nextLabel) => {
    text.setText(nextLabel);
    const nextWidth = Math.max(
      minWidth,
      Math.ceil(text.width + paddingX * 2),
    );
    const nextHeight = height || Math.ceil(text.height + paddingY * 2);
    bg.setSize(nextWidth, nextHeight);
    shadow.setSize(nextWidth, nextHeight);
    button.w = nextWidth;
    button.h = nextHeight;
    return button;
  };
  button.setVariant = (nextVariant) => {
    const nextStyle = BUTTON_STYLES[nextVariant] || BUTTON_STYLES.primary;
    bg.setFillStyle(nextStyle.fill, 1);
    bg.setStrokeStyle(2 * U, nextStyle.border, 1);
    text.setColor(nextStyle.text);
    text.setStroke(
      nextStyle.textStroke || '',
      nextStyle.textStroke ? 1.5 * U : 0,
    );
    button.variant = nextVariant;
    return button;
  };

  return button;
}

function chamferPoints(left, top, w, h, cut) {
  const c = Math.min(cut, w * 0.25, h * 0.25);
  return [
    { x: left + c, y: top },
    { x: left + w - c, y: top },
    { x: left + w, y: top + c },
    { x: left + w, y: top + h - c },
    { x: left + w - c, y: top + h },
    { x: left + c, y: top + h },
    { x: left, y: top + h - c },
    { x: left, y: top + c },
  ];
}

function shiftPoints(points, dx, dy) {
  return points.map((p) => ({ x: p.x + dx, y: p.y + dy }));
}

function fillPolygon(g, points, color, alpha = 1) {
  g.fillStyle(color, alpha);
  g.beginPath();
  g.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) g.lineTo(points[i].x, points[i].y);
  g.closePath();
  g.fillPath();
}

function strokePolygon(g, points, width, color, alpha = 1) {
  g.lineStyle(width, color, alpha);
  g.beginPath();
  g.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) g.lineTo(points[i].x, points[i].y);
  g.closePath();
  g.strokePath();
}

function drawPawSeal(g, x, y, color) {
  // Raw sunburst stamp with a guardian paw at the center.
  const outer = [];
  for (let i = 0; i < 16; i++) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 8;
    const r = (i % 2 === 0 ? 6.2 : 3.9) * U;
    outer.push({ x: x + Math.cos(angle) * r, y: y + Math.sin(angle) * r });
  }
  fillPolygon(g, outer, FOLK.marigold, 1);
  strokePolygon(g, outer, 1.1 * U, FOLK.ink, 1);

  g.fillStyle(FOLK.paperLight, 1);
  g.fillCircle(x, y, 3.5 * U);
  g.lineStyle(1.1 * U, FOLK.ink, 1);
  g.strokeCircle(x, y, 3.5 * U);

  // A small guardian paw: one pad and four toes.
  g.fillStyle(color, 1);
  g.fillCircle(x, y + 0.9 * U, 1.35 * U);
  for (const [dx, dy] of [
    [-1.65, -0.45],
    [-0.55, -1.45],
    [0.55, -1.45],
    [1.65, -0.45],
  ]) {
    g.fillCircle(x + dx * U, y + dy * U, 0.68 * U);
  }
}

/**
 * Draw a raw cut-paper card: chamfered corners, hard ink shadow, thick rule,
 * a rough paper grain and a starburst guardian stamp.
 */
export function drawFolkCard(graphics, cx, cy, w, h) {
  const g = graphics;
  g.clear();

  const left = cx - w / 2;
  const top = cy - h / 2;
  const cut = 9 * U;
  const card = chamferPoints(left, top, w, h, cut);

  // Hard offset print shadow, no soft blur.
  fillPolygon(g, shiftPoints(card, 4.5 * U, 5 * U), FOLK.ink, 0.95);

  // Raw paper surface with a thick ink edge.
  fillPolygon(g, card, FOLK.paper, 1);
  strokePolygon(g, card, 2.6 * U, FOLK.ink, 1);

  // Off-kilter inner rule, like a hand-cut plate.
  const inner = chamferPoints(
    left + 5.5 * U,
    top + 5.5 * U,
    w - 11 * U,
    h - 11 * U,
    Math.max(3 * U, cut - 2.5 * U),
  );
  strokePolygon(g, inner, 0.8 * U, FOLK.ink, 0.3);

  // Coarse paper grain and print flecks.
  let seed = Math.floor(w * 17 + h * 31 + left * 7 + top * 13) >>> 0;
  const rnd = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const inset = 9 * U;
  for (let i = 0; i < 34; i++) {
    const fx = left + inset + rnd() * Math.max(1, w - inset * 2);
    const fy = top + inset + rnd() * Math.max(1, h - inset * 2);
    const fw = (1.2 + rnd() * 4.5) * U;
    g.fillStyle(i % 3 === 0 ? FOLK.terracotta : FOLK.ink, 0.075);
    g.fillRect(Math.round(fx), Math.round(fy), Math.round(fw), Math.max(1, Math.round(0.7 * U)));
  }

  // Print registration ticks in opposite corners.
  g.lineStyle(1 * U, FOLK.ink, 0.32);
  g.lineBetween(left + 18 * U, top + h - 8 * U, left + 28 * U, top + h - 8 * U);
  g.lineBetween(left + w - 28 * U, top + 8 * U, left + w - 18 * U, top + 8 * U);
  g.lineBetween(left + w - 18 * U, top + 8 * U, left + w - 18 * U, top + 14 * U);

  drawPawSeal(g, left + 14 * U, top + 14 * U, FOLK.coral);

  return g;
}
