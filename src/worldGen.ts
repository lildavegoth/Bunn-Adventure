import type { CropType } from './types';

export const TILE_SIZE = 16;
// 9 grids of land arranged in a 3x3 layout (each region = 18 x 14 tiles)
export const GRID_COLS = 3;
export const GRID_ROWS = 3;
export const REGION_W = 18;
export const REGION_H = 14;
export const MAP_W = GRID_COLS * REGION_W; // 54
export const MAP_H = GRID_ROWS * REGION_H; // 42

export const NORTH_GRID_COLS = 3;
export const NORTH_GRID_ROWS = 2;
export const NORTH_MAP_W = NORTH_GRID_COLS * REGION_W; // 54
export const NORTH_MAP_H = NORTH_GRID_ROWS * REGION_H; // 28

export const SOUTH_GRID_COLS = 3;
export const SOUTH_GRID_ROWS = 3;
export const SOUTH_MAP_W = SOUTH_GRID_COLS * REGION_W; // 54
export const SOUTH_MAP_H = SOUTH_GRID_ROWS * REGION_H; // 42

export const GLITTER_GRID_COLS = 3;
export const GLITTER_GRID_ROWS = 1;
export const GLITTER_MAP_W = GLITTER_GRID_COLS * REGION_W; // 54
export const GLITTER_MAP_H = GLITTER_GRID_ROWS * REGION_H; // 14

export const EAST_GRID_COLS = 3;
export const EAST_GRID_ROWS = 3;
export const EAST_MAP_W = EAST_GRID_COLS * REGION_W; // 54
export const EAST_MAP_H = EAST_GRID_ROWS * REGION_H; // 42

export const GLITTER_POND_BOUNDS = {
  minX: 24,
  maxX: 29,
  minY: 7,
  maxY: 10,
  centerTx: 26.5,
  centerTy: 8.5,
};

export function isGlitterPondTile(tx: number, ty: number): boolean {
  if (ty < GLITTER_POND_BOUNDS.minY || ty > GLITTER_POND_BOUNDS.maxY) return false;
  if (ty === 7 || ty === 10) return tx >= 25 && tx <= 28;
  return tx >= 24 && tx <= 29;
}

export const HOUSE_INTERIOR_W = 11;
export const HOUSE_INTERIOR_H = 9;
export const HOUSE_DOOR_EXIT = { tx: 5, ty: 8 };
export const HOUSE_DOORMAT = { tx: 5, ty: 7 };

export interface LandRegion {
  index: number; // 1..36
  col: number;   // 0..2
  row: number;   // 0..2
  name: string;
}

export const LAND_REGIONS: LandRegion[] = [
  { index: 1, col: 0, row: 0, name: 'Northwest Pond Grove' },
  { index: 2, col: 1, row: 0, name: 'Northern Pine Woods' },
  { index: 3, col: 2, row: 0, name: 'Northeast Riverbend' },
  { index: 4, col: 0, row: 1, name: 'Western Meadow' },
  { index: 5, col: 1, row: 1, name: 'Sunlit Clearing' },
  { index: 6, col: 2, row: 1, name: 'Eastern Ford' },
  { index: 7, col: 0, row: 2, name: 'Southwest Creek' },
  { index: 8, col: 1, row: 2, name: 'Shroom Hollow' },
  { index: 9, col: 2, row: 2, name: 'Whispering Cave' },
];

export const NORTH_REGIONS: LandRegion[] = [
  { index: 10, col: 0, row: 0, name: 'Highland Camp' },
  { index: 11, col: 1, row: 0, name: 'Cascading Falls' },
  { index: 12, col: 2, row: 0, name: 'Pine Ridge Overlook' },
  { index: 13, col: 0, row: 1, name: 'Northern Trailhead' },
  { index: 14, col: 1, row: 1, name: 'River Valley Crossing' },
  { index: 15, col: 2, row: 1, name: 'Eastern Timberlands' },
];

export const SOUTH_REGIONS: LandRegion[] = [
  { index: 16, col: 0, row: 0, name: 'Western Dune Coast' },
  { index: 17, col: 1, row: 0, name: 'Sunlit Sandy Beach' },
  { index: 18, col: 2, row: 0, name: 'Coral Cove' },
  { index: 19, col: 0, row: 1, name: 'Western Open Sea' },
  { index: 20, col: 1, row: 1, name: 'Palm Cay Islet' },
  { index: 21, col: 2, row: 1, name: 'Eastern Tidewaters' },
  { index: 22, col: 0, row: 2, name: 'Coral Atoll Islet' },
  { index: 23, col: 1, row: 2, name: 'Deep Southern Sea' },
  { index: 24, col: 2, row: 2, name: 'Shipwreck Shoals' },
];

export const GLITTER_REGIONS: LandRegion[] = [
  { index: 25, col: 0, row: 0, name: 'Southern Meadow' },
  { index: 26, col: 1, row: 0, name: 'Glitter Pond' },
  { index: 27, col: 2, row: 0, name: 'Emerald Shore Grove' },
];

export const EAST_REGIONS: LandRegion[] = [
  { index: 28, col: 0, row: 0, name: 'Amber Pine Glade' },
  { index: 29, col: 1, row: 0, name: 'Whispering Ridge' },
  { index: 30, col: 2, row: 0, name: 'Eastern Timber Peak' },
  { index: 31, col: 0, row: 1, name: 'Sunbeam Crossing' },
  { index: 32, col: 1, row: 1, name: 'Mossy Brook Valley' },
  { index: 33, col: 2, row: 1, name: 'Ancient Boulder Basin' },
  { index: 34, col: 0, row: 2, name: 'Wildflower Flats' },
  { index: 35, col: 1, row: 2, name: 'Emerald Clearing' },
  { index: 36, col: 2, row: 2, name: 'Far Eastern Wilds' },
];

export function getRegionAt(tx: number, ty: number): LandRegion {
  const col = Math.max(0, Math.min(GRID_COLS - 1, Math.floor(tx / REGION_W)));
  const row = Math.max(0, Math.min(GRID_ROWS - 1, Math.floor(ty / REGION_H)));
  return LAND_REGIONS[row * GRID_COLS + col];
}

export function getNorthRegionAt(tx: number, ty: number): LandRegion {
  const col = Math.max(0, Math.min(NORTH_GRID_COLS - 1, Math.floor(tx / REGION_W)));
  const row = Math.max(0, Math.min(NORTH_GRID_ROWS - 1, Math.floor(ty / REGION_H)));
  return NORTH_REGIONS[row * NORTH_GRID_COLS + col];
}

export function getSouthRegionAt(tx: number, ty: number): LandRegion {
  const col = Math.max(0, Math.min(SOUTH_GRID_COLS - 1, Math.floor(tx / REGION_W)));
  const row = Math.max(0, Math.min(SOUTH_GRID_ROWS - 1, Math.floor(ty / REGION_H)));
  return SOUTH_REGIONS[row * SOUTH_GRID_COLS + col];
}

export function getGlitterRegionAt(tx: number, ty: number): LandRegion {
  const col = Math.max(0, Math.min(GLITTER_GRID_COLS - 1, Math.floor(tx / REGION_W)));
  const row = Math.max(0, Math.min(GLITTER_GRID_ROWS - 1, Math.floor(ty / REGION_H)));
  return GLITTER_REGIONS[row * GLITTER_GRID_COLS + col];
}

export function getEastRegionAt(tx: number, ty: number): LandRegion {
  const col = Math.max(0, Math.min(EAST_GRID_COLS - 1, Math.floor(tx / REGION_W)));
  const row = Math.max(0, Math.min(EAST_GRID_ROWS - 1, Math.floor(ty / REGION_H)));
  return EAST_REGIONS[row * EAST_GRID_COLS + col];
}

export type GroundType = 'grass' | 'dirt' | 'water' | 'highground' | 'cliff' | 'stairs' | 'sand' | 'sea';

export type PropKind =
  | 'tree_oak'
  | 'tree_pine'
  | 'tree_palm'
  | 'stump_big'
  | 'stump_small'
  | 'boulder'
  | 'rock'
  | 'bush'
  | 'mushroom'
  | 'twig'
  | 'well'
  | 'signpost'
  | 'pond'
  | 'glitter_stone'
  | 'lilypad'
  | 'cave'
  | 'cliff_wall'
  | 'waterfall'
  | 'stone_pillar'
  | 'camp_tent'
  | 'log_fallen'
  | 'fishing_hut'
  | 'sunken_ship';

export interface WorldPropSeed {
  tx: number;
  ty: number;
  kind: PropKind;
  variant: number;
  hp: number;
  maxHp: number;
  solid: boolean;
}

export interface GroundDetailSeed {
  tx: number;
  ty: number;
  frame: string;
}

export interface StarterFarmSeed {
  tx: number;
  ty: number;
  crop?: CropType;
  stage?: number;
}

