import Phaser from 'phaser';

/**
 * Preloads all 10 uploaded sprite sheets directly from assets/sprites/.
 */
export function preloadSpriteSheets(scene: Phaser.Scene): void {
  scene.load.spritesheet('rabbit', 'assets/sprites/54712.png', {
    frameWidth: 48,
    frameHeight: 48,
  });
  scene.load.spritesheet('rabbit_idle', 'assets/sprites/54711.png', {
    frameWidth: 48,
    frameHeight: 48,
  });
  scene.load.spritesheet('rabbit_hoe', 'assets/sprites/54710.png', {
    frameWidth: 48,
    frameHeight: 48,
  });
  scene.load.spritesheet('rabbit_scythe', 'assets/sprites/54713.png', {
    frameWidth: 48,
    frameHeight: 48,
  });
  scene.load.spritesheet('rabbit_sword', 'assets/sprites/54714.png', {
    frameWidth: 48,
    frameHeight: 48,
  });
  scene.load.spritesheet('rabbit_water', 'assets/sprites/54715.png', {
    frameWidth: 48,
    frameHeight: 48,
  });
  scene.load.spritesheet('rabbit_hurt', 'assets/sprites/54709.png', {
    frameWidth: 48,
    frameHeight: 48,
  });
  scene.load.spritesheet('rabbit_fish', 'assets/sprites/player_fish.png', {
    frameWidth: 48,
    frameHeight: 48,
  });
  scene.load.spritesheet('rabbit_death', 'assets/sprites/player_death.png', {
    frameWidth: 48,
    frameHeight: 48,
  });
  scene.load.spritesheet('campfire', 'assets/sprites/54707.png', {
    frameWidth: 16,
    frameHeight: 32,
  });
  scene.load.spritesheet('chest', 'assets/sprites/54708.png', {
    frameWidth: 16,
    frameHeight: 32,
  });
  scene.load.image('terrain', 'assets/sprites/54699.png');
  scene.load.image('crops', 'assets/sprites/54701.png');
  scene.load.image('props', 'assets/sprites/54702.png');
  scene.load.image('buildings', 'assets/sprites/54703.png');
  scene.load.image('nature', 'assets/sprites/54704.png');
  scene.load.image('details', 'assets/sprites/54705.png');
  scene.load.image('boat', 'assets/sprites/54706.png');

  // Bat sprite sheets (48x48 frames)
  scene.load.spritesheet('bat_attack', 'assets/sprites/54723.png', {
    frameWidth: 48,
    frameHeight: 48,
  });
  scene.load.spritesheet('bat_death', 'assets/sprites/54724.png', {
    frameWidth: 48,
    frameHeight: 48,
  });
  scene.load.spritesheet('bat_hurt', 'assets/sprites/54725.png', {
    frameWidth: 48,
    frameHeight: 48,
  });
  scene.load.spritesheet('bat_fly', 'assets/sprites/54726.png', {
    frameWidth: 48,
    frameHeight: 48,
  });

  // Slime sprite sheets (48x48 frames)
  scene.load.spritesheet('slime_move', 'assets/sprites/54727.png', {
    frameWidth: 48,
    frameHeight: 48,
  });
  scene.load.spritesheet('slime_death', 'assets/sprites/54728.png', {
    frameWidth: 48,
    frameHeight: 48,
  });
  scene.load.spritesheet('slime_hurt', 'assets/sprites/54729.png', {
    frameWidth: 48,
    frameHeight: 48,
  });
  scene.load.spritesheet('slime_idle', 'assets/sprites/54730.png', {
    frameWidth: 48,
    frameHeight: 48,
  });

  // Animal sprite sheets (48x48 frames, 8 cols x 4 rows)
  scene.load.spritesheet('chicken', 'assets/sprites/54660.png', {
    frameWidth: 48,
    frameHeight: 48,
  });
  scene.load.spritesheet('cow', 'assets/sprites/54661.png', {
    frameWidth: 48,
    frameHeight: 48,
  });

  // Collections Book UI backdrop & Fall Winds animated autumn leaf
  scene.load.image('collection_book', 'assets/sprites/collection_book.png');
  scene.load.spritesheet('fall_leaf', 'assets/sprites/fall_leaf_sheet.png', {
    frameWidth: 20,
    frameHeight: 20,
  });

  // New Furniture assets (extracted from uploaded furniture sheet)
  scene.load.image('furn_shelf', 'assets/sprites/furn_shelf.png');
  scene.load.image('furn_bulletin', 'assets/sprites/furn_bulletin.png');
  scene.load.image('furn_chair', 'assets/sprites/furn_chair.png');
  scene.load.image('furn_crate', 'assets/sprites/furn_crate.png');
  scene.load.image('furn_barrel', 'assets/sprites/furn_barrel.png');
  scene.load.image('furn_table', 'assets/sprites/furn_table.png');
  scene.load.image('furn_signpost', 'assets/sprites/furn_signpost.png');
  scene.load.image('furn_hanging_sign', 'assets/sprites/furn_hanging_sign.png');

  // Kai (Wandering Traveler) spritesheets (32x32 frames):
  // - kai_idle & kai_walk: 5 cols x 4 rows (Row 0=up, Row 1=down, Row 2=left, Row 3=right)
  // - kai_arrival: 8 cols x 1 row horizontal strip (opening backpack, glowing coin, putting back)
  scene.load.spritesheet('kai_idle', 'assets/sprites/kai_idle.png', {
    frameWidth: 32,
    frameHeight: 32,
  });
  scene.load.spritesheet('kai_walk', 'assets/sprites/kai_walk.png', {
    frameWidth: 32,
    frameHeight: 32,
  });
  scene.load.spritesheet('kai_arrival', 'assets/sprites/kai_arrival.png', {
    frameWidth: 32,
    frameHeight: 32,
  });

  // Robu (Fisherman NPC) spritesheets (16x16-style matching player height):
  // - robu_idle & robu_walk: 5 cols x 4 rows of 32x32 frames (Row 0=up, Row 1=down, Row 2=left, Row 3=right)
  // - robu_fish: 5 cols x 2 rows of 48x32 frames (10 frames, flipped horizontally to face LEFT toward the water)
  scene.load.spritesheet('robu_idle', 'assets/sprites/robu_idle.png', {
    frameWidth: 32,
    frameHeight: 32,
  });
  scene.load.spritesheet('robu_walk', 'assets/sprites/robu_walk.png', {
    frameWidth: 32,
    frameHeight: 32,
  });
  scene.load.spritesheet('robu_fish', 'assets/sprites/robu_fish.png', {
    frameWidth: 48,
    frameHeight: 32,
  });
}

/**
 * Registers pixel-accurate named frames on all sprite sheets (verified via grid inspection)
 * plus crisp pixel-art tool/equipment icons, cave entrance, phantom sprites, and soft glow textures.
 */
