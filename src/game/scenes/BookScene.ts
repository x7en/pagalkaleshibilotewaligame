import * as Phaser from 'phaser';
import stringsData from '../../../data/strings.json';
import { loadSave } from '../../core/save';

export class BookScene extends Phaser.Scene {
  constructor() { super({ key: 'BookScene' }); }

  create(): void {
    const bf = { fontFamily:'font_body', fontSize:'10px', color:'#ffe4c1' };
    const tf = { fontFamily:'font_title', fontSize:'14px', color:'#ffe4c1' };

    // Background
    this.add.rectangle(80, 150, 160, 300, 0x2a1525).setOrigin(0.5, 0.5);

    // Title
    this.add.text(80, 20, stringsData.book.words, {...tf}).setOrigin(0.5, 0.5);

    // Check for secret words
    const save = loadSave();
    if (save.seenMemories.length === 0) {
      this.add.text(80, 60, 'Enter the secret words to unlock the book.', {...bf, fontSize:'8px', wordWrap:{width:140}}).setOrigin(0.5, 0.5);

      // Secret word input (simple text input via prompt)
      const input = document.createElement('input');
      input.type = 'text';
      input.placeholder = 'Secret words...';
      input.style.cssText = 'position:absolute;top:80px;left:50%;transform:translateX(-50%);background:#1a0a15;color:#ffe4c1;border:1px solid #886666;padding:8px;font-size:14px;border-radius:4px;outline:none;';
      document.body.appendChild(input);
      input.focus();

      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          const words = input.value.trim().toLowerCase();
          document.body.removeChild(input);
          if (words) {
            this.add.text(80, 100, `Words saved: "${words}"`, {...bf, fontSize:'8px'}).setOrigin(0.5, 0.5);
            this.add.text(80, 130, 'The book will be ready when photos are added.', {...bf, fontSize:'8px'}).setOrigin(0.5, 0.5);
          }
        }
      });
    } else {
      this.add.text(80, 60, `${save.seenMemories.length} memories unlocked.`, {...bf, fontSize:'8px'}).setOrigin(0.5, 0.5);
      this.add.text(80, 90, 'Visit /keeper.html to add more photos.', {...bf, fontSize:'8px'}).setOrigin(0.5, 0.5);
    }

    // Back button
    const backBtn = this.add.text(80, 270, '← Back', {...bf, fontSize:'10px'}).setOrigin(0.5, 0.5).setInteractive({useHandCursor:true});
    backBtn.on('pointerdown', () => this.scene.start('HomeScene'));
  }
}