export interface StarterStructureSeed {
  tx: number;
  ty: number;
  kind:
    | 'plank'
    | 'cliff_bridge'
    | 'pier'
    | 'broken_bridge_left'
    | 'broken_bridge_gap'
    | 'broken_bridge_right'
    | 'lamppost'
    | 'chest'
    | 'sign'
    | 'campfire';
  signText?: string;
}

export const DIRT_CLEARING_BOUNDS = { minX: 21, maxX: 27, minY: 19, maxY: 23 };
// Strictly 5 columns (right) x 3 rows (bottom) plowable/plantable grid inside the dirt clearing
export const FARM_AREA_BOUNDS = { minX: 22, maxX: 26, minY: 20, maxY: 22 };
export const HOUSE_BUILD_POS = { tx: 18, ty: 20 };
export const HOUSE_FOOTPRINT = { minX: 16, maxX: 19, minY: 18, maxY: 21 };

export const FISHING_HUT_POS = { tx: 32, ty: 14 };
export const FISHING_HUT_FOOTPRINT = { minX: 31, maxX: 33, minY: 13, maxY: 15 };

export function isFarmableTile(tx: number, ty: number): boolean {
  return (
    tx >= FARM_AREA_BOUNDS.minX &&
    tx <= FARM_AREA_BOUNDS.maxX &&
    ty >= FARM_AREA_BOUNDS.minY &&
    ty <= FARM_AREA_BOUNDS.maxY
  );
}

export interface GeneratedWorld {
  width: number;
  height: number;
  ground: GroundType[][];
  spawn: { tx: number; ty: number };
  props: WorldPropSeed[];
  details: GroundDetailSeed[];
  starterFarms: StarterFarmSeed[];
  starterStructures: StarterStructureSeed[];
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateWilderness(seed = 20260417): GeneratedWorld {
  const rng = mulberry32(seed);
  const ground: GroundType[][] = [];

  for (let y = 0; y < MAP_H; y++) {
    const row: GroundType[] = [];
    for (let x = 0; x < MAP_W; x++) {
      row.push('grass');
    }
    ground.push(row);
  }

  // Carve winding river cleanly between center grids (2,5,8) and eastern grids (3,6,9) around x = 35..38
  for (let y = 0; y < MAP_H; y++) {
    // Keep a clean, straight 3-tile river ford around y = 19..23 so both bridge banks are solid and even
    if (y >= 20 && y <= 22) {
      for (let x = 33; x <= 35; x++) {
        ground[y][x] = 'water';
      }
      continue;
    }
    const center = Math.round(35 + Math.sin(y * 0.17) * 1.8);
    const halfWidth = 2;
    let minX = center - halfWidth;
    let maxX = center + halfWidth;
    // Smooth bank transition immediately above/below the bridge so east bank at x=36..37 is solid land
    if (y === 19) {
      minX = 33;
      maxX = 35;
    } else if (y === 23) {
      minX = 33;
      maxX = 35;
    }
    for (let x = minX; x <= maxX; x++) {
      if (x >= 2 && x < MAP_W - 2) {
        ground[y][x] = 'water';
      }
    }
  }

  // Scenic side creek in Grid 7 (Southwest Creek)
  for (let x = 3; x <= 11; x++) {
    const cy = Math.round(34 + Math.sin(x * 0.45) * 0.9);
    for (let dy = -1; dy <= 1; dy++) {
      const yy = cy + dy;
      if (yy >= 2 && yy < MAP_H - 2) {
        ground[yy][x] = 'water';
      }
    }
  }

  // Spawn in center of Grid 5 (Sunlit Clearing: x=18..35, y=14..27)
  const spawn = { tx: 24, ty: 21 };

  // Cozy dirt clearing around spawn (7x5 dirt courtyard; inner 5x3 is farmable)
  for (let y = DIRT_CLEARING_BOUNDS.minY; y <= DIRT_CLEARING_BOUNDS.maxY; y++) {
    for (let x = DIRT_CLEARING_BOUNDS.minX; x <= DIRT_CLEARING_BOUNDS.maxX; x++) {
      if (ground[y][x] === 'grass') {
        ground[y][x] = 'dirt';
      }
    }
  }
  const isNextToWater = (x: number, y: number) =>
    (y > 0 && ground[y - 1][x] === 'water') ||
    (y < MAP_H - 1 && ground[y + 1][x] === 'water') ||
    (x > 0 && ground[y][x - 1] === 'water') ||
    (x < MAP_W - 1 && ground[y][x + 1] === 'water');

  // Clean dirt path heading east to the river bridge (stop 1 tile before water for clean shoreline)
  for (let x = 27; x <= 32; x++) {
    if (ground[21][x] === 'grass' && !isNextToWater(x, 21)) {
      ground[21][x] = 'dirt';
    }
  }
  // Clean dirt path on east bank heading south into Grid 9 (Whispering Cave)
  for (let x = 36; x <= 45; x++) {
    if (ground[21][x] === 'grass' && !isNextToWater(x, 21)) {
      ground[21][x] = 'dirt';
    }
  }
  for (let y = 21; y <= 35; y++) {
    if (ground[y][45] === 'grass') {
      ground[y][45] = 'dirt';
    }
  }
  // Dirt clearing in front of the Cave in Grid 9 (bottom-right)
  for (let y = 34; y <= 37; y++) {
    for (let x = 41; x <= 47; x++) {
      if (ground[y][x] === 'grass') {
        ground[y][x] = 'dirt';
      }
    }
  }

  const occupied = new Set<string>();
  const key = (tx: number, ty: number) => `${tx},${ty}`;
  const mark = (tx: number, ty: number) => occupied.add(key(tx, ty));

  // Reserve immediate spawn area
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      mark(spawn.tx + dx, spawn.ty + dy);
    }
  }

  // Reserve open grass area around the Well above the dirt courtyard
  for (let wy = 16; wy <= 18; wy++) {
    for (let wx = 23; wx <= 25; wx++) {
      mark(wx, wy);
    }
  }

  // Reserve designated clearing west of the main dirt farm plot for the craftable Cozy House (plus clothesline/barrels sides)
  for (let hy = HOUSE_FOOTPRINT.minY; hy <= HOUSE_FOOTPRINT.maxY + 1; hy++) {
    for (let hx = HOUSE_FOOTPRINT.minX - 1; hx <= HOUSE_FOOTPRINT.maxX + 1; hx++) {
      mark(hx, hy);
    }
  }

  // Reserve clean buffer around both bridge approaches so trees never overhang the bridge or riverbanks
  for (let by = 19; by <= 23; by++) {
    for (let bx = 31; bx <= 38; bx++) {
      mark(bx, by);
    }
  }

  // Reserve Cave footprint in Grid 9 shifted left of the dirt road (tx: 40..44, ty: 32..35)
  for (let cy = 32; cy <= 35; cy++) {
    for (let cx = 40; cx <= 44; cx++) {
      mark(cx, cy);
    }
  }

  // River bridge at y = 21: broken in the middle until the player repairs it with Wood!
  const starterStructures: StarterStructureSeed[] = [
    { tx: 32, ty: 21, kind: 'plank' },
    { tx: 33, ty: 21, kind: 'broken_bridge_left' },
    { tx: 34, ty: 21, kind: 'broken_bridge_gap' },
    { tx: 35, ty: 21, kind: 'broken_bridge_right' },
    { tx: 36, ty: 21, kind: 'plank' },
  ];
  for (const st of starterStructures) {
    mark(st.tx, st.ty);
  }

  const props: WorldPropSeed[] = [];
  const addProp = (
    tx: number,
    ty: number,
    kind: PropKind,
    variant: number,
    hp: number,
    solid: boolean,
    force = false,
  ): boolean => {
    if (tx < 2 || ty < 2 || tx >= MAP_W - 2 || ty >= MAP_H - 2) return false;
    if (!force && occupied.has(key(tx, ty))) return false;
    mark(tx, ty);
    props.push({ tx, ty, kind, variant, hp, maxHp: hp, solid });
    return true;
  };

  // Starter Stone Well moved up to the grass area above the dirt courtyard (farm sign removed)
  addProp(24, 17, 'well', 0, 999, true, true);

  // Place a nice oak tree cleanly on solid land east of the bridge (away from the riverbank)
  addProp(38, 19, 'tree_oak', 0, 3, true, true);

  // Grid 9 (Bottom-Right): Whispering Cave & signpost placed at top-left edge right next to cave entrance
  addProp(42, 33, 'cave', 0, 999, true, true);
  addProp(43, 34, 'signpost', 1, 999, true, true);

  // Scenic Stone Pond in Grid 1 (Northwest Pond Grove)
  if (ground[7][8] === 'grass' && ground[8][9] === 'grass') {
    addProp(8, 7, 'pond', 0, 999, true);
    mark(9, 7);
    mark(8, 8);
    mark(9, 8);
  }

  // Starter garden plots cleanly inside the dirt clearing (ty=22 avoids overlapping the south grass border)
  const starterFarms: StarterFarmSeed[] = [
    { tx: 22, ty: 22, crop: 'carrot', stage: 2 },
    { tx: 23, ty: 22, crop: 'strawberry', stage: 2 },
    { tx: 24, ty: 22 },
  ];
  for (const sf of starterFarms) {
    mark(sf.tx, sf.ty);
  }

  // Guaranteed nearby starter resources in Grid 5
  const guaranteed: Array<[number, number, PropKind, number, number, boolean]> = [
    [20, 17, 'tree_oak', 0, 3, true],
    [22, 16, 'tree_pine', 0, 3, true],
    [28, 18, 'tree_oak', 0, 3, true],
    [29, 23, 'tree_pine', 0, 3, true],
    [19, 24, 'boulder', 0, 4, true],
    [27, 24, 'boulder', 0, 4, true],
    [22, 18, 'bush', 0, 2, false],
    [28, 20, 'bush', 2, 2, false],
    [21, 24, 'mushroom', 0, 1, false],
    [29, 19, 'mushroom', 1, 1, false],
    [25, 24, 'twig', 0, 1, false],
  ];
  for (const [tx, ty, kind, variant, hp, solid] of guaranteed) {
    if (ground[ty][tx] !== 'water') {
      addProp(tx, ty, kind, variant, hp, solid);
    }
  }

  // Populate wilderness across all 9 grids
  const details: GroundDetailSeed[] = [];
  const detailFrames = [
    'petals_0',
    'petals_1',
    'flower_purple',
    'flower_daisy',
    'grass_tuft_0',
    'grass_tuft_1',
    'clover_0',
    'clover_1',
  ];

  for (let y = 2; y < MAP_H - 2; y++) {
    for (let x = 2; x < MAP_W - 2; x++) {
      const g = ground[y][x];
      const distSpawn = Math.hypot(x - spawn.tx, y - spawn.ty);

      if (g === 'water') {
        if (rng() < 0.055) {
          addProp(x, y, 'lilypad', rng() < 0.35 ? 1 : 0, 999, false);
        }
        continue;
      }

      if (g === 'dirt') continue;
      if (occupied.has(key(x, y)) || distSpawn < 4.5) continue;

      const region = getRegionAt(x, y);
      const r = rng();
      const edgeBias = x < 5 || x > MAP_W - 6 || y < 5 || y > MAP_H - 6 ? 0.12 : 0;
      const pineBias = region.index === 2 ? 0.78 : 0.45;
      const shroomBonus = region.index === 8 ? 0.05 : 0;
      const rockBonus = region.index === 9 ? 0.06 : 0;

      const nearWater =
        isNextToWater(x, y) ||
        (y > 0 && x > 0 && ground[y - 1][x - 1] === 'water') ||
        (y > 0 && x < MAP_W - 1 && ground[y - 1][x + 1] === 'water') ||
        (y < MAP_H - 1 && x > 0 && ground[y + 1][x - 1] === 'water') ||
        (y < MAP_H - 1 && x < MAP_W - 1 && ground[y + 1][x + 1] === 'water');

      if (r < 0.105 + edgeBias) {
        // Keep large trees off immediate riverbank edge tiles so canopies/trunks never hang over water
        if (!nearWater) {
          const isPine = rng() < pineBias;
          addProp(x, y, isPine ? 'tree_pine' : 'tree_oak', 0, 3, true);
        }
      } else if (r < 0.14 + edgeBias * 0.4 + rockBonus) {
        if (!nearWater) {
          addProp(x, y, rng() < 0.55 ? 'boulder' : 'rock', rng() < 0.5 ? 0 : 1, 4, true);
        }
      } else if (r < 0.18) {
        if (!nearWater) {
          const hasBerries = rng() < 0.38;
          const bushVar = (rng() < 0.5 ? 0 : 1) + (hasBerries ? 2 : 0);
          addProp(x, y, 'bush', bushVar, 2, false);
        }
      } else if (r < 0.205 + shroomBonus) {
        if (!nearWater) {
          addProp(x, y, 'mushroom', Math.floor(rng() * 4), 1, false);
        }
      } else if (r < 0.23) {
        if (!nearWater) {
          addProp(x, y, 'twig', rng() < 0.5 ? 0 : 1, 1, false);
        }
      } else if (r < 0.38) {
        if (!isNextToWater(x, y)) {
          details.push({
            tx: x,
            ty: y,
            frame: detailFrames[Math.floor(rng() * detailFrames.length)],
          });
        }
      }
    }
  }

  return {
    width: MAP_W,
    height: MAP_H,
    ground,
    spawn,
    props,
    details,
    starterFarms,
    starterStructures,
  };
}