export function registerSpriteFramesAndAnims(scene: Phaser.Scene): void {
  const addFrame = (key: string, name: string, x: number, y: number, w: number, h: number) => {
    const tex = scene.textures.get(key);
    if (tex && !tex.has(name)) {
      tex.add(name, 0, x, y, w, h);
    }
  };

  // --- 54699.png (terrain, 16x16 grid) ---
  addFrame('terrain', 'water_deep', 13 * 16, 1 * 16, 16, 16);
  // Pure clean solid grass tiles (verified 100% opaque green, zero corner artifacts)
  addFrame('terrain', 'grass_0', 10 * 16, 3 * 16, 16, 16);
  addFrame('terrain', 'grass_1', 10 * 16, 8 * 16, 16, 16);

  // Full 47-state 8-neighbor blob autotile set for grass-on-water (cols 1..12, rows 6..9)
  // Bitmask: N=1, E=2, S=4, W=8, NE=16, SE=32, SW=64, NW=128
  // Bits are set where neighbor is WATER; diagonal bits are only set when both adjacent cardinals are NOT water.
  const bankMap: Record<number, [number, number]> = {
    0: [10, 8],
    1: [11, 6],
    2: [12, 8],
    3: [12, 6],
    4: [10, 9],
    5: [3, 9],
    6: [12, 9],
    7: [4, 9],
    8: [9, 7],
    9: [9, 6],
    10: [1, 7],
    11: [1, 6],
    12: [9, 9],
    13: [2, 9],
    14: [1, 8],
    15: [1, 9],
    16: [7, 7],
    20: [7, 9],
    24: [5, 7],
    28: [2, 8],
    32: [7, 8],
    33: [7, 6],
    40: [5, 8],
    41: [2, 6],
    48: [12, 7],
    56: [2, 7],
    64: [6, 8],
    65: [6, 6],
    66: [8, 8],
    67: [4, 6],
    80: [11, 8],
    96: [11, 9],
    97: [3, 6],
    112: [5, 6],
    128: [6, 7],
    130: [8, 7],
    132: [6, 9],
    134: [4, 8],
    144: [10, 6],
    148: [3, 8],
    160: [10, 7],
    176: [5, 9],
    192: [9, 8],
    194: [4, 7],
    208: [8, 9],
    224: [8, 6],
    240: [3, 7],
  };
  for (const [mask, [c, r]] of Object.entries(bankMap)) {
    addFrame('terrain', `bank_${mask}`, c * 16, r * 16, 16, 16);
  }

  // Full 16-state dirt path autotile set (cols 14..17, rows 1..4)
  // Bitmask: N=1, E=2, S=4, W=8 (bits set where neighbor is NOT dirt -> grass border on that edge)
  const dirtMap: Record<number, [number, number]> = {
    0: [16, 2],   // surrounded by dirt
    1: [16, 1],   // grass on N
    2: [17, 2],   // grass on E
    3: [17, 1],   // grass on NE
    4: [16, 3],   // grass on S
    5: [16, 4],   // grass on NS (horizontal dirt path!)
    6: [17, 3],   // grass on SE
    7: [17, 4],   // grass on NSE (right end of horizontal path)
    8: [15, 2],   // grass on W
    9: [15, 1],   // grass on NW
    10: [14, 2],  // grass on WE (vertical dirt path!)
    11: [14, 1],  // grass on NWE (top end of vertical path)
    12: [15, 3],  // grass on SW
    13: [15, 4],  // grass on NSW (left end of horizontal path)
    14: [14, 3],  // grass on SWE (bottom end of vertical path)
    15: [14, 4],  // grass on all 4 sides (single dirt tile)
  };
  for (const [mask, [c, r]] of Object.entries(dirtMap)) {
    addFrame('terrain', `dirt_${mask}`, c * 16, r * 16, 16, 16);
  }
  // Inner-corner grass tuft overlays (cols 18..19, rows 1..2) for seamless dirt T-junctions & bends
  addFrame('terrain', 'dirt_ic_se', 18 * 16 + 10, 1 * 16 + 10, 6, 6);
  addFrame('terrain', 'dirt_ic_sw', 19 * 16 + 0, 1 * 16 + 10, 6, 6);
  addFrame('terrain', 'dirt_ic_ne', 18 * 16 + 10, 2 * 16 + 0, 6, 6);
  addFrame('terrain', 'dirt_ic_nw', 19 * 16 + 0, 2 * 16 + 0, 6, 6);

  // --- 54704.png (nature props) ---
  addFrame('nature', 'tree_oak', 17, 27, 30, 36);
  addFrame('nature', 'tree_pine', 53, 32, 22, 32);
  // Fixed full-texture stump bounds (verified via pixel alpha scan)
  addFrame('nature', 'stump_big', 20, 108, 24, 19);
  addFrame('nature', 'stump_small', 57, 115, 14, 13);
  addFrame('nature', 'log_pile', 96, 112, 16, 16);
  addFrame('nature', 'log_fallen', 48, 144, 32, 16);
  addFrame('nature', 'bush_0', 11 * 16, 1 * 16, 16, 16);
  addFrame('nature', 'bush_1', 12 * 16, 1 * 16, 16, 16);
  addFrame('nature', 'shroom_brown', 11 * 16, 2 * 16, 16, 16);
  addFrame('nature', 'shroom_tall', 12 * 16, 2 * 16, 16, 16);
  addFrame('nature', 'shroom_white', 11 * 16, 4 * 16, 16, 16);
  addFrame('nature', 'shroom_red', 12 * 16, 4 * 16, 16, 16);
  addFrame('nature', 'boulder', 227, 20, 24, 24);
  addFrame('nature', 'rock_med', 17 * 16, 1 * 16, 16, 16);
  addFrame('nature', 'rock_tall', 19 * 16, 1 * 16, 16, 16);
  addFrame('nature', 'water_rock', 18 * 16, 3 * 16, 16, 16);
  addFrame('nature', 'lilypad', 14 * 16, 7 * 16, 16, 16);
  addFrame('nature', 'lotus', 15 * 16, 7 * 16, 16, 16);

  // --- 54705.png (ground details) ---
  addFrame('details', 'petals_0', 1 * 16, 1 * 16, 16, 16);
  addFrame('details', 'petals_1', 1 * 16, 2 * 16, 16, 16);
  addFrame('details', 'flower_purple', 2 * 16, 1 * 16, 16, 16);
  addFrame('details', 'flower_daisy', 2 * 16, 2 * 16, 16, 16);
  addFrame('details', 'twig_0', 3 * 16, 1 * 16, 16, 16);
  addFrame('details', 'twig_1', 4 * 16, 1 * 16, 16, 16);
  addFrame('details', 'grass_tuft_0', 5 * 16, 1 * 16, 16, 16);
  addFrame('details', 'grass_tuft_1', 6 * 16, 1 * 16, 16, 16);
  addFrame('details', 'clover_0', 6 * 16, 3 * 16, 16, 16);
  addFrame('details', 'clover_1', 7 * 16, 3 * 16, 16, 16);

  // --- 54701.png (crops, soil, pond) ---
  const cropCols: Array<[string, number]> = [
    ['carrot', 1],
    ['cabbage', 2],
    ['pumpkin', 3],
    ['strawberry', 4],
  ];
  for (const [cname, col] of cropCols) {
    addFrame('crops', `seed_${cname}`, col * 16, 1 * 16, 16, 16);
    addFrame('crops', `item_${cname}`, col * 16, 13 * 16, 16, 16);
    addFrame('crops', `${cname}_0`, col * 16, 4 * 16, 16, 16);
    addFrame('crops', `${cname}_1`, col * 16, 6 * 16, 16, 16);
    addFrame('crops', `${cname}_2`, col * 16, 8 * 16, 16, 16);
    addFrame('crops', `${cname}_3`, col * 16, 10 * 16, 16, 16);
    addFrame('crops', `${cname}_dry_0`, col * 16, 18 * 16, 16, 16);
    addFrame('crops', `${cname}_dry_1`, col * 16, 20 * 16, 16, 16);
    addFrame('crops', `${cname}_dry_2`, col * 16, 22 * 16, 16, 16);
    addFrame('crops', `${cname}_dry_3`, col * 16, 24 * 16, 16, 16);
  }
  addFrame('crops', 'soil_dry', 1 * 16, 26 * 16, 16, 16);
  addFrame('crops', 'soil_wet', 2 * 16, 26 * 16, 16, 16);
  addFrame('crops', 'stone_pond', 3 * 16, 26 * 16, 32, 32);

  // --- 54702.png (props & structures) ---
  addFrame('props', 'fence_h', 6 * 16, 1 * 16, 16, 16);
  addFrame('props', 'fence_post', 5 * 16, 4 * 16, 16, 16);
  addFrame('props', 'roofed_well', 166, 17, 21, 29);
  addFrame('props', 'open_well', 200, 59, 19, 19);
  addFrame('props', 'lamppost_off', 227, 17, 10, 33);
  addFrame('props', 'lamppost_on', 227, 49, 10, 31);
  addFrame('props', 'carpenter_bench', 356, 26, 26, 20);
  addFrame('props', 'signpost', 1 * 16, 3 * 16, 16, 16);
  addFrame('props', 'crate', 305, 32, 19, 16);
  addFrame('props', 'water_barrel', 316, 61, 24, 19);
  addFrame('props', 'plank_bridge', 41, 112, 16, 16);
  addFrame('props', 'plank_bridge_v', 1 * 16, 7 * 16, 16, 16);

  // (Wall & Door removed; Cozy House uses dedicated pixel-art texture 'cozy_house')

  // --- 54706.png (boat, 4 directions x 2 bobbing frames) ---
  addFrame('boat', 'boat_up_0', 0, 0, 16, 32);
  addFrame('boat', 'boat_up_1', 16, 0, 16, 32);
  addFrame('boat', 'boat_down_0', 0, 32, 16, 32);
  addFrame('boat', 'boat_down_1', 16, 32, 16, 32);
  addFrame('boat', 'boat_right_0', 0, 64, 32, 16);
  addFrame('boat', 'boat_right_1', 32, 64, 32, 16);
  addFrame('boat', 'boat_left_0', 0, 80, 32, 16);
  addFrame('boat', 'boat_left_1', 32, 80, 32, 16);

  // --- Rabbit Animations (Row 0=up, Row 1=right, Row 2=left, Row 3=down) ---
  const dirs = ['up', 'right', 'left', 'down'] as const;
  const registerDirAnim = (
    prefix: string,
    texKey: string,
    colsPerRow: number,
    frameRate: number,
    repeat: number,
    frameCount = colsPerRow,
  ) => {
    dirs.forEach((dir, row) => {
      const animKey = `${prefix}_${dir}`;
      if (!scene.anims.exists(animKey)) {
        const start = row * colsPerRow;
        scene.anims.create({
          key: animKey,
          frames: scene.anims.generateFrameNumbers(texKey, {
            start,
            end: start + frameCount - 1,
          }),
          frameRate,
          repeat,
        });
      }
    });
  };

  registerDirAnim('rabbit_idle', 'rabbit_idle', 5, 6, -1);
  registerDirAnim('rabbit_walk', 'rabbit', 8, 10, -1);
  registerDirAnim('rabbit_hoe', 'rabbit_hoe', 9, 22, 0);
  registerDirAnim('rabbit_scythe', 'rabbit_scythe', 9, 22, 0);
  registerDirAnim('rabbit_sword', 'rabbit_sword', 9, 24, 0);
  registerDirAnim('rabbit_water', 'rabbit_water', 9, 20, 0);
  registerDirAnim('rabbit_hurt', 'rabbit_hurt', 12, 18, 0, 5);
  registerDirAnim('rabbit_defeat', 'rabbit_death', 12, 12, 0, 12);

  // Enforce crisp nearest-neighbor filtering on new player sheets
  if (scene.textures.exists('rabbit_fish')) {
    scene.textures.get('rabbit_fish').setFilter(Phaser.Textures.FilterMode.NEAREST);
  }
  if (scene.textures.exists('rabbit_death')) {
    scene.textures.get('rabbit_death').setFilter(Phaser.Textures.FilterMode.NEAREST);
  }

  // Generate 4-direction Boat Rowing Animation sprite sheet ('boat_row', 32x32 cells: idle + 4 row frames per dir)
  createBoatRowingTexture(scene);

  // --- Bat Animations (48x48, Row 0=up, Row 1=right, Row 2=left, Row 3=down) ---
  registerDirAnim('bat_fly', 'bat_fly', 4, 10, -1);
  registerDirAnim('bat_attack', 'bat_attack', 5, 14, 0);
  registerDirAnim('bat_hurt', 'bat_hurt', 2, 12, 0);
  if (!scene.anims.exists('bat_death')) {
    scene.anims.create({
      key: 'bat_death',
      frames: scene.anims.generateFrameNumbers('bat_death', { start: 0, end: 4 }),
      frameRate: 11,
      repeat: 0,
    });
  }

  // --- Slime Animations (48x48, Row 0=up, Row 1=right, Row 2=left, Row 3=down) ---
  registerDirAnim('slime_idle', 'slime_idle', 8, 8, -1);
  registerDirAnim('slime_move', 'slime_move', 8, 12, -1);
  registerDirAnim('slime_hurt', 'slime_hurt', 2, 12, 0);
  if (!scene.anims.exists('slime_death')) {
    scene.anims.create({
      key: 'slime_death',
      frames: scene.anims.generateFrameNumbers('slime_death', { start: 0, end: 3 }),
      frameRate: 10,
      repeat: 0,
    });
  }

  // --- Chicken & Cow Animations (48x48, Row 0=up, Row 1=right, Row 2=left, Row 3=down) ---
  registerDirAnim('chicken_walk', 'chicken', 8, 8, -1);
  registerDirAnim('chicken_idle', 'chicken', 8, 3, -1, 2);
  registerDirAnim('cow_walk', 'cow', 8, 6, -1);
  registerDirAnim('cow_idle', 'cow', 8, 2, -1, 2);

  if (!scene.anims.exists('campfire_burn')) {
    scene.anims.create({
      key: 'campfire_burn',
      frames: scene.anims.generateFrameNumbers('campfire', { start: 0, end: 6 }),
      frameRate: 8,
      repeat: -1,
    });
  }

  if (!scene.anims.exists('chest_open')) {
    scene.anims.create({
      key: 'chest_open',
      frames: scene.anims.generateFrameNumbers('chest', { start: 0, end: 6 }),
      frameRate: 14,
      repeat: 0,
    });
    scene.anims.create({
      key: 'chest_close',
      frames: scene.anims.generateFrameNumbers('chest', { start: 6, end: 0 }),
      frameRate: 14,
      repeat: 0,
    });
  }

  // Native 2-tile-wide Bigger Chest animated spritesheet (7 frames x 32x32)
  // Crisp unstretched 16-bit pixel art matching the exact palette & style of 54708.png with two distinct clasps & wood grain
  if (!scene.textures.exists('bigger_chest')) {
    const tex = scene.textures.createCanvas('bigger_chest', 32 * 7, 32);
    if (tex) {
      const ctx = tex.getContext();
      ctx.imageSmoothingEnabled = false;
      const pal: Record<string, string> = {
        k: '#473937', // 1px dark outline & deep interior shadow
        t: '#e19c66', // warm top lid wood
        h: '#ffc4aa', // bright lid specular ridge
        w: '#ffdcbb', // bright corner trim highlight
        g: '#fbc57c', // golden-tan side band & clasp highlight
        c: '#d39660', // warm golden-tan trim, clasp face & base
        m: '#b76c48', // medium wood plank body
        d: '#815040', // dark wood seam, grain & shadow
      };

      const drawFrame = (f: number, startY: number, rows: string[]) => {
        const ox = f * 32;
        for (let r = 0; r < rows.length; r++) {
          const line = rows[r];
          const py = startY + r;
          if (py < 0 || py >= 32) continue;
          for (let x = 0; x < line.length && x < 32; x++) {
            const ch = line[x];
            if (ch === '.') continue;
            const col = pal[ch];
            if (!col) continue;
            ctx.fillStyle = col;
            ctx.fillRect(ox + x, py, 1, 1);
          }
        }
        tex.add(f, 0, ox, 0, 32, 32);
      };

      // Frame 0: Resting closed (32x16, y=16..31) — sturdy unstretched double chest with center rib, wood grain & 2 clasps
      drawFrame(0, 16, [
        '....kkkkkkkkkkkkkkkkkkkkkkkk....',
        '..kktttttttttttcttttttttttttkk..',
        '.kmtttttttdttttcttttdttttttttmk.',
        'kgmttttttttttttctttttttttttttmgk',
        'kgmtttdttttttttcttttttttdttttmgk',
        'kgmthhhhhhhhhhhchhhhhhhhhhhhtmgk',
        'kgmhmttttttttttctttttttttttmhmgk',
        'kwdmmmdggggdmmmcdmmmdggggdmmmdwk',
        'kcdmmmdccccdmmmcdmmmdccccdmmmdck',
        'kcdddddccccddddcdddddccccdddddck',
        '.kcdmmdccccdmmmcdmmmdccccdmmdck.',
        '.kcdmmddddddmmmcdmmmddddddmmdck.',
        '.kcdmmmdmmmmmmmcdmmmmmmmdmmmdck.',
        '.kcddddddddddddddddddddddddddck.',
        '.kcccccccccccccccccccccccccccck.',
        '..kkkkkkkkkkkkkkkkkkkkkkkkkkkk..',
      ]);

      // Frame 1: Slight hop up & squash horizontally (30x16, y=14..29)
      drawFrame(1, 14, [
        '.....kkkkkkkkkkkkkkkkkkkkkk.....',
        '...kkttttttttttcttttttttttkk....',
        '..kmttttttdttttcttttdttttttmk...',
        '.kgmtttttttttttcttttttttttttmgk.',
        '.kgmttdttttttttctttttttdttttmgk.',
        '.kgmthhhhhhhhhhchhhhhhhhhhhtmgk.',
        '.kgmhmtttttttttcttttttttttmhmgk.',
        '.kwdmmdggggdmmmcdmmmdggggdmmdwk.',
        '.kcdmmdccccdmmmcdmmmdccccdmmdck.',
        '.kcddddccccddddcddddccccdddddck.',
        '..kcdmdccccdmmmcdmmmdccccdmdck..',
        '..kcdmddddddmmmcdmmmddddddmdck..',
        '..kcdmmdmmmmmmmcdmmmmmmmdmmdck..',
        '..kcddddddddddddddddddddddddck..',
        '..kcccccccccccccccccccccccccck..',
        '...kkkkkkkkkkkkkkkkkkkkkkkkkk...',
      ]);

      // Frame 2: Peak jump (28x16, y=9..24)
      drawFrame(2, 9, [
        '......kkkkkkkkkkkkkkkkkkkk......',
        '....kktttttttttctttttttttkk.....',
        '...kmtttttdttttcttttdtttttmk....',
        '..kgmttttttttttctttttttttttmgk..',
        '..kgmttdtttttttctttttttdtttmgk..',
        '..kgmthhhhhhhhhchhhhhhhhhhtmgk..',
        '..kgmhmttttttttctttttttttmhmgk..',
        '..kwdmdggggdmmmcdmmmdggggdmdwk..',
        '..kcdmdccccdmmmcdmmmdccccdmdck..',
        '..kcdddccccddddcddddccccddddck..',
        '...kcdmccccdmmmcdmmmdccccmdck...',
        '...kcdmdddddmmmcdmmmdddddmdck...',
        '...kcdmdmmmmmmmcdmmmmmmmdmdck...',
        '...kcddddddddddddddddddddddck...',
        '...kcccccccccccccccccccccccck...',
        '....kkkkkkkkkkkkkkkkkkkkkkkk....',
      ]);

      // Frame 3: Lid pops slightly open at peak (30x17, y=8..24)
      drawFrame(3, 8, [
        '.....kkkkkkkkkkkkkkkkkkkkkk.....',
        '...kkttttttttttcttttttttttkk....',
        '..kmttttttdttttcttttdttttttmk...',
        '.kgmtttttttttttcttttttttttttmgk.',
        '.kgmttdttttttttctttttttdttttmgk.',
        '.kgmthhhhhhhhhhchhhhhhhhhhhtmgk.',
        '.kwdmmdggggdmmmcdmmmdggggdmmdwk.',
        '.kcdmmdccccdmmmcdmmmdccccdmmdck.',
        '.kcddddccccddddcddddccccdddddck.',
        '..kkkkkkkkkkkkkkkkkkkkkkkkkkkk..',
        '..kcdmdmmmmmmmmcdmmmmmmmmmdmck..',
        '..kcdmmdmmmmmmmcdmmmmmmmdmmdck..',
        '..kcdmmmmmmmmmmcdmmmmmmmmmmmck..',
        '..kcddddddddddddddddddddddddck..',
        '..kcccccccccccccccccccccccccck..',
        '...kkkkkkkkkkkkkkkkkkkkkkkkkk...',
      ]);

      // Frame 4: Lid swings open revealing dark interior (32x15, y=11..25)
      drawFrame(4, 11, [
        '..kkkkkkkkkkkkkkkkkkkkkkkkkkkk..',
        '.kmhhhhhhhhhhhhchhhhhhhhhhhhmk..',
        'kwdmmmdggggdmmmcdmmmdggggdmmmdwk',
        'kcdmmmdccccdmmmcdmmmdccccdmmmdck',
        'kcddddddddddddddddddddddddddddck',
        '.kkkkkkkkkkkkkkkkkkkkkkkkkkkkkk.',
        '.kdkkkkkkkkkkkkkkkkkkkkkkkkkkdk.',
        '.kdkkkkkkkkkkkkkkkkkkkkkkkkkkdk.',
        '.kdkkkkkkkkkkkkkkkkkkkkkkkkkkdk.',
        '.kcdmmmmmmmmmmmcdmmmmmmmmmmmdck.',
        '.kcdmmmdmmmmmmmcdmmmmmmmdmmmdck.',
        '.kcddddddddddddddddddddddddddck.',
        '.kcccccccccccccccccccccccccccck.',
        '..kkkkkkkkkkkkkkkkkkkkkkkkkkkk..',
      ]);

      // Frame 5: Wide open landing stretch (32x18, y=14..31)
      drawFrame(5, 14, [
        '..kkkkkkkkkkkkkkkkkkkkkkkkkkkk..',
        '.kmhhhhhhhhhhhhchhhhhhhhhhhhmk..',
        'kwdmmmdggggdmmmcdmmmdggggdmmmdwk',
        'kcdmmmdccccdmmmcdmmmdccccdmmmdck',
        'kcddddddddddddddddddddddddddddck',
        '.kkkkkkkkkkkkkkkkkkkkkkkkkkkkkk.',
        '.kdkkkkkkkkkkkkkkkkkkkkkkkkkkdk.',
        '.kdkkkkkkkkkkkkkkkkkkkkkkkkkkdk.',
        '.kdkkkkkkkkkkkkkkkkkkkkkkkkkkdk.',
        '.kdkkkkkkkkkkkkkkkkkkkkkkkkkkdk.',
        '.kdkkkkkkkkkkkkkkkkkkkkkkkkkkdk.',
        '.kdkkkkkkkkkkkkkkkkkkkkkkkkkkdk.',
        '.kcdmmmmmmmmmmmcdmmmmmmmmmmmdck.',
        '.kcdmmmdmmmmmmmcdmmmmmmmdmmmdck.',
        '.kcddddddddddddddddddddddddddck.',
        '.kcccccccccccccccccccccccccccck.',
        '..kkkkkkkkkkkkkkkkkkkkkkkkkkkk..',
      ]);

      // Frame 6: Resting open (32x15, y=17..31)
      drawFrame(6, 17, [
        '..kkkkkkkkkkkkkkkkkkkkkkkkkkkk..',
        '.kmhhhhhhhhhhhhchhhhhhhhhhhhmk..',
        'kwdmmmdggggdmmmcdmmmdggggdmmmdwk',
        'kcdmmmdccccdmmmcdmmmdccccdmmmdck',
        'kcddddddddddddddddddddddddddddck',
        '.kkkkkkkkkkkkkkkkkkkkkkkkkkkkkk.',
        '.kdkkkkkkkkkkkkkkkkkkkkkkkkkkdk.',
        '.kdkkkkkkkkkkkkkkkkkkkkkkkkkkdk.',
        '.kdkkkkkkkkkkkkkkkkkkkkkkkkkkdk.',
        '.kcdmmmmmmmmmmmcdmmmmmmmmmmmdck.',
        '.kcdmmmdmmmmmmmcdmmmmmmmdmmmdck.',
        '.kcddddddddddddddddddddddddddck.',
        '.kcccccccccccccccccccccccccccck.',
        '..kkkkkkkkkkkkkkkkkkkkkkkkkkkk..',
      ]);

      tex.refresh();
    }
  }

  if (!scene.anims.exists('bigger_chest_open')) {
    scene.anims.create({
      key: 'bigger_chest_open',
      frames: scene.anims.generateFrameNumbers('bigger_chest', { start: 0, end: 6 }),
      frameRate: 14,
      repeat: 0,
    });
    scene.anims.create({
      key: 'bigger_chest_close',
      frames: scene.anims.generateFrameNumbers('bigger_chest', { start: 6, end: 0 }),
      frameRate: 14,
      repeat: 0,
    });
  }

  // --- Crisp 16x16 Pixel-Art Tool & Equipment Icons ---
  createPixelTexture(scene, 'icon_magic_wand', 16, 16, [
    '................',
    '..........y.....',
    '.........ywy....',
    '........yccwy...',
    '.......yccwccy..',
    '........yccwy...',
    '........kggkk...',
    '.......kbbgk....',
    '......kbbk.y....',
    '.....kbbk.......',
    '....kbbk........',
    '...kbbk.........',
    '..kddk..........',
    '..kkk...........',
    '................',
    '................',
  ], { k: '#241812', y: '#ffe36e', w: '#ffffff', c: '#6ce8ff', g: '#e8b648', b: '#8f5529', d: '#5c3315' });

  createPixelTexture(scene, 'icon_magic_wand_broken', 16, 16, [
    '................',
    '................',
    '................',
    '.........k.k....',
    '........k.r.k...',
    '.........k.k....',
    '........kggk....',
    '.......kbbk.....',
    '......kddk......',
    '.....kbbk.......',
    '....kbbk........',
    '...kddk.........',
    '..kddk..........',
    '..kkk...........',
    '................',
    '................',
  ], { k: '#241812', r: '#e05b5b', g: '#8a7a5c', b: '#734b2e', d: '#4a2e1a' });

  createPixelTexture(scene, 'icon_bat_wing', 16, 16, [
    '................',
    '................',
    '..kkkk..........',
    '.kppppkkk.......',
    '.kppddpppkk.....',
    '.kpppddppppk....',
    '..kpppddppddk...',
    '..kppppppdddk...',
    '...kppkppkddk...',
    '...kpk.kpk.kk...',
    '....k...k.......',
    '................',
    '................',
    '................',
    '................',
    '................',
  ], { k: '#1a1426', p: '#6f52a8', d: '#473173' });

  createPixelTexture(scene, 'icon_wand_repair_box', 16, 16, [
    '................',
    '................',
    '....kkkkkkkk....',
    '...kbbbbbbbbk...',
    '..kbbllllllbbk..',
    '..kbbkggggkbbk..',
    '..kkkkkkkkkkkk..',
    '..kbbkgyygkbbk..',
    '..kbbkggggkbbk..',
    '..kbbbbbbbbbbk..',
    '..kbbccbbccbbk..',
    '..kddddddddddk..',
    '...kkkkkkkkkk...',
    '................',
    '................',
    '................',
  ], { k: '#241812', b: '#945b2f', l: '#c78349', d: '#5c3518', g: '#f5c352', y: '#fff4a8', c: '#6ce8ff' });

  createPixelTexture(scene, 'icon_carpenter_bench', 16, 16, [
    '................',
    '................',
    '..kkk......kkk..',
    '.ksssk....kmmmk.',
    '..kksk....kkbk..',
    '....kk.....kbk..',
    '.kkkkkkkkkkkkkk.',
    '.kllllllllllllk.',
    '.kbbbbbbbbbbbbk.',
    '.kkkkkkkkkkkkkk.',
    '..kbbk....kbbk..',
    '..kbbkkkkkkbbk..',
    '..kddkbbbbkddk..',
    '..kddk....kddk..',
    '..kkkk....kkkk..',
    '................',
  ], { k: '#241812', s: '#b8cad8', m: '#8b9eae', l: '#d69758', b: '#9c6032', d: '#63391b' });

  createPixelTexture(scene, 'icon_workbench', 16, 16, [
    '................',
    '....kk....kk....',
    '...kssk..kcck...',
    '..ksssskkcccck..',
    '.kkkkkkkkkkkkkk.',
    '.kllllllllllllk.',
    '.kbbbbbbbbbbbbk.',
    '.kkkkkkkkkkkkkk.',
    '..kbbkggggkbbk..',
    '..kbbkbbbbkbbk..',
    '..kddkddddkddk..',
    '..kddk....kddk..',
    '..kkkk....kkkk..',
    '................',
    '................',
    '................',
  ], { k: '#241812', s: '#9fb4c7', c: '#6ce8ff', l: '#cf8e52', b: '#945b2f', d: '#5c3518', g: '#f5c352' });

  // 3 stacked wooden planks in crisp 3/4 isometric perspective (3 distinct angled boards with top face, front edge & cut end-grain)
  createPixelTexture(scene, 'icon_plank', 16, 16, [
    '................',
    '....kkkkkkkkkk..',
    '...khhhhhhhhllk.',
    '..khhlllhllllbdk',
    '.kllllllllllbedk',
    '.kbbbbbbbbbbkdk.',
    '.kkkkkkkkkkkkk..',
    '..khhhhhhhhllkk.',
    '.khhllllhlllbddk',
    '.kbbbbbbbbbbkedk',
    '.kkkkkkkkkkkkkk.',
    '..khhhhhhhlllkk.',
    '.khhllhlllllbddk',
    '.kbbbbbbbbbbkedk',
    '..kkkkkkkkkkkkk.',
    '................',
  ], { k: '#241812', h: '#f5cc8c', l: '#e0a663', b: '#b8763c', d: '#854c22', e: '#593014' });

  createPixelTexture(scene, 'icon_slime_ball', 16, 16, [
    '................',
    '................',
    '.....kkkkkk.....',
    '...kkllllllkk...',
    '..kllwwllllllk..',
    '..klwwwllllbbk..',
    '.kllwwllllbbbbk.',
    '.klllllllbbbbbk.',
    '.kllllllbbbbbbk.',
    '.kbblllbbbbddbk.',
    '..kbbbbbbbdddk..',
    '..kbbbbdddddk...',
    '...kkddddddkk...',
    '.....kkkkkk.....',
    '................',
    '................',
  ], { k: '#163345', w: '#e6fbff', l: '#7ee6ff', b: '#3eb6e0', d: '#237aa6' });

  createPixelTexture(scene, 'icon_bed', 16, 16, [
    '................',
    '..kkk...........',
    '.khbhk..........',
    '.kbbbk..........',
    '.kbbbk.kkkk.....',
    '.kbbbkwwwwwk....',
    '.kbbbkwsswwkkkk.',
    '.kbbbkkkkkkkkhhk',
    '.kbbkwwrrrrrrbhk',
    '.kbbkwwrllllrbhk',
    '.kbbkwwrrrrrrbhk',
    '.kbbkddrrrrddbhk',
    '.kbbbbbbbbbbbbbk',
    '.kbbk......kbbk.',
    '.kddk......kddk.',
    '..kk........kk..',
  ], {
    k: '#241812',
    h: '#e3bc82',
    b: '#a66835',
    d: '#6e3f1d',
    w: '#fff8e8',
    s: '#dcd2be',
    r: '#d6453a',
    l: '#f07160',
  });

  // Light Fairy tutorial guide (glowing yellow light orb with fluttering pixel fairy wings)
  createPixelTexture(scene, 'light_fairy_0', 16, 16, [
    '................',
    '.ccc........ccc.',
    'cwwwc......cwwwc',
    'cwllwc.kk.cwllwc',
    '.cwlwckyykcwlwc.',
    '..cccgywwygccc..',
    '....kywwwwyk....',
    '..ccgywwwwygcc..',
    '.cwlwkywwykwlwc.',
    '..ccckgyygkccc..',
    '......kggk......',
    '.......kk.......',
    '................',
    '................',
    '................',
    '................',
  ], {
    k: '#8c5310',
    g: '#ffae2b',
    y: '#ffe45e',
    w: '#fffdf0',
    c: '#8fe6ff',
    l: '#d9f8ff',
  });

  createPixelTexture(scene, 'light_fairy_1', 16, 16, [
    '................',
    '................',
    '......kkkk......',
    '.....kyyyyk.....',
    '....kywwwwyk....',
    '.cccgywwwwygccc.',
    'cwwwkywwwwykwwwc',
    'cwllwgywwygwllwc',
    '.cwlwkgyygkwlwc.',
    '..ccc.kggk.ccc..',
    '..cwc..kk..cwc..',
    '...c........c...',
    '................',
    '................',
    '................',
    '................',
  ], {
    k: '#8c5310',
    g: '#ffae2b',
    y: '#ffe45e',
    w: '#fffdf0',
    c: '#8fe6ff',
    l: '#d9f8ff',
  });

  createPixelTexture(scene, 'icon_pan', 16, 16, [
    '................',
    '................',
    '....kkkkkk......',
    '...kmmmmmmk.....',
    '..kmmllllmmk....',
    '..kmlsssslmk....',
    '..kmlsssslmk....',
    '..kmmssssmmk....',
    '...kmmmmmmkk....',
    '....kkkkkkbbk...',
    '..........kbbk..',
    '...........kbbk.',
    '............kdk.',
    '.............kk.',
    '................',
    '................',
  ], { k: '#201816', m: '#575e66', l: '#8c96a1', s: '#3a4047', b: '#a86938', d: '#6e3f1d' });

  createPixelTexture(scene, 'icon_roasted_shroom', 16, 16, [
    '................',
    '......y..y......',
    '.....y....y.....',
    '................',
    '....kkkkkkkk....',
    '...krrrrrrrrk...',
    '..krrwrrrrwrrk..',
    '..krrrrrrrrrrk..',
    '...kkddddddkk...',
    '.....kllllk.....',
    '..kkkllllllkkk..',
    '.kbbbbbbbbbbbbk.',
    '..kddddddddddk..',
    '...kkkkkkkkkk...',
    '................',
    '................',
  ], { k: '#241812', y: '#ffe699', r: '#b84a2a', w: '#ffddb5', d: '#7a2c18', l: '#e8d0a7', b: '#9c6638' });

  createPixelTexture(scene, 'icon_carrot_stew', 16, 16, [
    '................',
    '.....w...w......',
    '....w.....w.....',
    '................',
    '...kkkkkkkkkk...',
    '..kbooooooobbk..',
    '.kbooyoooyooobk.',
    '.kboogooogooobk.',
    '..kbbbbbbbbbbk..',
    '..kbbbbbbbbbbk..',
    '...kddddddddk...',
    '....kkkkkkkk....',
    '................',
    '................',
    '................',
    '................',
  ], { k: '#241812', w: '#fff5e0', o: '#f0822b', y: '#ffd25a', g: '#6cc45c', b: '#8f5830', d: '#5c3519' });

  createPixelTexture(scene, 'icon_cabbage_soup', 16, 16, [
    '................',
    '.....w...w......',
    '....w.....w.....',
    '................',
    '...kkkkkkkkkk...',
    '..kbgggggggbbk..',
    '.kbgglggglgggbk.',
    '.kbgggrggrgggbk.',
    '..kbbbbbbbbbbk..',
    '..kbbbbbbbbbbk..',
    '...kddddddddk...',
    '....kkkkkkkk....',
    '................',
    '................',
    '................',
    '................',
  ], { k: '#241812', w: '#fff5e0', g: '#5eb555', l: '#a4e882', r: '#d66840', b: '#8a5934', d: '#57341a' });

  createPixelTexture(scene, 'icon_pumpkin_pie', 16, 16, [
    '................',
    '................',
    '................',
    '....kkkkkkkk....',
    '..kkcccccccckk..',
    '.kcclooooooocck.',
    '.kcoooowwoooock.',
    '.kcoooowwoooock.',
    '.kcoooooooooock.',
    '..kccddddddcck..',
    '...kddddddddk...',
    '....kkkkkkkk....',
    '................',
    '................',
    '................',
    '................',
  ], { k: '#241812', c: '#deb06a', l: '#f7d89c', o: '#e37724', w: '#fff9eb', d: '#9c5a26' });

  createPixelTexture(scene, 'icon_berry_jam', 16, 16, [
    '................',
    '.....kkkkkk.....',
    '....kcccccck....',
    '....kkkkkkkk....',
    '.....kggggk.....',
    '...kkrrrrrrkk...',
    '..krrwrrrrrrrk..',
    '..krrwrrrrrrrk..',
    '..krrrrrrrrddk..',
    '..krrrrrrrrddk..',
    '..krrrrrrrdddk..',
    '...kdddddddk....',
    '....kkkkkkk.....',
    '................',
    '................',
    '................',
  ], { k: '#241812', c: '#e3bc82', g: '#b8e8ff', r: '#d93855', w: '#ffbfd0', d: '#8f1b33' });

  createPixelTexture(scene, 'icon_house', 16, 16, [
    '.......kk.......',
    '......krrk......',
    '.....krrssk.....',
    '....krrrbskk....',
    '...krrrrbsssk...',
    '..krrrrrbssssk..',
    '.krrkbbbbbbbbbk.',
    '.kbbkwwwwwwwwwk.',
    '.kbbkwbcyyycbwk.',
    '.kbbkbbbbbbbbbk.',
    '.kbbkbbddbbllbk.',
    '.kbbkbbddbbllbk.',
    '.kbbkbbddbbbbbk.',
    '.ksskssddsssssk.',
    '.kkkkkkkkkkkkkk.',
    '................',
  ], { k: '#1a1414', r: '#b84b32', s: '#873322', b: '#6b3e24', w: '#e8d6b3', c: '#4d302c', y: '#ffdc7a', d: '#4f2c1c', l: '#ffcf66' });

  // Detailed 28x22 in-world Carpenter Bench (with saw, hammer, vise & timber), Workbench, Cozy Bed & Cozy House sprites
  createCarpenterBenchTexture(scene);
  createWorkbenchTexture(scene);
  createBedTexture(scene);
  createHouseTexture(scene);
  createBrokenBridgeTextures(scene);

  createPixelTexture(scene, 'icon_lantern', 16, 16, [
    '......kkkk......',
    '.....k....k.....',
    '....kkkkkkkk....',
    '....kbbbbbbk....',
    '...kkggggggkk...',
    '...kggwwwwggk...',
    '...kggwwwwggk...',
    '...kggyyyyggk...',
    '...kggyyyyggk...',
    '...kkggggggkk...',
    '....kbbbbbbk....',
    '...kkkkkkkkkk...',
    '....kkkkkkkk....',
    '................',
    '................',
    '................',
  ], { k: '#241812', b: '#87572d', g: '#f5b83d', y: '#ffe678', w: '#fffbe0' });

  createPixelTexture(scene, 'icon_torch', 16, 16, [
    '.......ff.......',
    '......fyyf......',
    '.....fywwyf.....',
    '.....fyyyyf.....',
    '......foof......',
    '.....kkkkkk.....',
    '.....kbbbbk.....',
    '......kbbk......',
    '......kbbk......',
    '......kddk......',
    '......kbbk......',
    '......kddk......',
    '......kbbk......',
    '......kkkk......',
    '................',
    '................',
  ], { k: '#241812', b: '#9a5f32', d: '#6b3e1d', f: '#ff6e27', o: '#ff9a2e', y: '#ffe052', w: '#fffbd4' });

  createPixelTexture(scene, 'icon_backpack', 16, 16, [
    '.....kkkkkk.....',
    '....kllllllk....',
    '...kkbbbbbbkk...',
    '..kbbllllllbbk..',
    '..kbbkggggkbbk..',
    '..kbbbbbbbbbbk..',
    '..kbbkkkkkkbbk..',
    '..kbbkllllkbbk..',
    '..kbbklyylkbbk..',
    '..kbbkllllkbbk..',
    '..kbbkkkkkkbbk..',
    '..kddddddddddk..',
    '...kkkkkkkkkk...',
    '................',
    '................',
    '................',
  ], { k: '#241812', b: '#9d5b2d', l: '#c87e42', d: '#6b3c1b', g: '#f5c352', y: '#ffe48a' });

  createPixelTexture(scene, 'icon_leaf_hat', 16, 16, [
    '................',
    '................',
    '......kkkk......',
    '....kkggggkk....',
    '...kggllllggk...',
    '..kggllllllggk..',
    '..kggggggggggk..',
    '.kddddddddddddk.',
    'kggggggggggggggk',
    '.kkkkkkkkkkkkkk.',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ], { k: '#1e2818', g: '#5ea34a', l: '#8fd46c', d: '#3d6e2f' });

  createPixelTexture(scene, 'icon_wood_vest', 16, 16, [
    '................',
    '...kkk....kkk...',
    '..kbbbk..kbbbk..',
    '..kbbbbkkbbbbk..',
    '..kbbllbbllbbk..',
    '..kbbllbbllbbk..',
    '...kbbgbbgbbk...',
    '...kbbbbbbbbk...',
    '...kbbddddbbk...',
    '...kbbddddbbk...',
    '...kbbbbbbbbk...',
    '...kkkkkkkkkk...',
    '................',
    '................',
    '................',
    '................',
  ], { k: '#241812', b: '#8e5730', l: '#b97847', d: '#63391d', g: '#f0c05a' });

  createPixelTexture(scene, 'icon_explorer_pants', 16, 16, [
    '................',
    '................',
    '...kkkkkkkkkk...',
    '...kddddddddk...',
    '...kbbbbbbbbk...',
    '...kbbllbbllk...',
    '...kbbbbbbbbk...',
    '...kbbbk.kbbbk..',
    '...kbbbk.kbbbk..',
    '...kbbbk.kbbbk..',
    '...kdddk.kdddk..',
    '...kkkkk.kkkkk..',
    '................',
    '................',
    '................',
    '................',
  ], { k: '#1e1c1a', b: '#4f6d4a', l: '#709468', d: '#364d33' });

  createPixelTexture(scene, 'icon_leaf_boots', 16, 16, [
    '................',
    '................',
    '..kkkk....kkkk..',
    '..kbbk....kbbk..',
    '..kblk....kblk..',
    '..kbbk....kbbk..',
    '..kbbkk...kbbkk.',
    '.kbbbbk..kbbbbk.',
    '.kddddk..kddddk.',
    '.kkkkkk..kkkkkk.',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ], { k: '#241812', b: '#8f5229', l: '#bf7944', d: '#542d14' });

  // RPG HUD Action Button Icons (16x16 crisp pixel art)
  createPixelTexture(scene, 'rpg_icon_plow', 16, 16, [
    '................',
    '........kkkkk...',
    '.......ksssssk..',
    '......ksslllsk..',
    '......ksskkkk...',
    '.......kkbbk....',
    '........kbbk....',
    '.......kbbk.....',
    '......kbbk......',
    '.....kbbk.......',
    '....kbbk........',
    '...kbbk.........',
    '..kddk..........',
    '..kkk...........',
    '................',
    '................',
  ], { k: '#241812', s: '#8f9eae', l: '#dce8f2', b: '#9c6032', d: '#5c3315' });

  createPixelTexture(scene, 'rpg_icon_harvest', 16, 16, [
    '................',
    '....kkkkkkk.....',
    '..kkllllllsk....',
    '.kllssssssbbk...',
    '.klsk....kbbk...',
    '..kk....kbbk....',
    '.......kbbk.....',
    '......kbbk......',
    '.....kbbk.......',
    '....kbbk........',
    '...kbbk.........',
    '..kddk..........',
    '..kkk...........',
    '................',
    '................',
    '................',
  ], { k: '#241812', s: '#8f9eae', l: '#e6f3ff', b: '#9c6032', d: '#5c3315' });

  createPixelTexture(scene, 'rpg_icon_water', 16, 16, [
    '................',
    '.......kk.......',
    '......kcck......',
    '.....kclcck.....',
    '....kcllcbck....',
    '...kcllbcbbk....',
    '...kclbbcbbk....',
    '..kcbbbbcbbbk...',
    '..kcbbbbbbbbk...',
    '..kbbbbbbddbk...',
    '...kbbbbbddk....',
    '...kbbbbdddk....',
    '....kdddddk.....',
    '.....kkkkk......',
    '................',
    '................',
  ], { k: '#183347', l: '#e6fbff', c: '#7de0ff', b: '#3fa8e0', d: '#226b9e' });

  createPixelTexture(scene, 'rpg_icon_fish', 16, 16, [
    '................',
    '..........kkk...',
    '.........kbbk...',
    '........kbbkw...',
    '.......kbbk.w...',
    '......kbbk..w...',
    '.....kbbk...w...',
    '....kbbk...kkk..',
    '...kbbk...krrrk.',
    '..kddk....kwwwk.',
    '..kkk......kkk..',
    '................',
    '................',
    '................',
    '................',
    '................',
  ], { k: '#241812', b: '#a86938', d: '#63391b', w: '#f5f2e6', r: '#e03e3e' });

  createPixelTexture(scene, 'rpg_icon_hand', 16, 16, [
    '......kk........',
    '.....kwwk.kk....',
    '....kwwkkwkk....',
    '..kkkwwkwwkk....',
    '.kwwkwwkwwkwwk..',
    '.kwwkwwkwwkwwk..',
    '.kwwpwwpwwpwwk..',
    '..kppppppppppk..',
    '..kpppwwwwpppk..',
    '..kppwwwwppddk..',
    '...kppppppddk...',
    '...kpppppddk....',
    '....kdddddk.....',
    '....kbbbbbkk....',
    '....kkkkkkkk....',
    '................',
  ], { k: '#241812', w: '#fff4dc', p: '#f5cfa0', d: '#cc9866', b: '#8c5328' });

  createPixelTexture(scene, 'rpg_icon_act', 16, 16, [
    '......kk........',
    '.....kwwk.......',
    '....kwwwwk......',
    '...kwwggwwk.....',
    '....kwwwwk......',
    '.....kwwk.......',
    '....kkkkkk......',
    '...kbbbbbbk.....',
    '..kbbllllbbk....',
    '..kbbllllbbk....',
    '..kbbbbbbbbk....',
    '...kddddddk.....',
    '....kkkkkk......',
    '................',
    '................',
    '................',
  ], { k: '#241812', w: '#fff6d1', g: '#ffd15c', b: '#d48d4e', l: '#f0b67a', d: '#8c5328' });

  createPixelTexture(scene, 'rpg_icon_craft', 16, 16, [
    '................',
    '...kkkkkkk......',
    '..ksssssssk.....',
    '..kswwwwssk.....',
    '...kkkkkbbk.....',
    '.......kbbk.....',
    '......kbbk......',
    '.....kbbk.......',
    '....kbbk........',
    '...kbbk.........',
    '..kddk..........',
    '..kkk...........',
    '................',
    '................',
    '................',
    '................',
  ], { k: '#241812', s: '#8fa5b8', w: '#e6f2fa', b: '#a56736', d: '#6f4020' });

  createPixelTexture(scene, 'rpg_icon_settings', 16, 16, [
    '......kkkk......',
    '......ksskk.....',
    '..kkk.kssk.kkk..',
    '.ksskkksskkkssk.',
    '..kssssssssssk..',
    '...ksskkkkssk...',
    '.kkksk....kskkk.',
    '.ksssk....ksssk.',
    '.kkksk....kskkk.',
    '...ksskkkkssk...',
    '..kssssssssssk..',
    '.ksskkksskkkssk.',
    '..kkk.kssk.kkk..',
    '......kssk......',
    '......kkkk......',
    '................',
  ], { k: '#241812', s: '#d8c29d' });

  // Detailed 48x40 Pixel-Art Cave Entrance for Grid 9 (Coming Soon)
  createCaveTexture(scene);

  // Eat Button Icon (crisp 16x16 juicy red apple with leaf)
  createPixelTexture(scene, 'rpg_icon_eat', 16, 16, [
    '................',
    '........kk......',
    '.......kggkk....',
    '......kkgggk....',
    '....kkkkkk......',
    '...krrrrrrkk....',
    '..krrwrrrrrrk...',
    '..krwwrrrrrrk...',
    '..krrrrrrrrrk...',
    '..krrrrrrrrdk...',
    '..krrrrrrrddk...',
    '...krrrrrddk....',
    '...krrrrddk.....',
    '....kkddkk......',
    '......kk........',
    '................',
  ], { k: '#241812', r: '#e0483e', w: '#ffc4b8', d: '#9c2323', g: '#6bc45a' });

  // Death Gravestone (16x20 mossy carved stone headstone)
  createPixelTexture(scene, 'gravestone', 16, 20, [
    '.....kkkkkk.....',
    '...kkllllllkk...',
    '..kllssssssllk..',
    '..klsddddddslk..',
    '..klsdssssdslk..',
    '..klsdsllsdslk..',
    '..klsdssssdslk..',
    '..klsdsllsdslk..',
    '..klsdsllsdslk..',
    '..klsdssssdslk..',
    '..klsssssssslk..',
    '..klssgssssslk..',
    '..klsggssssslk..',
    '..kddggdddddkk..',
    '.kkddddddddddkk.',
    '.kddddddddddddk.',
    '.kggddddddddggk.',
    '..kkkkkkkkkkkk..',
    '................',
    '................',
  ], { k: '#1e1b22', s: '#96a0ab', l: '#cfd8e0', d: '#646e78', g: '#5ea34a' });

  // New Animal Meat & Cooked Food Icons (16x16 crisp pixel art)
  createPixelTexture(scene, 'icon_raw_chicken', 16, 16, [
    '................',
    '................',
    '......kkkkkk....',
    '....kkppppppk...',
    '...kppwwpppppk..',
    '..kppwwppppppk..',
    '..kppppppppddk..',
    '..kppppppdddk...',
    '...kppddddkk....',
    '...kkddkkwwk....',
    '.....kkkwwwk....',
    '........kwwk....',
    '........kkkk....',
    '................',
    '................',
    '................',
  ], { k: '#241812', p: '#f2b8a2', w: '#fff0e6', d: '#cc8672' });

  createPixelTexture(scene, 'icon_raw_beef', 16, 16, [
    '................',
    '................',
    '....kkkkkkkk....',
    '..kkrrrrrrrrkk..',
    '.krrwwrrrrwwrrk.',
    '.krrrwwrrwwrrrk.',
    '.krrrrrrrrrwwrk.',
    '.krrwwrrrrrrrdk.',
    '.krrrwwrrrrrddk.',
    '..krrrrrrrrddk..',
    '...kdddddddkk...',
    '....kkkkkkk.....',
    '................',
    '................',
    '................',
    '................',
  ], { k: '#241812', r: '#cc3b3b', w: '#ffe8dc', d: '#8a1e22' });

  createPixelTexture(scene, 'icon_fried_chicken', 16, 16, [
    '................',
    '.....y....y.....',
    '......kkkkkk....',
    '....kkooooook...',
    '...koolloooook..',
    '..koollooooook..',
    '..kooooooooddk..',
    '..koooooodddk...',
    '...kooddddkk....',
    '...kkddkkwwk....',
    '.....kkkwwwk....',
    '........kwwk....',
    '........kkkk....',
    '................',
    '................',
    '................',
  ], { k: '#241812', o: '#d97a2b', l: '#f5b04c', d: '#8f4416', w: '#fff5e0', y: '#ffe699' });

  createPixelTexture(scene, 'icon_chicken_soup', 16, 16, [
    '................',
    '.....w...w......',
    '....w.....w.....',
    '................',
    '...kkkkkkkkkk...',
    '..kbyyyyyyybbk..',
    '.kbyyoyygyyyybk.',
    '.kbyycyyoyyyybk.',
    '..kbbbbbbbbbbk..',
    '..kbbbbbbbbbbk..',
    '...kddddddddk...',
    '....kkkkkkkk....',
    '................',
    '................',
    '................',
    '................',
  ], { k: '#241812', w: '#fff5e0', y: '#f5cc64', o: '#e87a24', g: '#6cc45c', c: '#f2dec2', b: '#8f5830', d: '#5c3519' });

  createPixelTexture(scene, 'icon_steak', 16, 16, [
    '................',
    '.....y....y.....',
    '....kkkkkkkk....',
    '..kkbbbbbbbbkk..',
    '.kbblbbddbbllbk.',
    '.kbbddbbbbddbbk.',
    '.kbbbbddbbbbddk.',
    '.kbbddbbbbddbbk.',
    '.kbbbbbbbbbbddk.',
    '..kddddddddddk..',
    '...kkkkkkkkkk...',
    '................',
    '................',
    '................',
    '................',
    '................',
  ], { k: '#241812', b: '#9c4324', l: '#cc683b', d: '#592010', y: '#ffe699' });

  // --- Fishing Rod, Bobber, 6 Fish Species & 6 Cooked Fish Dishes ---
  createPixelTexture(scene, 'fishing_rod', 16, 16, [
    '...........kkk..',
    '.........kklllk.',
    '........kllbbkk.',
    '.......kllbk....',
    '......kllbk.....',
    '.....kllbk......',
    '....kllbk.......',
    '...klbk.........',
    '..klbk..........',
    '..kbskk.........',
    '.kbsssk.........',
    '.kbsssk.........',
    '.kbbkk..........',
    '.kbbk...........',
    '.kdk............',
    '.kk.............',
  ], { k: '#361f12', l: '#c47a45', b: '#8f4f24', d: '#5c2f14', s: '#8fa9d1' });

  // Clean front-facing foreshortened fishing rod pointing downward toward the water (no ugly rotated jaggies)
  createPixelTexture(scene, 'fishing_rod_down', 10, 16, [
    '...kkk....',
    '...kdk....',
    '...kbk....',
    '..kbskk...',
    '..kbssk...',
    '...kblkk..',
    '...kblbk..',
    '....klbk..',
    '....klbk..',
    '....klbk..',
    '....kbbk..',
    '.....kbk..',
    '.....kbk..',
    '.....kdk..',
    '.....kk...',
    '..........',
  ], { k: '#361f12', l: '#c47a45', b: '#8f4f24', d: '#5c2f14', s: '#8fa9d1' });

  createPixelTexture(scene, 'fishing_bobber', 10, 10, [
    '....kk....',
    '...krrk...',
    '..krrrrk..',
    '..krrwrk..',
    '..kwwwwk..',
    '..kwwwwk..',
    '...kkkk...',
    '.cc....cc.',
    '..cccccc..',
    '..........',
  ], { k: '#1c1816', r: '#e63e3e', w: '#fff8f0', c: '#b8f0ff' });

  // 1. River Shrimp (coral-orange curved shrimp with antennae & tail, ref 54909.jpg)
  createPixelTexture(scene, 'icon_fish_shrimp', 16, 16, [
    '................',
    '..rr............',
    '.r..r...........',
    '.r.r.kkkkk......',
    '..kkooooook.....',
    '..kokooloook....',
    '...kkooooookk...',
    '....kk..kloook..',
    '...rr.r..kooook.',
    '..r..r...kloook.',
    '..kkkk..kooook..',
    '.krrrokkloook...',
    '..krrroooook....',
    '.krrrkkkkkk.....',
    '..kkk...........',
    '................',
  ], { k: '#5e1410', r: '#b8251a', o: '#f26538', l: '#ff9659' });

  // 2. River Bluefin / Mackerel (steel-blue & silver with gold stripe, ref 54906.jpg)
  createPixelTexture(scene, 'icon_fish_bluefin', 16, 16, [
    '................',
    '................',
    '..kkkkk.........',
    '.kbbbbkkk.......',
    '.kgykwwbbkk.....',
    'ksgykkwccbbk....',
    'kssgyybbccbbk...',
    '.kssggyybbcckk..',
    '.ksssbgyybbbbk..',
    '..kssssgyybbk...',
    '...kssssgybk....',
    '....kksskkbbkk..',
    '.....kbbk.kbbbk.',
    '......kk..kbbk..',
    '..........kkk...',
    '................',
  ], { k: '#232830', b: '#47687d', c: '#a8d8d6', s: '#a4b9cc', g: '#c79e58', y: '#deb86e', w: '#ffffff' });

  // 3. Green Bass (mossy-green spotted bass with bronze fins, ref 54907.jpg)
  createPixelTexture(scene, 'icon_fish_green_bass', 16, 16, [
    '................',
    '................',
    '..kkkkk.........',
    '.kggggkkk.......',
    '.kglkwgbbkk.....',
    '.kglkkwggbbk....',
    '..klggllggggk...',
    '..kllglglggggk..',
    '...kbbllgggggk..',
    '....kklllggggk..',
    '.....kbllggggk..',
    '.....kbbllgggkk.',
    '......kk.kgggggk',
    '.........kggglgk',
    '..........kkkkk.',
    '................',
  ], { k: '#242b22', g: '#3b7a42', l: '#93c75a', b: '#b8845a', w: '#ffffff' });

  // 4. Striped Sunfish (mint-green body, dark vertical stripes, bright yellow fins, ref 54911.jpg)
  createPixelTexture(scene, 'icon_fish_sunfish', 16, 16, [
    '................',
    '.....kkkkkk.....',
    '....kyyyyyyk....',
    '...kkggggggkk...',
    '..kggkggkggggk..',
    '.kgglkggkggggkk.',
    'kgykdkggkggggyyk',
    'kgyykkggkggggyyk',
    '.kgggkggkggggkk.',
    '..kggkggkggggyyk',
    '...kdkggkggkgyyk',
    '...kykggggkyykk.',
    '....kkyyyyyyk...',
    '......kkkkkk....',
    '................',
    '................',
  ], { k: '#1c2420', g: '#6fc282', l: '#9ee8a6', d: '#3e7d52', y: '#f5e858' });

  // 5. Clownfish (vibrant orange with crisp white vertical bands, ref 54910.jpg)
  createPixelTexture(scene, 'icon_fish_clownfish', 16, 16, [
    '................',
    '................',
    '.........kkkk...',
    '.......kkoooook.',
    '.....kkoowkkoook',
    '....kooloowooook',
    '...koooloowooook',
    '..kooowlooooodk.',
    '..koowwloooodk..',
    '.koolwwoooodk...',
    '.koolooodddk....',
    'kooloodddkk.....',
    'kooooodkk.......',
    '.koodkk.........',
    '..kkk...........',
    '................',
  ], { k: '#521b08', o: '#f26b14', l: '#ffa629', d: '#ba3a0b', w: '#eef4ff' });

  // 6. River Octopus (cute jade-teal octopus with curled tentacles, ref 54908.jpg)
  createPixelTexture(scene, 'icon_fish_octopus', 16, 16, [
    '................',
    '................',
    '....kkkkk.......',
    '...klltttkk.....',
    '..kltllltttk....',
    '..ktttttttttk...',
    '..kttttdktttk...',
    '...kttttttttkk..',
    '....kddtttttttk.',
    '..kkddtddtttddk.',
    '.kttddtddtttdk..',
    '.ktddkttdktdtkk.',
    '.ktttktttkttttk.',
    '..kkkk.kkk.kkk..',
    '................',
    '................',
  ], { k: '#113b3a', t: '#4ac2a0', l: '#9ef2d6', d: '#237868' });

  // --- 6 Cooked Fish Dish Icons (16x16) ---
  createPixelTexture(scene, 'icon_shrimp_skewer', 16, 16, [
    '................',
    '...........y....',
    '..........kbbk..',
    '........kkoook..',
    '.......kolooook.',
    '......kkkooodk..',
    '.....koookbkk...',
    '....kolooook....',
    '....kkooodk.....',
    '...kbbkkbkk.....',
    '..kbbk..........',
    '.kbbk...........',
    '.kdk............',
    '.kk.............',
    '................',
    '................',
  ], { k: '#241812', o: '#f26538', l: '#ffab66', d: '#a82c16', b: '#c48a4c', y: '#ffe699' });

  createPixelTexture(scene, 'icon_grilled_bluefin', 16, 16, [
    '................',
    '.....y....y.....',
    '................',
    '....kkkkkkkk....',
    '..kkbllbbllbk...',
    '.kbllbbddbbllkk.',
    'kbllbbddbbllbbbk',
    '.kbllbbddbbllkk.',
    '..kkbddddddbk...',
    '....kkkkkkkk....',
    '..kggggggggggk..',
    '.kcccccccccccck.',
    '..kkkkkkkkkkkk..',
    '................',
    '................',
    '................',
  ], { k: '#241812', b: '#b86832', l: '#e89d54', d: '#6e3415', g: '#78c963', c: '#d9d0be', y: '#ffe699' });

  createPixelTexture(scene, 'icon_herb_bass', 16, 16, [
    '................',
    '.....y....y.....',
    '................',
    '....kkkkkkkk....',
    '..kkggggllbbk...',
    '.kbgllggggllbbk.',
    'kbllbbggggbbllbk',
    '.kbbllggggllbbk.',
    '..kkddddddddk...',
    '....kkkkkkkk....',
    '..kcccccccccck..',
    '...kkkkkkkkkk...',
    '................',
    '................',
    '................',
    '................',
  ], { k: '#241812', b: '#c47938', l: '#f0b265', d: '#733b18', g: '#5ec758', c: '#e6dec8', y: '#ffe699' });

  createPixelTexture(scene, 'icon_sunfish_stew', 16, 16, [
    '................',
    '.....w...w......',
    '....w.....w.....',
    '................',
    '...kkkkkkkkkk...',
    '..kbyyyyyyybbk..',
    '.kbyyoyygyyyybk.',
    '.kbyyffyyoyyybk.',
    '..kbbbbbbbbbbk..',
    '..kbbbbbbbbbbk..',
    '...kddddddddk...',
    '....kkkkkkkk....',
    '................',
    '................',
    '................',
    '................',
  ], { k: '#241812', w: '#fff5e0', y: '#f5d256', o: '#f0822b', g: '#6cc45c', f: '#ffd9b3', b: '#7a4d2b', d: '#4f2e17' });

  createPixelTexture(scene, 'icon_clownfish_roll', 16, 16, [
    '................',
    '................',
    '....kkkkkkkk....',
    '..kkddddddddkk..',
    '.kddwwwwwwwwddk.',
    '.kdwwwoooowwwdk.',
    '.kdwwoollwoowdk.',
    '.kdwwwoogowwwdk.',
    '.kddwwwwwwwwddk.',
    '.kddddddddddddk.',
    '.kddddddddddddk.',
    '..kddddddddddk..',
    '...kkkkkkkkkk...',
    '................',
    '................',
    '................',
  ], { k: '#1c1d24', d: '#284534', w: '#f7f5ee', o: '#f26b14', l: '#ffad42', g: '#6cc45c' });

  createPixelTexture(scene, 'icon_grilled_octopus', 16, 16, [
    '................',
    '.....y....y.....',
    '....kkkkkkkk....',
    '..kkrrrrrrrrkk..',
    '.krrllrrrrddrrk.',
    '.krrrrrllrrrrdk.',
    '.krrrddrrrrddrk.',
    '..krrkrrkrrddk..',
    '.krrk.krrk.krrk.',
    '..kk..kddk..kk..',
    '..kccccccccck...',
    '.kcccccccccccck.',
    '..kkkkkkkkkkkk..',
    '................',
    '................',
    '................',
  ], { k: '#241812', r: '#c94334', l: '#f0785a', d: '#7d2219', c: '#e3dbc8', y: '#ffe699' });

  // Red Berry wild bush food icon
  createPixelTexture(scene, 'icon_red_berry', 16, 16, [
    '................',
    '.......kkk......',
    '.....kkgggkk....',
    '....kgglllggk...',
    '.....kkggkk.....',
    '....kkkkkk......',
    '...krrprrrkk....',
    '..krprrrrrrrk...',
    '..krrrrdkprrrk..',
    '..krrddkrrrrrk..',
    '...kkkkkrrddrk..',
    '....krrkddddk...',
    '...krprrkkkk....',
    '...krrrdk.......',
    '....kkkk........',
    '................',
  ], { k: '#241812', g: '#3d7d38', l: '#73c75a', r: '#d92b3a', p: '#ff8a96', d: '#8a1420' });

  // Bigger Sea-Only Fish Icons (Swordfish, Giant Tuna, Great Shark, Ocean Whale)
  createPixelTexture(scene, 'icon_fish_swordfish', 16, 16, [
    '................',
    '.........kk.....',
    '........kbbk....',
    '.......kbbdk....',
    '..k...kbbddk....',
    '.kdk.kbbllbbk...',
    '.kddkbblllwbbkkk',
    '..kdbbbllwwbbbbk',
    '..kdbbbllllbbkkk',
    '.kddkbbddddbk...',
    '.kdk..kddddk....',
    '..k....kkkk.....',
    '................',
    '................',
    '................',
    '................',
  ], { k: '#162436', b: '#3d78b8', l: '#8cc7f2', w: '#e8f7ff', d: '#234a78' });

  createPixelTexture(scene, 'icon_fish_tuna', 16, 16, [
    '................',
    '......kkkk......',
    '....kkbbbbkk....',
    '..kkbbllllbbkk..',
    '.kdbbbllllbbbbk.',
    'kddbbbbwwlwbbbbk',
    'kddbbbwwwwwbbkbk',
    '.kdbbbwwwwwwbbbk',
    '..kkbbwwwwbbbbk.',
    '....kkbbbbbbkk..',
    '......kkddkk....',
    '.......kkkk.....',
    '................',
    '................',
    '................',
    '................',
  ], { k: '#141e30', b: '#2b558c', l: '#6ca0d9', w: '#dbeeff', d: '#1c385e' });

  createPixelTexture(scene, 'icon_fish_shark', 16, 16, [
    '................',
    '.......kk.......',
    '......ksskk.....',
    '.....ksssssk....',
    '.k..kksssssskk..',
    'kskkssllllssssk.',
    'ksskslllllllsssk',
    '.ksksllwwwwlsksk',
    '.ksskswwwwwwsssk',
    'ksk.kkwwwwwsskk.',
    '.k....kkkkkkk...',
    '................',
    '................',
    '................',
    '................',
    '................',
  ], { k: '#18202b', s: '#5c6e82', l: '#8ea2b8', w: '#e6eff7' });

  createPixelTexture(scene, 'icon_fish_whale', 16, 16, [
    '................',
    '......cc.cc.....',
    '.......ccc......',
    '....kkkkkkkk....',
    '..kkbbbbbbbbkk..',
    '.kbbllllllllbbk.',
    'kbbbllllllbbbbbk',
    'kbbbbbllbbbbkbbk',
    'kbbwwwwwwwwbbbbk',
    'kbbwwwwwwwwbbbk.',
    '.kkwwwwwwwbbbkk.',
    '...kkkkkkkbbk...',
    '..........kdk...',
    '.........kdddk..',
    '..........kkk...',
    '................',
  ], { k: '#141e33', b: '#2b4f8c', l: '#5685c7', w: '#dceeff', d: '#1d3666', c: '#9ce6ff' });

  // Cooked Sea Fish Dish Icons
  createPixelTexture(scene, 'icon_grilled_swordfish', 16, 16, [
    '................',
    '.....y....y.....',
    '....kkkkkkkk....',
    '..kkoollllookk..',
    '.koolldooodllok.',
    '.koollloooollok.',
    '.koodllooooddok.',
    '..kddddddddddk..',
    '..kggccccccggk..',
    '.kcccccccccccck.',
    '..kkkkkkkkkkkk..',
    '................',
    '................',
    '................',
    '................',
    '................',
  ], { k: '#241812', y: '#ffe699', o: '#cf7438', l: '#f0a665', d: '#7a3b18', g: '#5eb555', c: '#ede6d3' });

  createPixelTexture(scene, 'icon_tuna_sashimi', 16, 16, [
    '................',
    '................',
    '....kkkkkkkk....',
    '..kkrrrrrrrrkk..',
    '.krrpprrrrpprrk.',
    '.krrprrrrrrprrk.',
    '.krrddddddrrddk.',
    '..kggccccccggk..',
    '.kcccccccccccck.',
    '.kbbbbbbbbbbbbk.',
    '..kkkkkkkkkkkk..',
    '................',
    '................',
    '................',
    '................',
    '................',
  ], { k: '#241812', r: '#d9454c', p: '#ff9ea3', d: '#8f242b', g: '#6cc45c', c: '#f5f0e1', b: '#8f5a30' });

  createPixelTexture(scene, 'icon_shark_fin_soup', 16, 16, [
    '................',
    '.....w....w.....',
    '....w......w....',
    '...kkkkkkkkkk...',
    '..kbyyyyyyyybbk.',
    '.kbyyyggyyyyoobk',
    '.kbyyyyyyyyyoobk',
    '..kbbbbbbbbbbk..',
    '..kbbggggggbbk..',
    '...kddddddddk...',
    '....kkkkkkkk....',
    '................',
    '................',
    '................',
    '................',
    '................',
  ], { k: '#241812', w: '#fff5e0', y: '#f2c14e', o: '#e87e2c', g: '#78d168', b: '#3e5e80', d: '#253b52' });

  createPixelTexture(scene, 'icon_whale_feast', 16, 16, [
    '................',
    '.....y.yy.y.....',
    '...kkkkkkkkkk...',
    '..kggoooooooggk.',
    '.kgooolllloooogk',
    '.kgooodooodoook.',
    '.kgrrrooooorrrk.',
    '..kddddddddddk..',
    '.kggggggggggggk.',
    '.kbbbbbbbbbbbbk.',
    '..kkkkkkkkkkkk..',
    '................',
    '................',
    '................',
    '................',
    '................',
  ], { k: '#241812', y: '#fff08a', g: '#5eb555', o: '#d96b27', l: '#ffa85c', d: '#7d3612', r: '#d93848', b: '#b8833e' });

  // Cozy House Interior, Ruined Cozy House, Berry Bushes, Sunken Ship, Northern Wilds, Southern Beach & Fishing Ripple textures
  createBerryBushTextures(scene);
  createHouseRuinTexture(scene);
  createGlitterStoneTextures(scene);
  createSunkenShipTexture(scene);
  createHouseInteriorTextures(scene);
  createNorthernWildsTextures(scene);
  createFishingHutInteriorTextures(scene);
  createFallWindsTextures(scene);
  createBeachAndRippleTextures(scene);

  if (!scene.anims.exists('fall_leaf_spin')) {
    scene.anims.create({
      key: 'fall_leaf_spin',
      frames: scene.anims.generateFrameNumbers('fall_leaf', { start: 0, end: 21 }),
      frameRate: 12,
      repeat: -1,
    });
  }

  createPixelTexture(scene, 'rpg_icon_book', 16, 16, [
    '................',
    '...kkkkkkkkkk...',
    '..kbbbbbbbbbbk..',
    '.kbbllllllllbbk.',
    '.kbblgggggglbbk.',
    '.kbbllllllllbbk.',
    '.kbbllwwwwllbbk.',
    '.kbbllllllllbbk.',
    '.kbbllggggllbbk.',
    '.kbbllllllllbbk.',
    '.kbbddddddddbbk.',
    '.kkwwwwwwwwwwkk.',
    '..kddddddddddk..',
    '...kkkkkkkkkk...',
    '................',
    '................',
  ], { k: '#241812', b: '#2b5ca8', l: '#4a85d6', d: '#1d3c73', g: '#f5c352', w: '#f7e6c4' });

  createPixelTexture(scene, 'rpg_icon_coin', 16, 16, [
    '................',
    '.....kkkkkk.....',
    '...kkggggggkk...',
    '..kggyyyyyyggk..',
    '.kggyywwwwyyggk.',
    '.kggywggggwyggk.',
    '.kggywgyygwyggk.',
    '.kggywgyygwyggk.',
    '.kggywggggwyggk.',
    '.kggyyggggddggk.',
    '..kggddddddggk..',
    '...kkddddddkk...',
    '.....kkkkkk.....',
    '................',
    '................',
    '................',
  ], { k: '#241812', g: '#e8a825', y: '#ffe066', w: '#fff9cc', d: '#a86914' });

  // Gold Fade Coin with subtle earthy dirt smudges/speckles
  createPixelTexture(scene, 'icon_fade_coin', 16, 16, [
    '................',
    '................',
    '.....kkkkkk.....',
    '...kkggyyggkk...',
    '..kggywyyggedk..',
    '.kggywyyyyggedk.',
    '.kgyysyyyyyggsk.',
    '.kgyyswyyyygssk.',
    '.kgyysyyyyygssk.',
    '.kgyyssyyygessk.',
    '.keggyyyyygessk.',
    '..kedggggssssk..',
    '...kkdssssskk...',
    '.....kkkkkk.....',
    '................',
    '................',
  ], {
    k: '#241812', // dark pixel outline
    g: '#e6a624', // rich gold midtone
    y: '#ffd84d', // bright gold face
    w: '#fff6b8', // gleaming gold highlight
    s: '#b57314', // deep gold shadow
    e: '#734b28', // subtle earthy dirt smudge
    d: '#4f3218', // dark dirt speck
  });

  // Soft warm glow halo (balanced intensity so night lighting stays cozy and readable, never washed out)
  if (!scene.textures.exists('soft_glow')) {
    const tex = scene.textures.createCanvas('soft_glow', 64, 64);
    if (tex) {
      const ctx = tex.getContext();
      const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 31);
      g.addColorStop(0, 'rgba(255,250,232,0.62)');
      g.addColorStop(0.45, 'rgba(255,235,180,0.24)');
      g.addColorStop(1, 'rgba(255,220,140,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 64, 64);
      tex.refresh();
    }
  }

  // Crisp pixel white particle
  if (!scene.textures.exists('px_dot')) {
    const tex = scene.textures.createCanvas('px_dot', 4, 4);
    if (tex) {
      const ctx = tex.getContext();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, 4, 4);
      tex.refresh();
    }
  }

  // Traveling Merchant NPC (4-direction chibi pixel art matching player vibe: big hiking backpack, black jacket, black & gilded-gold caping hat)
  createTravelerTextures(scene);

  // Robu the Fisherman NPC (16x16-style idle, walk & flipped-left fishing animations)
  createRobuTextures(scene);
}

