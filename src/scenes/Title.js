import Phaser from 'phaser';
import { SCALE } from '../scale.js';
import { t, getLang, setLang, toggleLang } from '../i18n.js';
import {
  drawFolkCard,
  addMenuButton,
  FOLK,
  FOLK_CSS,
  FONT,
  DISPLAY_FONT,
  MENU_TEXT,
} from '../ui/FolkCard.js';
import { parallaxScale } from '../motion.js';

const S = SCALE;
// Small UI offsets were authored in the old 2x render space.
const U = S / 2;

export default class Title extends Phaser.Scene {
  constructor() {
    super('Title');
  }

  create() {
    this.input.topOnly = true;
    // Scene instances survive scene.start(); clear the one-shot start guard
    // so returning from the map does not leave the title inert.
    this.started = false;

    const W = this.scale.width;
    const H = this.scale.height;

    this.add.image(W / 2, H / 2, 'sky').setDisplaySize(W, H);
    this.add.image(W - 51 * S, 52 * S, 'sun').setScale(1.4).setAlpha(0.95);

    this.far = this.add
      .tileSprite(0, 8 * S, W, 64 * S, 'cloudsFar')
      .setOrigin(0, 0)
      .setAlpha(0.5);
    this.near = this.add
      .tileSprite(0, 38 * S, W, 64 * S, 'cloudsNear')
      .setOrigin(0, 0)
      .setAlpha(0.75);
    this.add
      .tileSprite(0, 30 * S, W, 100 * S, 'town')
      .setOrigin(0, 0);

    this.nearTown = this.add
      .tileSprite(0, 30 * S, W, 100 * S, 'nearTown')
      .setOrigin(0, 0);

    // street-level dressing framing the sitting dog
    const groundY = 130 * S;
    this.add.image(W * 0.15, groundY, 'carB').setOrigin(0.5, 1);
    this.add.image(W * 0.85, groundY, 'carC').setOrigin(0.5, 1).setFlipX(true);
    this.add.image(W * 0.3, groundY, 'bikeMint').setOrigin(0.5, 1);
    this.add.image(W * 0.7, groundY, 'bikeCoral').setOrigin(0.5, 1).setFlipX(true);
    this.add.image(W * 0.05, groundY, 'streetlamp').setOrigin(0.5, 1);
    this.add.image(W * 0.95, groundY, 'streetlamp').setOrigin(0.5, 1);

    this.add
      .image(W * 0.07, groundY, 'agave')
      .setOrigin(0.5, 1)
      .setScale(0.9)
      .setFlipX(true);
    this.add
      .image(W * 0.93, groundY, 'agaveBloom')
      .setOrigin(0.5, 1)
      .setScale(0.85);

    // atmosphere: city recedes, sitting dog and title copy stay clear
    this.add.rectangle(W / 2, H / 2, W, H, 0x1b1028, 0.18);

    // Raw folk-poster sunburst behind the card.
    const rays = this.add.graphics();
    const cx = W / 2;
    const cy = 88 * S;
    const far = Math.max(W, H) * 1.2;
    for (let i = 0; i < 24; i++) {
      const a0 = (i * Math.PI * 2) / 24;
      const a1 = a0 + Math.PI / 30;
      rays.fillStyle(i % 2 === 0 ? FOLK.marigold : FOLK.coral, 0.16);
      rays.fillTriangle(
        cx + Math.cos(a0) * 58 * S,
        cy + Math.sin(a0) * 58 * S,
        cx + Math.cos(a0) * far,
        cy + Math.sin(a0) * far,
        cx + Math.cos(a1) * far,
        cy + Math.sin(a1) * far,
      );
    }

    // Hand-cut street card framing the hero
    this.titleCard = this.add.graphics();
    drawFolkCard(
      this.titleCard,
      W / 2,
      135 * U,
      Math.min(W - 64 * U, 340 * U),
      230 * U,
    );

    // a very good dog, sitting and panting
    this.dogGroup = this.add.container(W / 2, 92 * S).setDepth(3);
    const dog = this.add.sprite(0, 0, 'dogSit').setScale(1.5);
    const tongue = this.add
      .image(14 * 1.5 * U, 2 * 1.5 * U, 'tongue')
      .setOrigin(0.5, 0)
      .setScale(1.5);
    this.dogGroup.add([dog, tongue]);

    this.tweens.add({
      targets: this.dogGroup,
      y: 84 * S,
      duration: 700,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
    this.tweens.add({
      targets: tongue,
      scaleY: 2.1,
      duration: 180,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
    this.tweens.add({
      targets: tongue,
      angle: 5,
      duration: 380,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });

    this.add
      .text(W / 2, 26 * S, 'BONJO', {
        fontFamily: DISPLAY_FONT,
        fontStyle: 'normal',
        fontSize: MENU_TEXT.display * 1.22,
        color: FOLK_CSS.coral,
      })
      .setOrigin(0.5)
      .setShadow(3 * U, 3 * U, FOLK_CSS.ink, 0, true, true);

    this.add
      .text(W / 2, 48 * S, t('title.subtitle'), {
        fontFamily: FONT,
        fontStyle: 'bold',
        fontSize: MENU_TEXT.heading,
        color: FOLK_CSS.ink,
      })
      .setOrigin(0.5);

    this.add
      .text(W / 2, 64 * S, t('title.place'), {
        fontFamily: FONT,
        fontStyle: 'bold',
        fontSize: MENU_TEXT.body,
        color: FOLK_CSS.teal,
        letterSpacing: 1.5 * U,
      })
      .setOrigin(0.5);

    const isTouch =
      this.sys.game.device.input.touch || navigator.maxTouchPoints > 0;
    // Copy can follow the actual input, but the visual menu uses the compact
    // mobile layout everywhere.
    const compactLayout = true;

    const prompt = addMenuButton(this, {
      x: W / 2,
      y: 114 * S,
      label: t(isTouch ? 'title.startTouch' : 'title.startKeyboard'),
      variant: 'primary',
      fontSize: MENU_TEXT.body,
      minWidth: 230 * U,
      height: 34 * U,
      depth: 8,
    });
    this.tweens.add({
      targets: [prompt.bg, prompt.text, prompt.shadow],
      alpha: 0.8,
      duration: 620,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });

    const controls = this.add
      .text(W / 2, 133 * S, t('title.controls'), {
        fontFamily: FONT,
        fontSize: MENU_TEXT.body,
        color: FOLK_CSS.cream,
        stroke: FOLK_CSS.ink,
        strokeThickness: 4 * U,
      })
      .setOrigin(0.5)
      .setAlpha(0.9);
    controls.setVisible(!compactLayout);

    this.add
      .text(6 * S, 6 * S, t('title.version'), {
        fontFamily: FONT,
        fontSize: MENU_TEXT.body,
        color: FOLK_CSS.cream,
      })
      .setAlpha(0.45);

    // --- EN / ES selector ------------------------------------------------
    const lang = getLang();

    const makeLangButton = (x, code) => {
      const active = lang === code;
      const button = addMenuButton(this, {
        x,
        y: 5 * S,
        label: code.toUpperCase(),
        variant: active ? 'primary' : 'secondary',
        fontSize: MENU_TEXT.body,
        minWidth: 40 * U,
        height: 18 * U,
        paddingX: 5 * U,
        paddingY: 2 * U,
        onClick: () => {
          if (getLang() === code) return;
          setLang(code);
          this.scene.restart();
        },
      });
      button.setAlpha(active ? 1 : 0.8);
      return button;
    };

    if (compactLayout) {
      makeLangButton(W - 92 * U, 'en');
      makeLangButton(W - 36 * U, 'es');
    } else {
      makeLangButton(W / 2 + Math.min(W - 64 * U, 340 * U) / 2 - 54 * U, 'en');
      makeLangButton(W / 2 + Math.min(W - 64 * U, 340 * U) / 2 - 24 * U, 'es');
    }

    this.input.keyboard.on('keydown-L', () => {
      toggleLang();
      this.scene.restart();
    });

    // A full-screen start zone behind the language buttons. topOnly means
    // tapping EN/ES does not also start the game.
    const start = () => {
      if (this.started) return;
      this.started = true;
      this.scene.start('Map');
    };

    const startZone = this.add
      .zone(0, 0, W, H)
      .setOrigin(0)
      .setDepth(-10)
      .setInteractive();
    startZone.once('pointerdown', start);

    this.input.keyboard.once('keydown-SPACE', start);

    this.layoutWidth = W;
    this.scale.on('resize', this.onResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.onResize, this);
    });
  }

  onResize(gameSize) {
    const width = gameSize?.width ?? this.scale.width;
    if (Math.abs(width - this.layoutWidth) <= 1) return;
    // Title has no run state; rebuild it against the new viewport width.
    this.scene.restart();
  }

  update(time, delta) {
    this.far.tilePositionX += delta * 0.006 * parallaxScale;
    this.near.tilePositionX += delta * 0.014 * parallaxScale;
  }
}