/**
 * Generates the 6 Northern Wilds grids (Grids 10..15, 54x28 tiles) above Grids 1..3.
 * Features Highland Camp (Grid 10), Cascading Falls with waterfall, stone pillars, island chest & log bridge (Grid 11),
 * Pine Ridge Overlook (Grid 12), and connecting trails/meadows (Grids 13..15).
 */
export function generateNorthernWilds(seed = 20261227): GeneratedWorld {
  const rng = mulberry32(seed);
  const ground: GroundType[][] = [];

  for (let y = 0; y < NORTH_MAP_H; y++) {
    const row: GroundType[] = [];
    for (let x = 0; x < NORTH_MAP_W; x++) {
      row.push('grass');
    }
    ground.push(row);
  }

  // 1. High-ground plateau across the northern ridge with natural stepped flanks (framing Highland Camp & Pine Ridge)
  for (let y = 0; y <= 3; y++) {
    for (let x = 0; x < NORTH_MAP_W; x++) {
      ground[y][x] = 'highground';
    }
  }
  for (let x = 0; x < NORTH_MAP_W; x++) {
    ground[4][x] = 'cliff';
  }
  // Natural stepped highland terraces jutting slightly south on the far west and far east edges
  for (let x = 0; x <= 4; x++) {
    ground[4][x] = 'highground';
    ground[5][x] = 'cliff';
  }
  for (let x = 47; x < NORTH_MAP_W; x++) {
    ground[4][x] = 'highground';
    ground[5][x] = 'cliff';
  }
  for (let x = 50; x < NORTH_MAP_W; x++) {
    ground[5][x] = 'highground';
    ground[6][x] = 'cliff';
  }

  // 2. Cascading Falls river basin: upper river on the high-ground plateau (y=0..3, x=25..28),
  // plunging down the waterfall at y=4 into the wide pool (y=5..12, x=22..31), then flowing south.
  for (let y = 0; y < NORTH_MAP_H; y++) {
    let minX = 25;
    let maxX = 28;
    if (y >= 5 && y <= 12) {
      // Wide waterfall pool in Grid 11
      minX = 22;
      maxX = 31;
    } else if (y > 12 && y < 17) {
      // Narrowing river channel heading south
      minX = 24;
      maxX = 29;
    } else if (y >= 17) {
      // Curves smoothly toward x=33..36 at the south border to align with the main map's river
      const t = (y - 17) / (NORTH_MAP_H - 1 - 17);
      const center = Math.round(26.5 + t * 8.5);
      minX = center - 2;
      maxX = center + 2;
    }
    for (let x = minX; x <= maxX; x++) {
      if (x >= 2 && x < NORTH_MAP_W - 2) {
        ground[y][x] = 'water';
      }
    }
  }

  // Enlarged 4x3 grass island in the Cascading Falls pool (tx=25..28, ty=6..8)
  // Gives generous solid land around the treasure chest so players can stand & collect it cleanly!
  for (let iy = 6; iy <= 8; iy++) {
    for (let ix = 25; ix <= 28; ix++) {
      ground[iy][ix] = 'grass';
    }
  }

  // Scenic mountain stream in Grid 12 (Pine Ridge Overlook)
  for (let x = 42; x <= 49; x++) {
    const cy = Math.round(8 + Math.sin(x * 0.5) * 0.8);
    for (let dy = -1; dy <= 0; dy++) {
      ground[cy + dy][x] = 'water';
    }
  }

  const isNextToWater = (x: number, y: number) =>
    (y > 0 && ground[y - 1][x] === 'water') ||
    (y < NORTH_MAP_H - 1 && ground[y + 1][x] === 'water') ||
    (x > 0 && ground[y][x - 1] === 'water') ||
    (x < NORTH_MAP_W - 1 && ground[y][x + 1] === 'water');

  // 3. Dirt paths & Highland Camp clearing (Grid 10)
  // Cozy camp clearing at x=5..12, y=6..11
  for (let y = 6; y <= 11; y++) {
    for (let x = 5; x <= 12; x++) {
      if (ground[y][x] === 'grass' && !isNextToWater(x, y)) ground[y][x] = 'dirt';
    }
  }
  // Trail from Highland Camp south to Grid 13 border (x=9, y=11..26)
  for (let y = 11; y <= NORTH_MAP_H - 2; y++) {
    if (ground[y][9] === 'grass' && !isNextToWater(9, y)) ground[y][9] = 'dirt';
  }
  // Trail from Highland Camp east toward the Long Bridge at Cascading Falls (stop 1 tile before water for clean shoreline)
  for (let x = 12; x <= 21; x++) {
    if (ground[11][x] === 'grass' && !isNextToWater(x, 11)) ground[11][x] = 'dirt';
  }
  // Trail on east side of Long Bridge heading east into Grid 12 & south into Grid 15 (stop 1 tile before water)
  for (let x = 32; x <= 41; x++) {
    if (ground[11][x] === 'grass' && !isNextToWater(x, 11)) ground[11][x] = 'dirt';
  }
  for (let y = 11; y <= NORTH_MAP_H - 2; y++) {
    if (ground[y][40] === 'grass' && !isNextToWater(40, y)) ground[y][40] = 'dirt';
  }

  const occupied = new Set<string>();
  const key = (tx: number, ty: number) => `${tx},${ty}`;
  const mark = (tx: number, ty: number) => occupied.add(key(tx, ty));

  // Keep south transition border (y = NORTH_MAP_H - 3 .. NORTH_MAP_H - 1) clear of obstacles
  for (let y = NORTH_MAP_H - 3; y < NORTH_MAP_H; y++) {
    for (let x = 2; x < NORTH_MAP_W - 2; x++) {
      mark(x, y);
    }
  }

  // Reserve cliff face row (y = 4) and immediate cliff base buffer for clean visual readability
  for (let x = 0; x < NORTH_MAP_W; x++) {
    mark(x, 4);
  }

  const props: WorldPropSeed[] = [];
  const addProp = (
    tx: number,
    ty: number,
    kind: PropKind,
    variant: number,
    hp: number,
    solid: boolean,
    force = false,
  ): boolean => {
    if (tx < 1 || ty < 1 || tx >= NORTH_MAP_W - 1 || ty >= NORTH_MAP_H - 1) return false;
    if (!force && occupied.has(key(tx, ty))) return false;
    mark(tx, ty);
    props.push({ tx, ty, kind, variant, hp, maxHp: hp, solid });
    return true;
  };

  // 4. Waterfall pouring down the cliff face (y = 4, x = 25..28) from the upper high-ground river
  for (let x = 25; x <= 28; x++) {
    addProp(x, 4, 'waterfall', x % 2, 999, true, true);
  }

  // 5. Highland Camp landmarks (Grid 10)
  for (let y = 5; y <= 12; y++) {
    for (let x = 5; x <= 13; x++) mark(x, y);
  }
  addProp(9, 7, 'camp_tent', 0, 999, true, true);
  mark(8, 7);
  mark(10, 7);
  mark(8, 8);
  mark(9, 8);
  mark(10, 8);
  addProp(9, 10, 'log_fallen', 0, 3, true, true);

  // 6. Cascading Falls landmarks (Grid 11)
  // Stone pillars standing in the water flanking the chest island & river
  addProp(23, 7, 'stone_pillar', 0, 999, true, true);
  addProp(30, 7, 'stone_pillar', 0, 999, true, true);
  addProp(24, 13, 'stone_pillar', 0, 999, true, true);
  addProp(29, 13, 'stone_pillar', 0, 999, true, true);

  // Reserve bridge approach (y=11) & entire enlarged chest island (tx=25..28, ty=6..8)
  for (let x = 20; x <= 33; x++) {
    mark(x, 11);
  }
  for (let iy = 6; iy <= 8; iy++) {
    for (let ix = 25; ix <= 28; ix++) {
      mark(ix, iy);
    }
  }
  // Keep waterfall splash row clear of lilypads
  for (let wx = 24; wx <= 29; wx++) {
    mark(wx, 5);
  }

  // Reserve riverside clearing for the Fishing Hut & Fishing Pier (east bank south of the bridge)
  for (let fy = 12; fy <= 17; fy++) {
    for (let fx = 28; fx <= 35; fx++) {
      mark(fx, fy);
    }
  }
  addProp(FISHING_HUT_POS.tx, FISHING_HUT_POS.ty, 'fishing_hut', 0, 999, true, true);

  // Starter structures in Northern Wilds:
  // - Long river bridge across Cascading Falls (y=11, x=21..32) — starts BROKEN in the middle!
  // - Island Treasure Chest cleanly centered on the enlarged 4x3 island at (26, 7)
  // - Highland Camp Lamppost at (6, 8), Campfire at (9, 9), and Sign at (12, 9)
  // - Narrow Fishing Pier extending onto the river just south-west of the Fishing Hut at (30, 16), (29, 16), (28, 16)
  const starterStructures: StarterStructureSeed[] = [
    { tx: 6, ty: 8, kind: 'lamppost' },
    { tx: 9, ty: 9, kind: 'campfire' },
    { tx: 11, ty: 8, kind: 'sign', signText: 'Highland Camp — East to Cascading Falls!' },
    { tx: 26, ty: 7, kind: 'chest' },
    // Narrow wooden Fishing Pier extending from east bank into the river just below/west of the Fishing Hut
    { tx: 30, ty: 16, kind: 'pier' },
    { tx: 29, ty: 16, kind: 'pier' },
    { tx: 28, ty: 16, kind: 'pier' },
    // Broken long bridge across Cascading Falls (repairable with Wood just like the first bridge)
    { tx: 21, ty: 11, kind: 'plank' },
    { tx: 22, ty: 11, kind: 'plank' },
    { tx: 23, ty: 11, kind: 'plank' },
    { tx: 24, ty: 11, kind: 'plank' },
    { tx: 25, ty: 11, kind: 'broken_bridge_left' },
    { tx: 26, ty: 11, kind: 'broken_bridge_gap' },
    { tx: 27, ty: 11, kind: 'broken_bridge_gap' },
    { tx: 28, ty: 11, kind: 'broken_bridge_right' },
    { tx: 29, ty: 11, kind: 'plank' },
    { tx: 30, ty: 11, kind: 'plank' },
    { tx: 31, ty: 11, kind: 'plank' },
    { tx: 32, ty: 11, kind: 'plank' },
  ];
  for (const st of starterStructures) {
    mark(st.tx, st.ty);
  }

  // 7. Populate distinct northern wilderness flora, stumps, boulders, mushrooms & flowers
  const details: GroundDetailSeed[] = [];
  const detailFrames = [
    'petals_0',
    'petals_1',
    'flower_purple',
    'flower_daisy',
    'grass_tuft_0',
    'grass_tuft_1',
    'clover_0',
    'clover_1',
  ];

  // Scenic pine trees & boulders atop the unreachable high-ground plateau (y=1..2)
  for (let y = 1; y <= 2; y++) {
    for (let x = 2; x < NORTH_MAP_W - 2; x++) {
      if (ground[y][x] !== 'highground' || isNextToWater(x, y) || occupied.has(key(x, y))) continue;
      const r = rng();
      if (r < 0.24) {
        addProp(x, y, 'tree_pine', 0, 999, true);
      } else if (r < 0.30) {
        addProp(x, y, 'boulder', 0, 999, true);
      } else if (r < 0.48) {
        details.push({
          tx: x,
          ty: y,
          frame: detailFrames[Math.floor(rng() * detailFrames.length)],
        });
      }
    }
  }

  for (let y = 5; y < NORTH_MAP_H - 2; y++) {
    for (let x = 2; x < NORTH_MAP_W - 2; x++) {
      const g = ground[y][x];
      if (g === 'water') {
        if (!occupied.has(key(x, y)) && rng() < 0.06) {
          addProp(x, y, 'lilypad', rng() < 0.4 ? 1 : 0, 999, false);
        }
        continue;
      }
      if (g === 'dirt' || g === 'highground' || g === 'cliff' || occupied.has(key(x, y))) continue;

      const reg = getNorthRegionAt(x, y);
      const r = rng();
      const pineChance = reg.index === 12 || reg.index === 10 ? 0.72 : 0.55;
      const nearWater =
        isNextToWater(x, y) ||
        (y > 0 && x > 0 && ground[y - 1][x - 1] === 'water') ||
        (y > 0 && x < NORTH_MAP_W - 1 && ground[y - 1][x + 1] === 'water') ||
        (y < NORTH_MAP_H - 1 && x > 0 && ground[y + 1][x - 1] === 'water') ||
        (y < NORTH_MAP_H - 1 && x < NORTH_MAP_W - 1 && ground[y + 1][x + 1] === 'water');
      if (r < 0.115) {
        if (!nearWater) {
          addProp(x, y, rng() < pineChance ? 'tree_pine' : 'tree_oak', 0, 3, true);
        }
      } else if (r < 0.155) {
        if (!nearWater) {
          addProp(x, y, rng() < 0.5 ? 'boulder' : 'rock', rng() < 0.5 ? 0 : 1, 4, true);
        }
      } else if (r < 0.18) {
        if (!nearWater) {
          addProp(x, y, rng() < 0.5 ? 'stump_big' : 'stump_small', 0, 2, false);
        }
      } else if (r < 0.215) {
        if (!nearWater) {
          const hasBerries = rng() < 0.38;
          const bushVar = (rng() < 0.5 ? 0 : 1) + (hasBerries ? 2 : 0);
          addProp(x, y, 'bush', bushVar, 2, false);
        }
      } else if (r < 0.24) {
        if (!nearWater) {
          addProp(x, y, 'mushroom', Math.floor(rng() * 4), 1, false);
        }
      } else if (r < 0.42) {
        if (!isNextToWater(x, y)) {
          details.push({
            tx: x,
            ty: y,
            frame: detailFrames[Math.floor(rng() * detailFrames.length)],
          });
        }
      }
    }
  }

  return {
    width: NORTH_MAP_W,
    height: NORTH_MAP_H,
    ground,
    spawn: { tx: 24, ty: NORTH_MAP_H - 3 },
    props,
    details,
    starterFarms: [],
    starterStructures,
  };
}