function createCarpenterBenchTexture(scene: Phaser.Scene): void {
  if (scene.textures.exists('carpenter_bench_prop')) return;
  const w = 28;
  const h = 22;
  const tex = scene.textures.createCanvas('carpenter_bench_prop', w, h);
  if (!tex) return;
  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = false;
  const px = (x: number, y: number, rw: number, rh: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, rw, rh);
  };

  // Ground shadow
  px(2, 18, 24, 3, 'rgba(20, 16, 12, 0.42)');

  // Sturdy wooden bench legs
  px(3, 12, 4, 8, '#241812');
  px(4, 13, 2, 6, '#7a4924');
  px(21, 12, 4, 8, '#241812');
  px(22, 13, 2, 6, '#7a4924');

  // Lower shelf with cut timber planks stored underneath
  px(6, 15, 16, 3, '#241812');
  px(7, 16, 14, 1, '#9c6032');
  px(9, 13, 10, 3, '#241812');
  px(10, 14, 8, 1, '#d69758');

  // Thick carpenter tabletop
  px(1, 7, 26, 7, '#241812');
  px(2, 8, 24, 3, '#d69758');
  px(2, 11, 24, 2, '#9c6032');
  // Wood plank grain lines
  px(2, 9, 24, 1, '#c48347');
  px(10, 8, 1, 5, '#7a4924');
  px(19, 8, 1, 5, '#7a4924');

  // Wooden front-left vise clamp with metal screw handle
  px(3, 11, 5, 4, '#241812');
  px(4, 12, 3, 2, '#b5743e');
  px(2, 13, 2, 1, '#b8cad8');

  // Hand Saw resting on left of tabletop (toothed steel blade + wooden handle)
  px(3, 3, 9, 5, '#241812');
  px(4, 4, 6, 3, '#b8cad8');
  px(5, 4, 4, 1, '#e8f4ff');
  px(4, 7, 1, 1, '#7a8e9e');
  px(6, 7, 1, 1, '#7a8e9e');
  px(8, 7, 1, 1, '#7a8e9e');
  px(10, 4, 2, 3, '#8f4d24');
  px(10, 5, 1, 1, '#c47b45');

  // Carpenter's Hammer on right of tabletop (iron head + wooden handle)
  px(15, 2, 7, 4, '#241812');
  px(16, 3, 5, 2, '#8b9eae');
  px(17, 3, 3, 1, '#d8e6f2');
  px(18, 5, 3, 4, '#241812');
  px(19, 5, 1, 3, '#c47b45');

  // Small wooden plank & wood shavings on far right
  px(22, 5, 4, 3, '#241812');
  px(23, 6, 2, 1, '#f0c878');
  px(13, 8, 2, 1, '#f5d487');

  tex.refresh();
}

