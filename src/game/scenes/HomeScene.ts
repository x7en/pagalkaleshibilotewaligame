import * as Phaser from 'phaser';
import houseData from '../../../data/house.json';
import manifestData from '../../../public/assets/manifest.json';
import stringsData from '../../../data/strings.json';
import { loadSave, writeSave } from '../../core/save';
import { routine, getHour } from '../../core/clock';
import { loveState, addLove } from '../../core/love';

type M = Record<string, { file:string; width:number; height:number; frameWidth?:number; frameHeight?:number; frames?:number }>;
const manifest = manifestData as M;

export class HomeScene extends Phaser.Scene {
  private molly!: Phaser.GameObjects.Sprite;
  private captionText!: Phaser.GameObjects.Text;
  private loveText!: Phaser.GameObjects.Text;
  private hearts: Phaser.GameObjects.Image[] = [];
  private todayText!: Phaser.GameObjects.Text;
  private panel: Phaser.GameObjects.Container | null = null;
  private zoomLevel = 1;
  private houseGroup!: Phaser.GameObjects.Group;
  private uiGroup!: Phaser.GameObjects.Group;

  constructor() { super({ key: 'HomeScene' }); }

  preload(): void {
    const m = manifest;
    for (const key of ['molly_sit','molly_halfsit','molly_idle_side','molly_walk_side','molly_sleep','molly_yarn']) {
      const e = m[key]; if (e?.frameWidth) this.load.spritesheet(key, `assets/${e.file}`, { frameWidth: e.frameWidth, frameHeight: e.frameHeight, endFrame: (e.frames??1)-1 });
    }
    if (m.ball?.frameWidth) this.load.spritesheet('ball', `assets/${m.ball.file}`, { frameWidth: m.ball.frameWidth, frameHeight: m.ball.frameHeight, endFrame: (m.ball.frames??1)-1 });
    for (const key of Object.keys(m)) {
      if (key.startsWith('molly_')||key==='ball'||key.startsWith('font_')) continue;
      const e = m[key]; if (e?.file && !e.file.endsWith('.ttf')) this.load.image(key, `assets/${e.file}`);
    }
    if (m.font_body) this.load.font('font_body', `assets/${m.font_body.file}`);
    if (m.font_title) this.load.font('font_title', `assets/${m.font_title.file}`);
  }