/**
 * Generates the 9 Southern Beach & Sea grids (Grids 16..24, 54x42 tiles) below Grids 7..9.
 * Features a lush-grass-to-golden-sand beach coastline, sparkling sea with animated shoreline waves,
 * Palm Cay Islet, plus the deep southern sea with Coral Atoll Islet and a large half-sunken shipwreck!
 */
export function generateSouthernCoast(seed = 20261228): GeneratedWorld {
  const rng = mulberry32(seed);
  const ground: GroundType[][] = [];

  for (let y = 0; y < SOUTH_MAP_H; y++) {
    const row: GroundType[] = [];
    for (let x = 0; x < SOUTH_MAP_W; x++) {
      row.push('sea');
    }
    ground.push(row);
  }

  // 1. Organic northern grass border transitioning into warm sandy beach, then open sea
  for (let x = 0; x < SOUTH_MAP_W; x++) {
    // Grass extends y = 0..2..4 smoothly connecting to the bottom edge of Grids 7..9
    let grassEnd = Math.round(3.1 + Math.sin(x * 0.16) * 0.9 + Math.cos(x * 0.08) * 0.6);
    // Keep both riverbanks (x = 30..40) at a clean, even grass-to-sand horizon (y = 3) so no 1-tile grass nubs overhang the river
    if (x >= 30 && x <= 40) {
      grassEnd = 3;
    }
    // Sandy beach extends south from grassEnd down to roughly y = 9..13
    const beachEnd = Math.round(10.5 + Math.sin(x * 0.14 + 0.8) * 2.1 + Math.cos(x * 0.27) * 0.8);

    for (let y = 0; y < SOUTH_MAP_H; y++) {
      if (y <= grassEnd) {
        ground[y][x] = 'grass';
      } else if (y <= beachEnd) {
        ground[y][x] = 'sand';
      } else {
        ground[y][x] = 'sea';
      }
    }
  }

  // 2. Connect the main map's river outlet (x = 33..37 at top border) straight & cleanly into the Sea
  for (let y = 0; y <= 13; y++) {
    const minX = 33;
    const maxX = 37;
    for (let x = minX; x <= maxX; x++) {
      if (x >= 2 && x < SOUTH_MAP_W - 2) {
        ground[y][x] = y >= 9 ? 'sea' : 'water';
      }
    }
  }

  // 3. Small sandy island (Palm Cay Islet) out in the southern sea (Grid 20, centered at tx=27, ty=20)
  const islandCx = 27;
  const islandCy = 20;
  for (let y = 16; y <= 24; y++) {
    for (let x = 20; x <= 34; x++) {
      const dx = (x - islandCx) / 5.2;
      const dy = (y - islandCy) / 3.1;
      const wobble = Math.sin(x * 0.7 + y * 0.5) * 0.12;
      if (dx * dx + dy * dy + wobble <= 1.0) {
        ground[y][x] = 'sand';
      }
    }
  }

  // A tiny secondary sandbar islet to the southwest for scenic ocean depth
  for (let y = 19; y <= 21; y++) {
    for (let x = 9; x <= 12; x++) {
      if (Math.hypot((x - 10.5) / 1.8, (y - 20) / 1.2) <= 1.05) {
        ground[y][x] = 'sand';
      }
    }
  }

  // 3b. Small sandy island in the new deep southern sea row (Grid 22: Coral Atoll Islet, centered at tx=14, ty=35)
  const southIsletCx = 14;
  const southIsletCy = 35;
  for (let y = 32; y <= 38; y++) {
    for (let x = 10; x <= 18; x++) {
      const dx = (x - southIsletCx) / 3.4;
      const dy = (y - southIsletCy) / 2.3;
      const wobble = Math.cos(x * 0.8 + y * 0.6) * 0.1;
      if (dx * dx + dy * dy + wobble <= 1.0) {
        ground[y][x] = 'sand';
      }
    }
  }

  const occupied = new Set<string>();
  const key = (tx: number, ty: number) => `${tx},${ty}`;
  const mark = (tx: number, ty: number) => occupied.add(key(tx, ty));

  // Keep north transition border (y = 0..2) clear so walking south from main grids is always unobstructed
  for (let y = 0; y <= 2; y++) {
    for (let x = 2; x < SOUTH_MAP_W - 2; x++) {
      mark(x, y);
    }
  }

  const isWaterOrSea = (tx: number, ty: number) => {
    const g = ground[ty]?.[tx];
    return g === 'water' || g === 'sea';
  };
  const isNextToWaterOrSea = (x: number, y: number) =>
    isWaterOrSea(x, y - 1) ||
    isWaterOrSea(x, y + 1) ||
    isWaterOrSea(x - 1, y) ||
    isWaterOrSea(x + 1, y) ||
    isWaterOrSea(x - 1, y - 1) ||
    isWaterOrSea(x + 1, y - 1) ||
    isWaterOrSea(x - 1, y + 1) ||
    isWaterOrSea(x + 1, y + 1);

  const props: WorldPropSeed[] = [];
  const addProp = (
    tx: number,
    ty: number,
    kind: PropKind,
    variant: number,
    hp: number,
    solid: boolean,
    force = false,
  ): boolean => {
    if (tx < 2 || ty < 2 || tx >= SOUTH_MAP_W - 2 || ty >= SOUTH_MAP_H - 2) return false;
    if (!force && occupied.has(key(tx, ty))) return false;
    mark(tx, ty);
    props.push({ tx, ty, kind, variant, hp, maxHp: hp, solid });
    return true;
  };

  // 4. Palm trees on Palm Cay Islet (the small island out in the sea!)
  addProp(24, 19, 'tree_palm', 0, 3, true, true);
  addProp(29, 19, 'tree_palm', 1, 3, true, true);
  addProp(27, 21, 'tree_palm', 0, 3, true, true);
  // Single palm tree on the tiny western sandbar
  addProp(10, 20, 'tree_palm', 1, 3, true, true);

  // Palm trees on the new southern Coral Atoll Islet (Grid 22)
  addProp(13, 34, 'tree_palm', 0, 3, true, true);
  addProp(16, 35, 'tree_palm', 1, 3, true, true);

  // Large broken, half-sunken Ship out in Shipwreck Shoals (Grid 24, centered at tx=38, ty=35)
  addProp(38, 35, 'sunken_ship', 0, 999, true, true);
  for (let sy = 34; sy <= 36; sy++) {
    for (let sx = 36; sx <= 40; sx++) {
      mark(sx, sy);
    }
  }

  // Scenic beach signpost & island treasure chest (placed cleanly on open sand left of the center palm tree!)
  const starterStructures: StarterStructureSeed[] = [
    { tx: 25, ty: 8, kind: 'sign', signText: 'Sunlit Sandy Beach — Sail south to Palm Cay Islet!' },
    { tx: 25, ty: 20, kind: 'chest' },
  ];
  for (const st of starterStructures) {
    mark(st.tx, st.ty);
  }

  // 5. Populate beach palm trees, coastal rocks, driftwood twigs, and grass tufts
  const details: GroundDetailSeed[] = [];
  const grassDetails = ['grass_tuft_0', 'grass_tuft_1', 'flower_daisy', 'clover_0'];

  for (let y = 3; y < SOUTH_MAP_H - 2; y++) {
    for (let x = 2; x < SOUTH_MAP_W - 2; x++) {
      const g = ground[y][x];
      if (g === 'sea' || g === 'water' || occupied.has(key(x, y))) continue;

      // Skip Palm Cay Islet and Coral Atoll Islet interiors so they stay cozy and navigable
      if (y >= 16 && x >= 19 && x <= 35 && y <= 25) continue;
      if (y >= 31 && x >= 9 && x <= 19) continue;

      const r = rng();
      if (g === 'sand') {
        if (r < 0.055 && !isNextToWaterOrSea(x, y)) {
          addProp(x, y, 'tree_palm', rng() < 0.5 ? 0 : 1, 3, true);
        } else if (r < 0.078 && !isNextToWaterOrSea(x, y)) {
          addProp(x, y, 'rock', rng() < 0.5 ? 0 : 1, 4, true);
        } else if (r < 0.095 && !isNextToWaterOrSea(x, y)) {
          addProp(x, y, 'twig', rng() < 0.5 ? 0 : 1, 1, false);
        }
      } else if (g === 'grass') {
        if (r < 0.08 && !isNextToWaterOrSea(x, y)) {
          addProp(x, y, rng() < 0.6 ? 'tree_palm' : 'tree_oak', 0, 3, true);
        } else if (r < 0.12 && !isNextToWaterOrSea(x, y)) {
          const hasBerries = rng() < 0.38;
          const bushVar = (rng() < 0.5 ? 0 : 1) + (hasBerries ? 2 : 0);
          addProp(x, y, 'bush', bushVar, 2, false);
        } else if (r < 0.28 && !isNextToWaterOrSea(x, y)) {
          details.push({
            tx: x,
            ty: y,
            frame: grassDetails[Math.floor(rng() * grassDetails.length)],
          });
        }
      }
    }
  }

  return {
    width: SOUTH_MAP_W,
    height: SOUTH_MAP_H,
    ground,
    spawn: { tx: 24, ty: 2 },
    props,
    details,
    starterFarms: [],
    starterStructures,
  };
}