function createBrokenBridgeTextures(scene: Phaser.Scene): void {
  // Exact 5-color palette extracted from intact 'plank_bridge' in 54702.png (41, 112, 16x16)
  // so broken bridge sections blend 100% seamlessly with normal bridge tiles!
  const palette: Record<string, string> = {
    a: '#473937', // charcoal wood outline
    b: '#d79459', // warm golden-oak plank face
    c: '#834d35', // dark nail / wood knot
    d: '#b76b49', // warm wood grain / underside shadow
    e: '#e4a889', // peach lower-edge bevel highlight
    w: '#d8f3ff', // subtle river water ripple foam
  };

  // Left half of broken bridge: left plank (cols 0..6) is 100% identical to plank_bridge,
  // while the right plank (cols 8..14) is jaggedly snapped & splintered off into the river.
  createPixelTexture(scene, 'broken_bridge_left', 16, 16, [
    'aaaaaaa.aaaa....',
    'abbcbbaaabbcba..',
    'abbdbbababbda...',
    'abbdbbadabba....',
    'abbbbbaaabbba...',
    'abbdbba.abbda...',
    'abbbbba.abba....',
    'abbbbba.aa......',
    'abbdbba.........',
    'abbbbba.aa......',
    'abbdbba.abbda...',
    'abbdbbaaabbba...',
    'abbcbbababbcba..',
    'aeeeeeadaeeea...',
    'adddddaaaddda...',
    'aaaaaaa.aaaa....',
  ], palette);

  // Center broken gap: snapped wooden support posts & a tilted floating broken plank in the exact same oak palette
  createPixelTexture(scene, 'broken_bridge_gap', 16, 16, [
    '................',
    '..aaa......aaa..',
    '..ada......ada..',
    '..aaa......aaa..',
    '................',
    '......aaaa......',
    '.....abbbba.....',
    '....abbdbba.w...',
    '...w.aeeeea.....',
    '.....adddda.....',
    '......aaaa.ww...',
    '................',
    '..aaa......aaa..',
    '..ada......ada..',
    '..aaa......aaa..',
    '................',
  ], palette);

  // Right half of broken bridge: mirror of left half — right plank (cols 8..14) is 100% identical
  // to plank_bridge, while the left plank (cols 0..6) is splintered into the river gap.
  createPixelTexture(scene, 'broken_bridge_right', 16, 16, [
    '....aaaa.aaaaaaa',
    '..abcbbaabbcbbaa',
    '...adbbababbdbba',
    '....abbadabbdbba',
    '...abbbaaabbbbba',
    '...adbba.abbdbba',
    '....abba.abbbbba',
    '......aa.abbbbba',
    '.........abbdbba',
    '......aa.abbbbba',
    '...adbba.abbdbba',
    '...abbbaaabbdbba',
    '..abcbbaabbcbbab',
    '...aeeea.aeeeeea',
    '...addda.addddda',
    '....aaaa.aaaaaaa',
  ], palette);
}

function createWorkbenchTexture(scene: Phaser.Scene): void {
  if (scene.textures.exists('workbench_prop')) return;
  const w = 28;
  const h = 22;
  const tex = scene.textures.createCanvas('workbench_prop', w, h);
  if (!tex) return;
  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = false;
  const px = (x: number, y: number, rw: number, rh: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, rw, rh);
  };

  // Ground shadow
  px(2, 18, 24, 3, 'rgba(20, 16, 12, 0.42)');
  // Wooden legs
  px(3, 12, 4, 8, '#241812');
  px(4, 13, 2, 6, '#6e4221');
  px(21, 12, 4, 8, '#241812');
  px(22, 13, 2, 6, '#6e4221');
  // Lower shelf
  px(6, 15, 16, 3, '#241812');
  px(7, 16, 14, 1, '#8c562c');
  // Thick tabletop
  px(1, 7, 26, 7, '#241812');
  px(2, 8, 24, 3, '#cf8e52');
  px(2, 11, 24, 2, '#945b2f');
  // Golden corner trim
  px(2, 8, 2, 5, '#e8b648');
  px(24, 8, 2, 5, '#e8b648');
  // Mini steel anvil on left of tabletop
  px(4, 3, 7, 5, '#241812');
  px(5, 4, 5, 2, '#9fb4c7');
  px(6, 4, 3, 1, '#e8f4ff');
  px(6, 6, 3, 2, '#627585');
  // Blueprint scroll in center
  px(12, 5, 6, 4, '#241812');
  px(13, 6, 4, 2, '#e6f2ff');
  px(14, 6, 2, 1, '#589be3');
  // Glowing arcane crystal vial on right
  px(20, 2, 5, 6, '#241812');
  px(21, 3, 3, 4, '#6ce8ff');
  px(22, 3, 1, 2, '#ffffff');
  px(21, 7, 3, 1, '#f5c352');

  tex.refresh();
}

function createBedTexture(scene: Phaser.Scene): void {
  if (scene.textures.exists('bed_prop')) return;
  const w = 18;
  const h = 24;
  const tex = scene.textures.createCanvas('bed_prop', w, h);
  if (!tex) return;
  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = false;
  const px = (x: number, y: number, rw: number, rh: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, rw, rh);
  };

  // Ground shadow
  px(1, 20, 16, 3, 'rgba(20, 16, 12, 0.38)');
  // Wooden bed legs
  px(2, 18, 3, 4, '#241812');
  px(3, 19, 1, 2, '#7a4924');
  px(13, 18, 3, 4, '#241812');
  px(14, 19, 1, 2, '#7a4924');
  // Headboard
  px(1, 1, 16, 5, '#241812');
  px(2, 2, 14, 3, '#b87640');
  px(2, 2, 14, 1, '#deb06a');
  px(4, 3, 10, 1, '#8c5328');
  // Mattress & frame
  px(1, 5, 16, 15, '#241812');
  px(2, 6, 14, 13, '#945b2f');
  // Fluffy white pillow
  px(3, 6, 12, 4, '#f7f4e9');
  px(4, 7, 10, 2, '#ffffff');
  px(3, 9, 12, 1, '#d8d0be');
  // Cozy folded red/orange quilt
  px(2, 10, 14, 8, '#cc443b');
  px(2, 10, 14, 2, '#f5d79c'); // folded top blanket trim
  px(3, 13, 12, 2, '#e05b4f');
  px(3, 16, 12, 2, '#9e2c26');
  // Footboard trim
  px(2, 18, 14, 1, '#deb06a');

  tex.refresh();
}

function createBoatRowingTexture(scene: Phaser.Scene): void {
  if (scene.textures.exists('boat_row') || !scene.textures.exists('boat')) return;
  const srcImg = scene.textures.get('boat').getSourceImage() as HTMLImageElement | HTMLCanvasElement;
  if (!srcImg) return;

  // 5 columns (col 0 = idle, cols 1..4 = rowing frames 0..3) x 4 rows (up, down, left, right), 32x32 each
  const cell = 32;
  const tex = scene.textures.createCanvas('boat_row', cell * 5, cell * 4);
  if (!tex) return;
  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = false;

  const px = (x: number, y: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
  };

  // Draw a crisp dark-outlined pixel oar segment from (x0,y0) to (x1,y1)
  const drawOar = (x0: number, y0: number, x1: number, y1: number, bladeW = 2, bladeH = 2) => {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    // Dark outline pass
    for (let i = 0; i <= steps; i++) {
      const x = Math.round(x0 + ((x1 - x0) * i) / steps);
      const y = Math.round(y0 + ((y1 - y0) * i) / steps);
      px(x - 1, y, 3, 1, '#2c1912');
      px(x, y - 1, 1, 3, '#2c1912');
    }
    px(Math.round(x1) - 1, Math.round(y1) - 1, bladeW + 2, bladeH + 2, '#2c1912');
    // Warm cedar shaft & light oar blade pass
    for (let i = 0; i <= steps; i++) {
      const x = Math.round(x0 + ((x1 - x0) * i) / steps);
      const y = Math.round(y0 + ((y1 - y0) * i) / steps);
      px(x, y, 1, 1, i > steps * 0.65 ? '#e0a96d' : '#a86b3e');
    }
    px(Math.round(x1), Math.round(y1), bladeW, bladeH, '#e0a96d');
    px(Math.round(x1), Math.round(y1), Math.max(1, bladeW - 1), 1, '#f7d5a1');
  };

  const drawRipple = (x: number, y: number, w: number, bright: boolean) => {
    px(x, y, w, 1, bright ? '#e8f8ff' : '#8fd3f0');
    if (w >= 3) px(x + 1, y + 1, w - 2, 1, '#b8e8fa');
  };

  type DirSpec = {
    dir: 'up' | 'down' | 'left' | 'right';
    row: number;
    sx0: number;
    sy0: number;
    sx1: number;
    sy1: number;
    sw: number;
    sh: number;
    dx: number;
    dy: number;
  };

  const specs: DirSpec[] = [
    { dir: 'up', row: 0, sx0: 0, sy0: 0, sx1: 16, sy1: 0, sw: 16, sh: 32, dx: 8, dy: 0 },
    { dir: 'down', row: 1, sx0: 0, sy0: 32, sx1: 16, sy1: 32, sw: 16, sh: 32, dx: 8, dy: 0 },
    { dir: 'left', row: 2, sx0: 0, sy0: 80, sx1: 32, sy1: 80, sw: 32, sh: 16, dx: 0, dy: 8 },
    { dir: 'right', row: 3, sx0: 0, sy0: 64, sx1: 32, sy1: 64, sw: 32, sh: 16, dx: 0, dy: 8 },
  ];

  for (const sp of specs) {
    const oy = sp.row * cell;

    // Col 0: Static Idle Frame (clean hull, no rowing motion)
    ctx.drawImage(srcImg, sp.sx0, sp.sy0, sp.sw, sp.sh, sp.dx, oy + sp.dy, sp.sw, sp.sh);
    tex.add(`boat_row_${sp.dir}_idle`, 0, 0, oy, cell, cell);

    // Cols 1..4: 4-Frame Rowing Stroke
    for (let f = 0; f < 4; f++) {
      const ox = (f + 1) * cell;
      const useAltHull = f === 1 || f === 2;
      const srcX = useAltHull ? sp.sx1 : sp.sx0;
      const srcY = useAltHull ? sp.sy1 : sp.sy0;

      if (sp.dir === 'up' || sp.dir === 'down') {
        // Vertical hull (16x32 at x=8..24) with symmetrical left & right oars sweeping fore-to-aft
        ctx.drawImage(srcImg, srcX, srcY, sp.sw, sp.sh, ox + sp.dx, oy + sp.dy, sp.sw, sp.sh);
        const dirSign = sp.dir === 'up' ? 1 : -1;
        // Sweep offsets: forward reach -> mid dip -> back pull -> recovery
        const tipDyArr = [-5, -1, 4, 1];
        const tipDxArr = [7, 8, 7, 5];
        const tdy = tipDyArr[f] * dirSign;
        const tdx = tipDxArr[f];
        const pivotY = oy + 16;

        // Left oar & Right oar
        drawOar(ox + 9, pivotY, ox + 9 - tdx, pivotY + tdy, 2, 2);
        drawOar(ox + 22, pivotY, ox + 22 + tdx - 1, pivotY + tdy, 2, 2);

        // Water ripples & splash when blades dip/pull (frames 1 and 2)
        if (f === 1 || f === 2) {
          drawRipple(ox + 9 - tdx - 1, pivotY + tdy + 2, 4, f === 1);
          drawRipple(ox + 22 + tdx - 2, pivotY + tdy + 2, 4, f === 1);
        }
        // Subtle stern wake behind boat
        const sternY = sp.dir === 'up' ? oy + 30 : oy + 1;
        drawRipple(ox + 12 + (f % 2), sternY, 6, f === 2);
      } else {
        // Horizontal hull (32x16 at y=8..24) with far-side & near-side oars sweeping horizontally
        const dirSign = sp.dir === 'right' ? 1 : -1;
        const tipDxArr = [5, 1, -4, -1];
        const tipDyArr = [6, 7, 6, 4];
        const tdx = tipDxArr[f] * dirSign;
        const tdy = tipDyArr[f];
        const pivotX = ox + 16;

        // Far-side (top) oar drawn behind hull
        drawOar(pivotX, oy + 10, pivotX + tdx, oy + 10 - tdy, 2, 2);
        if (f === 1 || f === 2) {
          drawRipple(pivotX + tdx - 1, oy + 10 - tdy - 1, 4, f === 1);
        }

        // Boat hull
        ctx.drawImage(srcImg, srcX, srcY, sp.sw, sp.sh, ox + sp.dx, oy + sp.dy, sp.sw, sp.sh);

        // Near-side (bottom) oar drawn in front of hull
        drawOar(pivotX, oy + 20, pivotX + tdx, oy + 20 + tdy, 2, 2);
        if (f === 1 || f === 2) {
          drawRipple(pivotX + tdx - 1, oy + 20 + tdy + 2, 4, f === 1);
        }

        // Stern wake pixel trail
        const wakeX = sp.dir === 'right' ? ox + 1 : ox + 28;
        drawRipple(wakeX, oy + 15 + (f % 2), 3, f === 2);
      }

      tex.add(`boat_row_${sp.dir}_${f}`, 0, ox, oy, cell, cell);
    }
  }

  tex.refresh();
  tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
}

function createHouseTexture(scene: Phaser.Scene): void {
  if (scene.textures.exists('cozy_house')) return;
  const w = 72;
  const h = 68;
  const tex = scene.textures.createCanvas('cozy_house', w, h);
  if (!tex) return;
  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = false;
  const px = (x: number, y: number, rw: number, rh: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(rw), Math.floor(rh));
  };

  // Crisp 16-bit cozy cottage style: clean tiled coral-red gable roof with pale fascia trim,
  // warm cream stucco attic gable, horizontal timber plank walls, framed blue glass windows & striped awning.
  const OUT = '#2e1c17';
  const TRIM = '#f5e8d0';
  const TRIM_SH = '#d6be9c';
  const WOOD_DARK = '#5c3824';
  const WOOD_POST = '#75482e';
  const WOOD_HI = '#915c3c';

  // Ground contact shadow
  px(6, 62, 60, 5, 'rgba(20, 16, 12, 0.34)');
  px(9, 66, 54, 1, 'rgba(20, 16, 12, 0.14)');

  // --- CLEAN CORAL-RED TILED PITCHED ROOF (x = 4..67, y = 2..32) ---
  // Top horizontal ridge cap + tiled slopes (top half = full rectangular roof, bottom = A-frame gable overhang)
  px(5, 2, 62, 31, OUT);
  // Roof ridge bar across top (y = 3..7)
  px(6, 3, 60, 5, '#eb7165');
  px(6, 3, 60, 1, '#f7998e');
  px(6, 7, 60, 1, '#bf4c43');

  // Crisp tiled roof courses (y = 8..31) with clean vertical tile columns & alternating rows
  for (let row = 0; row < 6; row++) {
    const ry = 8 + row * 4;
    const isBottom = row === 5;
    // Tile base band
    px(6, ry, 60, 4, row < 2 ? '#e36459' : row < 4 ? '#d45348' : '#bf433b');
    // Top highlight on each tile row
    px(6, ry, 60, 1, row < 2 ? '#f5887d' : '#eb7165');
    // Bottom shadow groove
    px(6, ry + 3, 60, 1, isBottom ? '#8c2c26' : '#a83932');
    // Vertical tile dividers (4px columns, staggered slightly or aligned neatly like reference cottages)
    for (let tx = 6; tx < 66; tx += 4) {
      px(tx, ry, 1, 4, '#a63830');
      px(tx + 1, ry + 1, 2, 1, row < 3 ? '#f07c71' : '#de6156');
    }
  }
  // Roof outer side edge highlights & dark borders
  px(5, 2, 1, 31, OUT);
  px(66, 2, 1, 31, OUT);

  // Small cobblestone chimney on upper-right roof
  px(52, 4, 8, 9, OUT);
  px(53, 5, 6, 7, '#8c8882');
  px(53, 5, 3, 2, '#bdbab0');
  px(56, 8, 3, 2, '#a39f96');
  px(51, 3, 10, 2, OUT);
  px(52, 4, 8, 1, '#d6d2c7');
  px(54, 3, 4, 1, '#3b241d');
  // Soft smoke puff
  px(55, 0, 3, 2, '#f2eee4');
  px(58, 0, 2, 1, '#dedad0');

  // --- FRONT GABLE TRIANGLE WITH CRISP PALE FASCIA TRIM (peak at x=36, y=15 -> eaves at y=33) ---
  for (let gy = 0; gy < 18; gy++) {
    const hw = 2 + Math.floor(gy * 1.65);
    const lx = Math.max(7, 36 - hw);
    const rx = Math.min(65, 36 + hw);
    const gw = rx - lx;
    // Outer dark outline of A-frame gable
    px(lx - 2, 15 + gy, gw + 4, 1, OUT);
    // Crisp pale cream-wood fascia trim (2px thick on each slope)
    px(lx - 1, 15 + gy, gw + 2, 1, gy < 15 ? TRIM : TRIM_SH);
    // Inner dark line & clean cream stucco gable interior
    if (gw > 6) {
      px(lx + 1, 15 + gy, gw - 2, 1, OUT);
      px(lx + 2, 15 + gy, gw - 4, 1, '#f5ebdc');
    }
  }
  // Clean horizontal shadow strip under gable peak
  px(10, 32, 52, 2, OUT);
  px(11, 33, 50, 1, '#d6c7b0');

  // Small neat square attic window in center of cream gable (x = 31..40, y = 21..30)
  px(31, 21, 10, 9, OUT);
  px(32, 22, 8, 7, WOOD_POST);
  px(33, 23, 6, 5, '#473026');
  px(33, 23, 2, 2, '#6e4e3f');
  px(35, 23, 2, 5, WOOD_POST);
  px(33, 25, 6, 1, WOOD_POST);

  // --- GROUND FLOOR: WARM HORIZONTAL WOODEN PLANK WALLS (x = 9..62, y = 34..63) ---
  px(9, 34, 54, 30, OUT);
  for (let ly = 35; ly < 62; ly++) {
    const rel = ly - 35;
    const sub = rel % 4;
    const plankCol =
      ly <= 36
        ? '#8c5530' // eave shadow
        : sub === 0
          ? '#d99a62'
          : sub === 1
            ? '#c98850'
            : sub === 2
              ? '#b87742'
              : '#8f552b'; // crisp plank seam
    px(10, ly, 52, 1, plankCol);
    // Subtle vertical plank joints
    if (sub !== 3 && ly > 36) {
      const jointOffset = (Math.floor(rel / 4) % 2) * 10;
      for (let jx = 18 + jointOffset; jx < 56; jx += 20) {
        px(jx, ly, 1, 1, '#995e33');
      }
    }
  }
  // Sturdy vertical dark-wood corner posts (like reference houses)
  px(10, 34, 4, 29, OUT);
  px(11, 35, 2, 27, WOOD_POST);
  px(11, 35, 1, 27, WOOD_HI);
  px(58, 34, 4, 29, OUT);
  px(59, 35, 2, 27, WOOD_POST);
  px(59, 35, 1, 27, WOOD_HI);

  // Clean stone plinth base trim along bottom of wall (y = 60..62)
  px(10, 60, 52, 1, OUT);
  px(10, 61, 52, 2, '#9199a1');
  px(10, 61, 52, 1, '#b5bdc4');

  // --- FRONT WOODEN DOOR WITH STRIPED AWNING (x = 18..31, y = 44..63, preserving exact door footprint!) ---
  // Door frame & warm recessed wood door
  px(18, 46, 14, 17, OUT);
  px(19, 47, 12, 15, '#8f512c');
  px(20, 48, 10, 14, '#a6633a');
  px(22, 48, 1, 14, WOOD_DARK);
  px(25, 48, 1, 14, WOOD_DARK);
  px(28, 48, 1, 14, WOOD_DARK);
  // Crisp sky-blue door glass pane
  px(21, 50, 8, 5, OUT);
  px(22, 51, 6, 3, '#63b5d9');
  px(22, 51, 3, 2, '#9ee0f5');
  px(25, 51, 1, 3, WOOD_DARK);
  // Brass doorknob
  px(28, 57, 2, 2, '#f5c242');
  px(28, 57, 1, 1, '#fff5b8');

  // Neat red-and-cream striped door awning directly above door (x = 17..32, y = 41..47)
  px(17, 41, 16, 6, OUT);
  for (let ax = 18; ax < 32; ax += 2) {
    const isRed = ((ax - 18) / 2) % 2 === 0;
    px(ax, 42, 2, 4, isRed ? '#d95448' : '#fff2de');
    px(ax, 42, 2, 1, isRed ? '#f0786c' : '#ffffff');
    px(ax, 45, 2, 1, isRed ? '#a8372e' : '#e0ccb0');
  }

  // Crisp stone doorstep below door
  px(17, 63, 16, 4, OUT);
  px(18, 64, 14, 1, '#cfd7de');
  px(18, 65, 14, 1, '#8c949c');

  // Warm porch lantern beside doorway
  px(33, 47, 4, 2, OUT);
  px(34, 49, 4, 5, OUT);
  px(35, 50, 2, 3, '#ffba42');
  px(35, 50, 1, 2, '#fff5b8');

  // --- FRAMED SKY-BLUE GROUND WINDOW WITH SILL & FLOWERBOX (x = 40..54, y = 44..58) ---
  px(40, 44, 14, 11, OUT);
  px(41, 45, 12, 9, WOOD_POST);
  px(42, 46, 10, 7, '#58a9cc');
  px(42, 46, 10, 3, '#7cc9e6');
  px(42, 46, 3, 2, '#c7f2ff'); // crisp glass shine
  px(46, 46, 2, 7, WOOD_POST);
  px(42, 49, 10, 1, WOOD_POST);
  // Pale window sill & flowerbox
  px(39, 54, 16, 4, OUT);
  px(40, 55, 14, 2, '#7d4d30');
  px(40, 53, 14, 2, '#4d8c4a');
  px(41, 53, 12, 1, '#7bc470');
  px(42, 53, 2, 1, '#ffe36e');
  px(46, 53, 2, 1, '#f56e80');
  px(50, 53, 2, 1, '#ffe36e');

  // Small neat corner flower planters
  px(5, 56, 6, 7, OUT);
  px(6, 57, 4, 5, '#468245');
  px(6, 57, 3, 3, '#7bc470');
  px(7, 58, 1, 1, '#ffe36e');

  px(61, 56, 6, 7, OUT);
  px(62, 57, 4, 5, '#468245');
  px(62, 57, 3, 3, '#7bc470');
  px(63, 58, 1, 1, '#f56e80');

  tex.refresh();
  tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
}

