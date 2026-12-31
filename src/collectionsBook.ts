import {
  COLLECTION_RARITY_EXP,
  ITEM_OBTAIN_INFO,
  ITEMS,
  RARITY_LABELS,
  type ItemId,
  type ItemRarity,
} from './types';
import { sound } from './audio';

export type BookCategory = 'all' | 'resources' | 'food' | 'furniture' | 'gear';

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface CollectionsBookCallbacks {
  onRegisterItem: (itemId: ItemId) => boolean;
  onRegisterAll: () => number;
  onClose: () => void;
}

const BOOK_W = 514;
const BOOK_H = 306;
const SLOTS_PER_PAGE = 12;

const RARITY_COLORS: Record<ItemRarity, string> = {
  common: '#5c432c',
  uncommon: '#2b7a3d',
  rare: '#2567a8',
  super_rare: '#7d34a8',
  ultra_rare: '#b87414',
};

const ALL_COLLECTIBLES: ItemId[] = (Object.keys(ITEMS) as ItemId[]).filter(
  (id) => id !== 'magic_wand' && id !== 'lantern',
);

function itemMatchesCategory(id: ItemId, cat: BookCategory): boolean {
  if (cat === 'all') return true;
  const def = ITEMS[id];
  if (cat === 'resources') return def.category === 'resource' || def.category === 'tool';
  if (cat === 'food') return def.category === 'food';
  if (cat === 'furniture') return def.category === 'placeable';
  if (cat === 'gear') return def.category === 'seed' || def.category === 'equipment';
  return true;
}

/**
 * Pure pixel-art Canvas Collections Index Book (zero web UI elements inside the Book).
 * Renders directly onto #collections-book-canvas using collection_book.png as the open book frame.
 */