  create(): void {
    const bf = { fontFamily:'font_body', fontSize:'8px', color:'#ffe4c1' };
    const tf = { fontFamily:'font_title', fontSize:'10px', color:'#ffe4c1' };
    const hd = houseData; const houseY = 52;

    this.houseGroup = this.add.group();
    this.uiGroup = this.add.group();

    // Draw house
    for (const tile of hd.tiles) {
      const isTiled = (tile[0] as string).startsWith('@');
      if (isTiled) {
        const asset = (tile[0] as string).substring(1);
        const [_,x0,y0,x1,y1] = tile as [string,number,number,number,number];
        const e = manifest[asset]; if (!e) continue;
        for (let py=y0; py<y1; py+=e.height) for (let px=x0; px<x1; px+=e.width) {
          const img = this.add.image(px+e.width/2, houseY+py+e.height/2, asset);
          this.houseGroup.add(img);
        }
      } else {
        const asset = tile[0] as string; const x=tile[1] as number, y=tile[2] as number;
        const e = manifest[asset]; if (!e) continue;
        const img = this.add.image(x+e.width/2, houseY+y+e.height/2, asset);
        this.houseGroup.add(img);
      }
    }

    // Room tap zones (4 rooms)
    const rooms = [
      { x:40, y:100, w:80, h:52, name:'library' },
      { x:120, y:84, w:40, h:36, name:'living' },
      { x:120, y:120, w:40, h:32, name:'kitchen' },
      { x:40, y:130, w:40, h:24, name:'bathroom' },
    ];
    for (const room of rooms) {
      const zone = this.add.rectangle(room.x, room.y, room.w, room.h, 0x000000, 0)
        .setOrigin(0.5,0.5).setInteractive({ useHandCursor:true });
      zone.on('pointerdown', () => this.enterRoom(room.name));
      this.houseGroup.add(zone);
    }

    // Molly
    const r = routine(getHour());
    const spot = hd.spots[r.spot as keyof typeof hd.spots] || [41, 92];
    this.molly = this.add.sprite(spot[0], houseY+spot[1], 'molly_sit', 0);
    this.molly.setOrigin(0.5,1);
    this.anims.create({ key:'sit', frames:this.anims.generateFrameNumbers('molly_sit',{start:0,end:8}), frameRate:4, repeat:-1 });
    this.anims.create({ key:'sleep', frames:this.anims.generateFrameNumbers('molly_sleep',{start:0,end:2}), frameRate:2, repeat:-1 });
    this.anims.create({ key:'idle_side', frames:this.anims.generateFrameNumbers('molly_idle_side',{start:0,end:2}), frameRate:3, repeat:-1 });
    this.molly.play(r.caption==='asleep'?'sleep':'sit');
    if (r.caption==='asleep') this.houseGroup.getChildren().forEach(c=>{ if(c instanceof Phaser.GameObjects.Image && c.texture.key==='prop_catbed') c.setVisible(false); });
    this.molly.setInteractive({ useHandCursor:true });
    this.molly.on('pointerdown', ()=>this.petMolly());

    // Floor tap (Molly walks)
    const floorZone = this.add.rectangle(80, houseY+90, 140, 20, 0x000000, 0)
      .setOrigin(0.5,0.5).setInteractive({ useHandCursor:true });
    floorZone.on('pointerdown', (p:Phaser.Input.Pointer)=>this.walkMolly(p.x, p.y-houseY));
    this.houseGroup.add(floorZone);

    // Title
    const title = this.add.text(80, 10, stringsData.title, {...tf, fontSize:'12px'}).setOrigin(0.5,0.5);
    this.uiGroup.add(title);

    // Help button
    const helpBtn = this.add.image(148, 10, 'ui_help').setOrigin(0.5,0.5).setInteractive({useHandCursor:true});
    helpBtn.on('pointerdown',()=>helpBtn.setTexture('ui_help_pressed'));
    helpBtn.on('pointerup',()=>helpBtn.setTexture('ui_help'));
    helpBtn.on('pointerout',()=>helpBtn.setTexture('ui_help'));
    this.uiGroup.add(helpBtn);

    // Hearts
    const save = loadSave(); const ls = loveState(save.love);
    const hs=5, hx=12, sx=80-(hs*hx)/2+hx/2;
    for (let i=0;i<hs;i++) {
      const h = this.add.image(sx+i*hx, 26, 'fx_heart');
      h.setTint(i<ls.hearts?0xffffff:0x888888);
      this.hearts.push(h); this.uiGroup.add(h);
    }
    this.loveText = this.add.text(80, 38, stringsData.love.replace('{n}',String(ls.level)), {...bf,fontSize:'7px'}).setOrigin(0.5,0.5);
    this.uiGroup.add(this.loveText);

    // Caption
    const ck = r.caption as keyof typeof stringsData.captions;
    const cs = stringsData.captions[ck] ?? 'Molly is here.';
    this.captionText = this.add.text(80, 168, cs, {...bf,fontSize:'7px'}).setOrigin(0.5,0.5);
    this.uiGroup.add(this.captionText);

    // Buttons
    const by=195, bs=36, bx=80-2*bs;
    const btns = [
      {label:stringsData.buttons.feed, icon:'food_drumstick', key:'feed'},
      {label:stringsData.buttons.play, icon:'ball', key:'play'},
      {label:stringsData.buttons.walk, icon:'ui_paw', key:'walk'},
      {label:stringsData.buttons.book, icon:'ui_cat_face', key:'book'},
    ];
    for (let i=0;i<btns.length;i++) {
      const btn = this.add.container(bx+i*bs, by);
      const ear = this.add.image(0,-6,'ui_ear_button').setOrigin(0.5,0.5);
      const icon = this.add.image(0,-4,btns[i].icon).setOrigin(0.5,0.5).setScale(0.7);
      const lbl = this.add.text(0,10,btns[i].label,{...bf,fontSize:'6px'}).setOrigin(0.5,0.5);
      btn.add([ear,icon,lbl]); btn.setSize(24,28).setInteractive({useHandCursor:true});
      btn.on('pointerdown',()=>ear.setTint(0xcccccc));
      btn.on('pointerup',()=>{ ear.clearTint(); this.handleButton(btns[i].key); });
      btn.on('pointerout',()=>ear.clearTint());
      this.uiGroup.add(btn);
    }

    // Today
    const t=save.today; const parts:string[]=[];
    if(t.fed)parts.push('fed'); if(t.played)parts.push('played'); if(t.cuddled)parts.push('cuddled');
    this.todayText = this.add.text(80,235, parts.length?`today: ${parts.join(' - ')}`:'today:', {...bf,fontSize:'6px'}).setOrigin(0.5,0.5);
    this.uiGroup.add(this.todayText);
  }