function createCaveTexture(scene: Phaser.Scene): void {
  if (scene.textures.exists('cave_entrance')) return;
  const w = 48;
  const h = 40;
  const tex = scene.textures.createCanvas('cave_entrance', w, h);
  if (!tex) return;
  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = false;

  const px = (x: number, y: number, rw: number, rh: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, rw, rh);
  };

  // Ground shadow
  px(3, 35, 42, 4, 'rgba(20, 24, 18, 0.45)');

  // Outer rocky hillside silhouette
  px(8, 4, 32, 4, '#2f383b');
  px(5, 8, 38, 6, '#2f383b');
  px(3, 14, 42, 22, '#2f383b');
  px(2, 22, 44, 14, '#2f383b');

  // Rocky mid-tones & highlights
  px(9, 5, 30, 5, '#596b70');
  px(6, 9, 36, 7, '#596b70');
  px(4, 15, 40, 20, '#4a5a5f');
  px(3, 23, 42, 12, '#415055');

  // Stone facets / highlights
  px(10, 6, 12, 3, '#7a9096');
  px(24, 7, 11, 3, '#7a9096');
  px(6, 12, 8, 4, '#6d8288');
  px(34, 13, 8, 4, '#6d8288');
  px(5, 20, 6, 7, '#63767c');
  px(37, 19, 6, 8, '#63767c');

  // Lush moss & grass cap on top of cave hill
  px(10, 3, 28, 3, '#4c803b');
  px(8, 5, 10, 3, '#69a64d');
  px(22, 4, 14, 3, '#69a64d');
  px(12, 6, 6, 2, '#87c45e');
  px(27, 6, 7, 2, '#87c45e');
  // Hanging vines
  px(15, 13, 2, 5, '#4c803b');
  px(16, 15, 1, 4, '#69a64d');
  px(31, 13, 2, 6, '#4c803b');
  px(32, 16, 1, 4, '#69a64d');

  // Wooden mine/cave arch support beams
  px(13, 16, 22, 3, '#6e4324');
  px(14, 17, 20, 1, '#996036');
  px(13, 18, 3, 18, '#6e4324');
  px(14, 19, 1, 16, '#996036');
  px(32, 18, 3, 18, '#6e4324');
  px(33, 19, 1, 16, '#996036');

  // Deep dark cavern opening
  px(16, 19, 16, 17, '#11141c');
  px(17, 18, 14, 2, '#11141c');
  px(18, 21, 12, 14, '#090b12');

  // Subtle mysterious glowing cyan crystal deep inside
  px(20, 29, 2, 3, '#4fd2ff');
  px(21, 28, 1, 2, '#bdf4ff');
  px(28, 31, 2, 2, '#7d8cff');

  // Small wooden "SOON" plank barrier across bottom of cave
  px(15, 31, 18, 3, '#8c562c');
  px(16, 32, 16, 1, '#c4834b');

  tex.refresh();
}

function createPixelTexture(
  scene: Phaser.Scene,
  key: string,
  w: number,
  h: number,
  rows: string[],
  palette: Record<string, string>,
): void {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) return;
  const ctx = tex.getContext();
  for (let y = 0; y < rows.length; y++) {
    const line = rows[y];
    for (let x = 0; x < line.length; x++) {
      const ch = line[x];
      const color = palette[ch];
      if (color) {
        ctx.fillStyle = color;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  tex.refresh();
}

function createHouseInteriorTextures(scene: Phaser.Scene): void {
  // 16x16 warm oak wooden floorboard tile
  if (!scene.textures.exists('house_floor')) {
    const tex = scene.textures.createCanvas('house_floor', 16, 16);
    if (tex) {
      const ctx = tex.getContext();
      ctx.imageSmoothingEnabled = false;
      const px = (x: number, y: number, w: number, h: number, c: string) => {
        ctx.fillStyle = c;
        ctx.fillRect(x, y, w, h);
      };
      px(0, 0, 16, 16, '#b87c48');
      px(0, 0, 16, 1, '#996234');
      px(0, 4, 16, 1, '#996234');
      px(0, 8, 16, 1, '#996234');
      px(0, 12, 16, 1, '#996234');
      // Subtle highlight streaks & plank seams
      px(1, 1, 14, 1, '#c98d57');
      px(1, 5, 14, 1, '#c98d57');
      px(1, 9, 14, 1, '#c98d57');
      px(1, 13, 14, 1, '#c98d57');
      px(7, 1, 1, 3, '#8a552a');
      px(13, 5, 1, 3, '#8a552a');
      px(4, 9, 1, 3, '#8a552a');
      px(11, 13, 1, 3, '#8a552a');
      tex.refresh();
    }
  }

  // 16x16 cozy cottage interior top wall (warm cream plaster + timber beams + baseboard)
  if (!scene.textures.exists('house_wall_top')) {
    const tex = scene.textures.createCanvas('house_wall_top', 16, 16);
    if (tex) {
      const ctx = tex.getContext();
      ctx.imageSmoothingEnabled = false;
      const px = (x: number, y: number, w: number, h: number, c: string) => {
        ctx.fillStyle = c;
        ctx.fillRect(x, y, w, h);
      };
      px(0, 0, 16, 16, '#e8d8bc');
      px(0, 0, 16, 3, '#5c361b');
      px(0, 3, 16, 1, '#8c552b');
      // Timber vertical beam on edges
      px(0, 3, 2, 10, '#7a4822');
      px(14, 3, 2, 10, '#7a4822');
      // Wainscoting / wooden baseboard at bottom
      px(0, 11, 16, 5, '#7a4822');
      px(0, 11, 16, 1, '#a86b3a');
      px(0, 15, 16, 1, '#3b2110');
      tex.refresh();
    }
  }

  // 16x16 interior top wall with glowing window
  if (!scene.textures.exists('house_wall_window')) {
    const tex = scene.textures.createCanvas('house_wall_window', 16, 16);
    if (tex) {
      const ctx = tex.getContext();
      ctx.imageSmoothingEnabled = false;
      const px = (x: number, y: number, w: number, h: number, c: string) => {
        ctx.fillStyle = c;
        ctx.fillRect(x, y, w, h);
      };
      px(0, 0, 16, 16, '#e8d8bc');
      px(0, 0, 16, 3, '#5c361b');
      px(0, 3, 16, 1, '#8c552b');
      px(0, 11, 16, 5, '#7a4822');
      px(0, 11, 16, 1, '#a86b3a');
      px(0, 15, 16, 1, '#3b2110');
      // Framed sunlit window
      px(3, 4, 10, 8, '#3b2110');
      px(4, 5, 8, 6, '#9be4ff');
      px(4, 5, 3, 2, '#e3f9ff');
      px(7, 5, 2, 6, '#6e3f1d');
      px(4, 7, 8, 1, '#6e3f1d');
      tex.refresh();
    }
  }

  // 16x16 interior side/bottom border timber wall
  if (!scene.textures.exists('house_wall_side')) {
    const tex = scene.textures.createCanvas('house_wall_side', 16, 16);
    if (tex) {
      const ctx = tex.getContext();
      ctx.imageSmoothingEnabled = false;
      const px = (x: number, y: number, w: number, h: number, c: string) => {
        ctx.fillStyle = c;
        ctx.fillRect(x, y, w, h);
      };
      px(0, 0, 16, 16, '#4a2b15');
      px(2, 2, 12, 12, '#6e4020');
      px(3, 3, 10, 10, '#593318');
      px(0, 0, 16, 1, '#261409');
      px(0, 15, 16, 1, '#261409');
      tex.refresh();
    }
  }

  // 16x16 cozy woven doormat
  if (!scene.textures.exists('house_doormat')) {
    const tex = scene.textures.createCanvas('house_doormat', 16, 16);
    if (tex) {
      const ctx = tex.getContext();
      ctx.imageSmoothingEnabled = false;
      const px = (x: number, y: number, w: number, h: number, c: string) => {
        ctx.fillStyle = c;
        ctx.fillRect(x, y, w, h);
      };
      px(1, 3, 14, 10, '#241812');
      px(2, 4, 12, 8, '#b8463d');
      px(3, 5, 10, 6, '#d96459');
      px(4, 6, 8, 4, '#f5c352');
      px(5, 7, 6, 2, '#d96459');
      tex.refresh();
    }
  }

  // 16x16 interior exit doorway tile
  if (!scene.textures.exists('house_exit_door')) {
    const tex = scene.textures.createCanvas('house_exit_door', 16, 16);
    if (tex) {
      const ctx = tex.getContext();
      ctx.imageSmoothingEnabled = false;
      const px = (x: number, y: number, w: number, h: number, c: string) => {
        ctx.fillStyle = c;
        ctx.fillRect(x, y, w, h);
      };
      px(0, 0, 16, 16, '#4a2b15');
      px(2, 0, 12, 14, '#241812');
      px(3, 1, 10, 12, '#9c5f32');
      px(4, 2, 8, 10, '#b87640');
      px(7, 2, 1, 10, '#7a451f');
      px(10, 7, 2, 2, '#ffe07d');
      // Subtle downward exit arrow highlight at bottom threshold
      px(6, 13, 4, 1, '#ffe484');
      px(7, 14, 2, 1, '#ffe484');
      tex.refresh();
    }
  }
}

function createNorthernWildsTextures(scene: Phaser.Scene): void {
  // Warm brown wood auto-connected fence tileset (16x16 bitmask N=1, E=2, S=4, W=8) + standalone + Fence Gate
  const makeBrownWoodCanvas = (
    key: string,
    drawFn: (px: (x: number, y: number, w: number, h: number, c: string) => void) => void,
  ) => {
    if (scene.textures.exists(key)) return;
    const tex = scene.textures.createCanvas(key, 16, 16);
    if (!tex) return;
    const ctx = tex.getContext();
    ctx.imageSmoothingEnabled = false;
    const px = (x: number, y: number, w: number, h: number, c: string) => {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, w, h);
    };
    drawFn(px);
    tex.refresh();
  };

  // Warm brown wood palette matching carpenter bench & bridges
  const FW_OUT = '#2b180c';
  const FW_DARK = '#6b3d1e';
  const FW_MID = '#995a2b';
  const FW_LIT = '#bd783e';
  const FW_HI = '#d69554';

  const drawFencePost = (
    px: (x: number, y: number, w: number, h: number, c: string) => void,
    cx: number,
    topY = 2,
    botY = 14,
  ) => {
    const x = cx - 2;
    const h = botY - topY;
    px(x + 1, topY, 2, 1, FW_OUT);
    px(x, topY + 1, 4, h - 1, FW_OUT);
    px(x + 1, topY + 1, 2, 1, FW_HI);
    px(x + 1, topY + 2, 2, Math.max(1, h - 4), FW_LIT);
    px(x + 2, topY + 2, 1, Math.max(1, h - 4), FW_MID);
    px(x + 1, botY - 2, 2, 1, FW_DARK);
  };

  // 16 bitmask variants (mask: N=1, E=2, S=4, W=8) so adjacent fences connect flush with zero gaps
  for (let mask = 0; mask < 16; mask++) {
    const hasN = (mask & 1) !== 0;
    const hasE = (mask & 2) !== 0;
    const hasS = (mask & 4) !== 0;
    const hasW = (mask & 8) !== 0;
    makeBrownWoodCanvas(`fence_${mask}`, (px) => {
      // Horizontal rails extending flush to x=0 / x=15
      if (hasW) {
        px(0, 5, 7, 3, FW_OUT);
        px(0, 6, 7, 1, FW_LIT);
        px(0, 10, 7, 3, FW_OUT);
        px(0, 11, 7, 1, FW_MID);
        // Intermediate picket on west half
        px(1, 4, 3, 10, FW_OUT);
        px(2, 4, 1, 1, FW_HI);
        px(2, 5, 1, 7, FW_LIT);
        px(2, 12, 1, 1, FW_DARK);
      }
      if (hasE) {
        px(9, 5, 7, 3, FW_OUT);
        px(9, 6, 7, 1, FW_LIT);
        px(9, 10, 7, 3, FW_OUT);
        px(9, 11, 7, 1, FW_MID);
        // Intermediate picket on east half
        px(12, 4, 3, 10, FW_OUT);
        px(13, 4, 1, 1, FW_HI);
        px(13, 5, 1, 7, FW_LIT);
        px(13, 12, 1, 1, FW_DARK);
      }
      // Vertical post/rails extending flush to y=0 / y=15
      if (hasN) {
        px(6, 0, 4, 8, FW_OUT);
        px(7, 0, 1, 7, FW_LIT);
        px(8, 0, 1, 7, FW_MID);
      }
      if (hasS) {
        px(6, 8, 4, 8, FW_OUT);
        px(7, 8, 1, 8, FW_LIT);
        px(8, 8, 1, 8, FW_MID);
      }
      // Central sturdy wooden post
      drawFencePost(px, 8, hasN ? 0 : 2, hasS ? 16 : 14);
      // Subtle horizontal rail highlights over post seam
      if (hasW) px(5, 6, 2, 1, FW_HI);
      if (hasE) px(9, 6, 2, 1, FW_HI);
    });
  }

  // Standalone horizontal brown wooden picket fence (also used as inventory/hotbar icon)
  const drawFenceHSingle = (px: (x: number, y: number, w: number, h: number, c: string) => void) => {
    // Crossbars
    px(1, 5, 14, 3, FW_OUT);
    px(2, 6, 12, 1, FW_LIT);
    px(1, 10, 14, 3, FW_OUT);
    px(2, 11, 12, 1, FW_MID);
    // Left, center, right warm brown pickets
    drawFencePost(px, 3, 3, 14);
    drawFencePost(px, 8, 2, 14);
    drawFencePost(px, 13, 3, 14);
  };
  makeBrownWoodCanvas('fence_h_single', drawFenceHSingle);
  makeBrownWoodCanvas('icon_fence', drawFenceHSingle);

  // Standalone vertical brown wooden fence ('fence_v' / 'fence_v_single')
  const drawFenceVSingle = (px: (x: number, y: number, w: number, h: number, c: string) => void) => {
    px(6, 1, 4, 14, FW_OUT);
    px(7, 2, 1, 11, FW_LIT);
    px(8, 2, 1, 11, FW_MID);
    px(7, 1, 2, 1, FW_HI);
    px(7, 13, 2, 1, FW_DARK);
    // Two horizontal collar bands to read as a vertical fence rail
    px(5, 4, 6, 2, FW_OUT);
    px(6, 4, 4, 1, FW_HI);
    px(5, 10, 6, 2, FW_OUT);
    px(6, 10, 4, 1, FW_LIT);
  };
  makeBrownWoodCanvas('fence_v', drawFenceVSingle);
  makeBrownWoodCanvas('fence_v_single', drawFenceVSingle);

  // Brown wooden Fence Gate (Horizontal & Vertical, Closed & Open) + icon_fence_gate
  const drawFenceGateHClosed = (px: (x: number, y: number, w: number, h: number, c: string) => void) => {
    // Flush side rails connecting to adjacent horizontal fences
    px(0, 5, 16, 3, FW_OUT);
    px(0, 6, 16, 1, FW_MID);
    px(0, 10, 16, 3, FW_OUT);
    px(0, 11, 16, 1, FW_DARK);
    // Left & right gate frame posts
    drawFencePost(px, 2, 2, 14);
    drawFencePost(px, 14, 2, 14);
    // Recessed double-slat gate door in center
    px(4, 4, 8, 9, FW_OUT);
    px(5, 5, 6, 7, FW_LIT);
    px(5, 5, 6, 1, FW_HI);
    px(5, 11, 6, 1, FW_DARK);
    px(7, 5, 1, 7, FW_DARK); // vertical slat seam
    px(9, 5, 1, 7, FW_MID);
    // Diagonal brace & iron hinges + golden latch
    px(4, 6, 1, 2, '#4a4e57');
    px(4, 10, 1, 2, '#4a4e57');
    px(10, 8, 2, 2, '#2b180c');
    px(10, 8, 1, 1, '#e8c468');
  };
  makeBrownWoodCanvas('fence_gate_h_closed', drawFenceGateHClosed);
  makeBrownWoodCanvas('icon_fence_gate', drawFenceGateHClosed);

  makeBrownWoodCanvas('fence_gate_h_open', (px) => {
    // Left & right stub rails connecting to adjacent fences
    px(0, 5, 3, 3, FW_OUT);
    px(0, 6, 3, 1, FW_LIT);
    px(0, 10, 3, 3, FW_OUT);
    px(0, 11, 3, 1, FW_MID);
    px(13, 5, 3, 3, FW_OUT);
    px(13, 6, 3, 1, FW_LIT);
    px(13, 10, 3, 3, FW_OUT);
    px(13, 11, 3, 1, FW_MID);
    // Left & right gate posts (center wide open to walk through!)
    drawFencePost(px, 2, 2, 14);
    drawFencePost(px, 14, 2, 14);
    // Swung-open gate wing tucked upward on the left post
    px(3, 1, 3, 7, FW_OUT);
    px(4, 2, 1, 5, FW_LIT);
    px(4, 2, 1, 1, FW_HI);
    px(3, 3, 1, 1, '#4a4e57');
  });

  makeBrownWoodCanvas('fence_gate_v_closed', (px) => {
    // Flush vertical top/bottom rails connecting to adjacent vertical fences
    px(6, 0, 4, 16, FW_OUT);
    px(7, 0, 1, 16, FW_MID);
    px(8, 0, 1, 16, FW_DARK);
    // Top & bottom gate posts
    drawFencePost(px, 8, 0, 4);
    drawFencePost(px, 8, 12, 16);
    // Center vertical gate panel
    px(5, 4, 6, 8, FW_OUT);
    px(6, 5, 4, 6, FW_LIT);
    px(6, 5, 1, 6, FW_HI);
    px(9, 5, 1, 6, FW_DARK);
    // Iron hinge & golden latch
    px(6, 4, 2, 1, '#4a4e57');
    px(8, 9, 2, 2, '#2b180c');
    px(8, 9, 1, 1, '#e8c468');
  });

  makeBrownWoodCanvas('fence_gate_v_open', (px) => {
    // Top & bottom gate posts (center passage open!)
    drawFencePost(px, 8, 0, 4);
    drawFencePost(px, 8, 12, 16);
    // Swung-open gate wing tucked to the right of top post
    px(9, 2, 6, 3, FW_OUT);
    px(10, 3, 4, 1, FW_LIT);
    px(10, 3, 1, 1, '#4a4e57');
    px(13, 3, 1, 1, '#e8c468');
  });

  // 16x16 vertical wooden cliff bridge connecting two elevated plateaus across a cliff gap
  makeBrownWoodCanvas('cliff_bridge', (px) => {
    // Side wooden guardrails
    px(0, 0, 3, 16, FW_OUT);
    px(1, 0, 1, 16, FW_HI);
    px(13, 0, 3, 16, FW_OUT);
    px(14, 0, 1, 16, FW_LIT);
    // Horizontal wooden deck planks (4 planks per tile)
    for (const py of [0, 4, 8, 12]) {
      px(3, py, 10, 1, FW_OUT);
      px(3, py + 1, 10, 1, FW_HI);
      px(3, py + 2, 10, 1, FW_LIT);
      px(3, py + 3, 10, 1, FW_MID);
      // Plank nail accents
      px(4, py + 2, 1, 1, FW_DARK);
      px(11, py + 2, 1, 1, FW_DARK);
    }
    // Rail posts at top and bottom of tile
    px(0, 1, 3, 3, FW_OUT);
    px(1, 2, 1, 1, '#f0ba78');
    px(13, 1, 3, 3, FW_OUT);
    px(14, 2, 1, 1, '#f0ba78');
  });

  // 16x16 elevated high-ground southern grass rim (EXACT #afc259 meadow grass palette, clean soft olive edge)
  if (!scene.textures.exists('highground_rim_s')) {
    const tex = scene.textures.createCanvas('highground_rim_s', 16, 16);
    if (tex) {
      const ctx = tex.getContext();
      ctx.imageSmoothingEnabled = false;
      const px = (x: number, y: number, w: number, h: number, c: string) => {
        ctx.fillStyle = c;
        ctx.fillRect(x, y, w, h);
      };
      // Exact meadow grass top matching grass_0 / grass_1 (#afc259)
      px(0, 0, 16, 12, '#afc259');
      // Crisp scalloped grass overhang lip in matching olive-meadow shades (no harsh black bar)
      px(0, 12, 16, 1, '#bed168');
      px(0, 13, 16, 2, '#8fa343');
      // Scalloped grass tuft notches matching flat riverbank grass
      px(2, 13, 2, 1, '#a0b34e');
      px(7, 13, 3, 1, '#a0b34e');
      px(13, 13, 2, 1, '#a0b34e');
      // Soft dark olive-earth rim along bottom edge with hanging grass blades
      px(0, 15, 16, 1, '#4c5b22');
      px(1, 14, 3, 1, '#6c7e2f');
      px(6, 14, 4, 1, '#6c7e2f');
      px(12, 14, 3, 1, '#6c7e2f');
      px(2, 15, 2, 1, '#5d6e28');
      px(7, 15, 2, 1, '#5d6e28');
      px(13, 15, 2, 1, '#5d6e28');
      tex.refresh();
    }
  }

  // 16x16 warm brown vertical dirt cliff face (smooth 5px rounded bottom outer corners + clean warm earth outline)
  const makeCliffFace = (
    key: string,
    sideCap: 'none' | 'right' | 'left' | 'dry_left' | 'dry_right' | 'dry_both',
  ) => {
    if (scene.textures.exists(key)) return;
    const tex = scene.textures.createCanvas(key, 16, 16);
    if (!tex) return;
    const ctx = tex.getContext();
    ctx.imageSmoothingEnabled = false;
    const px = (x: number, y: number, w: number, h: number, c: string) => {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, w, h);
    };
    const EARTH_OUT = '#4a2915';
    const EARTH_SH = '#733e21';

    // Main warm terracotta/sienna brown dirt cliff body
    px(0, 0, 16, 16, '#965632');
    // Subtle sunlit upper rim directly below the grass overhang
    px(0, 1, 16, 2, '#ad683f');
    // Top overhanging olive grass lip & shadow (matches #afc259 scalloped rim above)
    px(0, 0, 16, 1, '#6c7e2f');
    px(1, 1, 3, 1, '#6c7e2f');
    px(6, 1, 4, 1, '#6c7e2f');
    px(12, 1, 3, 1, '#6c7e2f');
    px(1, 2, 2, 1, '#784224');
    px(7, 2, 3, 1, '#784224');
    px(13, 2, 2, 1, '#784224');

    // Soft organic darker soil patches
    px(2, 4, 3, 2, '#7d4526');
    px(3, 6, 1, 1, '#7d4526');
    px(11, 5, 2, 2, '#854b2a');
    px(6, 8, 2, 1, '#854b2a');

    // Warm lower dirt band + soft alternating vertical shadow notches along the base
    px(0, 12, 16, 3, '#7d4526');
    px(0, 15, 16, 1, EARTH_OUT);
    for (const nx of [1, 5, 9, 13]) {
      px(nx, 11, 1, 2, '#69371c');
      px(nx, 13, 2, 2, '#5c3119');
    }
    // Lower grass tips peeking softly into base notches (matching #afc259)
    px(3, 14, 1, 1, '#8fa343');
    px(11, 14, 1, 1, '#8fa343');

    const roundBottomLeft = () => {
      // Warm side earth border (no pitch-black bar)
      px(0, 0, 1, 11, EARTH_OUT);
      px(1, 1, 1, 10, EARTH_SH);
      // Smooth 5px quarter-circle rounded bottom-left corner matching flat riverbank grass
      ctx.clearRect(0, 11, 1, 5);
      ctx.clearRect(1, 13, 1, 3);
      ctx.clearRect(2, 14, 1, 2);
      ctx.clearRect(3, 15, 2, 1);
      // Curved 1px warm earth contour along the arc
      px(1, 11, 1, 2, EARTH_OUT);
      px(2, 13, 1, 1, EARTH_OUT);
      px(3, 14, 2, 1, EARTH_OUT);
      px(5, 15, 1, 1, EARTH_OUT);
      // Soft inner bevel shading along the curve
      px(2, 11, 1, 2, EARTH_SH);
      px(3, 13, 1, 1, EARTH_SH);
      px(5, 14, 1, 1, EARTH_SH);
    };

    const roundBottomRight = () => {
      px(15, 0, 1, 11, EARTH_OUT);
      px(14, 1, 1, 10, EARTH_SH);
      // Smooth 5px quarter-circle rounded bottom-right corner matching flat riverbank grass
      ctx.clearRect(15, 11, 1, 5);
      ctx.clearRect(14, 13, 1, 3);
      ctx.clearRect(13, 14, 1, 2);
      ctx.clearRect(11, 15, 2, 1);
      // Curved 1px warm earth contour along the arc
      px(14, 11, 1, 2, EARTH_OUT);
      px(13, 13, 1, 1, EARTH_OUT);
      px(11, 14, 2, 1, EARTH_OUT);
      px(10, 15, 1, 1, EARTH_OUT);
      // Soft inner bevel shading along the curve
      px(13, 11, 1, 2, EARTH_SH);
      px(12, 13, 1, 1, EARTH_SH);
      px(10, 14, 1, 1, EARTH_SH);
    };

    if (sideCap === 'dry_left') {
      roundBottomLeft();
    } else if (sideCap === 'dry_right') {
      roundBottomRight();
    } else if (sideCap === 'dry_both') {
      roundBottomLeft();
      roundBottomRight();
    } else if (sideCap === 'right') {
      // Waterfall west bank cap
      px(14, 0, 1, 16, EARTH_OUT);
      px(13, 1, 1, 14, '#69371c');
      px(15, 0, 1, 16, '#396f99');
      px(15, 2, 1, 2, '#b8ecff');
      px(15, 13, 1, 3, '#c9f2ff');
    } else if (sideCap === 'left') {
      // Waterfall east bank cap
      px(1, 0, 1, 16, EARTH_OUT);
      px(2, 1, 1, 14, '#69371c');
      px(0, 0, 1, 16, '#396f99');
      px(0, 2, 1, 2, '#b8ecff');
      px(0, 13, 1, 3, '#c9f2ff');
    }

    tex.refresh();
  };

  makeCliffFace('cliff_face_mid', 'none');
  makeCliffFace('cliff_face_right_cap', 'right');
  makeCliffFace('cliff_face_left_cap', 'left');
  makeCliffFace('cliff_face_left_edge', 'dry_left');
  makeCliffFace('cliff_face_right_edge', 'dry_right');
  makeCliffFace('cliff_face_single', 'dry_both');

  // Natural dirt-path cliff stairs/ramps (left, mid, right, single) so multi-tile stairways read as one cohesive path
  const makeDirtStairs = (key: string, edge: 'single' | 'left' | 'mid' | 'right') => {
    if (scene.textures.exists(key)) return;
    const tex = scene.textures.createCanvas(key, 16, 16);
    if (!tex) return;
    const ctx = tex.getContext();
    ctx.imageSmoothingEnabled = false;
    const px = (x: number, y: number, w: number, h: number, c: string) => {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, w, h);
    };
    // Warm dirt path base matching game dirt trails
    px(0, 0, 16, 16, '#b37c50');
    // 4 gentle natural earthen/timber-edged steps ascending cleanly
    const stepYs = [0, 4, 8, 12];
    for (const sy of stepYs) {
      px(0, sy, 16, 1, '#cfa074');     // sunlit dirt/wood step lip
      px(0, sy + 1, 16, 2, '#b57e52'); // warm compacted dirt tread
      px(0, sy + 3, 16, 1, '#7d4d2c'); // soft earthy riser shadow
      // Subtle pebble/grain texture
      px((sy * 3 + 3) % 12 + 2, sy + 1, 2, 1, '#a36d43');
      px((sy * 5 + 9) % 11 + 2, sy + 2, 1, 1, '#c79669');
    }
    // Warm earthy curb borders ONLY on the outer left/right edges of a stairway (no harsh black lines)
    if (edge === 'single' || edge === 'left') {
      px(0, 0, 1, 16, '#4a2915');
      px(1, 0, 1, 16, '#6e3d20');
      px(2, 0, 1, 16, '#8a5230');
    }
    if (edge === 'single' || edge === 'right') {
      px(15, 0, 1, 16, '#4a2915');
      px(14, 0, 1, 16, '#6e3d20');
      px(13, 0, 1, 16, '#8a5230');
    }
    tex.refresh();
  };
  makeDirtStairs('cliff_stairs', 'single');
  makeDirtStairs('cliff_stairs_l', 'left');
  makeDirtStairs('cliff_stairs_m', 'mid');
  makeDirtStairs('cliff_stairs_r', 'right');

  // Soft 16x5 shadows cast onto lower grass directly below cliff faces (tapered at rounded outer corners)
  const makeCliffShadow = (key: string, roundL: boolean, roundR: boolean) => {
    if (scene.textures.exists(key)) return;
    const tex = scene.textures.createCanvas(key, 16, 5);
    if (!tex) return;
    const ctx = tex.getContext();
    ctx.imageSmoothingEnabled = false;
    const sx0 = roundL ? 4 : 0;
    const sx1 = roundR ? 12 : 16;
    const sx0b = roundL ? 5 : 0;
    const sx1b = roundR ? 11 : 16;
    ctx.fillStyle = 'rgba(20, 16, 10, 0.20)';
    ctx.fillRect(sx0, 0, Math.max(0, sx1 - sx0), 2);
    ctx.fillStyle = 'rgba(20, 16, 10, 0.09)';
    ctx.fillRect(sx0b, 2, Math.max(0, sx1b - sx0b), 2);
    tex.refresh();
  };
  makeCliffShadow('cliff_base_shadow', false, false);
  makeCliffShadow('cliff_base_shadow_l', true, false);
  makeCliffShadow('cliff_base_shadow_r', false, true);
  makeCliffShadow('cliff_base_shadow_single', true, true);

  // Keep legacy cliff_wall key pointing to cliff_face_mid in case anything references it
  makeCliffFace('cliff_wall', 'none');

  // 16x24 animated pixel-art cascading waterfall pouring from higher ground into lower pool (2 frames)
  for (let f = 0; f < 2; f++) {
    const key = `waterfall_${f}`;
    if (!scene.textures.exists(key)) {
      const tex = scene.textures.createCanvas(key, 16, 24);
      if (tex) {
        const ctx = tex.getContext();
        ctx.imageSmoothingEnabled = false;
        const px = (x: number, y: number, w: number, h: number, c: string) => {
          ctx.fillStyle = c;
          ctx.fillRect(x, y, w, h);
        };
        // Top high-ground water lip curving over the cliff edge
        px(0, 0, 16, 2, '#62b3e3');
        px(0, 2, 16, 2, '#d9f6ff');
        px(f === 0 ? 1 : 3, 4, 4, 2, '#ffffff');
        px(f === 0 ? 9 : 11, 4, 4, 2, '#ffffff');
        // Deep vertical falling water curtain
        px(0, 4, 16, 15, '#4697cc');
        // Vertical rushing white/cyan foam streaks falling down the cliff drop
        const yOff = f * 3;
        px(2, 4 + ((0 + yOff) % 10), 2, 8, '#8dd8fa');
        px(6, 4 + ((4 + yOff) % 9), 3, 9, '#c2f0ff');
        px(11, 4 + ((2 + yOff) % 10), 2, 7, '#8dd8fa');
        px(14, 4 + ((6 + yOff) % 8), 1, 6, '#b8ecff');
        // Churning white splash foam & mist where waterfall impacts the lower river pool
        px(0, 18, 16, 3, '#a8e4ff');
        px(f === 0 ? 1 : 0, 19, 6, 3, '#eefbff');
        px(f === 0 ? 8 : 7, 19, 7, 3, '#eefbff');
        px(f === 0 ? 3 : 5, 22, 4, 2, 'rgba(238, 251, 255, 0.85)');
        px(f === 0 ? 10 : 12, 22, 3, 2, 'rgba(238, 251, 255, 0.85)');
        tex.refresh();
      }
    }
  }

  // 16x26 weathered mossy stone pillar (for Cascading Falls river & highland ruins)
  if (!scene.textures.exists('stone_pillar')) {
    const tex = scene.textures.createCanvas('stone_pillar', 16, 26);
    if (tex) {
      const ctx = tex.getContext();
      ctx.imageSmoothingEnabled = false;
      const px = (x: number, y: number, w: number, h: number, c: string) => {
        ctx.fillStyle = c;
        ctx.fillRect(x, y, w, h);
      };
      // Water ripple / base shadow
      px(2, 23, 12, 2, 'rgba(180, 235, 255, 0.55)');
      // Outer dark silhouette
      px(3, 2, 10, 22, '#23282e');
      // Stone body
      px(4, 3, 8, 20, '#6e7985');
      // Top lit cap with notch
      px(4, 3, 3, 3, '#9aa6b2');
      px(8, 3, 4, 3, '#9aa6b2');
      px(7, 3, 1, 2, '#23282e');
      // Carved stone cracks & moss
      px(5, 8, 5, 1, '#4c555e');
      px(8, 9, 2, 2, '#4c555e');
      px(5, 14, 6, 1, '#4c555e');
      px(4, 18, 8, 5, '#56606b');
      // Highlight left edge
      px(4, 6, 1, 14, '#8b98a6');
      tex.refresh();
    }
  }

  // 36x34 cozy explorer canvas camp tent (for Highland Camp in Grid 10)
  if (!scene.textures.exists('camp_tent')) {
    const tex = scene.textures.createCanvas('camp_tent', 36, 34);
    if (tex) {
      const ctx = tex.getContext();
      ctx.imageSmoothingEnabled = false;
      const px = (x: number, y: number, w: number, h: number, c: string) => {
        ctx.fillStyle = c;
        ctx.fillRect(x, y, w, h);
      };
      // Ground shadow
      px(3, 29, 30, 4, 'rgba(20, 16, 12, 0.36)');
      // Wooden ridge poles crossed at top
      px(16, 1, 4, 3, '#241812');
      px(17, 2, 2, 2, '#8c5328');
      // Tent silhouette
      for (let row = 0; row < 25; row++) {
        const halfW = Math.min(15, 2 + Math.floor(row * 0.65));
        const lx = 18 - halfW;
        const rw = halfW * 2;
        px(lx - 1, 4 + row, rw + 2, 1, '#241812');
        // Left lit canvas side
        px(lx, 4 + row, Math.floor(rw * 0.5), 1, '#f0dec0');
        // Right shaded canvas side
        px(18, 4 + row, Math.ceil(rw * 0.5), 1, '#d9c19c');
      }
      // Center seam ridge
      px(17, 4, 2, 16, '#bfa47c');
      // Side vents
      px(11, 12, 3, 5, '#241812');
      px(22, 12, 3, 5, '#241812');
      // Dark open tent doorway triangle
      for (let r = 0; r < 10; r++) {
        const hw = Math.floor(r * 0.55) + 1;
        px(18 - hw, 19 + r, hw * 2, 1, '#1a1412');
      }
      // Wooden corner stakes
      px(2, 26, 3, 4, '#241812');
      px(3, 27, 1, 2, '#9c6032');
      px(31, 26, 3, 4, '#241812');
      px(32, 27, 1, 2, '#9c6032');
      tex.refresh();
    }
  }

  // Transparent overhanging grass cliff lip for highground tiles that also border water
  const makeRimLip = (key: string, waterSide: 'none' | 'right' | 'left') => {
    if (scene.textures.exists(key)) return;
    const tex = scene.textures.createCanvas(key, 16, 16);
    if (!tex) return;
    const ctx = tex.getContext();
    ctx.imageSmoothingEnabled = false;
    const px = (x: number, y: number, w: number, h: number, c: string) => {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, w, h);
    };
    if (waterSide === 'right') {
      // Stop cleanly at the riverbank outline (x=14) and curve the corner into the bank border
      px(0, 11, 13, 1, '#afc259');
      px(0, 12, 14, 1, '#bed168');
      px(0, 13, 14, 2, '#8fa343');
      px(0, 15, 14, 1, '#4c5b22');
      // Corner bank edge cap connecting seamlessly to bank_2's vertical outline at x=14
      px(13, 12, 1, 3, '#6c7e2f');
      px(14, 12, 1, 4, '#4a2915');
    } else if (waterSide === 'left') {
      // Mirrored corner for east riverbank (water on left)
      px(3, 11, 13, 1, '#afc259');
      px(2, 12, 14, 1, '#bed168');
      px(2, 13, 14, 2, '#8fa343');
      px(2, 15, 14, 1, '#4c5b22');
      px(2, 12, 1, 3, '#6c7e2f');
      px(1, 12, 1, 4, '#4a2915');
    } else {
      px(0, 12, 16, 1, '#bed168');
      px(0, 13, 16, 2, '#8fa343');
      px(0, 15, 16, 1, '#4c5b22');
    }
    tex.refresh();
  };
  makeRimLip('highground_rim_lip', 'none');
  makeRimLip('highground_rim_lip_right', 'right');
  makeRimLip('highground_rim_lip_left', 'left');

  // 60x58 crisp 16-bit blue-tiled-roof Fishing Hut matching reference cottage style (ridge trim, plank walls, awning, fish sign)
  if (!scene.textures.exists('fishing_hut')) {
    const tex = scene.textures.createCanvas('fishing_hut', 60, 58);
    if (tex) {
      const ctx = tex.getContext();
      ctx.imageSmoothingEnabled = false;
      const px = (x: number, y: number, w: number, h: number, c: string) => {
        ctx.fillStyle = c;
        ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
      };

      const OUT = '#2e1c17';
      const TRIM = '#f2e8d5';
      const TRIM_SH = '#d1bfa1';
      const WOOD_DARK = '#593622';
      const WOOD_POST = '#75482e';
      const WOOD_HI = '#915c3c';

      // Ground contact shadow
      px(6, 52, 46, 5, 'rgba(20, 16, 12, 0.34)');
      px(8, 56, 42, 1, 'rgba(20, 16, 12, 0.14)');

      // --- CLEAN OCEAN-BLUE TILED PITCHED ROOF (x = 4..53, y = 2..27) ---
      px(4, 2, 50, 26, OUT);
      // Top ridge cap
      px(5, 3, 48, 4, '#5da8e6');
      px(5, 3, 48, 1, '#85c4f5');
      px(5, 6, 48, 1, '#336ea8');

      // Crisp tiled roof courses (y = 7..26)
      for (let row = 0; row < 5; row++) {
        const ry = 7 + row * 4;
        const isBottom = row === 4;
        px(5, ry, 48, 4, row < 2 ? '#458fd1' : row < 4 ? '#3678b8' : '#2a629c');
        px(5, ry, 48, 1, row < 2 ? '#70b5ed' : '#5299d9');
        px(5, ry + 3, 48, 1, isBottom ? '#1f4978' : '#285a8f');
        for (let tx = 5; tx < 53; tx += 4) {
          px(tx, ry, 1, 4, '#255385');
          px(tx + 1, ry + 1, 2, 1, row < 2 ? '#66ace8' : '#4a8fcf');
        }
      }

      // Small red-brown brick chimney on upper-right roof
      px(41, 3, 6, 8, OUT);
      px(42, 4, 4, 6, '#9c563f');
      px(42, 4, 2, 2, '#ba6e54');
      px(44, 7, 2, 2, '#7d402c');
      px(40, 2, 8, 2, OUT);
      px(41, 3, 6, 1, '#c47a5e');

      // --- FRONT GABLE TRIANGLE WITH PALE CREAM FASCIA TRIM (peak at x=29, y=13 -> eaves at y=28) ---
      for (let gy = 0; gy < 15; gy++) {
        const hw = 2 + Math.floor(gy * 1.55);
        const lx = Math.max(6, 29 - hw);
        const rx = Math.min(52, 29 + hw);
        const gw = rx - lx;
        px(lx - 2, 13 + gy, gw + 4, 1, OUT);
        px(lx - 1, 13 + gy, gw + 2, 1, gy < 12 ? TRIM : TRIM_SH);
        if (gw > 6) {
          px(lx + 1, 13 + gy, gw - 2, 1, OUT);
          px(lx + 2, 13 + gy, gw - 4, 1, '#f5ebdc');
        }
      }
      px(8, 27, 42, 2, OUT);
      px(9, 28, 40, 1, '#d6c7b0');

      // Small framed attic window in gable peak (x = 25..32, y = 18..25)
      px(25, 18, 8, 7, OUT);
      px(26, 19, 6, 5, WOOD_POST);
      px(27, 20, 4, 3, '#3c688a');
      px(27, 20, 2, 1, '#75b5de');

      // --- GROUND FLOOR: WARM HORIZONTAL WOODEN PLANK WALLS (x = 8..49, y = 29..54) ---
      px(8, 29, 42, 25, OUT);
      for (let ly = 30; ly < 53; ly++) {
        const rel = ly - 30;
        const sub = rel % 4;
        const plankCol =
          ly <= 31
            ? '#87512d'
            : sub === 0
              ? '#d4945d'
              : sub === 1
                ? '#c2814c'
                : sub === 2
                  ? '#b0703e'
                  : '#874f28';
        px(9, ly, 40, 1, plankCol);
        if (sub !== 3 && ly > 31) {
          const jointOff = (Math.floor(rel / 4) % 2) * 8;
          for (let jx = 16 + jointOff; jx < 45; jx += 16) {
            px(jx, ly, 1, 1, '#94592f');
          }
        }
      }
      // Corner timber posts
      px(9, 29, 3, 24, OUT);
      px(10, 30, 1, 22, WOOD_HI);
      px(46, 29, 3, 24, OUT);
      px(47, 30, 1, 22, WOOD_HI);

      // Stone plinth base trim
      px(9, 51, 40, 1, OUT);
      px(9, 52, 40, 1, '#a3abb3');

      // --- FRONT WOODEN DOOR WITH BLUE-AND-WHITE STRIPED AWNING (x = 16..27, y = 37..54) ---
      px(16, 40, 12, 14, OUT);
      px(17, 41, 10, 12, '#874c28');
      px(18, 42, 8, 11, '#9e5d35');
      px(20, 42, 1, 11, WOOD_DARK);
      px(23, 42, 1, 11, WOOD_DARK);
      // Small door window & brass handle
      px(19, 43, 6, 4, OUT);
      px(20, 44, 4, 2, '#69b8db');
      px(20, 44, 2, 1, '#a8e4fa');
      px(24, 48, 2, 2, '#f5c242');

      // Striped blue-and-cream door awning (x = 15..28, y = 35..41)
      px(15, 35, 14, 6, OUT);
      for (let ax = 16; ax < 28; ax += 2) {
        const isBlue = ((ax - 16) / 2) % 2 === 0;
        px(ax, 36, 2, 4, isBlue ? '#3b82c4' : '#f5f0e4');
        px(ax, 36, 2, 1, isBlue ? '#6cb2ed' : '#ffffff');
        px(ax, 39, 2, 1, isBlue ? '#24588c' : '#d6ccb8');
      }

      // Stone doorstep below door
      px(16, 54, 12, 3, OUT);
      px(17, 54, 10, 1, '#c4cdd4');
      px(17, 55, 10, 1, '#828b94');

      // --- RIGHT GROUND-FLOOR FRAMED WINDOW WITH SILL & FLOWERBOX (x = 32..43, y = 38..50) ---
      px(32, 38, 12, 10, OUT);
      px(33, 39, 10, 8, WOOD_POST);
      px(34, 40, 8, 6, '#58a9cc');
      px(34, 40, 8, 2, '#82cfe8');
      px(34, 40, 3, 2, '#ccf4ff');
      px(37, 40, 2, 6, WOOD_POST);
      px(34, 43, 8, 1, WOOD_POST);
      // Window sill & flowerbox
      px(31, 47, 14, 4, OUT);
      px(32, 48, 12, 2, '#7d4d30');
      px(32, 46, 12, 2, '#4d8c4a');
      px(33, 46, 10, 1, '#7bc470');
      px(34, 46, 2, 1, '#ffe36e');
      px(39, 46, 2, 1, '#f56e80');

      // --- HANGING CIRCULAR FISH SIGN ON RIGHT BRACKET (x = 50..59, y = 32..42) ---
      px(50, 32, 9, 2, OUT);
      px(50, 32, 8, 1, '#585f70'); // iron bracket bar
      px(52, 34, 1, 1, OUT);       // chain left
      px(56, 34, 1, 1, OUT);       // chain right
      px(52, 35, 5, 6, OUT);
      px(51, 36, 7, 4, OUT);
      px(52, 36, 5, 4, '#2d4766');
      // Orange-gold fish emblem inside sign
      px(53, 37, 3, 2, '#f08635');
      px(53, 37, 2, 1, '#ffc866');
      px(56, 38, 1, 1, '#c45b20');

      tex.refresh();
      tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
    }
  }

  // Night-closed Fishing Hut variant: copies fishing_hut and adds closed shutters & hanging red-wood "CLOSED" plaque on door
  if (!scene.textures.exists('fishing_hut_closed') && scene.textures.exists('fishing_hut')) {
    const srcCanvas = scene.textures.get('fishing_hut').getSourceImage() as HTMLCanvasElement;
    const tex = scene.textures.createCanvas('fishing_hut_closed', 60, 58);
    if (tex && srcCanvas) {
      const ctx = tex.getContext();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(srcCanvas, 0, 0);
      const px = (x: number, y: number, w: number, h: number, c: string) => {
        ctx.fillStyle = c;
        ctx.fillRect(x, y, w, h);
      };
      // Wooden shutter slats closed over the ground-floor window (x = 34..41, y = 40..45)
      px(34, 40, 8, 6, '#3b241e');
      px(35, 40, 2, 6, '#57362d');
      px(39, 40, 2, 6, '#57362d');
      px(37, 40, 2, 6, '#2e1c17');
      // Hanging wooden CLOSED sign plaque on the front door (x = 17..26, y = 45..50)
      px(21, 43, 2, 2, '#d4dce0');
      px(17, 45, 10, 6, '#2e1c17');
      px(18, 46, 8, 4, '#a8332a');
      px(18, 46, 8, 1, '#c9493e');
      px(19, 47, 1, 2, '#fff2d6');
      px(21, 47, 1, 2, '#fff2d6');
      px(23, 47, 1, 2, '#fff2d6');
      px(25, 47, 1, 2, '#fff2d6');
      tex.refresh();
      tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
    }
  }

  // Narrower 16x16 wooden Fishing Hut Pier textures (9px tall dock deck, distinct from wide 16px river bridge)
  const makePierTile = (key: string, variant: 'end' | 'mid' | 'bank') => {
    if (scene.textures.exists(key)) return;
    const tex = scene.textures.createCanvas(key, 16, 16);
    if (!tex) return;
    const ctx = tex.getContext();
    ctx.imageSmoothingEnabled = false;
    const px = (x: number, y: number, w: number, h: number, c: string) => {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, w, h);
    };

    const startX = variant === 'end' ? 2 : 0;
    const endX = variant === 'bank' ? 14 : 16;
    const deckW = endX - startX;

    // Water shadow / ripples beneath pier (only over water)
    if (variant !== 'bank') {
      px(startX, 13, deckW, 2, 'rgba(20, 42, 64, 0.28)');
      px(startX + 1, 14, Math.max(2, deckW - 2), 1, 'rgba(195, 240, 255, 0.55)');
    } else {
      px(startX, 13, deckW, 1, 'rgba(20, 16, 12, 0.25)');
    }

    // Timber pilings dipping down into water/ground
    const drawPiling = (pxX: number) => {
      px(pxX, 12, 3, 3, '#241812');
      px(pxX + 1, 12, 1, 2, '#6e4526');
      if (variant !== 'bank') {
        px(pxX - 1, 14, 5, 1, 'rgba(210, 245, 255, 0.7)');
      }
    };
    if (variant === 'end') {
      drawPiling(3);
      drawPiling(12);
    } else if (variant === 'mid') {
      drawPiling(6);
    } else {
      drawPiling(2);
    }

    // Narrow 9px-tall wooden dock deck (y = 4..12)
    px(startX, 4, deckW, 9, '#241812');
    // Top & bottom narrow rail beams
    px(startX, 5, deckW, 1, '#9c6738');
    px(startX, 11, deckW, 1, '#6e4526');
    // Slender vertical dock planks
    px(startX, 6, deckW, 5, '#c79258');
    for (let x = startX + 1; x < endX - 1; x += 3) {
      px(x, 6, 2, 4, '#d9a66c');
      px(x, 10, 2, 1, '#a67340');
      px(x + 2, 5, 1, 7, '#59361c'); // plank seam
      // Tiny nail dots
      px(x, 6, 1, 1, '#472a15');
      px(x, 10, 1, 1, '#472a15');
    }

    // Sturdy corner mooring posts at pier end and shoreline entry
    if (variant === 'end') {
      px(2, 2, 3, 4, '#241812');
      px(3, 3, 1, 2, '#b8824a');
      px(2, 10, 3, 4, '#241812');
      px(3, 11, 1, 2, '#b8824a');
    } else if (variant === 'bank') {
      px(12, 3, 3, 3, '#241812');
      px(13, 4, 1, 1, '#b8824a');
      px(12, 10, 3, 3, '#241812');
      px(13, 11, 1, 1, '#b8824a');
    }

    tex.refresh();
  };

  makePierTile('fishing_pier_end', 'end');
  makePierTile('fishing_pier_mid', 'mid');
  makePierTile('fishing_pier_bank', 'bank');
}