export class CollectionsBookRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: CollectionsBookCallbacks;

  private bookImg = new Image();
  private bookLoaded = false;
  private ribbonsImg = new Image();
  private ribbonsLoaded = false;
  private iconImages: Partial<Record<ItemId, HTMLImageElement>> = {};
  private silhouetteCanvases: Partial<Record<ItemId, HTMLCanvasElement>> = {};

  private open = false;
  private category: BookCategory = 'all';
  private page = 0;
  private selectedItem: ItemId | null = null;
  private registered = new Set<ItemId>();
  private ownedCounts: Partial<Record<ItemId, number>> = {};

  // Layout transform from book space (514x306) to CSS pixels
  private drawX = 0;
  private drawY = 0;
  private drawScale = 1;

  // Hitboxes in book pixel coordinates (514x306)
  private slotRects: Rect[] = [];
  private closeRect: Rect = { x: 448, y: 26, w: 28, h: 28 };
  private prevBtnRect: Rect = { x: 34, y: 244, w: 26, h: 20 };
  private nextBtnRect: Rect = { x: 88, y: 244, w: 26, h: 20 };
  private registerAllRect: Rect = { x: 120, y: 242, w: 86, h: 22 };
  private categoryRibbons: Array<{ cat: BookCategory; label: string; rowIdx: number; y: number; rect: Rect }> = [
    { cat: 'all', label: 'ALL', rowIdx: 0, y: 64, rect: { x: 458, y: 64, w: 56, h: 40 } },
    { cat: 'resources', label: 'MAT', rowIdx: 1, y: 108, rect: { x: 458, y: 108, w: 56, h: 40 } },
    { cat: 'food', label: 'FOOD', rowIdx: 2, y: 152, rect: { x: 458, y: 152, w: 56, h: 40 } },
    { cat: 'furniture', label: 'CRAFT', rowIdx: 3, y: 196, rect: { x: 458, y: 196, w: 56, h: 40 } },
    { cat: 'gear', label: 'GEAR', rowIdx: 4, y: 240, rect: { x: 458, y: 240, w: 56, h: 40 } },
  ];

  private resizeListener: () => void;

  constructor(canvas: HTMLCanvasElement, callbacks: CollectionsBookCallbacks) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not initialize CollectionsBook canvas context');
    this.ctx = ctx;
    this.callbacks = callbacks;

    // Precompute 4x3 left-page slot rects matching collection_book.png
    const cols = [28, 76, 124, 172];
    const rows = [60, 108, 156];
    for (const ry of rows) {
      for (const cx of cols) {
        this.slotRects.push({ x: cx, y: ry, w: 40, h: 40 });
      }
    }

    this.bookImg.onload = () => {
      this.bookLoaded = true;
      if (this.open) this.render();
    };
    this.bookImg.src = 'assets/sprites/collection_book.png';

    this.ribbonsImg.onload = () => {
      this.ribbonsLoaded = true;
      if (this.open) this.render();
    };
    this.ribbonsImg.src = 'assets/sprites/collection_book_ribbons.png';

    this.canvas.addEventListener('pointerdown', (e) => this.handlePointerDown(e));
    this.resizeListener = () => {
      if (this.open) this.render();
    };
    window.addEventListener('resize', this.resizeListener);
  }

  destroy(): void {
    window.removeEventListener('resize', this.resizeListener);
  }

  setIconUrls(urls: Partial<Record<ItemId, string>>): void {
    (Object.keys(urls) as ItemId[]).forEach((id) => {
      const url = urls[id];
      if (!url) return;
      const img = new Image();
      img.onload = () => {
        this.iconImages[id] = img;
        this.silhouetteCanvases[id] = this.buildSilhouette(img);
        if (this.open) this.render();
      };
      img.src = url;
    });
  }

  private buildSilhouette(img: HTMLImageElement): HTMLCanvasElement {
    const c = document.createElement('canvas');
    c.width = img.naturalWidth || 16;
    c.height = img.naturalHeight || 16;
    const cctx = c.getContext('2d');
    if (cctx) {
      cctx.imageSmoothingEnabled = false;
      cctx.drawImage(img, 0, 0);
      cctx.globalCompositeOperation = 'source-in';
      cctx.fillStyle = '#3b281c';
      cctx.fillRect(0, 0, c.width, c.height);
    }
    return c;
  }

  isOpen(): boolean {
    return this.open;
  }

  setState(registered: Set<ItemId>, ownedCounts: Partial<Record<ItemId, number>>): void {
    this.registered = new Set(registered);
    this.ownedCounts = { ...ownedCounts };
    if (this.open) this.render();
  }

  setOpen(open: boolean, registered?: Set<ItemId>, ownedCounts?: Partial<Record<ItemId, number>>): void {
    this.open = open;
    if (registered) this.registered = new Set(registered);
    if (ownedCounts) this.ownedCounts = { ...ownedCounts };
    this.canvas.style.display = open ? 'block' : 'none';
    if (open) {
      if (!this.selectedItem) {
        const list = this.getFilteredItems();
        this.selectedItem = list[0] ?? null;
      }
      this.render();
    }
  }

  private getFilteredItems(): ItemId[] {
    return ALL_COLLECTIBLES.filter((id) => itemMatchesCategory(id, this.category));
  }

  private getRegisterableCount(): number {
    let n = 0;
    for (const id of ALL_COLLECTIBLES) {
      if (!this.registered.has(id) && (this.ownedCounts[id] ?? 0) > 0) n++;
    }
    return n;
  }

  private hitTest(bx: number, by: number, r: Rect): boolean {
    return bx >= r.x && bx <= r.x + r.w && by >= r.y && by <= r.y + r.h;
  }

  private handlePointerDown(e: PointerEvent): void {
    if (!this.open) return;
    e.preventDefault();
    e.stopPropagation();

    const rect = this.canvas.getBoundingClientRect();
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;
    const bx = (cx - this.drawX) / this.drawScale;
    const by = (cy - this.drawY) / this.drawScale;

    // Click outside the book closes it cleanly
    if (bx < -8 || bx > BOOK_W + 8 || by < -8 || by > BOOK_H + 8) {
      sound.play('ui');
      this.callbacks.onClose();
      return;
    }

    // Close X button
    if (this.hitTest(bx, by, this.closeRect)) {
      sound.play('ui');
      this.callbacks.onClose();
      return;
    }

    // Right-side Category Ribbons
    for (const rib of this.categoryRibbons) {
      if (this.hitTest(bx, by, rib.rect)) {
        if (this.category !== rib.cat) {
          this.category = rib.cat;
          this.page = 0;
          const items = this.getFilteredItems();
          this.selectedItem = items[0] ?? null;
          sound.play('ui', 1.08, 0.35);
          this.render();
        }
        return;
      }
    }

    // Pagination buttons
    const items = this.getFilteredItems();
    const totalPages = Math.max(1, Math.ceil(items.length / SLOTS_PER_PAGE));
    if (this.hitTest(bx, by, this.prevBtnRect)) {
      if (this.page > 0) {
        this.page--;
        sound.play('ui', 0.96, 0.35);
        this.render();
      }
      return;
    }
    if (this.hitTest(bx, by, this.nextBtnRect)) {
      if (this.page < totalPages - 1) {
        this.page++;
        sound.play('ui', 1.06, 0.35);
        this.render();
      }
      return;
    }

    // Register All button
    if (this.hitTest(bx, by, this.registerAllRect)) {
      const count = this.callbacks.onRegisterAll();
      if (count > 0) {
        sound.play('register', 1.06, 0.72);
      } else {
        sound.play('ui', 0.85, 0.35);
      }
      this.render();
      return;
    }

    // 12 Item Slots on Left Page
    const startIdx = this.page * SLOTS_PER_PAGE;
    for (let i = 0; i < this.slotRects.length; i++) {
      if (this.hitTest(bx, by, this.slotRects[i])) {
        const itemId = items[startIdx + i];
        if (!itemId) return;
        this.selectedItem = itemId;
        if (!this.registered.has(itemId) && (this.ownedCounts[itemId] ?? 0) > 0) {
          // Clicking a shadowed item that the player owns registers it immediately!
          const ok = this.callbacks.onRegisterItem(itemId);
          if (ok) {
            sound.play('register', 1.0, 0.68);
          }
        } else {
          sound.play('ui', 1.05, 0.3);
        }
        this.render();
        return;
      }
    }
  }

  private drawWrappedText(
    text: string,
    x: number,
    y: number,
    maxWidth: number,
    lineHeight: number,
    maxLines: number,
  ): void {
    const words = text.split(/\s+/);
    let line = '';
    let curY = y;
    let linesDrawn = 0;

    for (let i = 0; i < words.length; i++) {
      const test = line ? `${line} ${words[i]}` : words[i];
      if (this.ctx.measureText(test).width > maxWidth && line) {
        this.ctx.fillText(line, x, curY);
        linesDrawn++;
        if (linesDrawn >= maxLines) return;
        line = words[i];
        curY += lineHeight;
      } else {
        line = test;
      }
    }
    if (line && linesDrawn < maxLines) {
      this.ctx.fillText(line, x, curY);
    }
  }

  render(): void {
    if (!this.open) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    if (this.canvas.width !== Math.round(vw * dpr) || this.canvas.height !== Math.round(vh * dpr)) {
      this.canvas.width = Math.round(vw * dpr);
      this.canvas.height = Math.round(vh * dpr);
    }

    const ctx = this.ctx;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;

    // Warm dark translucent backdrop
    ctx.clearRect(0, 0, vw, vh);
    ctx.fillStyle = 'rgba(12, 9, 7, 0.72)';
    ctx.fillRect(0, 0, vw, vh);

    // Compute centered crisp scale fitting viewport nicely (book body sits at y=40..306)
    const visibleH = BOOK_H - 36;
    const maxW = vw * 0.92;
    const maxH = vh * 0.88;
    const scale = Math.max(0.75, Math.min(maxW / BOOK_W, maxH / visibleH));
    this.drawScale = scale;
    this.drawX = Math.floor((vw - BOOK_W * scale) / 2);
    this.drawY = Math.floor((vh - visibleH * scale) / 2 - 36 * scale);

    ctx.translate(this.drawX, this.drawY);
    ctx.scale(scale, scale);

    ctx.imageSmoothingEnabled = false;

    const ribSrcW = this.ribbonsImg.naturalWidth || 56;
    const ribSrcH = Math.round((this.ribbonsImg.naturalHeight || 200) / 5);
    const tuckSrcX = Math.round((9 / 56) * ribSrcW);
    const tuckSrcW = ribSrcW - tuckSrcX;

    // 1. Draw UNSELECTED side ribbons first (tucked inward behind the book's right edge)
    if (this.ribbonsLoaded) {
      for (const rib of this.categoryRibbons) {
        if (this.category === rib.cat) continue;
        // Slice right 47px portion so the ribbon tucks neatly inside the book edge
        ctx.drawImage(this.ribbonsImg, tuckSrcX, rib.rowIdx * ribSrcH, tuckSrcW, ribSrcH, 467, rib.y, 47, 40);
      }
    }

    // 2. Draw open pixel-art Book sprite (no top tabs, clean parchment hint area)
    if (this.bookLoaded) {
      ctx.drawImage(this.bookImg, 0, 0, BOOK_W, BOOK_H);
    } else {
      ctx.fillStyle = '#5c361b';
      ctx.fillRect(0, 36, BOOK_W - 40, BOOK_H - 36);
      ctx.fillStyle = '#f7caa0';
      ctx.fillRect(14, 48, 208, 236);
      ctx.fillRect(250, 48, 208, 236);
    }

    // 3. Draw SELECTED side ribbon on top, popped out over the book edge (no square outline)
    for (const rib of this.categoryRibbons) {
      if (this.category !== rib.cat) continue;
      if (this.ribbonsLoaded) {
        ctx.drawImage(this.ribbonsImg, 0, rib.rowIdx * ribSrcH, ribSrcW, ribSrcH, 458, rib.y, 56, 40);
      }
    }

    // 3b. Draw Inventory-style Red Pixel-Art Close Button (matching #overlay-inventory .book-close-hitbox)
    {
      const cx = 450;
      const cy = 28;
      const cw = 24;
      const ch = 24;
      // Drop shadow
      ctx.fillStyle = 'rgba(20, 12, 6, 0.55)';
      ctx.fillRect(cx + 1, cy + 3, cw - 2, ch);
      // Dark brown pixel rounded-square border (#4a2610)
      ctx.fillStyle = '#4a2610';
      ctx.fillRect(cx + 2, cy, cw - 4, ch);
      ctx.fillRect(cx, cy + 2, cw, ch - 4);
      ctx.fillRect(cx + 1, cy + 1, cw - 2, ch - 2);
      // Red button interior (#b84232)
      ctx.fillStyle = '#b84232';
      ctx.fillRect(cx + 2, cy + 2, cw - 4, ch - 4);
      // Top highlight bevel (#e67c6a)
      ctx.fillStyle = '#e67c6a';
      ctx.fillRect(cx + 2, cy + 2, cw - 4, 2);
      // Bottom inner shade (#8f2c20)
      ctx.fillStyle = '#8f2c20';
      ctx.fillRect(cx + 2, cy + ch - 4, cw - 4, 2);
      // Crisp pixel-art white X (#fff6e0)
      ctx.fillStyle = '#fff6e0';
      const ix = cx + 7;
      const iy = cy + 7;
      // 10x10 bold pixel X
      ctx.fillRect(ix, iy, 3, 2);
      ctx.fillRect(ix + 7, iy, 3, 2);
      ctx.fillRect(ix + 2, iy + 2, 2, 2);
      ctx.fillRect(ix + 6, iy + 2, 2, 2);
      ctx.fillRect(ix + 3, iy + 4, 4, 2);
      ctx.fillRect(ix + 2, iy + 6, 2, 2);
      ctx.fillRect(ix + 6, iy + 6, 2, 2);
      ctx.fillRect(ix, iy + 8, 3, 2);
      ctx.fillRect(ix + 7, iy + 8, 3, 2);
    }

    // 3. Left Page: 4x3 Item Slots
    const items = this.getFilteredItems();
    const totalPages = Math.max(1, Math.ceil(items.length / SLOTS_PER_PAGE));
    if (this.page >= totalPages) this.page = totalPages - 1;
    const startIdx = this.page * SLOTS_PER_PAGE;

    for (let i = 0; i < this.slotRects.length; i++) {
      const r = this.slotRects[i];
      const itemId = items[startIdx + i];
      if (!itemId) continue;

      const isReg = this.registered.has(itemId);
      const owned = this.ownedCounts[itemId] ?? 0;
      const canReg = !isReg && owned > 0;
      const isSel = this.selectedItem === itemId;

      if (isSel) {
        ctx.fillStyle = 'rgba(255, 224, 102, 0.35)';
        ctx.fillRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2);
        ctx.strokeStyle = '#8f4719';
        ctx.lineWidth = 2;
        ctx.strokeRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2);
      }

      const sprite = isReg ? this.iconImages[itemId] : this.silhouetteCanvases[itemId];
      if (sprite) {
        const iw = sprite instanceof HTMLImageElement ? sprite.naturalWidth || 16 : sprite.width;
        const ih = sprite instanceof HTMLImageElement ? sprite.naturalHeight || 16 : sprite.height;
        const fit = Math.min(28 / iw, 28 / ih);
        const dw = Math.max(12, Math.round(iw * fit));
        const dh = Math.max(12, Math.round(ih * fit));
        ctx.globalAlpha = isReg ? 1 : 0.78;
        ctx.drawImage(sprite, Math.round(r.x + (r.w - dw) / 2), Math.round(r.y + (r.h - dh) / 2), dw, dh);
        ctx.globalAlpha = 1;
      }

      // Red dot on top-right of locked items that the player currently owns in Hotbar or Backpack!
      if (canReg) {
        const dx = r.x + r.w - 9;
        const dy = r.y + 2;
        ctx.fillStyle = '#24120c';
        ctx.fillRect(dx, dy, 7, 7);
        ctx.fillStyle = '#e82e2e';
        ctx.fillRect(dx + 1, dy + 1, 5, 5);
        ctx.fillStyle = '#ff9c9c';
        ctx.fillRect(dx + 2, dy + 2, 2, 1);
      }
    }

    // 4. Left Page Bottom Box: Progress, Pagination & Pixel-Art REGISTER ALL Button
    const regTotal = this.registered.size;
    const allTotal = ALL_COLLECTIBLES.length;
    const regAvail = this.getRegisterableCount();

    ctx.fillStyle = '#4a2c16';
    ctx.font = 'bold 9px Silkscreen, monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`COLLECTIONS`, 35, 212);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#7a451c';
    ctx.fillText(`${regTotal}/${allTotal}`, 205, 212);

    // Subtle rounded-pixelated progress bar inside bottom box
    ctx.fillStyle = '#c48f60';
    ctx.fillRect(36, 226, 168, 6);
    ctx.fillRect(35, 227, 170, 4);
    ctx.fillStyle = '#5da844';
    const pctW = Math.round((regTotal / Math.max(1, allTotal)) * 168);
    if (pctW > 0) {
      ctx.fillRect(36, 227, pctW, 4);
    }

    // Prev / Page / Next rounded-pixelated controls
    const drawPixelBtn = (r: Rect, label: string, enabled: boolean, accent = false) => {
      ctx.fillStyle = '#3b2110';
      ctx.fillRect(r.x + 1, r.y, r.w - 2, r.h);
      ctx.fillRect(r.x, r.y + 1, r.w, r.h - 2);
      ctx.fillStyle = !enabled ? '#9e7f63' : accent ? '#4d963f' : '#c98849';
      ctx.fillRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2);
      ctx.fillStyle = !enabled ? '#b89a7e' : accent ? '#74bf5e' : '#e6aa6c';
      ctx.fillRect(r.x + 2, r.y + 1, r.w - 4, 2);
      ctx.fillStyle = !enabled ? '#5c4632' : '#fffbe8';
      ctx.font = 'bold 8px Silkscreen, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, r.x + r.w / 2, r.y + r.h / 2 + 1);
    };

    drawPixelBtn(this.prevBtnRect, '<', this.page > 0);
    ctx.fillStyle = '#4a2c16';
    ctx.font = 'bold 8px Silkscreen, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${this.page + 1}/${totalPages}`, 74, 255);
    drawPixelBtn(this.nextBtnRect, '>', this.page < totalPages - 1);

    // Register All pixel button (with badge count if items ready)
    const regAllLabel = regAvail > 0 ? `REG ALL (${regAvail})` : 'REG ALL';
    drawPixelBtn(this.registerAllRect, regAllLabel, regAvail > 0, true);

    // 5. Right Page: Selected Item Details
    const selId = this.selectedItem;
    if (selId) {
      const def = ITEMS[selId];
      const isReg = this.registered.has(selId);
      const owned = this.ownedCounts[selId] ?? 0;
      const rarity: ItemRarity = def.rarity ?? 'common';
      const expGain = COLLECTION_RARITY_EXP[rarity];

      // Top-left box (280..323, 66..111): Item icon or silhouette
      const sprite = isReg ? this.iconImages[selId] : this.silhouetteCanvases[selId];
      if (sprite) {
        const iw = sprite instanceof HTMLImageElement ? sprite.naturalWidth || 16 : sprite.width;
        const ih = sprite instanceof HTMLImageElement ? sprite.naturalHeight || 16 : sprite.height;
        const fit = Math.min(34 / iw, 34 / ih);
        const dw = Math.max(14, Math.round(iw * fit));
        const dh = Math.max(14, Math.round(ih * fit));
        ctx.drawImage(sprite, Math.round(302 - dw / 2), Math.round(89 - dh / 2), dw, dh);
      }

      // Top-right scalloped box (332..433, 63..115): Name, Rarity, EXP/Status
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#3b2110';
      ctx.font = 'bold 8.5px Silkscreen, monospace';
      const titleText = isReg ? def.name : '???';
      this.drawWrappedText(titleText, 340, 71, 88, 9.5, 2);

      // Rarity label
      ctx.fillStyle = RARITY_COLORS[rarity];
      ctx.font = 'bold 7.5px Silkscreen, monospace';
      ctx.fillText(RARITY_LABELS[rarity].toUpperCase(), 340, 91);

      // Status / EXP tag
      ctx.fillStyle = isReg ? '#2b7a3d' : owned > 0 ? '#b82828' : '#7a593c';
      ctx.font = 'bold 6.8px Silkscreen, monospace';
      ctx.fillText(
        isReg ? 'REGISTERED' : owned > 0 ? `READY! +${expGain} EXP` : `REWARD: +${expGain} EXP`,
        340,
        101,
      );

      // Middle box (270..441, 130..183): Clean parchment description matching bottom hint box
      ctx.fillStyle = '#4a2c16';
      ctx.font = '8px Silkscreen, monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      if (isReg) {
        this.drawWrappedText(def.description, 275, 136, 162, 10, 4);
      } else if (owned > 0) {
        this.drawWrappedText(
          `You have ${owned} in your bag! Click its shadow on the left (or REG ALL) to register 1 & earn +${expGain} EXP!`,
          275,
          136,
          162,
          10,
          4,
        );
      } else {
        this.drawWrappedText(
          'Not yet registered. Collect this item in the wilds and bring it in your Hotbar or Backpack to unlock!',
          275,
          136,
          162,
          10,
          4,
        );
      }

      // Bottom shaded box (270..441, 200..251): HOW TO COLLECT & WHERE TO FIND
      ctx.fillStyle = '#3b2110';
      ctx.font = 'bold 8px Silkscreen, monospace';
      ctx.fillText(isReg ? 'HOW & WHERE TO COLLECT:' : 'COLLECTION HINT:', 275, 202);

      ctx.fillStyle = '#4f2f18';
      ctx.font = '7.5px Silkscreen, monospace';
      if (isReg) {
        const info = ITEM_OBTAIN_INFO[selId] ?? def.description;
        this.drawWrappedText(info, 275, 214, 162, 9.5, 4);
      } else {
        this.drawWrappedText(
          owned > 0
            ? 'Click the shadowed slot with the red dot to consume 1 item and unlock full collection notes!'
            : 'Explore grids, chop trees, mine rocks, fish rivers, cook at campfires, or craft at benches.',
          275,
          214,
          162,
          9.5,
          4,
        );
      }
    }

    ctx.restore();
  }
}