/**
 * Generates the 3 Southernmost Grasslands grids (Grids 25..27, 54x14 tiles) below Grids 22..24.
 * Features a northern sea-to-sand shoreline blending organically into lush green grassland,
 * with the scenic Glitter Pond bordered by river stones in Grid 26.
 */
export function generateGlitterGrasslands(seed = 20261229): GeneratedWorld {
  const rng = mulberry32(seed);
  const ground: GroundType[][] = [];

  for (let y = 0; y < GLITTER_MAP_H; y++) {
    const row: GroundType[] = [];
    for (let x = 0; x < GLITTER_MAP_W; x++) {
      row.push('grass');
    }
    ground.push(row);
  }

  // 1. Northern sea (y = 0..1) transitioning into golden sand shore (y = 2..3..4) and lush grassland south of it
  for (let x = 0; x < GLITTER_MAP_W; x++) {
    const seaEnd = 1;
    let sandEnd = Math.round(3.1 + Math.sin(x * 0.16 + 0.5) * 0.8 + Math.cos(x * 0.09) * 0.4);
    // Keep a clean, generous grassy basin around Glitter Pond (x = 21..32)
    if (x >= 21 && x <= 32) {
      sandEnd = 3;
    }
    for (let y = 0; y < GLITTER_MAP_H; y++) {
      if (y <= seaEnd) {
        ground[y][x] = 'sea';
      } else if (y <= sandEnd) {
        ground[y][x] = 'sand';
      } else {
        ground[y][x] = 'grass';
      }
    }
  }

  // 2. Carve the scenic Glitter Pond in Grid 26 (rounded oval of water tiles)
  for (let y = GLITTER_POND_BOUNDS.minY; y <= GLITTER_POND_BOUNDS.maxY; y++) {
    for (let x = GLITTER_POND_BOUNDS.minX; x <= GLITTER_POND_BOUNDS.maxX; x++) {
      if (isGlitterPondTile(x, y)) {
        ground[y][x] = 'water';
      }
    }
  }

  const occupied = new Set<string>();
  const key = (tx: number, ty: number) => `${tx},${ty}`;
  const mark = (tx: number, ty: number) => occupied.add(key(tx, ty));

  // Keep northern arrival shoreline clear (y = 0..3)
  for (let y = 0; y <= 3; y++) {
    for (let x = 1; x < GLITTER_MAP_W - 1; x++) {
      mark(x, y);
    }
  }

  // Reserve walkable ring & pond interior around Glitter Pond (x = 22..31, y = 5..12)
  for (let y = 5; y <= 12; y++) {
    for (let x = 22; x <= 31; x++) {
      mark(x, y);
    }
  }

  const props: WorldPropSeed[] = [];
  const addProp = (
    tx: number,
    ty: number,
    kind: PropKind,
    variant: number,
    hp: number,
    solid: boolean,
    force = false,
  ): boolean => {
    if (tx < 2 || ty < 2 || tx >= GLITTER_MAP_W - 2 || ty >= GLITTER_MAP_H - 1) return false;
    if (!force && occupied.has(key(tx, ty))) return false;
    mark(tx, ty);
    props.push({ tx, ty, kind, variant, hp, maxHp: hp, solid });
    return true;
  };

  // 3. Embedded dirty river stones bordering Glitter Pond while leaving wide walkable N/S/E/W approaches!
  const riverStones: Array<[number, number, number]> = [
    [24, 6, 0],
    [29, 6, 1],
    [23, 7, 2],
    [30, 7, 0],
    [23, 10, 1],
    [30, 10, 2],
    [24, 11, 2],
    [29, 11, 0],
  ];
  for (const [rx, ry, rv] of riverStones) {
    addProp(rx, ry, 'glitter_stone', rv, 999, true, true);
  }

  // Framing woodland trees & flowering bushes around the Glitter Pond clearing
  const framingProps: Array<[number, number, PropKind, number, number, boolean]> = [
    [21, 6, 'tree_oak', 0, 3, true],
    [32, 6, 'tree_oak', 0, 3, true],
    [21, 11, 'tree_pine', 0, 3, true],
    [32, 11, 'tree_pine', 0, 3, true],
    [22, 8, 'bush', 2, 2, false],
    [31, 9, 'bush', 0, 2, false],
  ];
  for (const [fx, fy, kind, variant, hp, solid] of framingProps) {
    addProp(fx, fy, kind, variant, hp, solid, true);
  }

  // Scenic signpost welcoming explorers to Glitter Pond (offset left so center approach stays wide open)
  const starterStructures: StarterStructureSeed[] = [
    { tx: 23, ty: 5, kind: 'sign', signText: 'Glitter Pond — Hold a Fade Coin & press USE to wish!' },
  ];
  for (const st of starterStructures) {
    mark(st.tx, st.ty);
  }

  const isWaterOrSea = (tx: number, ty: number) => {
    const g = ground[ty]?.[tx];
    return g === 'water' || g === 'sea';
  };
  const isNearWater = (x: number, y: number) =>
    isWaterOrSea(x, y - 1) ||
    isWaterOrSea(x, y + 1) ||
    isWaterOrSea(x - 1, y) ||
    isWaterOrSea(x + 1, y) ||
    isWaterOrSea(x - 1, y - 1) ||
    isWaterOrSea(x + 1, y - 1) ||
    isWaterOrSea(x - 1, y + 1) ||
    isWaterOrSea(x + 1, y + 1);

  const details: GroundDetailSeed[] = [];
  const detailFrames = [
    'flower_purple',
    'flower_daisy',
    'petals_0',
    'petals_1',
    'grass_tuft_0',
    'grass_tuft_1',
    'clover_0',
    'clover_1',
  ];

  // Add charming wildflowers & ground-embedded dirty pebbles around Glitter Pond's walkable shoreline
  const pondDetails: Array<[number, number, string]> = [
    [25, 6, 'flower_purple'],
    [26, 6, 'glitter_pebble_0'],
    [27, 6, 'glitter_pebble_1'],
    [28, 6, 'flower_daisy'],
    [25, 11, 'flower_daisy'],
    [26, 11, 'glitter_pebble_1'],
    [27, 11, 'glitter_pebble_0'],
    [28, 11, 'flower_purple'],
    [23, 8, 'glitter_pebble_0'],
    [30, 8, 'glitter_pebble_1'],
    [23, 9, 'clover_0'],
    [30, 9, 'clover_1'],
    [24, 5, 'glitter_pebble_1'],
    [29, 5, 'glitter_pebble_0'],
    [25, 12, 'glitter_pebble_0'],
    [28, 12, 'glitter_pebble_1'],
  ];
  for (const [fx, fy, frame] of pondDetails) {
    details.push({ tx: fx, ty: fy, frame });
  }

  // 4. Populate surrounding Southern Meadow (Grid 25) and Emerald Shore Grove (Grid 27)
  for (let y = 4; y < GLITTER_MAP_H - 1; y++) {
    for (let x = 2; x < GLITTER_MAP_W - 2; x++) {
      const g = ground[y][x];
      if (g !== 'grass' || occupied.has(key(x, y))) continue;
      if (isNearWater(x, y)) continue;

      const r = rng();
      if (r < 0.11) {
        addProp(x, y, rng() < 0.6 ? 'tree_oak' : 'tree_pine', 0, 3, true);
      } else if (r < 0.145) {
        addProp(x, y, rng() < 0.5 ? 'rock' : 'boulder', rng() < 0.5 ? 0 : 1, 4, true);
      } else if (r < 0.185) {
        const hasBerries = rng() < 0.4;
        addProp(x, y, 'bush', (rng() < 0.5 ? 0 : 1) + (hasBerries ? 2 : 0), 2, false);
      } else if (r < 0.21) {
        addProp(x, y, 'mushroom', Math.floor(rng() * 4), 1, false);
      } else if (r < 0.42) {
        details.push({
          tx: x,
          ty: y,
          frame: detailFrames[Math.floor(rng() * detailFrames.length)],
        });
      }
    }
  }

  return {
    width: GLITTER_MAP_W,
    height: GLITTER_MAP_H,
    ground,
    spawn: { tx: 26, ty: 1 },
    props,
    details,
    starterFarms: [],
    starterStructures,
  };
}