function createFishingHutInteriorTextures(scene: Phaser.Scene): void {
  // 16x16 weathered driftwood / nautical oak floorboards
  if (!scene.textures.exists('hut_floor')) {
    const tex = scene.textures.createCanvas('hut_floor', 16, 16);
    if (tex) {
      const ctx = tex.getContext();
      ctx.imageSmoothingEnabled = false;
      const px = (x: number, y: number, w: number, h: number, c: string) => {
        ctx.fillStyle = c;
        ctx.fillRect(x, y, w, h);
      };
      px(0, 0, 16, 16, '#8f6b4a');
      px(0, 0, 16, 1, '#6e4e34');
      px(0, 4, 16, 1, '#6e4e34');
      px(0, 8, 16, 1, '#6e4e34');
      px(0, 12, 16, 1, '#6e4e34');
      px(1, 1, 14, 1, '#a67f5a');
      px(1, 5, 14, 1, '#a67f5a');
      px(1, 9, 14, 1, '#a67f5a');
      px(1, 13, 14, 1, '#a67f5a');
      px(5, 1, 1, 3, '#5c3f28');
      px(12, 5, 1, 3, '#5c3f28');
      px(3, 9, 1, 3, '#5c3f28');
      px(10, 13, 1, 3, '#5c3f28');
      tex.refresh();
    }
  }

  // 16x16 nautical cabin wall (slate-blue plaster + dark timber wainscoting)
  if (!scene.textures.exists('hut_wall_top')) {
    const tex = scene.textures.createCanvas('hut_wall_top', 16, 16);
    if (tex) {
      const ctx = tex.getContext();
      ctx.imageSmoothingEnabled = false;
      const px = (x: number, y: number, w: number, h: number, c: string) => {
        ctx.fillStyle = c;
        ctx.fillRect(x, y, w, h);
      };
      px(0, 0, 16, 16, '#c7d4d9');
      px(0, 0, 16, 3, '#3b2820');
      px(0, 3, 16, 1, '#634332');
      px(0, 3, 2, 8, '#543829');
      px(14, 3, 2, 8, '#543829');
      px(0, 11, 16, 5, '#5c3d2b');
      px(0, 11, 16, 1, '#855a3f');
      px(0, 15, 16, 1, '#261710');
      tex.refresh();
    }
  }

  // 16x16 nautical cabin wall with sunlit river window
  if (!scene.textures.exists('hut_wall_window')) {
    const tex = scene.textures.createCanvas('hut_wall_window', 16, 16);
    if (tex) {
      const ctx = tex.getContext();
      ctx.imageSmoothingEnabled = false;
      const px = (x: number, y: number, w: number, h: number, c: string) => {
        ctx.fillStyle = c;
        ctx.fillRect(x, y, w, h);
      };
      px(0, 0, 16, 16, '#c7d4d9');
      px(0, 0, 16, 3, '#3b2820');
      px(0, 3, 16, 1, '#634332');
      px(0, 11, 16, 5, '#5c3d2b');
      px(0, 11, 16, 1, '#855a3f');
      px(0, 15, 16, 1, '#261710');
      // Blue-trimmed window looking out to river sky
      px(3, 4, 10, 7, '#253c59');
      px(4, 5, 8, 5, '#7ecdf2');
      px(4, 5, 3, 2, '#d4f5ff');
      px(7, 5, 2, 5, '#3b5b82');
      px(4, 7, 8, 1, '#3b5b82');
      tex.refresh();
    }
  }

  // 16x16 nautical timber border wall
  if (!scene.textures.exists('hut_wall_side')) {
    const tex = scene.textures.createCanvas('hut_wall_side', 16, 16);
    if (tex) {
      const ctx = tex.getContext();
      ctx.imageSmoothingEnabled = false;
      const px = (x: number, y: number, w: number, h: number, c: string) => {
        ctx.fillStyle = c;
        ctx.fillRect(x, y, w, h);
      };
      px(0, 0, 16, 16, '#2d3b4d');
      px(2, 2, 12, 12, '#435870');
      px(3, 3, 10, 10, '#36485c');
      px(0, 0, 16, 1, '#1a232e');
      px(0, 15, 16, 1, '#1a232e');
      tex.refresh();
    }
  }

  // 16x16 blue woven nautical doormat
  if (!scene.textures.exists('hut_doormat')) {
    const tex = scene.textures.createCanvas('hut_doormat', 16, 16);
    if (tex) {
      const ctx = tex.getContext();
      ctx.imageSmoothingEnabled = false;
      const px = (x: number, y: number, w: number, h: number, c: string) => {
        ctx.fillStyle = c;
        ctx.fillRect(x, y, w, h);
      };
      px(1, 3, 14, 10, '#1a232e');
      px(2, 4, 12, 8, '#2b548f');
      px(3, 5, 10, 6, '#3f76bf');
      px(4, 6, 8, 4, '#f5c352');
      px(5, 7, 6, 2, '#2b548f');
      tex.refresh();
    }
  }

  // 24x20 wall-mounted Fishing Rod Rack holding 3 displayed rods + reels
  if (!scene.textures.exists('hut_rod_rack')) {
    const tex = scene.textures.createCanvas('hut_rod_rack', 24, 20);
    if (tex) {
      const ctx = tex.getContext();
      ctx.imageSmoothingEnabled = false;
      const px = (x: number, y: number, w: number, h: number, c: string) => {
        ctx.fillStyle = c;
        ctx.fillRect(x, y, w, h);
      };
      // Wooden wall brackets
      px(1, 4, 22, 3, '#241812');
      px(2, 5, 20, 1, '#8c552b');
      px(1, 14, 22, 3, '#241812');
      px(2, 15, 20, 1, '#8c552b');
      // 3 upright fishing rods (Basic bamboo, Sturdy cedar, Master gold)
      const rodColors = [
        { shaft: '#d9a45b', tip: '#f5d79b', reel: '#9aa6b2' },
        { shaft: '#8f4f28', tip: '#c77a42', reel: '#70c8ff' },
        { shaft: '#e8b638', tip: '#fff08a', reel: '#ff7070' },
      ];
      rodColors.forEach((rc, i) => {
        const rx = 5 + i * 6;
        px(rx - 1, 1, 3, 18, '#241812');
        px(rx, 2, 1, 6, rc.tip);
        px(rx, 8, 1, 10, rc.shaft);
        // Reel + line loop
        px(rx + 1, 11, 2, 2, rc.reel);
        px(rx + 1, 3, 1, 5, 'rgba(220, 245, 255, 0.7)');
      });
      tex.refresh();
    }
  }

  // 20x18 wall-mounted fishing tools (net, coiled rope, red/white bobbers & mounted fish trophy)
  if (!scene.textures.exists('hut_tools_wall')) {
    const tex = scene.textures.createCanvas('hut_tools_wall', 20, 18);
    if (tex) {
      const ctx = tex.getContext();
      ctx.imageSmoothingEnabled = false;
      const px = (x: number, y: number, w: number, h: number, c: string) => {
        ctx.fillStyle = c;
        ctx.fillRect(x, y, w, h);
      };
      // Wooden plaque with mounted fish
      px(2, 2, 16, 7, '#241812');
      px(3, 3, 14, 5, '#7a4b29');
      px(5, 4, 8, 3, '#58b4e3');
      px(13, 4, 2, 3, '#3b82b5');
      px(6, 5, 2, 1, '#d9f6ff');
      // Hanging landing net on left
      px(3, 10, 5, 7, '#241812');
      px(4, 11, 3, 5, '#b8a07a');
      px(5, 12, 1, 3, '#7a6549');
      // Coiled rope & bobbers on right
      px(11, 10, 6, 6, '#241812');
      px(12, 11, 4, 4, '#d9b578');
      px(13, 12, 2, 2, '#9e7c48');
      px(10, 12, 2, 2, '#e63e3e');
      px(10, 14, 2, 1, '#ffffff');
      tex.refresh();
    }
  }

  // 48x24 Glass Display / Cashier Table (3 tiles wide!)
  if (!scene.textures.exists('hut_glass_table')) {
    const tex = scene.textures.createCanvas('hut_glass_table', 48, 24);
    if (tex) {
      const ctx = tex.getContext();
      ctx.imageSmoothingEnabled = false;
      const px = (x: number, y: number, w: number, h: number, c: string) => {
        ctx.fillStyle = c;
        ctx.fillRect(x, y, w, h);
      };
      // Ground shadow
      px(2, 21, 44, 3, 'rgba(14, 12, 10, 0.4)');
      // Outer dark wooden counter frame
      px(1, 2, 46, 20, '#241812');
      // Top wooden countertop rim
      px(2, 3, 44, 10, '#8c552b');
      px(3, 4, 42, 8, '#a86b3a');
      // Left & Center Glass Showcase Display Window (x=4..33, y=5..12)
      px(4, 5, 29, 7, '#2a4a63');
      px(5, 6, 27, 5, '#89d4f5');
      px(5, 6, 27, 2, '#bdeeff');
      // Displayed items inside glass case: lures, shiny fish, bobbers, brass compass
      px(7, 8, 5, 2, '#ff7a45'); // coral lure
      px(13, 7, 3, 3, '#e63e3e'); // red-white bobber
      px(13, 9, 3, 1, '#ffffff');
      px(19, 8, 6, 2, '#58e38a'); // green bass display
      px(27, 7, 3, 3, '#ffe066'); // golden lure
      // Diagonal glass shine reflections
      px(6, 6, 2, 1, '#ffffff');
      px(7, 7, 2, 1, '#e8fbff');
      px(21, 6, 2, 1, '#ffffff');
      px(22, 7, 2, 1, '#e8fbff');
      // Right Cashier Register / Scales section (x=35..44, y=2..11)
      px(35, 1, 9, 9, '#241812');
      px(36, 2, 7, 7, '#c78c36');
      px(37, 3, 5, 2, '#ffe680'); // brass register top
      px(37, 6, 5, 2, '#4a3520'); // coin drawer
      px(39, 6, 1, 1, '#ffe680'); // drawer knob
      // Front vertical glass showcase panel (y=13..20)
      px(2, 13, 44, 8, '#6e4020');
      px(4, 14, 29, 5, '#4682a6');
      px(5, 15, 27, 3, '#72c2e8');
      px(7, 15, 3, 1, '#d9f6ff');
      px(20, 15, 4, 1, '#d9f6ff');
      // Wooden front trim on cashier side
      px(35, 14, 9, 5, '#8c552b');
      px(36, 15, 7, 3, '#5c361b');
      px(39, 16, 1, 1, '#f5c352');
      tex.refresh();
    }
  }

  // 20x24 Friendly Angler Shopkeeper NPC ("Old Barnaby" - 4-frame idle breathing & blink animation)
  const buildAnglerFrame = (key: string, breathY: number, blink: boolean, handShift: number) => {
    if (scene.textures.exists(key)) return;
    const tex = scene.textures.createCanvas(key, 20, 24);
    if (!tex) return;
    const ctx = tex.getContext();
    ctx.imageSmoothingEnabled = false;
    const px = (x: number, y: number, w: number, h: number, c: string) => {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, w, h);
    };
    const by = breathY;
    // Blue angler captain's cap
    px(5, 1 + by, 10, 4, '#1a232e');
    px(6, 2 + by, 8, 2, '#2b5ca8');
    px(7, 2 + by, 4, 1, '#4a85d6');
    px(4, 4 + by, 12, 2, '#1d3c73'); // cap brim
    px(9, 3 + by, 2, 1, '#f5c352'); // gold anchor badge
    // Friendly furry face + white whiskers/mustache
    px(5, 6 + by, 10, 7, '#241812');
    px(6, 6 + by, 8, 6, '#c79a6b');
    px(7, 7 + by, 6, 4, '#e6c49a');
    // Warm eyes (or blink!)
    if (blink) {
      px(7, 9 + by, 2, 1, '#1a1412');
      px(11, 9 + by, 2, 1, '#1a1412');
    } else {
      px(7, 8 + by, 1, 2, '#1a1412');
      px(12, 8 + by, 1, 2, '#1a1412');
    }
    // Nose & bushy white angler mustache
    px(9, 9 + by, 2, 1, '#4a2e1a');
    px(6, 10 + by, 8, 2, '#f5f0e4');
    px(7, 11 + by, 6, 1, '#d9cfb8');
    // Yellow rain vest over blue striped sweater
    px(4, 13 + by, 12, 9 - by, '#241812');
    px(5, 13 + by, 10, 8 - by, '#e3a72f'); // warm yellow angler vest
    px(6, 14 + by, 2, 6 - by, '#f5c352');
    px(12, 14 + by, 2, 6 - by, '#f5c352');
    px(8, 13 + by, 4, 8 - by, '#3b6db0'); // blue inner shirt
    px(8, 15 + by, 4, 1, '#e8f4ff'); // nautical stripe
    px(8, 18 + by, 4, 1, '#e8f4ff');
    // Little paws resting on counter (gentle tap/idle shift)
    px(4, 18 + handShift, 2, 3, '#c79a6b');
    px(14, 18 + (1 - handShift), 2, 3, '#c79a6b');
    // Boots (planted on floor)
    px(6, 21, 3, 2, '#3b2416');
    px(11, 21, 3, 2, '#3b2416');
    tex.refresh();
  };

  buildAnglerFrame('npc_angler', 0, false, 0);
  buildAnglerFrame('npc_angler_0', 0, false, 0);
  buildAnglerFrame('npc_angler_1', 1, false, 1);
  buildAnglerFrame('npc_angler_2', 1, true, 1);
  buildAnglerFrame('npc_angler_3', 0, false, 0);

  if (!scene.anims.exists('npc_angler_idle')) {
    scene.anims.create({
      key: 'npc_angler_idle',
      frames: [
        { key: 'npc_angler_0', duration: 650 },
        { key: 'npc_angler_1', duration: 550 },
        { key: 'npc_angler_2', duration: 180 },
        { key: 'npc_angler_1', duration: 420 },
        { key: 'npc_angler_3', duration: 550 },
      ],
      repeat: -1,
    });
  }

  // 16x16 fishing tackle box & fish bucket
  if (!scene.textures.exists('hut_tackle_box')) {
    const tex = scene.textures.createCanvas('hut_tackle_box', 16, 16);
    if (tex) {
      const ctx = tex.getContext();
      ctx.imageSmoothingEnabled = false;
      const px = (x: number, y: number, w: number, h: number, c: string) => {
        ctx.fillStyle = c;
        ctx.fillRect(x, y, w, h);
      };
      px(2, 4, 12, 10, '#241812');
      px(3, 5, 10, 3, '#c94338'); // red tackle lid
      px(4, 5, 8, 1, '#e86a5f');
      px(3, 8, 10, 5, '#4c657d'); // steel box base
      px(7, 7, 2, 2, '#f5c352'); // brass latch
      px(6, 2, 4, 2, '#241812'); // handle
      px(7, 3, 2, 1, '#9aa6b2');
      tex.refresh();
    }
  }
}