  private enterRoom(room: string): void {
    this.captionText.setText(`Stepping into the ${room}...`);
  }

  private walkMolly(tx: number, ty: number): void {
    this.tweens.add({ targets:this.molly, x:tx, y:ty, duration:500, ease:'Linear' });
  }

  private petMolly(): void {
    const h = this.add.sprite(this.molly.x, this.molly.y-20, 'fx_heart');
    h.setScale(0.6);
    this.tweens.add({ targets:h, y:this.molly.y-40, alpha:0, duration:800, onComplete:()=>h.destroy() });
    const save = loadSave(); save.love=addLove(save.love,1); save.today.cuddled=true;
    writeSave(save); this.refreshUI(save);
  }

  private handleButton(key: string): void {
    if (key==='feed') this.openFoodPanel();
    else if (key==='play') this.doPlay();
    else if (key==='walk') { this.captionText.setText('The town walk comes in v1.1'); }
    else if (key==='book') this.scene.start('BookScene');
  }

  private openFoodPanel(): void {
    if (this.panel) return;
    const panel = this.add.container(80,120);
    const bg = this.add.rectangle(0,0,100,60,0x2a1525,0.95).setOrigin(0.5,0.5).setStrokeStyle(2,0x886666);
    panel.add(bg);
    const foods=['food_drumstick','food_roast','food_meat','food_egg'];
    for (let i=0;i<foods.length;i++) {
      const fx=-36+i*24;
      const img=this.add.image(fx,-10,foods[i]).setOrigin(0.5,0.5).setScale(1.2).setInteractive({useHandCursor:true});
      img.on('pointerdown',()=>img.setScale(1.0));
      img.on('pointerup',()=>{ img.setScale(1.2); this.feedMolly(foods[i]); this.closePanel(); });
      panel.add(img);
    }
    const cb=this.add.image(40,-24,'ui_close').setOrigin(0.5,0.5).setInteractive({useHandCursor:true});
    cb.on('pointerdown',()=>cb.setTexture('ui_close_pressed'));
    cb.on('pointerup',()=>{ cb.setTexture('ui_close'); this.closePanel(); });
    cb.on('pointerout',()=>cb.setTexture('ui_close'));
    panel.add(cb);
    this.panel=panel;
  }

  private closePanel(): void { if(this.panel){this.panel.destroy();this.panel=null;} }

  private feedMolly(fk: string): void {
    const hd=houseData, fs=hd.spots.food, hy=52;
    this.captionText.setText(stringsData.captions.eating);
    this.tweens.add({ targets:this.molly, x:fs[0], y:hy+fs[1], duration:400, ease:'Linear' });
    const save=loadSave(); save.love=addLove(save.love,3); save.today.fed=true;
    writeSave(save); this.refreshUI(save);
    const h=this.add.sprite(fs[0],hy+fs[1]-20,'fx_heart'); h.setScale(0.6);
    this.tweens.add({ targets:h, y:hy+fs[1]-40, alpha:0, duration:1000, onComplete:()=>h.destroy() });
  }

  private doPlay(): void {
    const save=loadSave(); save.love=addLove(save.love,2); save.today.played=true;
    writeSave(save); this.refreshUI(save);
    this.captionText.setText(stringsData.captions.play);
    const h=this.add.sprite(this.molly.x,this.molly.y-20,'fx_heart'); h.setScale(0.6);
    this.tweens.add({ targets:h, y:this.molly.y-40, alpha:0, duration:800, onComplete:()=>h.destroy() });
  }

  private refreshUI(save: ReturnType<typeof loadSave>): void {
    const ls=loveState(save.love);
    this.loveText.setText(stringsData.love.replace('{n}',String(ls.level)));
    for(let i=0;i<this.hearts.length;i++) this.hearts[i].setTint(i<ls.hearts?0xffffff:0x888888);
    const t=save.today; const parts:string[]=[];
    if(t.fed)parts.push('fed'); if(t.played)parts.push('played'); if(t.cuddled)parts.push('cuddled');
    this.todayText.setText(parts.length?`today: ${parts.join(' - ')}`:'today:');
  }
}
