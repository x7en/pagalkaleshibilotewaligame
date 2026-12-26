import * as Phaser from 'phaser';
import houseData from '../../../data/house.json';
import animsData from '../../../data/anims.json';
import manifestData from '../../../public/assets/manifest.json';
import stringsData from '../../../data/strings.json';
import { loadSave, writeSave } from '../../core/save';
import { routine, getHour } from '../../core/clock';
import { loveState, addLove } from '../../core/love';

interface AssetEntry {
  file: string;
  width: number;
  height: number;
  frameWidth?: number;
  frameHeight?: number;
  frames?: number;
  size?: number;
  source?: string;
}

type ManifestData = Record<string, AssetEntry>;

const manifest = manifestData as ManifestData;

export class HomeScene extends Phaser.Scene {
  private molly!: Phaser.GameObjects.Sprite;
  private captionText!: Phaser.GameObjects.Text;
  private loveText!: Phaser.GameObjects.Text;
  private hearts: Phaser.GameObjects.Image[] = [];
  private todayText!: Phaser.GameObjects.Text;
  private feedBtn!: Phaser.GameObjects.Container;
  private playBtn!: Phaser.GameObjects.Container;
  private walkBtn!: Phaser.GameObjects.Container;
  private bookBtn!: Phaser.GameObjects.Container;
  private panelOpen = false;
  private panel!: Phaser.GameObjects.Container | null;

  constructor() {
    super({ key: 'HomeScene' });
  }

  preload(): void {
    const m = manifest;

    // Load Molly spritesheets
    const mollyAnims = ['molly_sit', 'molly_halfsit', 'molly_idle_side', 'molly_walk_side', 'molly_sleep', 'molly_yarn'];
    for (const key of mollyAnims) {
      const entry = m[key];
      if (entry && entry.frameWidth && entry.frameHeight) {
        this.load.spritesheet(key, `assets/${entry.file}`, {
          frameWidth: entry.frameWidth,
          frameHeight: entry.frameHeight,
          endFrame: entry.frames ? entry.frames - 1 : undefined,
        });
      }
    }

    // Load ball spritesheet
    if (m.ball?.frameWidth && m.ball.frameHeight) {
      this.load.spritesheet('ball', `assets/${m.ball.file}`, {
        frameWidth: m.ball.frameWidth,
        frameHeight: m.ball.frameHeight,
        endFrame: (m.ball.frames ?? 1) - 1,
      });
    }

    // Load single images for house, props, UI, food, keepsakes, strays, fx
    const singleKeys = Object.keys(m).filter(
      (k) =>
        !mollyAnims.includes(k) &&
        k !== 'ball' &&
        k !== 'font_body' &&
        k !== 'font_title' &&
        !m[k].file.endsWith('.ttf')
    );

    for (const key of singleKeys) {
      const entry = m[key];
      if (entry && entry.file) {
        this.load.image(key, `assets/${entry.file}`);
      }
    }

    // Load fonts
    if (m.font_body) {
      this.load.font('font_body', `assets/${m.font_body.file}`);
    }
    if (m.font_title) {
      this.load.font('font_title', `assets/${m.font_title.file}`);
    }
  }