/**
 * Generates red-berry variants (bush_berry_0, bush_berry_1) directly from the existing nature bush frames
 * so bushes with red berries share the exact same silhouette & foliage style!
 */
function createBerryBushTextures(scene: Phaser.Scene): void {
  const natureTex = scene.textures.get('nature');
  if (!natureTex) return;

  const variants: Array<{ key: string; frame: string; dots: Array<[number, number]> }> = [
    {
      key: 'bush_berry_0',
      frame: 'bush_0',
      dots: [
        [4, 5],
        [9, 4],
        [6, 8],
        [11, 8],
        [4, 10],
      ],
    },
    {
      key: 'bush_berry_1',
      frame: 'bush_1',
      dots: [
        [5, 4],
        [10, 5],
        [7, 7],
        [4, 9],
        [10, 10],
      ],
    },
  ];

  for (const v of variants) {
    if (scene.textures.exists(v.key)) continue;
    const f = natureTex.get(v.frame);
    if (!f || !f.source?.image) continue;
    const tex = scene.textures.createCanvas(v.key, 16, 16);
    if (!tex) continue;
    const ctx = tex.getContext();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      f.source.image as HTMLImageElement | HTMLCanvasElement,
      f.cutX,
      f.cutY,
      f.cutWidth,
      f.cutHeight,
      0,
      0,
      16,
      16,
    );
    for (const [bx, by] of v.dots) {
      ctx.fillStyle = '#78101c';
      ctx.fillRect(bx, by + 1, 2, 1);
      ctx.fillStyle = '#d92638';
      ctx.fillRect(bx, by, 2, 2);
      ctx.fillStyle = '#ff9ca6';
      ctx.fillRect(bx, by, 1, 1);
    }
    tex.refresh();
  }
}

/**
 * Generates the 72x68 crisp 16-bit pixel-art Ruined Cozy House texture ('cozy_house_ruin')
 * matching cozy_house's exact straight top-and-front footprint & architecture until repaired at the Workbench.
 * Strictly zero green moss/vines/foliage — weathered terracotta, cracked stucco, aged timber & stone rubble.
 */
function createHouseRuinTexture(scene: Phaser.Scene): void {
  if (scene.textures.exists('cozy_house_ruin')) return;
  const w = 72;
  const h = 68;
  const tex = scene.textures.createCanvas('cozy_house_ruin', w, h);
  if (!tex) return;
  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = false;
  const px = (x: number, y: number, rw: number, rh: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(rw), Math.floor(rh));
  };

  const OUT = '#2e1c17';
  const TRIM = '#cfc0a7';
  const TRIM_SH = '#ab9a7f';
  const WOOD_POST = '#593725';
  const WOOD_HI = '#704731';

  // Ground contact shadow matching cozy_house
  px(6, 62, 60, 5, 'rgba(20, 16, 12, 0.30)');
  px(9, 66, 54, 1, 'rgba(20, 16, 12, 0.12)');

  // --- WEATHERED DUSTY CORAL TILED ROOF WITH COLLAPSED ATTIC HOLE (x = 4..67, y = 2..32) ---
  px(5, 2, 62, 31, OUT);
  px(6, 3, 60, 5, '#b05b54');
  px(6, 3, 60, 1, '#c7756d');
  px(6, 7, 60, 1, '#823b36');

  for (let row = 0; row < 6; row++) {
    const ry = 8 + row * 4;
    const isBottom = row === 5;
    px(6, ry, 60, 4, row < 2 ? '#a6514b' : row < 4 ? '#94443e' : '#7d3632');
    px(6, ry, 60, 1, row < 2 ? '#bd6860' : '#ab5750');
    px(6, ry + 3, 60, 1, isBottom ? '#5c2420' : '#73302c');
    for (let tx = 6; tx < 66; tx += 4) {
      px(tx, ry, 1, 4, '#6e2d29');
      if ((tx + row * 7) % 16 !== 0) {
        px(tx + 1, ry + 1, 2, 1, row < 3 ? '#b56159' : '#9e4c46');
      } else {
        px(tx + 1, ry + 1, 2, 2, '#3b241e'); // missing tile
      }
    }
  }

  // Collapsed hole on upper-left roof slope exposing dark rafters
  px(12, 8, 13, 10, OUT);
  px(13, 9, 11, 8, '#1f1412');
  px(15, 9, 2, 8, '#6e452b');
  px(20, 9, 2, 8, '#593621');
  px(13, 13, 11, 1, '#4a2c1a');

  // Crumbled cobblestone chimney stump on upper-right roof
  px(52, 6, 8, 7, OUT);
  px(53, 7, 6, 5, '#6b6863');
  px(53, 7, 3, 2, '#9c9990');
  px(52, 5, 4, 2, OUT);
  px(53, 6, 2, 1, '#b0ada4');

  // --- WEATHERED FRONT GABLE TRIANGLE WITH CRACKED CREAM STUCCO ---
  for (let gy = 0; gy < 18; gy++) {
    const hw = 2 + Math.floor(gy * 1.65);
    const lx = Math.max(7, 36 - hw);
    const rx = Math.min(65, 36 + hw);
    const gw = rx - lx;
    px(lx - 2, 15 + gy, gw + 4, 1, OUT);
    px(lx - 1, 15 + gy, gw + 2, 1, gy < 15 ? TRIM : TRIM_SH);
    if (gw > 6) {
      px(lx + 1, 15 + gy, gw - 2, 1, OUT);
      px(lx + 2, 15 + gy, gw - 4, 1, '#d6c8b2');
    }
  }
  px(10, 32, 52, 2, OUT);
  px(11, 33, 50, 1, '#b3a38d');
  // Plaster cracks
  px(23, 26, 3, 2, '#8c775c');
  px(24, 27, 2, 2, '#573a29');
  px(45, 28, 4, 2, '#8c775c');

  // Broken dark attic window
  px(31, 21, 10, 9, OUT);
  px(32, 22, 8, 7, WOOD_POST);
  px(33, 23, 6, 5, '#1b2024');
  px(33, 23, 2, 2, '#647b8c');
  px(37, 26, 2, 2, '#485a69');

  // --- GROUND FLOOR: WEATHERED HORIZONTAL WOODEN PLANKS (x = 9..62, y = 34..63) ---
  px(9, 34, 54, 30, OUT);
  for (let ly = 35; ly < 62; ly++) {
    const rel = ly - 35;
    const sub = rel % 4;
    const plankCol =
      ly <= 36
        ? '#663e23'
        : sub === 0
          ? '#a87852'
          : sub === 1
            ? '#966946'
            : sub === 2
              ? '#855b3b'
              : '#613e24';
    px(10, ly, 52, 1, plankCol);
    if (sub !== 3 && ly > 36) {
      const jointOff = (Math.floor(rel / 4) % 2) * 10;
      for (let jx = 18 + jointOff; jx < 56; jx += 20) {
        px(jx, ly, 1, 1, '#6e4527');
      }
    }
  }
  // Splintered wood gaps
  px(15, 42, 3, 2, '#241510');
  px(34, 38, 4, 2, '#241510');
  px(53, 55, 3, 2, '#241510');

  // Weathered corner posts
  px(10, 34, 4, 29, OUT);
  px(11, 35, 2, 27, WOOD_POST);
  px(11, 35, 1, 27, WOOD_HI);
  px(58, 34, 4, 29, OUT);
  px(59, 35, 2, 27, WOOD_POST);
  px(59, 35, 1, 27, WOOD_HI);

  // Cracked stone plinth base
  px(10, 60, 52, 1, OUT);
  px(10, 61, 52, 2, '#737980');
  px(12, 61, 14, 1, '#949aa1');
  px(36, 61, 16, 1, '#8c9299');

  // --- BOARDED-UP DARK DOORWAY WITH TORN AWNING (x = 18..31, y = 41..63, exact door footprint!) ---
  px(18, 46, 14, 17, OUT);
  px(19, 47, 12, 15, '#1c120f');
  // Two nailed weathered planks across doorway
  px(17, 51, 16, 3, OUT);
  px(18, 52, 14, 1, '#ba8254');
  px(19, 52, 1, 1, '#47362e');
  px(30, 52, 1, 1, '#47362e');
  px(17, 57, 16, 3, OUT);
  px(18, 58, 14, 1, '#a36e45');
  px(19, 58, 1, 1, '#47362e');
  px(30, 58, 1, 1, '#47362e');
  // Weathered/sagging striped awning
  px(17, 41, 15, 5, OUT);
  for (let ax = 18; ax < 31; ax += 2) {
    if (ax === 26) continue; // torn gap
    const isRed = ((ax - 18) / 2) % 2 === 0;
    const drop = ax >= 24 ? 1 : 0;
    px(ax, 42 + drop, 2, 3, isRed ? '#9e4740' : '#cfc2ad');
  }
  // Cracked stone doorstep
  px(17, 63, 16, 4, OUT);
  px(18, 64, 7, 2, '#969ea6');
  px(26, 64, 6, 2, '#737a82');

  // --- SHATTERED RIGHT WINDOW (x = 40..54, y = 44..55) ---
  px(40, 44, 14, 11, OUT);
  px(41, 45, 12, 9, WOOD_POST);
  px(42, 46, 10, 7, '#1b2024');
  px(42, 46, 3, 3, '#576d7d');
  px(42, 46, 2, 1, '#829eb3');
  px(49, 50, 3, 3, '#445766');

  // --- FALLEN STONE & ROOF TILE RUBBLE (zero green!) ---
  px(5, 58, 7, 6, OUT);
  px(6, 59, 5, 4, '#7a8087');
  px(6, 59, 3, 2, '#9ea4ab');
  px(38, 61, 10, 4, OUT);
  px(39, 62, 8, 2, '#9e4f46');
  px(40, 62, 4, 1, '#c46f62');

  tex.refresh();
  tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
}

/**
 * Generates crisp 16x16 embedded dirty river stones ('glitter_stone_0..2')
 * and ground-embedded dirty pebble patches ('glitter_pebble_0..1') for Glitter Pond.
 * Sunken directly into earthy dirt & grass tufts (no floating drop shadows!).
 */