/**
 * Generates the 9 Eastern Wilds grids (Grids 28..36, 54x42 tiles) to the right of Grids 3, 6, and 9.
 * Features a western trailhead connecting smoothly from Grid 6, a winding eastern brook with a
 * wooden plank bridge, sunlit timber glades, boulder basins, wildflowers, and a hidden eastern chest.
 */
export function generateEasternWilds(seed = 20261230): GeneratedWorld {
  const rng = mulberry32(seed);
  const ground: GroundType[][] = [];

  for (let y = 0; y < EAST_MAP_H; y++) {
    const row: GroundType[] = [];
    for (let x = 0; x < EAST_MAP_W; x++) {
      row.push('grass');
    }
    ground.push(row);
  }

  // 1. Winding eastern brook running north-to-south through the middle column (x ~ 25..28)
  for (let y = 0; y < EAST_MAP_H; y++) {
    if (y >= 20 && y <= 22) {
      for (let x = 25; x <= 27; x++) {
        ground[y][x] = 'water';
      }
      continue;
    }
    const center = Math.round(26 + Math.sin(y * 0.19 + 0.6) * 2.1);
    const halfWidth = 1;
    for (let x = center - halfWidth; x <= center + halfWidth; x++) {
      if (x >= 4 && x < EAST_MAP_W - 4) {
        ground[y][x] = 'water';
      }
    }
  }

  // Small scenic pond in Grid 30 (Northeast Amber Glade)
  for (let y = 7; y <= 10; y++) {
    for (let x = 32; x <= 36; x++) {
      if (Math.hypot((x - 34) / 2.2, (y - 8.5) / 1.7) <= 1.05) {
        ground[y][x] = 'water';
      }
    }
  }

  // 1b. Organic stepped High-Ground Cliff Plateaus with natural dirt-path stairs across Eastern Wilds
  const elevated: boolean[][] = Array.from({ length: EAST_MAP_H }, () =>
    new Array<boolean>(EAST_MAP_W).fill(false),
  );
  const paintElevated = (x0: number, y0: number, x1: number, y1: number) => {
    for (let y = Math.max(0, y0); y <= Math.min(EAST_MAP_H - 2, y1); y++) {
      for (let x = Math.max(0, x0); x <= Math.min(EAST_MAP_W - 1, x1); x++) {
        if (ground[y][x] === 'water') continue;
        // Keep 1-tile shore buffer around water so cliffs never clip awkwardly into the brook/pond
        const adjWater =
          (x > 0 && ground[y][x - 1] === 'water') ||
          (x + 1 < EAST_MAP_W && ground[y][x + 1] === 'water') ||
          (y > 0 && ground[y - 1][x] === 'water') ||
          (y + 1 < EAST_MAP_H && ground[y + 1][x] === 'water');
        if (adjWater) continue;
        elevated[y][x] = true;
      }
    }
  };

  // NW Amber Pine Glade (Grid 28) — natural L-shaped stepped pine ridge overlooking the western meadow
  paintElevated(6, 1, 21, 5);
  paintElevated(6, 5, 14, 8);
  paintElevated(16, 4, 21, 6);

  // N / NE Whispering Ridge & Eastern Timber Peak (Grids 29 & 30) — sweeping stepped highland bluff
  paintElevated(30, 1, 52, 4);
  paintElevated(30, 4, 38, 6);
  paintElevated(41, 4, 52, 7);
  paintElevated(45, 7, 52, 13);

  // Mid-West Sunbeam Crossing (Grid 31) — organic stepped overlook north of the main road
  paintElevated(6, 12, 17, 17);
  paintElevated(9, 10, 19, 15);

  // Mid-East Mossy Brook Valley (Grid 32) — compact scenic terraced knoll east of the brook
  paintElevated(30, 13, 36, 17);
  paintElevated(31, 12, 35, 16);

  // SW Wildflower Flats (Grid 34) — broad organic meadow terrace (bottom-left spur removed)
  paintElevated(6, 25, 19, 30);
  paintElevated(9, 29, 21, 33);

  // S-Center Emerald Clearing (Grid 35) — stepped emerald bluff moved north away from the river bend
  paintElevated(30, 23, 36, 28);
  paintElevated(31, 27, 36, 30);

  // SE Far Eastern Wilds (Grid 36) — grand stepped highland overlook wrapping the southeast corner
  paintElevated(42, 26, 52, 32);
  paintElevated(40, 31, 52, 37);
  paintElevated(44, 36, 52, 40);

  // Derive highground and south-facing cliff walls automatically from the organic elevated mask
  for (let y = 0; y < EAST_MAP_H; y++) {
    for (let x = 0; x < EAST_MAP_W; x++) {
      if (!elevated[y][x]) continue;
      const southElevated = y + 1 < EAST_MAP_H && elevated[y + 1][x];
      const northElevated = y > 0 && elevated[y - 1][x];
      // Only place cliff on south-facing perimeter where there is elevated land above it
      if (!southElevated && northElevated) {
        ground[y][x] = 'cliff';
      } else if (northElevated || southElevated) {
        ground[y][x] = 'highground';
      }
    }
  }

  // Place varied, natural dirt-path stairways (2-wide and 3-wide, in sensible varied positions)
  const stairTiles: Array<{ x: number; y: number }> = [];
  const addStairway = (xStart: number, width: number, cliffY: number) => {
    for (let sx = xStart; sx < xStart + width; sx++) {
      if (
        sx >= 1 &&
        sx < EAST_MAP_W - 1 &&
        cliffY >= 1 &&
        cliffY < EAST_MAP_H - 1 &&
        ground[cliffY][sx] === 'cliff' &&
        ground[cliffY - 1][sx] === 'highground' &&
        ground[cliffY + 1][sx] === 'grass'
      ) {
        ground[cliffY][sx] = 'stairs';
        stairTiles.push({ x: sx, y: cliffY });
      }
    }
  };

  // Varied stairway placements matching each organic plateau's natural approach
  // Note: NW Amber Pine Glade west flank (x=10..11, y=8) stays a solid cliff connected via cliff_bridge to the plateau below!
  addStairway(18, 2, 6);  // NW Amber Pine Glade (east step)
  addStairway(33, 2, 6);  // N Whispering Ridge (west of pond)
  addStairway(42, 2, 7);  // NE Eastern Timber Peak (north trail)
  addStairway(47, 3, 13); // NE Timber Terrace (wide overlook approach)
  addStairway(13, 2, 17); // Mid-West Sunbeam Crossing
  addStairway(32, 2, 17); // Mid-East Mossy Brook Knoll
  addStairway(15, 3, 33); // SW Wildflower Flats (wide main terrace)
  addStairway(32, 2, 30); // S-Center Emerald Bluff (shifted north away from river)
  addStairway(41, 2, 37); // SE Far Eastern Wilds (west flank)
  addStairway(47, 2, 40); // SE Far Eastern Wilds (south-east spur)

  const isNextToWater = (x: number, y: number) =>
    (y > 0 && ground[y - 1][x] === 'water') ||
    (y < EAST_MAP_H - 1 && ground[y + 1][x] === 'water') ||
    (x > 0 && ground[y][x - 1] === 'water') ||
    (x < EAST_MAP_W - 1 && ground[y][x + 1] === 'water');

  const isNearElevated = (x: number, y: number) =>
    (y > 0 && (ground[y - 1][x] === 'cliff' || ground[y - 1][x] === 'highground' || ground[y - 1][x] === 'stairs')) ||
    (y < EAST_MAP_H - 1 && (ground[y + 1][x] === 'cliff' || ground[y + 1][x] === 'highground' || ground[y + 1][x] === 'stairs')) ||
    (x > 0 && (ground[y][x - 1] === 'cliff' || ground[y][x - 1] === 'highground' || ground[y][x - 1] === 'stairs')) ||
    (x < EAST_MAP_W - 1 && (ground[y][x + 1] === 'cliff' || ground[y][x + 1] === 'highground' || ground[y][x + 1] === 'stairs'));

  // 2. Dirt trail continuing east from Grid 6 (y = 21) across the brook bridge into the Far Eastern Wilds
  for (let x = 0; x <= 42; x++) {
    if (ground[21][x] === 'grass' && !isNextToWater(x, 21)) {
      ground[21][x] = 'dirt';
    }
  }
  // North-south trail branch on the eastern side (x = 38, y = 12..33)
  for (let y = 12; y <= 33; y++) {
    if (ground[y][38] === 'grass' && !isNextToWater(38, y)) {
      ground[y][38] = 'dirt';
    }
  }
  // Cozy dirt clearing around the eastern treasure camp (x = 39..44, y = 19..23)
  for (let y = 19; y <= 23; y++) {
    for (let x = 39; x <= 44; x++) {
      if (ground[y][x] === 'grass' && !isNextToWater(x, y)) {
        ground[y][x] = 'dirt';
      }
    }
  }
  // Natural dirt landing pads right below each stairway so dirt-path ramps blend organically into the meadow
  for (const st of stairTiles) {
    const by = st.y + 1;
    if (by < EAST_MAP_H - 1 && ground[by][st.x] === 'grass' && !isNextToWater(st.x, by)) {
      ground[by][st.x] = 'dirt';
    }
  }

  const occupied = new Set<string>();
  const key = (tx: number, ty: number) => `${tx},${ty}`;
  const mark = (tx: number, ty: number) => occupied.add(key(tx, ty));

  // Keep western entry border (x = 0..4) completely clear so entering from Grids 3, 6, or 9 is always unobstructed
  for (let y = 0; y < EAST_MAP_H; y++) {
    for (let x = 0; x <= 4; x++) {
      mark(x, y);
    }
  }

  // Keep all stairways and their top/bottom landing tiles unobstructed
  for (const st of stairTiles) {
    mark(st.x, st.y);
    mark(st.x, st.y - 1);
    mark(st.x, st.y + 1);
  }

  // Keep the elevated cliff bridge (connecting Amber Pine Glade y=7 to Sunbeam Crossing y=10) and both approaches clear
  for (let by = 7; by <= 10; by++) {
    mark(10, by);
    mark(11, by);
  }

  // Reserve bridge approach & eastern camp clearing
  for (let y = 19; y <= 23; y++) {
    for (let x = 23; x <= 30; x++) {
      mark(x, y);
    }
    for (let x = 38; x <= 45; x++) {
      mark(x, y);
    }
  }

  const starterStructures: StarterStructureSeed[] = [
    { tx: 5, ty: 20, kind: 'sign', signText: 'Eastern Wilds — Climb stone stairs to explore the highlands!' },
    // Elevated wooden cliff bridge connecting Amber Pine Glade cliff (y=7) to Sunbeam Crossing cliff (y=10)
    { tx: 10, ty: 8, kind: 'cliff_bridge' },
    { tx: 11, ty: 8, kind: 'cliff_bridge' },
    { tx: 10, ty: 9, kind: 'cliff_bridge' },
    { tx: 11, ty: 9, kind: 'cliff_bridge' },
    // Intact wooden plank bridge across the Mossy Brook at y = 21
    { tx: 24, ty: 21, kind: 'plank' },
    { tx: 25, ty: 21, kind: 'plank' },
    { tx: 26, ty: 21, kind: 'plank' },
    { tx: 27, ty: 21, kind: 'plank' },
    { tx: 28, ty: 21, kind: 'plank' },
    // Cozy outpost in Ancient Boulder Basin (Grid 33)
    { tx: 42, ty: 21, kind: 'chest' },
    { tx: 40, ty: 20, kind: 'lamppost' },
  ];
  for (const st of starterStructures) {
    mark(st.tx, st.ty);
  }

  const props: WorldPropSeed[] = [];
  const addProp = (
    tx: number,
    ty: number,
    kind: PropKind,
    variant: number,
    hp: number,
    solid: boolean,
    force = false,
  ): boolean => {
    if (tx < 2 || ty < 1 || tx >= EAST_MAP_W - 2 || ty >= EAST_MAP_H - 2) return false;
    if (!force && occupied.has(key(tx, ty))) return false;
    mark(tx, ty);
    props.push({ tx, ty, kind, variant, hp, maxHp: hp, solid });
    return true;
  };

  // Scenic fallen log & boulder framing the eastern clearing
  addProp(41, 23, 'log_fallen', 0, 3, true, true);
  addProp(44, 19, 'boulder', 0, 4, true, true);

  const details: GroundDetailSeed[] = [];
  const detailFrames = [
    'petals_0',
    'petals_1',
    'flower_purple',
    'flower_daisy',
    'grass_tuft_0',
    'grass_tuft_1',
    'clover_0',
    'clover_1',
  ];

  for (let y = 1; y < EAST_MAP_H - 2; y++) {
    for (let x = 3; x < EAST_MAP_W - 2; x++) {
      const g = ground[y][x];
      if (g === 'water') {
        if (!occupied.has(key(x, y)) && rng() < 0.05) {
          addProp(x, y, 'lilypad', rng() < 0.4 ? 1 : 0, 999, false);
        }
        continue;
      }
      if (g === 'cliff' || g === 'stairs') continue;
      if (g === 'highground') {
        // Place sparse scenic trees, bushes, rocks & flowers atop the walkable raised high-ground plateaus
        const cliffOrStairsBelow =
          y + 1 < EAST_MAP_H && (ground[y + 1][x] === 'cliff' || ground[y + 1][x] === 'stairs');
        if (!cliffOrStairsBelow && !occupied.has(key(x, y))) {
          const hr = rng();
          if (hr < 0.085) {
            addProp(x, y, rng() < 0.65 ? 'tree_pine' : 'tree_oak', 0, 3, true);
          } else if (hr < 0.135) {
            addProp(x, y, 'bush', rng() < 0.5 ? 0 : 2, 2, false);
          } else if (hr < 0.16) {
            addProp(x, y, 'rock', 0, 4, true);
          } else if (hr < 0.34) {
            details.push({
              tx: x,
              ty: y,
              frame: detailFrames[Math.floor(rng() * detailFrames.length)],
            });
          }
        }
        continue;
      }
      if (g === 'dirt' || occupied.has(key(x, y))) continue;

      const reg = getEastRegionAt(x, y);
      const r = rng();
      const pineBias = reg.row === 0 ? 0.68 : 0.4;
      const nearWater =
        isNextToWater(x, y) ||
        (y > 0 && x > 0 && ground[y - 1][x - 1] === 'water') ||
        (y > 0 && x < EAST_MAP_W - 1 && ground[y - 1][x + 1] === 'water') ||
        (y < EAST_MAP_H - 1 && x > 0 && ground[y + 1][x - 1] === 'water') ||
        (y < EAST_MAP_H - 1 && x < EAST_MAP_W - 1 && ground[y + 1][x + 1] === 'water');
      const nearCliff = isNearElevated(x, y);

      // Open meadow feel: much sparser trees & stones than before
      if (r < 0.032) {
        if (!nearWater && !nearCliff) {
          addProp(x, y, rng() < pineBias ? 'tree_pine' : 'tree_oak', 0, 3, true);
        }
      } else if (r < 0.048) {
        if (!nearWater && !nearCliff) {
          addProp(x, y, rng() < 0.5 ? 'boulder' : 'rock', rng() < 0.5 ? 0 : 1, 4, true);
        }
      } else if (r < 0.072) {
        if (!nearWater) {
          const hasBerries = rng() < 0.45;
          addProp(x, y, 'bush', (rng() < 0.5 ? 0 : 1) + (hasBerries ? 2 : 0), 2, false);
        }
      } else if (r < 0.09) {
        if (!nearWater) {
          addProp(x, y, 'mushroom', Math.floor(rng() * 4), 1, false);
        }
      } else if (r < 0.102) {
        if (!nearWater) {
          addProp(x, y, 'twig', rng() < 0.5 ? 0 : 1, 1, false);
        }
      } else if (r < 0.30) {
        if (!isNextToWater(x, y)) {
          details.push({
            tx: x,
            ty: y,
            frame: detailFrames[Math.floor(rng() * detailFrames.length)],
          });
        }
      }
    }
  }

  return {
    width: EAST_MAP_W,
    height: EAST_MAP_H,
    ground,
    spawn: { tx: 2, ty: 21 },
    props,
    details,
    starterFarms: [],
    starterStructures,
  };
}