  create(): void {
    // Set up fonts
    const bodyFont = {
      fontFamily: 'font_body',
      fontSize: '8px',
      color: '#ffe4c1',
    };
    const titleFont = {
      fontFamily: 'font_title',
      fontSize: '10px',
      color: '#ffe4c1',
    };

    const hd = houseData;
    const houseW = hd.size[0];
    const houseH = hd.size[1];

    // Position house centered horizontally, vertically in the middle area
    const houseX = 0;
    const houseY = 52;

    // --- Background ---
    // The background is already #3d1e36 from game config

    // --- Draw house ---
    const houseGroup = this.add.group();

    for (const tile of hd.tiles) {
      const isTiled = (tile[0] as string).startsWith('@');
      if (isTiled) {
        const asset = (tile[0] as string).substring(1);
        const x0 = tile[1] as number;
        const y0 = tile[2] as number;
        const x1 = tile[3] as number;
        const y1 = tile[4] as number;
        const entry = manifest[asset];
        if (!entry) continue;
        const tw = entry.width;
        const th = entry.height;
        for (let py = y0; py < y1; py += th) {
          for (let px = x0; px < x1; px += tw) {
            const img = this.add.image(houseX + px + tw / 2, houseY + py + th / 2, asset);
            img.setOrigin(0.5, 0.5);
            houseGroup.add(img);
          }
        }
      } else {
        const asset = tile[0] as string;
        const x = tile[1] as number;
        const y = tile[2] as number;
        const entry = manifest[asset];
        if (!entry) continue;
        const tw = entry.width;
        const th = entry.height;
        const img = this.add.image(houseX + x + tw / 2, houseY + y + th / 2, asset);
        img.setOrigin(0.5, 0.5);
        houseGroup.add(img);
      }
    }

    // --- Molly ---
    const routineResult = routine(getHour());
    const spot = hd.spots[routineResult.spot as keyof typeof hd.spots];
    const mollyX = houseX + spot[0];
    const mollyY = houseY + spot[1];

    // Create Molly sprite
    this.molly = this.add.sprite(mollyX, mollyY, 'molly_sit', 0);
    this.molly.setOrigin(0.5, 1);
    this.molly.setScale(1);

    // Create sit animation
    this.anims.create({
      key: 'sit',
      frames: this.anims.generateFrameNumbers('molly_sit', { start: 0, end: 8 }),
      frameRate: 4,
      repeat: -1,
    });

    // Create other animations
    if (manifest.molly_idle_side) {
      this.anims.create({
        key: 'idle_side',
        frames: this.anims.generateFrameNumbers('molly_idle_side', { start: 0, end: 2 }),
        frameRate: 3,
        repeat: -1,
      });
    }

    if (manifest.molly_sleep) {
      this.anims.create({
        key: 'sleep',
        frames: this.anims.generateFrameNumbers('molly_sleep', { start: 0, end: 2 }),
        frameRate: 2,
        repeat: -1,
      });
    }

    // Play sit animation
    this.molly.play('sit');

    // Hide cat bed if sleep animation includes it
    if (routineResult.caption === 'asleep') {
      this.molly.play('sleep');
      // Hide the prop_catbed that's already placed
      const bedProp = houseGroup.getChildren().find(
        (c) => c instanceof Phaser.GameObjects.Image && (c as Phaser.GameObjects.Image).texture.key === 'prop_catbed'
      );
      if (bedProp) (bedProp as Phaser.GameObjects.Image).setVisible(false);
    }

    // --- Title ---
    const title = this.add.text(80, 10, stringsData.title, {
      ...titleFont,
      fontSize: '12px',
    }).setOrigin(0.5, 0.5);

    // --- Help button ---
    const helpBtn = this.add.image(148, 10, 'ui_help').setOrigin(0.5, 0.5);
    helpBtn.setInteractive({ useHandCursor: true });
    helpBtn.on('pointerdown', () => {
      helpBtn.setTexture('ui_help_pressed');
    });
    helpBtn.on('pointerup', () => {
      helpBtn.setTexture('ui_help');
    });
    helpBtn.on('pointerout', () => {
      helpBtn.setTexture('ui_help');
    });

    // --- Love hearts ---
    const save = loadSave();
    const ls = loveState(save.love);
    const totalHearts = 5;
    const heartsX = 80;
    const heartsY = 26;
    const heartSpacing = 12;
    const startX = heartsX - (totalHearts * heartSpacing) / 2 + heartSpacing / 2;

    for (let i = 0; i < totalHearts; i++) {
      const heartX = startX + i * heartSpacing;
      const isFilled = i < 3; // Show 3 filled hearts for level display
      const heart = this.add.image(heartX, heartsY, 'fx_heart');
      heart.setTint(isFilled ? 0xffffff : 0x888888);
      heart.setOrigin(0.5, 0.5);
      this.hearts.push(heart);
    }

    // Love level text
    this.loveText = this.add.text(80, 38, stringsData.love.replace('{n}', String(ls.level)), {
      ...bodyFont,
      fontSize: '7px',
    }).setOrigin(0.5, 0.5);

    // --- Caption ---
    const captionKey = routineResult.caption;
    const captionStr = stringsData.captions[captionKey as keyof typeof stringsData.captions] ?? 'Molly is here.';
    this.captionText = this.add.text(80, 168, captionStr, {
      ...bodyFont,
      fontSize: '7px',
    }).setOrigin(0.5, 0.5);

    // --- Cat ear buttons ---
    const btnY = 195;
    const btnSpacing = 36;
    const btnStartX = 80 - (4 * btnSpacing) / 2 + btnSpacing / 2;

    const btnDefs = [
      { label: stringsData.buttons.feed, icon: 'food_drumstick', key: 'feed' },
      { label: stringsData.buttons.play, icon: 'ball', key: 'play' },
      { label: stringsData.buttons.walk, icon: 'ui_paw', key: 'walk' },
      { label: stringsData.buttons.book, icon: 'ui_cat_face', key: 'book' },
    ];

    const buttons: Phaser.GameObjects.Container[] = [];

    for (let i = 0; i < btnDefs.length; i++) {
      const btn = this.add.container(btnStartX + i * btnSpacing, btnY);
      const earBg = this.add.image(0, -6, 'ui_ear_button').setOrigin(0.5, 0.5);
      const icon = this.add.image(0, -4, btnDefs[i].icon).setOrigin(0.5, 0.5).setScale(0.7);
      const label = this.add.text(0, 10, btnDefs[i].label, {
        ...bodyFont,
        fontSize: '6px',
      }).setOrigin(0.5, 0.5);
      btn.add([earBg, icon, label]);
      btn.setSize(24, 28);
      btn.setInteractive({ useHandCursor: true });

      btn.on('pointerdown', () => {
        earBg.setTint(0xcccccc);
      });
      btn.on('pointerup', () => {
        earBg.clearTint();
        this.handleButton(btnDefs[i].key);
      });
      btn.on('pointerout', () => {
        earBg.clearTint();
      });

      buttons.push(btn);
      if (btnDefs[i].key === 'feed') this.feedBtn = btn;
      if (btnDefs[i].key === 'play') this.playBtn = btn;
      if (btnDefs[i].key === 'walk') this.walkBtn = btn;
      if (btnDefs[i].key === 'book') this.bookBtn = btn;
    }

    // --- Today status ---
    const today = save.today;
    const todayParts: string[] = [];
    if (today.fed) todayParts.push(stringsData.today.fed);
    if (today.played) todayParts.push(stringsData.today.played);
    if (today.cuddled) todayParts.push(stringsData.today.cuddled);
    const todayStr = todayParts.length > 0
      ? `${stringsData.today.fed.split(' ')[0] === 'fed' ? 'today:' : 'today:'} ${todayParts.join(' - ')}`
      : 'today:';

    this.todayText = this.add.text(80, 235, todayStr, {
      ...bodyFont,
      fontSize: '6px',
    }).setOrigin(0.5, 0.5);

    // --- Pet Molly interaction ---
    this.molly.setInteractive({ useHandCursor: true });
    this.molly.on('pointerdown', () => {
      this.petMolly();
    });

    // --- Close panel on outside tap ---
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.panel && !this.panel.getBounds().contains(pointer.x, pointer.y)) {
        this.closePanel();
      }
    });
  }

  private handleButton(key: string): void {
    switch (key) {
      case 'feed':
        this.openFoodPanel();
        break;
      case 'play':
        this.doPlay();
        break;
      case 'walk':
        // Phase 0: show caption
        this.captionText.setText('The town walk comes soon.');
        break;
      case 'book':
        // Phase 0: show caption
        this.captionText.setText('The memory book comes soon.');
        break;
    }
  }

  private petMolly(): void {
    // Pet interaction: purr hearts
    const heart = this.add.sprite(this.molly.x, this.molly.y - 20, 'fx_heart');
    heart.setScale(0.6);
    this.tweens.add({
      targets: heart,
      y: this.molly.y - 40,
      alpha: 0,
      duration: 800,
      onComplete: () => heart.destroy(),
    });

    // Update love
    const save = loadSave();
    save.love = addLove(save.love, 1);
    save.today.cuddled = true;
    writeSave(save);
    this.updateLoveDisplay(save);
    this.updateTodayDisplay(save);
  }

  private openFoodPanel(): void {
    if (this.panel) return;

    const panel = this.add.container(80, 120);
    const bg = this.add.rectangle(0, 0, 100, 60, 0x2a1525, 0.95);
    bg.setOrigin(0.5, 0.5);
    bg.setStrokeStyle(2, 0x886666);
    panel.add(bg);

    const foods = ['food_drumstick', 'food_roast', 'food_meat', 'food_egg'];
    const foodLabels = ['Drumstick', 'Roast', 'Meat', 'Egg'];

    for (let i = 0; i < foods.length; i++) {
      const fx = -36 + i * 24;
      const foodImg = this.add.image(fx, -10, foods[i]).setOrigin(0.5, 0.5).setScale(1.2);
      foodImg.setInteractive({ useHandCursor: true });
      foodImg.on('pointerdown', () => {
        foodImg.setScale(1.0);
      });
      foodImg.on('pointerup', () => {
        foodImg.setScale(1.2);
        this.feedMolly(foods[i], foodLabels[i]);
        this.closePanel();
      });
      panel.add(foodImg);
    }

    // Close button
    const closeBtn = this.add.image(40, -24, 'ui_close').setOrigin(0.5, 0.5);
    closeBtn.setInteractive({ useHandCursor: true });
    closeBtn.on('pointerdown', () => closeBtn.setTexture('ui_close_pressed'));
    closeBtn.on('pointerup', () => {
      closeBtn.setTexture('ui_close');
      this.closePanel();
    });
    closeBtn.on('pointerout', () => closeBtn.setTexture('ui_close'));
    panel.add(closeBtn);

    this.panel = panel;
  }

  private closePanel(): void {
    if (this.panel) {
      this.panel.destroy();
      this.panel = null;
    }
  }

  private feedMolly(foodKey: string, label: string): void {
    // Move Molly to food spot
    const hd = houseData;
    const foodSpot = hd.spots.food;
    const houseY = 52;
    const targetX = foodSpot[0];
    const targetY = houseY + foodSpot[1];

    this.captionText.setText(stringsData.captions.eating);

    // Save update
    const save = loadSave();
    save.love = addLove(save.love, 3);
    save.today.fed = true;
    writeSave(save);
    this.updateLoveDisplay(save);
    this.updateTodayDisplay(save);

    // Animate heart
    const heart = this.add.sprite(targetX, targetY - 20, 'fx_heart');
    heart.setScale(0.6);
    this.tweens.add({
      targets: heart,
      y: targetY - 40,
      alpha: 0,
      duration: 1000,
      onComplete: () => heart.destroy(),
    });
  }

  private doPlay(): void {
    const save = loadSave();
    save.love = addLove(save.love, 2);
    save.today.played = true;
    writeSave(save);
    this.updateLoveDisplay(save);
    this.updateTodayDisplay(save);
    this.captionText.setText(stringsData.captions.play);

    const heart = this.add.sprite(this.molly.x, this.molly.y - 20, 'fx_heart');
    heart.setScale(0.6);
    this.tweens.add({
      targets: heart,
      y: this.molly.y - 40,
      alpha: 0,
      duration: 800,
      onComplete: () => heart.destroy(),
    });
  }

  private updateLoveDisplay(save: ReturnType<typeof loadSave>): void {
    const ls = loveState(save.love);
    this.loveText.setText(stringsData.love.replace('{n}', String(ls.level)));

    // Update hearts
    const filled = Math.min(5, Math.max(0, (ls.level % 5) + 1));
    for (let i = 0; i < this.hearts.length; i++) {
      // Show hearts based on level progress
      const isFilled = i < 3;
      this.hearts[i].setTint(isFilled ? 0xffffff : 0x888888);
    }
  }

  private updateTodayDisplay(save: ReturnType<typeof loadSave>): void {
    const parts: string[] = [];
    if (save.today.fed) parts.push('fed');
    if (save.today.played) parts.push('played');
    if (save.today.cuddled) parts.push('cuddled');
    this.todayText.setText(parts.length > 0 ? `today: ${parts.join(' - ')}` : 'today:');
  }
}