function createGlitterStoneTextures(scene: Phaser.Scene): void {
  const makeTex = (key: string, rows: string[], palette: Record<string, string>) => {
    if (scene.textures.exists(key)) return;
    const tex = scene.textures.createCanvas(key, 16, 16);
    if (!tex) return;
    const ctx = tex.getContext();
    ctx.imageSmoothingEnabled = false;
    for (let y = 0; y < rows.length; y++) {
      const line = rows[y];
      for (let x = 0; x < line.length; x++) {
        const ch = line[x];
        if (ch === '.' || !palette[ch]) continue;
        ctx.fillStyle = palette[ch];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    tex.refresh();
    tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
  };

  // Earthy, slightly dirty mossy stone palette sunk into dirt & grass
  const pal: Record<string, string> = {
    o: '#3d3126', // soft dark earthy outline
    l: '#b5b0a1', // warm sunlit stone highlight
    s: '#8f8b7d', // weathered river stone midtone
    d: '#6e6a5e', // shaded stone
    m: '#73573b', // dirty mud/earth smudge on stone & dirt collar
    u: '#59422b', // deep damp soil / embedded crevice
    e: '#8c6d4c', // lighter dry dirt rim
    g: '#5c913e', // grass blade hugging stone base
    h: '#7eb553', // bright grass tip
    v: '#6b8744', // mossy fleck on stone
  };

  // Variant 0: Wide low-slung river cobble half-buried in dirt & grass
  makeTex('glitter_stone_0', [
    '................',
    '................',
    '................',
    '....oooooo......',
    '..oolllsssoo....',
    '.olllssssssso...',
    '.olssvvssddsoo..',
    '.osssmmssdddso..',
    '.odmmmmmddmmuo..',
    'eummdmmmdmmmug..',
    'gemugmuggmgghe..',
    '.gheeemmmmmhg...',
    '..ee.ggeeegg....',
    '................',
    '................',
    '................',
  ], pal);

  // Variant 1: Twin nestled dirty stones embedded in soil & grass tufts
  makeTex('glitter_stone_1', [
    '................',
    '................',
    '................',
    '.....ooooo......',
    '....olllsso.....',
    '...olsssvsso....',
    '.ooosssddmdoo...',
    'ollssdmddmmsoo..',
    'olssmmmmmmdsuo..',
    'gmumddgmmmdmge..',
    '.heummgmmmmhge..',
    '..egemmmgghhe...',
    '...g..ee..g.....',
    '................',
    '................',
    '................',
  ], pal);

  // Variant 2: Rounded mossy river rock sunken deep into dirt & grass
  makeTex('glitter_stone_2', [
    '................',
    '................',
    '................',
    '................',
    '...oooooooo.....',
    '..ollllsssso....',
    '.ollssvvsssdo...',
    '.ossssmmsdddo...',
    '.odmmmmddddmuo..',
    'eummdmmmmmmdmg..',
    'ghemugmmmmgghe..',
    '.egggemmmghee...',
    '...ee....gg.....',
    '................',
    '................',
    '................',
  ], pal);

  // Embedded ground pebbles (baked right into the terrain around Glitter Pond)
  makeTex('glitter_pebble_0', [
    '................',
    '................',
    '................',
    '................',
    '................',
    '.....oooo.......',
    '....ollssso.....',
    '....osmmddo.....',
    '...eummmmge.....',
    '....ggheeg..oo..',
    '...........olso.',
    '..........eumge.',
    '...........gh...',
    '................',
    '................',
    '................',
  ], pal);

  makeTex('glitter_pebble_1', [
    '................',
    '................',
    '................',
    '................',
    '..ooo...........',
    '.ollso..........',
    '.ommdo....oooo..',
    'eummge...olssso.',
    '.ghee....osmmmo.',
    '........eummmge.',
    '.........ghgee..',
    '................',
    '................',
    '................',
    '................',
    '................',
  ], pal);
}

/**
 * Generates a large broken, half-sunken Ship texture ('sunken_ship', 76x56)
 * resting tilted in the deep southern sea!
 */
function createSunkenShipTexture(scene: Phaser.Scene): void {
  if (scene.textures.exists('sunken_ship')) return;
  const w = 76;
  const h = 56;
  const tex = scene.textures.createCanvas('sunken_ship', w, h);
  if (!tex) return;
  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = false;
  const px = (x: number, y: number, rw: number, rh: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, rw, rh);
  };

  // Deep underwater hull shadow beneath the sinking ship
  px(10, 38, 56, 12, 'rgba(14, 48, 84, 0.45)');
  px(16, 46, 44, 6, 'rgba(14, 48, 84, 0.30)');

  // Tilted broken main mast (leaning right as the bow sinks)
  for (let i = 0; i < 28; i++) {
    const mx = 34 + Math.floor(i * 0.25);
    const my = 6 + i;
    px(mx - 1, my, 4, 1, '#241812');
    px(mx, my, 2, 1, i % 3 === 0 ? '#784826' : '#945b32');
  }
  // Broken crow's nest / crossbar
  px(24, 12, 22, 3, '#241812');
  px(25, 13, 20, 1, '#8c552e');

  // Tattered cream/weathered sail hanging from the broken mast
  for (let row = 0; row < 16; row++) {
    const sx = 24 + Math.floor(row * 0.25);
    const sw = 18 - (row > 10 ? (row - 10) * 2 : 0) + (row % 3 === 0 ? 1 : 0);
    px(sx - 1, 14 + row, sw + 2, 1, '#241812');
    px(sx, 14 + row, sw, 1, row % 4 === 0 ? '#d9cbb0' : '#f0e6d2');
  }
  // Rip/tear hole in the sail
  px(31, 19, 4, 4, '#241812');
  px(32, 20, 2, 2, 'rgba(0,0,0,0)');
  ctx.clearRect(32, 20, 2, 2);

  // Secondary snapped rear mast stump (left stern)
  px(18, 18, 4, 14, '#241812');
  px(19, 19, 2, 12, '#754422');

  // Tilted broken wooden ship hull (stern high on left, bow sinking into water on right)
  for (let row = 0; row < 18; row++) {
    const tiltShift = Math.floor(row * 0.8);
    const lx = Math.max(8, 12 + Math.floor(row * 0.45));
    const rx = Math.min(68, 62 + Math.floor(row * 0.35));
    const y = 26 + row;
    // Clip the sinking right bow diagonally into the sea
    const waterClip = y > 38 ? rx - (y - 38) * 3 : rx;
    const hw = Math.max(0, waterClip - lx);
    if (hw <= 4) continue;
    px(lx - 1, y, hw + 2, 1, '#241812');
    const plankCol =
      row < 3
        ? '#a86939'
        : row % 3 === 0
          ? '#5e3418'
          : row % 3 === 1
            ? '#854e27'
            : '#734220';
    px(lx, y, hw, 1, plankCol);
    // Vertical hull rib shading
    if (row >= 3 && row % 3 !== 0) {
      for (let gx = lx + 6; gx < lx + hw - 3; gx += 9) {
        px(gx + (tiltShift % 2), y, 1, 1, '#4a2610');
      }
    }
  }

  // Raised stern cabin structure on left side (x=10..26, y=20..30)
  px(10, 20, 17, 10, '#241812');
  px(11, 21, 15, 8, '#8f552b');
  px(11, 21, 15, 2, '#b87642');
  // Small dark porthole windows on stern cabin
  px(14, 24, 3, 3, '#1e2c3a');
  px(15, 25, 1, 1, '#6ba4c9');
  px(20, 24, 3, 3, '#1e2c3a');
  px(21, 25, 1, 1, '#6ba4c9');

  // Jagged crack/hole in mid-hull
  px(38, 30, 6, 7, '#1a110b');
  px(40, 32, 3, 4, '#2c1e14');

  // White ocean foam & swirling waves lapping around the half-sunken hull waterline
  const foamBands: Array<[number, number, number]> = [
    [12, 41, 16],
    [30, 42, 20],
    [52, 40, 14],
    [20, 44, 18],
    [42, 44, 16],
    [58, 43, 10],
  ];
  for (const [fx, fy, fw] of foamBands) {
    px(fx, fy, fw, 2, '#9ce6ff');
    px(fx + 2, fy, Math.max(2, fw - 4), 1, '#e8fbff');
  }

  // Seaweed draped on hull
  px(26, 36, 3, 5, '#3b7346');
  px(48, 35, 3, 6, '#3b7346');

  tex.refresh();
}

function createFallWindsTextures(scene: Phaser.Scene): void {
  // Crisp pixel-art wind streak & curling gust sprites for Fall Winds weather
  if (!scene.textures.exists('wind_gust_0')) {
    const tex = scene.textures.createCanvas('wind_gust_0', 40, 12);
    if (tex) {
      const ctx = tex.getContext();
      ctx.imageSmoothingEnabled = false;
      const px = (x: number, y: number, w: number, h: number, c: string) => {
        ctx.fillStyle = c;
        ctx.fillRect(x, y, w, h);
      };
      // Long streamlined pixel wind ribbon with curling tail
      px(0, 6, 6, 1, 'rgba(255, 248, 232, 0.45)');
      px(6, 5, 12, 2, 'rgba(255, 248, 232, 0.78)');
      px(18, 4, 14, 2, 'rgba(255, 252, 240, 0.92)');
      px(30, 3, 6, 1, 'rgba(255, 252, 240, 0.85)');
      px(35, 2, 3, 1, 'rgba(255, 248, 232, 0.7)');
      px(37, 3, 2, 2, 'rgba(255, 248, 232, 0.65)');
      px(35, 5, 2, 1, 'rgba(255, 248, 232, 0.5)');
      // Secondary lower wispy line
      px(8, 9, 14, 1, 'rgba(255, 240, 210, 0.55)');
      px(22, 8, 8, 1, 'rgba(255, 240, 210, 0.4)');
      tex.refresh();
    }
  }

  if (!scene.textures.exists('wind_gust_1')) {
    const tex = scene.textures.createCanvas('wind_gust_1', 32, 10);
    if (tex) {
      const ctx = tex.getContext();
      ctx.imageSmoothingEnabled = false;
      const px = (x: number, y: number, w: number, h: number, c: string) => {
        ctx.fillStyle = c;
        ctx.fillRect(x, y, w, h);
      };
      px(0, 5, 10, 1, 'rgba(255, 246, 224, 0.5)');
      px(10, 4, 14, 2, 'rgba(255, 252, 240, 0.85)');
      px(24, 3, 5, 1, 'rgba(255, 246, 224, 0.65)');
      px(4, 7, 12, 1, 'rgba(255, 236, 196, 0.45)');
      tex.refresh();
    }
  }
}

function createBeachAndRippleTextures(scene: Phaser.Scene): void {
  // 1. Warm Golden Beach Sand Tiles (16x16 x 3 subtle variants)
  const makeSand = (key: string, variant: number) => {
    if (scene.textures.exists(key)) return;
    const tex = scene.textures.createCanvas(key, 16, 16);
    if (!tex) return;
    const ctx = tex.getContext();
    ctx.imageSmoothingEnabled = false;
    const px = (x: number, y: number, w: number, h: number, c: string) => {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, w, h);
    };
    px(0, 0, 16, 16, '#f2d38a');
    // Soft wind-swept sand ripples
    px(1, 3, 6, 1, '#fae3a8');
    px(9, 10, 6, 1, '#fae3a8');
    px(3, 13, 5, 1, '#e3be71');
    px(10, 4, 4, 1, '#e3be71');
    // Subtle warm sand grains
    px(4, 6, 1, 1, '#d4aa5b');
    px(12, 13, 1, 1, '#d4aa5b');
    px(7, 2, 1, 1, '#fff0c4');
    if (variant === 1) {
      // Tiny coral seashell & sunlit speckle
      px(6, 8, 3, 2, '#f5a69d');
      px(7, 8, 1, 1, '#ffe4e0');
      px(13, 2, 2, 1, '#e3be71');
    } else if (variant === 2) {
      // Tiny pale starfish / pebbles
      px(10, 7, 2, 1, '#d9b066');
      px(2, 11, 2, 1, '#fff0c4');
      px(4, 4, 1, 1, '#c99c4e');
      px(11, 12, 1, 1, '#fff0c4');
    }
    tex.refresh();
  };
  makeSand('sand_0', 0);
  makeSand('sand_1', 1);
  makeSand('sand_2', 2);

  // 2. Sparkling Sea Tiles (deep & shallow turquoise)
  if (!scene.textures.exists('sea_deep')) {
    const tex = scene.textures.createCanvas('sea_deep', 16, 16);
    if (tex) {
      const ctx = tex.getContext();
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = '#2482b5';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#1f74a3';
      ctx.fillRect(2, 5, 5, 1);
      ctx.fillRect(9, 12, 5, 1);
      ctx.fillStyle = '#3399cc';
      ctx.fillRect(3, 4, 4, 1);
      ctx.fillRect(10, 11, 4, 1);
      tex.refresh();
    }
  }
  if (!scene.textures.exists('sea_shallow')) {
    const tex = scene.textures.createCanvas('sea_shallow', 16, 16);
    if (tex) {
      const ctx = tex.getContext();
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = '#3ba8cf';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#52bfe0';
      ctx.fillRect(1, 3, 6, 1);
      ctx.fillRect(8, 10, 6, 1);
      ctx.fillStyle = '#2d93bd';
      ctx.fillRect(4, 13, 5, 1);
      tex.refresh();
    }
  }

  // 3. Animated Shoreline Wave Foam (3 frames, 16x16)
  for (let f = 0; f < 3; f++) {
    const key = `sea_wave_${f}`;
    if (!scene.textures.exists(key)) {
      const tex = scene.textures.createCanvas(key, 16, 16);
      if (tex) {
        const ctx = tex.getContext();
        ctx.imageSmoothingEnabled = false;
        const px = (x: number, y: number, w: number, h: number, c: string) => {
          ctx.fillStyle = c;
          ctx.fillRect(x, y, w, h);
        };
        const shiftY = f === 0 ? 0 : f === 1 ? 2 : 1;
        const shiftX = f === 0 ? 0 : f === 1 ? 1 : -1;
        // Soft turquoise wash band
        px(0, 2 + shiftY, 16, 4, 'rgba(130, 224, 247, 0.55)');
        // Crisp scalloped white pixel surf foam
        px(1 + shiftX, 2 + shiftY, 5, 2, 'rgba(242, 252, 255, 0.92)');
        px(8 + shiftX, 3 + shiftY, 6, 2, 'rgba(242, 252, 255, 0.92)');
        px(4 + shiftX, 1 + shiftY, 3, 1, 'rgba(255, 255, 255, 0.95)');
        px(11 + shiftX, 2 + shiftY, 3, 1, 'rgba(255, 255, 255, 0.95)');
        // Secondary trailing ripple line
        px(2, 8 + shiftY, 4, 1, 'rgba(205, 245, 255, 0.7)');
        px(10, 9 + shiftY, 5, 1, 'rgba(205, 245, 255, 0.7)');
        tex.refresh();
      }
    }
  }

  // 4. Gentle Open-Sea Wave Glint (2 frames, 16x16)
  for (let f = 0; f < 2; f++) {
    const key = `sea_sparkle_${f}`;
    if (!scene.textures.exists(key)) {
      const tex = scene.textures.createCanvas(key, 16, 16);
      if (tex) {
        const ctx = tex.getContext();
        ctx.imageSmoothingEnabled = false;
        ctx.fillStyle = f === 0 ? 'rgba(210, 246, 255, 0.75)' : 'rgba(170, 232, 255, 0.5)';
        ctx.fillRect(f === 0 ? 3 : 5, 6, 6, 1);
        ctx.fillRect(f === 0 ? 5 : 6, 5, 2, 1);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.fillRect(f === 0 ? 10 : 8, 11, 4, 1);
        tex.refresh();
      }
    }
  }

  // 5. Tropical Beach Palm Trees (40x40, 2 slight lean variants — wide canvas prevents frond clipping)
  for (let v = 0; v < 2; v++) {
    const key = `tree_palm_${v}`;
    if (!scene.textures.exists(key)) {
      const tex = scene.textures.createCanvas(key, 40, 40);
      if (tex) {
        const ctx = tex.getContext();
        ctx.imageSmoothingEnabled = false;
        const px = (x: number, y: number, w: number, h: number, c: string) => {
          ctx.fillStyle = c;
          ctx.fillRect(x, y, w, h);
        };
        const dir = v === 0 ? 1 : -1;
        // Warm sandy shadow at trunk base
        px(13, 35, 14, 4, 'rgba(84, 58, 28, 0.34)');

        // Gently curved segmented palm trunk
        const trunkPts = [
          [19, 36], [19, 33], [19 + dir, 30], [19 + dir, 27],
          [20 + dir, 24], [20 + dir * 2, 21], [20 + dir * 2, 18], [19 + dir * 2, 15],
        ];
        trunkPts.forEach(([tx, ty], i) => {
          px(tx - 1, ty, 5, 3, '#2b1b12');
          px(tx, ty, 3, 3, i % 2 === 0 ? '#a87444' : '#8f5d32');
          px(tx, ty, 1, 2, '#c7935e');
        });

        const cx = 20 + dir * 2;
        const cy = 14;
        // Coconuts nestled under the fronds
        px(cx - 2, cy, 3, 3, '#2b1b12');
        px(cx - 1, cy + 1, 2, 2, '#6e4220');
        px(cx + 1, cy + 1, 3, 3, '#2b1b12');
        px(cx + 2, cy + 2, 2, 2, '#7d4d26');

        // Lush arching palm fronds (left, right, up-left, up-right, center top)
        const drawFrond = (pts: Array<[number, number, number, number]>) => {
          for (const [fx, fy, fw, fh] of pts) {
            px(fx - 1, fy - 1, fw + 2, fh + 2, '#1c3318');
          }
          for (const [fx, fy, fw, fh] of pts) {
            px(fx, fy, fw, fh, '#3d8f3b');
          }
          for (const [fx, fy, fw] of pts) {
            px(fx, fy, fw, 1, '#6ec458');
          }
        };

        // Left sweeping frond
        drawFrond([[cx - 6, cy - 2, 6, 3], [cx - 11, cy, 6, 3], [cx - 14, cy + 3, 4, 3]]);
        // Right sweeping frond
        drawFrond([[cx + 2, cy - 2, 6, 3], [cx + 7, cy, 6, 3], [cx + 11, cy + 3, 4, 3]]);
        // Upper-left arching frond
        drawFrond([[cx - 5, cy - 5, 6, 3], [cx - 10, cy - 6, 6, 3], [cx - 13, cy - 4, 4, 2]]);
        // Upper-right arching frond
        drawFrond([[cx + 1, cy - 5, 6, 3], [cx + 6, cy - 6, 6, 3], [cx + 10, cy - 4, 4, 2]]);
        // Crown center tuft
        drawFrond([[cx - 2, cy - 8, 5, 4], [cx - 1, cy - 10, 3, 2]]);
        // Bright sunlit crown highlight
        px(cx - 1, cy - 7, 3, 1, '#9be874');

        tex.refresh();
      }
    }
  }

  // 6. Fishing Float Animated Water Ripple Rings (24x14, 3 crisp pixel-art expanding stages)
  const drawRippleFrame = (key: string, rx: number, ry: number, alpha: number) => {
    if (scene.textures.exists(key)) return;
    const tex = scene.textures.createCanvas(key, 24, 14);
    if (!tex) return;
    const ctx = tex.getContext();
    ctx.imageSmoothingEnabled = false;
    const cx = 12;
    const cy = 7;
    const steps = 40;
    for (let i = 0; i < steps; i++) {
      const ang = (i / steps) * Math.PI * 2;
      const x = Math.round(cx + Math.cos(ang) * rx);
      const y = Math.round(cy + Math.sin(ang) * ry);
      ctx.fillStyle = `rgba(224, 250, 255, ${alpha})`;
      ctx.fillRect(x, y, 1, 1);
      if (Math.sin(ang) > 0.25) {
        ctx.fillStyle = `rgba(130, 218, 245, ${alpha * 0.65})`;
        ctx.fillRect(x, y + 1, 1, 1);
      }
    }
    tex.refresh();
  };
  drawRippleFrame('water_ripple_0', 3.5, 1.8, 0.95);
  drawRippleFrame('water_ripple_1', 6.8, 3.4, 0.72);
  drawRippleFrame('water_ripple_2', 10.2, 5.0, 0.42);

  // 16x16 Pixel-Art Emblem Medallions (Common / Rare / Epic / Legendary)
  const makeEmblemIcon = (
    key: string,
    rimDark: string,
    rimMain: string,
    rimHi: string,
    bg: string,
    glyphColor: string,
    glyphHi: string,
    glyphRows: string[],
  ) => {
    const base = [
      '....oooooooo....',
      '..ooHHHHHHHHoo..',
      '.oHHMMMMMMMMHDo.',
      '.oHMbbbbbbbbMDo.',
      'oHMbbbbbbbbbbMDo',
      'oHMbbbbbbbbbbMDo',
      'oHMbbbbbbbbbbMDo',
      'oHMbbbbbbbbbbMDo',
      'oHMbbbbbbbbbbMDo',
      'oHMbbbbbbbbbbMDo',
      'oHMbbbbbbbbbbMDo',
      'oHDbbbbbbbbbbDDo',
      '.oDMbbbbbbbbDDo.',
      '.oDDMMMMMMMMDDo.',
      '..ooDDDDDDDDoo..',
      '....oooooooo....',
    ].map((r) => r.split(''));
    for (let gy = 0; gy < glyphRows.length && gy < 8; gy++) {
      for (let gx = 0; gx < glyphRows[gy].length && gx < 8; gx++) {
        const ch = glyphRows[gy][gx];
        if (ch !== '.') {
          base[4 + gy][4 + gx] = ch;
        }
      }
    }
    createPixelTexture(scene, key, 16, 16, base.map((r) => r.join('')), {
      o: '#3d2210',
      D: rimDark,
      M: rimMain,
      H: rimHi,
      b: bg,
      G: glyphColor,
      W: glyphHi,
    });
  };

  // Common (silver/stone rim)
  makeEmblemIcon('emblem_fast_runner', '#6d7582', '#adb6c4', '#eef3fa', '#3c4554', '#7de8ff', '#ffffff', [
    '....WW..',
    '...WGG..',
    '..WGGG..',
    '.WGGGGW.',
    '...GGW..',
    '..GGW...',
    '.GGW....',
    '.WW.....',
  ]);
  makeEmblemIcon('emblem_iron_stomach', '#6d7582', '#adb6c4', '#eef3fa', '#4a372b', '#e8a258', '#fff0c2', [
    '..WWWW..',
    '.WGGGGW.',
    'WGGWWGGW',
    'WGGGGGGW',
    'WGGGGGGW',
    '.WGGGGW.',
    '..WGGW..',
    '...WW...',
  ]);
  makeEmblemIcon('emblem_timber_striker', '#6d7582', '#adb6c4', '#eef3fa', '#3c4a30', '#d99043', '#ffe5a8', [
    '.....WW.',
    '....WGGW',
    '...WGGGW',
    '..WWGGW.',
    '.WG.WW..',
    'WG......',
    'W.......',
    '........',
  ]);

  // Rare (sapphire blue rim)
  makeEmblemIcon('emblem_keen_angler', '#1e4d8c', '#3b8ef0', '#9cd4ff', '#1b3554', '#7de8ff', '#ffffff', [
    '....WW..',
    '....WG..',
    '....WG..',
    '....WG..',
    '.W..WG..',
    '.WG.WG..',
    '..WGGW..',
    '...WW...',
  ]);
  makeEmblemIcon('emblem_sunlit_ward', '#1e4d8c', '#3b8ef0', '#9cd4ff', '#2a2b52', '#ffd24d', '#fff8d6', [
    '...WW...',
    '.W.GG.W.',
    '..WGGW..',
    'WWGGGGWW',
    'WWGGGGWW',
    '..WGGW..',
    '.W.GG.W.',
    '...WW...',
  ]);

  // Epic (amethyst purple rim)
  makeEmblemIcon('emblem_berserk_wand', '#58248c', '#9b4de0', '#e0b3ff', '#2e1a42', '#ff6e7f', '#ffe0e8', [
    '.....WW.',
    '....WGGW',
    '...WGGW.',
    '..WGGW..',
    '.WGGW...',
    'WGGW....',
    '.WW..W..',
    '....W.W.',
  ]);
  makeEmblemIcon('emblem_vital_bloom', '#58248c', '#9b4de0', '#e0b3ff', '#233d2e', '#78e082', '#e8ffe8', [
    '...WW...',
    '..WGGW..',
    '.WGGGGW.',
    'WGGWWGGW',
    '.WGGGGW.',
    '..WGGW..',
    '...GG...',
    '..WGGW..',
  ]);

  // Legendary (radiant gold rim)
  makeEmblemIcon('emblem_golden_fortune', '#8c5a0a', '#e0a214', '#fff0a6', '#4a2c0c', '#ffd24d', '#ffffff', [
    '...WW...',
    '...WW...',
    '..WGGW..',
    'WWGGGGWW',
    'WWGGGGWW',
    '..WGGW..',
    '...WW...',
    '...WW...',
  ]);
}

/**
 * Generates a data URL for an item icon or character preview so the HTML UI displays exact pixel sprites!
 */
export function extractIconDataUrl(
  scene: Phaser.Scene,
  textureKey: string,
  frameName?: string | number,
  trimTransparent = false,
): string {
  const tex = scene.textures.get(textureKey);
  if (!tex) return '';
  const frame = frameName !== undefined ? tex.get(frameName) : tex.get('__BASE');
  if (!frame || !frame.source?.image) return '';
  const canvas = document.createElement('canvas');
  canvas.width = frame.cutWidth;
  canvas.height = frame.cutHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    frame.source.image as HTMLImageElement | HTMLCanvasElement,
    frame.cutX,
    frame.cutY,
    frame.cutWidth,
    frame.cutHeight,
    0,
    0,
    frame.cutWidth,
    frame.cutHeight,
  );
  if (trimTransparent && canvas.width > 2 && canvas.height > 2) {
    try {
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imgData.data;
      let minX = canvas.width;
      let minY = canvas.height;
      let maxX = -1;
      let maxY = -1;
      for (let y = 0; y < canvas.height; y++) {
        for (let x = 0; x < canvas.width; x++) {
          if (data[(y * canvas.width + x) * 4 + 3] > 16) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
      if (maxX >= minX && maxY >= minY) {
        const pad = 1;
        const cw = maxX - minX + 1;
        const ch = maxY - minY + 1;
        const side = Math.max(cw, ch) + pad * 2;
        const out = document.createElement('canvas');
        out.width = side;
        out.height = side;
        const octx = out.getContext('2d');
        if (octx) {
          octx.imageSmoothingEnabled = false;
          const dx = Math.floor((side - cw) / 2);
          const dy = Math.floor((side - ch) / 2);
          octx.drawImage(canvas, minX, minY, cw, ch, dx, dy, cw, ch);
          return out.toDataURL();
        }
      }
    } catch {
      // Fallback to untrimmed canvas
    }
  }
  return canvas.toDataURL();
}

/**
 * Extracts a sequence of animation frames from a sprite sheet using ONE shared union bounding box
 * anchored at the bottom, so multi-frame UI previews play the exact original pixel animation
 * without per-frame stretching or vertical jitter.
 */
export function extractSharedTrimmedFrames(
  scene: Phaser.Scene,
  textureKey: string,
  frameNames: Array<string | number>,
): string[] {
  const tex = scene.textures.get(textureKey);
  if (!tex || frameNames.length === 0) return [];

  const canvases: HTMLCanvasElement[] = [];
  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = -1;
  let maxY = -1;

  for (const fname of frameNames) {
    const frame = tex.get(fname);
    if (!frame || !frame.source?.image) continue;
    const c = document.createElement('canvas');
    c.width = frame.cutWidth;
    c.height = frame.cutHeight;
    const ctx = c.getContext('2d');
    if (!ctx) continue;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      frame.source.image as HTMLImageElement | HTMLCanvasElement,
      frame.cutX,
      frame.cutY,
      frame.cutWidth,
      frame.cutHeight,
      0,
      0,
      frame.cutWidth,
      frame.cutHeight,
    );
    canvases.push(c);
    try {
      const data = ctx.getImageData(0, 0, c.width, c.height).data;
      for (let y = 0; y < c.height; y++) {
        for (let x = 0; x < c.width; x++) {
          if (data[(y * c.width + x) * 4 + 3] > 16) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
    } catch {
      // Fallback if getImageData fails
    }
  }

  if (canvases.length === 0) return [];
  if (maxX < minX || maxY < minY) {
    return canvases.map((c) => c.toDataURL());
  }

  const pad = 1;
  const cw = maxX - minX + 1;
  const ch = maxY - minY + 1;
  const side = Math.max(cw, ch) + pad * 2;
  const dx = Math.floor((side - cw) / 2);
  const dy = side - pad - ch; // bottom-aligned so feet stay planted identically to in-game animation!

  return canvases.map((c) => {
    const out = document.createElement('canvas');
    out.width = side;
    out.height = side;
    const octx = out.getContext('2d');
    if (octx) {
      octx.imageSmoothingEnabled = false;
      octx.drawImage(c, minX, minY, cw, ch, dx, dy, cw, ch);
      return out.toDataURL();
    }
    return c.toDataURL();
  });
}

/**
 * Generates 4-direction animated 16-bit chibi pixel art textures & animations for Kai (Traveler NPC),
 * matching the player rabbit's cute chibi proportions and warm dark-outlined 16-bit pixel art style:
 * - Wide conical woven straw hat (caping) in lacquered charcoal-black & gilded gold
 * - Cozy black traveling jacket with gold buttons, scarf & swinging sleeves
 * - Handcrafted saddle-leather expedition backpack with cream bedroll & brass buckles
 */
function createTravelerTextures(scene: Phaser.Scene): void {
  // Uploaded Kai spritesheets (32x32 frames):
  // - kai_idle & kai_walk: 5 cols x 4 rows (Row 0=up, Row 1=down, Row 2=left, Row 3=right)
  // - kai_arrival: 8 cols x 1 row horizontal strip (0..7)
  for (const key of ['kai_idle', 'kai_walk', 'kai_arrival']) {
    if (scene.textures.exists(key)) {
      scene.textures.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST);
    }
  }

  const rowByDir: Record<'up' | 'down' | 'left' | 'right', number> = {
    up: 0,
    down: 1,
    left: 2,
    right: 3,
  };
  const cols = 5;

  for (const dir of ['up', 'down', 'left', 'right'] as const) {
    const start = rowByDir[dir] * cols;
    if (!scene.anims.exists(`traveler_walk_${dir}`)) {
      scene.anims.create({
        key: `traveler_walk_${dir}`,
        frames: scene.anims.generateFrameNumbers('kai_walk', {
          start,
          end: start + cols - 1,
        }),
        frameRate: 8,
        repeat: -1,
      });
    }
    if (!scene.anims.exists(`traveler_idle_${dir}`)) {
      scene.anims.create({
        key: `traveler_idle_${dir}`,
        frames: scene.anims.generateFrameNumbers('kai_idle', {
          start,
          end: start + cols - 1,
        }),
        frameRate: 5,
        repeat: -1,
      });
    }
  }

  if (!scene.anims.exists('traveler_arrival')) {
    scene.anims.create({
      key: 'traveler_arrival',
      frames: scene.anims.generateFrameNumbers('kai_arrival', {
        start: 0,
        end: 7,
      }),
      frameRate: 6,
      repeat: 0,
    });
  }
}

function createRobuTextures(scene: Phaser.Scene): void {
  // Processed Robu spritesheets (crisp 16x16-style pixel art matching player height):
  // - robu_idle & robu_walk: 5 cols x 4 rows of 32x32 (Row 0=up, Row 1=down, Row 2=left, Row 3=right)
  // - robu_fish: 5 cols x 2 rows of 48x32 (10 frames, flipped horizontally to face LEFT)
  for (const key of ['robu_idle', 'robu_walk', 'robu_fish']) {
    if (scene.textures.exists(key)) {
      scene.textures.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST);
    }
  }

  const rowByDir: Record<'up' | 'down' | 'left' | 'right', number> = {
    up: 0,
    down: 1,
    left: 2,
    right: 3,
  };
  const cols = 5;

  for (const dir of ['up', 'down', 'left', 'right'] as const) {
    const start = rowByDir[dir] * cols;
    if (!scene.anims.exists(`robu_walk_${dir}`)) {
      scene.anims.create({
        key: `robu_walk_${dir}`,
        frames: scene.anims.generateFrameNumbers('robu_walk', {
          start,
          end: start + cols - 1,
        }),
        frameRate: 8,
        repeat: -1,
      });
    }
    if (!scene.anims.exists(`robu_idle_${dir}`)) {
      scene.anims.create({
        key: `robu_idle_${dir}`,
        frames: scene.anims.generateFrameNumbers('robu_idle', {
          start,
          end: start + cols - 1,
        }),
        frameRate: 5,
        repeat: -1,
      });
    }
  }

  if (!scene.anims.exists('robu_fish')) {
    scene.anims.create({
      key: 'robu_fish',
      frames: scene.anims.generateFrameNumbers('robu_fish', {
        start: 0,
        end: 9,
      }),
      frameRate: 5,
      repeat: -1,
    });
  }

  if (!scene.anims.exists('robu_fish_cast')) {
    scene.anims.create({
      key: 'robu_fish_cast',
      frames: scene.anims.generateFrameNumbers('robu_fish', {
        start: 0,
        end: 2,
      }),
      frameRate: 6,
      repeat: 0,
    });
  }

  if (!scene.anims.exists('robu_fish_wait')) {
    scene.anims.create({
      key: 'robu_fish_wait',
      frames: scene.anims.generateFrameNumbers('robu_fish', {
        start: 3,
        end: 4,
      }),
      frameRate: 2.2,
      repeat: -1,
    });
  }

  if (!scene.anims.exists('robu_fish_catch')) {
    scene.anims.create({
      key: 'robu_fish_catch',
      frames: scene.anims.generateFrameNumbers('robu_fish', {
        start: 5,
        end: 9,
      }),
      frameRate: 5,
      repeat: 0,
    });
  }
}
