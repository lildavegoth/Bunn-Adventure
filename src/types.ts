export type Direction = 'up' | 'down' | 'left' | 'right';

export type EquipSlot = 'head' | 'body' | 'bottom' | 'shoes' | 'extra';

export type ItemRarity = 'common' | 'uncommon' | 'rare' | 'super_rare' | 'ultra_rare';

export type CraftStation = 'hand' | 'carpenter' | 'workbench';

export type ZoneId = 'main' | 'north' | 'south' | 'glitter' | 'east' | 'house' | 'fishing_hut';

export type EmblemRarity = 'common' | 'rare' | 'epic' | 'legendary';

export type EmblemId =
  | 'fast_runner'
  | 'iron_stomach'
  | 'timber_striker'
  | 'keen_angler'
  | 'sunlit_ward'
  | 'berserk_wand'
  | 'vital_bloom'
  | 'golden_fortune';

export interface EmblemDef {
  id: EmblemId;
  name: string;
  rarity: EmblemRarity;
  iconKey: string;
  goodText: string;
  badText: string;
}

export const MAX_EQUIPPED_EMBLEMS = 3;

export const EMBLEM_RARITY_META: Record<
  EmblemRarity,
  { label: string; color: string; weight: number; glow: number }
> = {
  common: { label: 'Common', color: '#e8e8e8', weight: 52, glow: 0xe8e8e8 },
  rare: { label: 'Rare', color: '#3b8ef0', weight: 30, glow: 0x4da6ff },
  epic: { label: 'Epic', color: '#9b4de0', weight: 13, glow: 0xc47aff },
  legendary: { label: 'Legendary', color: '#e0a214', weight: 5, glow: 0xffd24d },
};

export const EMBLEMS: Record<EmblemId, EmblemDef> = {
  fast_runner: {
    id: 'fast_runner',
    name: 'Fast Runner',
    rarity: 'common',
    iconKey: 'emblem_fast_runner',
    goodText: '+22% walking & sailing speed',
    badText: '+20% faster hunger drain',
  },
  iron_stomach: {
    id: 'iron_stomach',
    name: 'Iron Stomach',
    rarity: 'common',
    iconKey: 'emblem_iron_stomach',
    goodText: '-30% hunger & thirst drain',
    badText: '-10% movement speed',
  },
  timber_striker: {
    id: 'timber_striker',
    name: 'Timber Striker',
    rarity: 'common',
    iconKey: 'emblem_timber_striker',
    goodText: '+1 bonus Wood or Stone per chop/mine',
    badText: '+25% stamina cost per tool swing',
  },
  keen_angler: {
    id: 'keen_angler',
    name: 'Keen Angler',
    rarity: 'rare',
    iconKey: 'emblem_keen_angler',
    goodText: '+35% faster fish bites & catch speed',
    badText: '+15% damage taken from monsters',
  },
  sunlit_ward: {
    id: 'sunlit_ward',
    name: 'Sunlit Ward',
    rarity: 'rare',
    iconKey: 'emblem_sunlit_ward',
    goodText: '+40% Lantern charge & -25% Spirit dmg',
    badText: '+25% faster thirst drain in daytime',
  },
  berserk_wand: {
    id: 'berserk_wand',
    name: 'Berserk Wand',
    rarity: 'epic',
    iconKey: 'emblem_berserk_wand',
    goodText: '+2 bonus Wand damage & quicker swings',
    badText: 'Wand uses +1 extra durability per hit',
  },
  vital_bloom: {
    id: 'vital_bloom',
    name: 'Vital Bloom',
    rarity: 'epic',
    iconKey: 'emblem_vital_bloom',
    goodText: 'Passive +1 HP heal every 6 seconds',
    badText: '+25% faster hunger & thirst drain',
  },
  golden_fortune: {
    id: 'golden_fortune',
    name: 'Golden Fortune',
    rarity: 'legendary',
    iconKey: 'emblem_golden_fortune',
    goodText: '+15% speed, +1 Wand dmg & +50% EXP',
    badText: '+30% damage taken from monsters',
  },
};

export const EMBLEM_LIST: EmblemDef[] = Object.values(EMBLEMS);

export type ItemId =
  | 'magic_wand'
  | 'lantern'
  | 'torch'
  | 'fade_coin'
  | 'wood'
  | 'stone'
  | 'fiber'
  | 'slime_ball'
  | 'bat_wing'
  | 'wand_repair_box'
  | 'pan'
  | 'shade_leaf'
  | 'mushroom'
  | 'carrot'
  | 'cabbage'
  | 'pumpkin'
  | 'strawberry'
  | 'red_berry'
  | 'raw_chicken'
  | 'raw_beef'
  | 'fish_shrimp'
  | 'fish_bluefin'
  | 'fish_green_bass'
  | 'fish_sunfish'
  | 'fish_clownfish'
  | 'fish_octopus'
  | 'fish_swordfish'
  | 'fish_tuna'
  | 'fish_shark'
  | 'fish_whale'
  | 'roasted_shroom'
  | 'carrot_stew'
  | 'cabbage_soup'
  | 'pumpkin_pie'
  | 'berry_jam'
  | 'fried_chicken'
  | 'chicken_soup'
  | 'steak'
  | 'shrimp_skewer'
  | 'grilled_bluefin'
  | 'herb_bass'
  | 'sunfish_stew'
  | 'clownfish_roll'
  | 'grilled_octopus'
  | 'grilled_swordfish'
  | 'tuna_sashimi'
  | 'shark_fin_soup'
  | 'whale_feast'
  | 'seed_carrot'
  | 'seed_cabbage'
  | 'seed_pumpkin'
  | 'seed_strawberry'
  | 'bench'
  | 'workbench'
  | 'campfire'
  | 'bed'
  | 'sign'
  | 'fence'
  | 'fence_gate'
  | 'chest'
  | 'house'
  | 'lamppost'
  | 'plank'
  | 'boat'
  | 'well'
  | 'furn_shelf'
  | 'furn_bulletin'
  | 'furn_chair'
  | 'furn_crate'
  | 'furn_barrel'
  | 'furn_table'
  | 'furn_signpost'
  | 'furn_hanging_sign'
  | 'backpack'
  | 'leaf_hat'
  | 'wood_vest'
  | 'explorer_pants'
  | 'leaf_boots';

export type CropType = 'carrot' | 'cabbage' | 'pumpkin' | 'strawberry';

export interface ItemDef {
  id: ItemId;
  name: string;
  category: 'tool' | 'resource' | 'food' | 'seed' | 'placeable' | 'equipment';
  rarity?: ItemRarity;
  description: string;
  obtainInfo?: string;
  equipSlot?: EquipSlot;
  hunger?: number;
  thirst?: number;
  hp?: number;
  coolingSec?: number;
  regenHp?: number;
  regenIntervalSec?: number;
  regenDurationSec?: number;
  stormWarmth?: number;
  maxHpBonus?: number;
  cropType?: CropType;
  placeWaterOnly?: boolean;
  placeLandOnly?: boolean;
  iconKey: string;
  iconFrame?: string | number;
}

export interface InventorySlot {
  itemId: ItemId;
  count: number;
  durability?: number;
  maxDurability?: number;
  torchAttached?: boolean;
}

export type DailyQuestKind =
  | 'chop_wood'
  | 'mine_stone'
  | 'catch_fish'
  | 'defeat_slime'
  | 'defeat_bat'
  | 'craft_item'
  | 'harvest_crop';

export interface DailyQuest {
  id: string;
  kind: DailyQuestKind;
  title: string;
  desc: string;
  iconItemId: ItemId;
  target: number;
  progress: number;
  rewardCoins: number;
  rewardExp: number;
  claimed: boolean;
}

export type EquipmentState = Record<EquipSlot, InventorySlot | null>;

export interface AudioSettings {
  musicEnabled: boolean;
  sfxEnabled: boolean;
}

export interface GraphicsSettings {
  quality: 'high' | 'low';
  noCharacterShadow: boolean;
  outlineIndicator: boolean;
}

export interface SignDirections {
  up?: string;
  right?: string;
  left?: string;
  down?: string;
}

export interface AnalogPosition {
  xRatio: number;
  yRatio: number;
}

export interface DevFlags {
  unlocked: boolean;
  godMode: boolean;
  ignoredByMonsters: boolean;
  fly: boolean;
  freeCrafting: boolean;
  infiniteFadeCoins: boolean;
  timeSpeed: boolean;
  alwaysDay: boolean;
  loggingEnabled: boolean;
}

export interface RecipeDef {
  id: string;
  result: ItemId;
  amount: number;
  station: CraftStation;
  desc: string;
  cost: Partial<Record<ItemId, number>>;
}

export interface CookingRecipeDef {
  id: string;
  result: ItemId;
  amount: number;
  desc: string;
  cost: Partial<Record<ItemId, number>>;
}

export interface SavedProp {
  tx: number;
  ty: number;
  kind: string;
  variant: number;
  hp: number;
  maxHp: number;
  solid: boolean;
}

export interface SavedFarm {
  tx: number;
  ty: number;
  watered: boolean;
  waterTimer: number;
  crop: CropType | null;
  stage: number;
  growthTimer: number;
  withered: boolean;
  emptyTimer?: number;
}

export interface SavedStructure {
  tx: number;
  ty: number;
  kind: string;
  solid: boolean;
  open?: boolean;
  orientation?: 'h' | 'v';
  signText?: string;
  signDirections?: SignDirections;
  chestSlots?: Array<InventorySlot | null>;
}

export interface SaveData {
  version: number;
  savedAt: number;
  px: number;
  py: number;
  facing: Direction;
  inBoat: boolean;
  hp: number;
  maxHp?: number;
  hunger: number;
  thirst: number;
  lantern: number;
  coolingSec: number;
  coldChill?: number;
  stormWarmthSec?: number;
  regenSec?: number;
  day: number;
  dayTime: number;
  score: number;
  coins?: number;
  rodLevel?: number;
  registeredItems?: ItemId[];
  dailyQuestDay?: number;
  dailyQuestResetKey?: string;
  dailyQuests?: DailyQuest[];
  exp?: number;
  level?: number;
  heatwave: boolean;
  fallWinds?: boolean;
  benchUnlocked: boolean;
  workbenchUnlocked?: boolean;
  bridgeRepaired?: boolean;
  northBridgeRepaired?: boolean;
  houseBuilt?: boolean;
  zone?: ZoneId;
  selectedIndex: number;
  hotbar: Array<InventorySlot | null>;
  inventory: Array<InventorySlot | null>;
  equipment: EquipmentState;
  props: SavedProp[];
  farms: SavedFarm[];
  structures: SavedStructure[];
  houseStructures?: SavedStructure[];
  northLoaded?: boolean;
  northProps?: SavedProp[];
  northStructures?: SavedStructure[];
  southLoaded?: boolean;
  southProps?: SavedProp[];
  southStructures?: SavedStructure[];
  glitterLoaded?: boolean;
  glitterProps?: SavedProp[];
  glitterStructures?: SavedStructure[];
  eastLoaded?: boolean;
  eastProps?: SavedProp[];
  eastStructures?: SavedStructure[];
  ownedEmblems?: Partial<Record<EmblemId, number>>;
  ownedEmblemOrder?: EmblemId[];
  equippedEmblems?: Array<EmblemId | null>;
  fadeCoinsGranted?: boolean;
}

export const MAGIC_WAND_MAX_DURABILITY = 700;
export const MAX_ITEM_STACK = 350;

export const RARITY_LABELS: Record<ItemRarity, string> = {
  common: 'Common',
  uncommon: 'Uncommon',
  rare: 'Rare',
  super_rare: 'Super Rare',
  ultra_rare: 'Ultra Rare',
};

export const COLLECTION_RARITY_EXP: Record<ItemRarity, number> = {
  common: 10,
  uncommon: 20,
  rare: 40,
  super_rare: 75,
  ultra_rare: 120,
};

export const ITEMS: Record<ItemId, ItemDef> = {
  magic_wand: {
    id: 'magic_wand',
    name: 'Magic Wand',
    category: 'tool',
    rarity: 'uncommon',
    description: 'All-in-one wand: slash foes, chop trees, mine stone, till & water (3rd hit = Crit!)',
    iconKey: 'icon_magic_wand',
  },
  lantern: {
    id: 'lantern',
    name: 'Spirit Lantern',
    category: 'tool',
    rarity: 'uncommon',
    description: 'Daylight-charged glow that pushes back night phantoms',
    iconKey: 'icon_lantern',
  },
  torch: {
    id: 'torch',
    name: 'Pack Torch',
    category: 'resource',
    description: 'Drag onto your Backpack in Inventory to attach for constant warm torchlight!',
    iconKey: 'icon_torch',
  },
  fade_coin: {
    id: 'fade_coin',
    name: 'Fade Coin',
    category: 'resource',
    rarity: 'super_rare',
    description: 'Rare, valuable ancient treasure! Toss at Glitter Pond (USE) for Emblems, or trade with Kai for 100 G.',
    iconKey: 'icon_fade_coin',
  },
  pan: {
    id: 'pan',
    name: 'Wooden Pan',
    category: 'tool',
    rarity: 'common',
    description: 'Keep in your bag to cook hearty meals at any Campfire!',
    iconKey: 'icon_pan',
  },
  wood: {
    id: 'wood',
    name: 'Wood Log',
    category: 'resource',
    description: 'Basic timber for benches, bridges & shelters',
    iconKey: 'nature',
    iconFrame: 'log_pile',
  },
  stone: {
    id: 'stone',
    name: 'Stone',
    category: 'resource',
    description: 'Sturdy rock for campfires, lampposts & wells',
    iconKey: 'nature',
    iconFrame: 'rock_med',
  },
  fiber: {
    id: 'fiber',
    name: 'Plant Fiber',
    category: 'resource',
    rarity: 'common',
    description: 'Woven reed & leaf fiber for backpacks, clothes, beds & seeds',
    iconKey: 'details',
    iconFrame: 'grass_tuft_0',
  },
  slime_ball: {
    id: 'slime_ball',
    name: 'Slime Ball',
    category: 'resource',
    rarity: 'common',
    description: 'Bouncy gel dropped by Slimes. Needed to craft a Workbench.',
    iconKey: 'icon_slime_ball',
  },
  bat_wing: {
    id: 'bat_wing',
    name: 'Bat Wing',
    category: 'resource',
    rarity: 'rare',
    description: 'Rare drop from defeated Bats. Used to craft Magic Wand Repair Box.',
    iconKey: 'icon_bat_wing',
  },
  wand_repair_box: {
    id: 'wand_repair_box',
    name: 'Magic Wand Repair Box',
    category: 'resource',
    rarity: 'rare',
    description: 'Select & press Use (F) to repair your Magic Wand to 100%!',
    iconKey: 'icon_wand_repair_box',
  },
  shade_leaf: {
    id: 'shade_leaf',
    name: 'Shade Leaf',
    category: 'food',
    description: 'Cool dew-soaked leaf: +28 H2O & Heatwave Shield',
    thirst: 28,
    hunger: 6,
    coolingSec: 16,
    iconKey: 'nature',
    iconFrame: 'bush_0',
  },
  mushroom: {
    id: 'mushroom',
    name: 'Wild Shroom',
    category: 'food',
    description: 'Foraged forest mushroom: +20 Food, +6 HP',
    hunger: 20,
    hp: 6,
    iconKey: 'nature',
    iconFrame: 'shroom_red',
  },
  carrot: {
    id: 'carrot',
    name: 'Carrot',
    category: 'food',
    description: 'Crisp garden carrot: +24 Food, +14 H2O, +10 HP',
    hunger: 24,
    thirst: 14,
    hp: 10,
    iconKey: 'crops',
    iconFrame: 'item_carrot',
  },
  cabbage: {
    id: 'cabbage',
    name: 'Cabbage',
    category: 'food',
    description: 'Hearty cabbage: +34 Food, +10 H2O, +12 HP',
    hunger: 34,
    thirst: 10,
    hp: 12,
    iconKey: 'crops',
    iconFrame: 'item_cabbage',
  },
  pumpkin: {
    id: 'pumpkin',
    name: 'Pumpkin',
    category: 'food',
    description: 'Golden autumn pumpkin: +48 Food, +18 HP',
    hunger: 48,
    hp: 18,
    iconKey: 'crops',
    iconFrame: 'item_pumpkin',
  },
  strawberry: {
    id: 'strawberry',
    name: 'Strawberry',
    category: 'food',
    description: 'Juicy berry: +16 Food, +32 H2O, +8 HP',
    hunger: 16,
    thirst: 32,
    hp: 8,
    iconKey: 'crops',
    iconFrame: 'item_strawberry',
  },
  red_berry: {
    id: 'red_berry',
    name: 'Red Berry',
    category: 'food',
    rarity: 'common',
    description: 'Wild red bush berries: +18 Food, +16 H2O, +10 HP!',
    hunger: 18,
    thirst: 16,
    hp: 10,
    iconKey: 'icon_red_berry',
  },
  roasted_shroom: {
    id: 'roasted_shroom',
    name: 'Roasted Shrooms',
    category: 'food',
    rarity: 'uncommon',
    description: 'Savory campfire mushrooms: +44 Food, +18 HP',
    hunger: 44,
    hp: 18,
    iconKey: 'icon_roasted_shroom',
  },
  carrot_stew: {
    id: 'carrot_stew',
    name: 'Carrot Stew',
    category: 'food',
    rarity: 'uncommon',
    description: 'Warm garden stew: +52 Food, +26 H2O, +24 HP',
    hunger: 52,
    thirst: 26,
    hp: 24,
    iconKey: 'icon_carrot_stew',
  },
  cabbage_soup: {
    id: 'cabbage_soup',
    name: 'Cabbage Soup',
    category: 'food',
    rarity: 'uncommon',
    description: 'Rich woodland soup: +62 Food, +24 H2O, +30 HP',
    hunger: 62,
    thirst: 24,
    hp: 30,
    iconKey: 'icon_cabbage_soup',
  },
  pumpkin_pie: {
    id: 'pumpkin_pie',
    name: 'Pumpkin Pie',
    category: 'food',
    rarity: 'rare',
    description: 'Golden spiced pie: +82 Food, +20 H2O, +42 HP',
    hunger: 82,
    thirst: 20,
    hp: 42,
    iconKey: 'icon_pumpkin_pie',
  },
  berry_jam: {
    id: 'berry_jam',
    name: 'Cool Berry Jam',
    category: 'food',
    rarity: 'uncommon',
    description: 'Refreshing sweet jam: +36 Food, +58 H2O, +18 HP & Heat Shield',
    hunger: 36,
    thirst: 58,
    hp: 18,
    coolingSec: 22,
    iconKey: 'icon_berry_jam',
  },
  raw_chicken: {
    id: 'raw_chicken',
    name: 'Raw Chicken',
    category: 'food',
    rarity: 'common',
    description: 'Dropped by Chickens (+10 Food, +2 HP). Cook at Campfire into Fried Chicken or Soup!',
    hunger: 10,
    hp: 2,
    iconKey: 'icon_raw_chicken',
  },
  raw_beef: {
    id: 'raw_beef',
    name: 'Beef',
    category: 'food',
    rarity: 'common',
    description: 'Dropped by Cows (+14 Food, +4 HP). Cook at Campfire into hearty Steak!',
    hunger: 14,
    hp: 4,
    iconKey: 'icon_raw_beef',
  },
  fried_chicken: {
    id: 'fried_chicken',
    name: 'Fried Chicken',
    category: 'food',
    rarity: 'uncommon',
    description: 'Crispy poultry: +55 Food, +18 HP & heals +1 HP every 5s for 30s!',
    hunger: 55,
    hp: 18,
    regenHp: 1,
    regenIntervalSec: 5,
    regenDurationSec: 30,
    iconKey: 'icon_fried_chicken',
  },
  chicken_soup: {
    id: 'chicken_soup',
    name: 'Chicken Soup',
    category: 'food',
    rarity: 'rare',
    description: 'Warming broth: +50 Food, +35 H2O, +22 HP & reduces Storm breeze chill by 5!',
    hunger: 50,
    thirst: 35,
    hp: 22,
    stormWarmth: 5,
    iconKey: 'icon_chicken_soup',
  },
  steak: {
    id: 'steak',
    name: 'Steak',
    category: 'food',
    rarity: 'rare',
    description: 'Seared prime steak: +75 Food, +35 HP & permanently increases Max HP by +10!',
    hunger: 75,
    hp: 35,
    maxHpBonus: 10,
    iconKey: 'icon_steak',
  },
  fish_shrimp: {
    id: 'fish_shrimp',
    name: 'River Shrimp',
    category: 'food',
    rarity: 'common',
    description: 'Fresh coral river shrimp (+10 Food, +4 HP). Cook into Crispy Shrimp Skewer!',
    hunger: 10,
    hp: 4,
    iconKey: 'icon_fish_shrimp',
  },
  fish_bluefin: {
    id: 'fish_bluefin',
    name: 'River Bluefin',
    category: 'food',
    rarity: 'common',
    description: 'Sleek silver-blue mackerel (+14 Food, +6 HP). Grill over a Campfire!',
    hunger: 14,
    hp: 6,
    iconKey: 'icon_fish_bluefin',
  },
  fish_green_bass: {
    id: 'fish_green_bass',
    name: 'Green Bass',
    category: 'food',
    rarity: 'uncommon',
    description: 'Plump emerald river bass (+16 Food, +8 HP). Great with Shade Leaf!',
    hunger: 16,
    hp: 8,
    iconKey: 'icon_fish_green_bass',
  },
  fish_sunfish: {
    id: 'fish_sunfish',
    name: 'Striped Sunfish',
    category: 'food',
    rarity: 'uncommon',
    description: 'Bright striped sunfish (+18 Food, +8 HP). Simmer into Golden Sunfish Stew!',
    hunger: 18,
    hp: 8,
    iconKey: 'icon_fish_sunfish',
  },
  fish_clownfish: {
    id: 'fish_clownfish',
    name: 'Clownfish',
    category: 'food',
    rarity: 'rare',
    description: 'Vibrant banded river clownfish (+20 Food, +10 HP). Roll with Cabbage!',
    hunger: 20,
    hp: 10,
    iconKey: 'icon_fish_clownfish',
  },
  fish_octopus: {
    id: 'fish_octopus',
    name: 'River Octopus',
    category: 'food',
    rarity: 'rare',
    description: 'Rare jade-teal river octopus (+22 Food, +12 HP). Cook into Grilled Octopus!',
    hunger: 22,
    hp: 12,
    iconKey: 'icon_fish_octopus',
  },
  fish_swordfish: {
    id: 'fish_swordfish',
    name: 'Swordfish',
    category: 'food',
    rarity: 'rare',
    description: 'Swift ocean billfish caught ONLY in the Sea (+28 Food, +14 HP). Grill into Swordfish Steak!',
    hunger: 28,
    hp: 14,
    iconKey: 'icon_fish_swordfish',
  },
  fish_tuna: {
    id: 'fish_tuna',
    name: 'Giant Tuna',
    category: 'food',
    rarity: 'rare',
    description: 'Heavy deep-sea bluefin tuna caught ONLY in the Sea (+32 Food, +16 HP).',
    hunger: 32,
    hp: 16,
    iconKey: 'icon_fish_tuna',
  },
  fish_shark: {
    id: 'fish_shark',
    name: 'Great Shark',
    category: 'food',
    rarity: 'super_rare',
    description: 'Mighty sea predator caught ONLY in the Sea (+38 Food, +20 HP). Sells for big Coins!',
    hunger: 38,
    hp: 20,
    iconKey: 'icon_fish_shark',
  },
  fish_whale: {
    id: 'fish_whale',
    name: 'Ocean Whale',
    category: 'food',
    rarity: 'ultra_rare',
    description: 'Legendary giant caught ONLY in the Sea (+45 Food, +26 HP). Priceless angler trophy!',
    hunger: 45,
    hp: 26,
    iconKey: 'icon_fish_whale',
  },
  shrimp_skewer: {
    id: 'shrimp_skewer',
    name: 'Shrimp Skewer',
    category: 'food',
    rarity: 'uncommon',
    description: 'Char-grilled shrimp skewer: +40 Food, +15 H2O, +18 HP!',
    hunger: 40,
    thirst: 15,
    hp: 18,
    iconKey: 'icon_shrimp_skewer',
  },
  grilled_bluefin: {
    id: 'grilled_bluefin',
    name: 'Grilled Bluefin',
    category: 'food',
    rarity: 'uncommon',
    description: 'Flaky campfire-grilled bluefin: +54 Food, +24 HP!',
    hunger: 54,
    hp: 24,
    iconKey: 'icon_grilled_bluefin',
  },
  herb_bass: {
    id: 'herb_bass',
    name: 'Herb-Crusted Bass',
    category: 'food',
    rarity: 'uncommon',
    description: 'Cool herb-seared bass: +60 Food, +25 H2O, +28 HP & 20s Heat Shield!',
    hunger: 60,
    thirst: 25,
    hp: 28,
    coolingSec: 20,
    iconKey: 'icon_herb_bass',
  },
  sunfish_stew: {
    id: 'sunfish_stew',
    name: 'Golden Fish Stew',
    category: 'food',
    rarity: 'rare',
    description: 'Savory sunfish stew: +64 Food, +35 H2O, +28 HP & heals +1 HP every 5s for 35s!',
    hunger: 64,
    thirst: 35,
    hp: 28,
    regenHp: 1,
    regenIntervalSec: 5,
    regenDurationSec: 35,
    iconKey: 'icon_sunfish_stew',
  },
  clownfish_roll: {
    id: 'clownfish_roll',
    name: 'Clownfish Roll',
    category: 'food',
    rarity: 'rare',
    description: 'Delicate spiced fish roll: +58 Food, +30 H2O, +32 HP & reduces Storm chill by 5!',
    hunger: 58,
    thirst: 30,
    hp: 32,
    stormWarmth: 5,
    iconKey: 'icon_clownfish_roll',
  },
  grilled_octopus: {
    id: 'grilled_octopus',
    name: 'Grilled Octopus',
    category: 'food',
    rarity: 'rare',
    description: 'Masterwork campfire octopus: +80 Food, +45 HP & permanently increases Max HP by +5!',
    hunger: 80,
    hp: 45,
    maxHpBonus: 5,
    iconKey: 'icon_grilled_octopus',
  },
  grilled_swordfish: {
    id: 'grilled_swordfish',
    name: 'Swordfish Steak',
    category: 'food',
    rarity: 'rare',
    description: 'Char-seared sea swordfish: +84 Food, +20 H2O, +42 HP & 25s Heat Shield!',
    hunger: 84,
    thirst: 20,
    hp: 42,
    coolingSec: 25,
    iconKey: 'icon_grilled_swordfish',
  },
  tuna_sashimi: {
    id: 'tuna_sashimi',
    name: 'Seared Tuna Plate',
    category: 'food',
    rarity: 'rare',
    description: 'Rich ocean tuna platter: +88 Food, +35 H2O, +46 HP & heals +1 HP every 5s for 40s!',
    hunger: 88,
    thirst: 35,
    hp: 46,
    regenHp: 1,
    regenIntervalSec: 5,
    regenDurationSec: 40,
    iconKey: 'icon_tuna_sashimi',
  },
  shark_fin_soup: {
    id: 'shark_fin_soup',
    name: 'Shark Fin Broth',
    category: 'food',
    rarity: 'super_rare',
    description: 'Hearty sea captain broth: +95 Food, +45 H2O, +55 HP & +8 Max HP!',
    hunger: 95,
    thirst: 45,
    hp: 55,
    maxHpBonus: 8,
    iconKey: 'icon_shark_fin_soup',
  },
  whale_feast: {
    id: 'whale_feast',
    name: 'Ocean Feast',
    category: 'food',
    rarity: 'ultra_rare',
    description: 'Legendary grand feast: +100 Food, +60 H2O, +80 HP & permanently +12 Max HP!',
    hunger: 100,
    thirst: 60,
    hp: 80,
    maxHpBonus: 12,
    iconKey: 'icon_whale_feast',
  },
  seed_carrot: {
    id: 'seed_carrot',
    name: 'Carrot Seeds',
    category: 'seed',
    description: 'Plant on tilled soil',
    cropType: 'carrot',
    iconKey: 'crops',
    iconFrame: 'seed_carrot',
  },
  seed_cabbage: {
    id: 'seed_cabbage',
    name: 'Cabbage Seeds',
    category: 'seed',
    description: 'Plant on tilled soil',
    cropType: 'cabbage',
    iconKey: 'crops',
    iconFrame: 'seed_cabbage',
  },
  seed_pumpkin: {
    id: 'seed_pumpkin',
    name: 'Pumpkin Seeds',
    category: 'seed',
    description: 'Plant on tilled soil',
    cropType: 'pumpkin',
    iconKey: 'crops',
    iconFrame: 'seed_pumpkin',
  },
  seed_strawberry: {
    id: 'seed_strawberry',
    name: 'Berry Seeds',
    category: 'seed',
    description: 'Plant on tilled soil',
    cropType: 'strawberry',
    iconKey: 'crops',
    iconFrame: 'seed_strawberry',
  },
  bench: {
    id: 'bench',
    name: 'Carpenter Bench',
    category: 'placeable',
    description: 'Crafts Workbench, Planks, Sign, Torch, Campfire, Fences, Chests, Wells, Boats & Pan',
    placeLandOnly: true,
    iconKey: 'icon_carpenter_bench',
  },
  workbench: {
    id: 'workbench',
    name: 'Workbench',
    category: 'placeable',
    rarity: 'uncommon',
    description: 'Crafts all Carpenter items plus Cozy Bed, Lamppost, Magic Wand Repair Box & Cozy House!',
    placeLandOnly: true,
    iconKey: 'icon_workbench',
  },
  campfire: {
    id: 'campfire',
    name: 'Campfire',
    category: 'placeable',
    description: 'Warm light, recharges Lantern, heals & lets you Cook with a Pan!',
    placeLandOnly: true,
    iconKey: 'campfire',
    iconFrame: 0,
  },
  bed: {
    id: 'bed',
    name: 'Cozy Bed',
    category: 'placeable',
    rarity: 'uncommon',
    description: 'Place anywhere (except buildings & farm plots). USE at night to sleep until morning!',
    placeLandOnly: true,
    iconKey: 'icon_bed',
  },
  sign: {
    id: 'sign',
    name: 'Wooden Sign',
    category: 'placeable',
    description: 'Place anywhere outside the House. Press USE to write custom text!',
    placeLandOnly: true,
    iconKey: 'props',
    iconFrame: 'signpost',
  },
  plank: {
    id: 'plank',
    name: 'Wooden Plank',
    category: 'resource',
    description: 'Sturdy cut timber planks used to craft structures, furniture & the Cozy House',
    iconKey: 'icon_plank',
  },
  fence: {
    id: 'fence',
    name: 'Wooden Fence',
    category: 'placeable',
    description: 'Warm brown wooden fence that auto-connects & blocks night phantoms',
    placeLandOnly: true,
    iconKey: 'icon_fence',
  },
  fence_gate: {
    id: 'fence_gate',
    name: 'Fence Gate',
    category: 'placeable',
    rarity: 'common',
    description: 'Brown wooden gate that connects to fences. Press Open/Close to pass through!',
    placeLandOnly: true,
    iconKey: 'icon_fence_gate',
  },
  chest: {
    id: 'chest',
    name: 'Storage Chest',
    category: 'placeable',
    description: 'Animated wooden chest with 18 slots. Place 2 side-by-side to merge into a 48-slot Bigger Chest!',
    placeLandOnly: true,
    iconKey: 'chest',
    iconFrame: 0,
  },
  house: {
    id: 'house',
    name: 'Cozy House',
    category: 'placeable',
    rarity: 'rare',
    description: 'Repairs the ruined Cozy House west of your farm! Press USE at the door to enter & furnish inside.',
    placeLandOnly: true,
    iconKey: 'icon_house',
  },
  lamppost: {
    id: 'lamppost',
    name: 'Lamppost',
    category: 'placeable',
    description: 'Lights up automatically at dusk to ward off spirits',
    placeLandOnly: true,
    iconKey: 'props',
    iconFrame: 'lamppost_on',
  },
  boat: {
    id: 'boat',
    name: 'Boat Raft',
    category: 'placeable',
    description: 'Place on river & press USE to sail across deep water',
    placeWaterOnly: true,
    iconKey: 'boat',
    iconFrame: 'boat_right_0',
  },
  well: {
    id: 'well',
    name: 'Stone Well',
    category: 'placeable',
    description: 'Infinite cool drinking water during heatwaves',
    placeLandOnly: true,
    iconKey: 'props',
    iconFrame: 'roofed_well',
  },
  furn_shelf: {
    id: 'furn_shelf',
    name: 'Wooden Shelf',
    category: 'placeable',
    rarity: 'common',
    description: 'Cozy timber display shelf for your Cozy House or campsite.',
    placeLandOnly: true,
    iconKey: 'furn_shelf',
  },
  furn_bulletin: {
    id: 'furn_bulletin',
    name: 'Bulletin Board',
    category: 'placeable',
    rarity: 'uncommon',
    description: 'Notice board with Daily Quests! Press USE to view & claim Coins and EXP.',
    placeLandOnly: true,
    iconKey: 'furn_bulletin',
  },
  furn_chair: {
    id: 'furn_chair',
    name: 'Wooden Chair',
    category: 'placeable',
    rarity: 'common',
    description: 'Hand-carved wooden chair for cozy rooms or campfires.',
    placeLandOnly: true,
    iconKey: 'furn_chair',
  },
  furn_crate: {
    id: 'furn_crate',
    name: 'Wooden Crate',
    category: 'placeable',
    rarity: 'common',
    description: 'Sturdy slatted supply crate for organizing your homestead.',
    placeLandOnly: true,
    iconKey: 'furn_crate',
  },
  furn_barrel: {
    id: 'furn_barrel',
    name: 'Oak Barrel',
    category: 'placeable',
    rarity: 'common',
    description: 'Iron-banded oak barrel resting on a timber cradle.',
    placeLandOnly: true,
    iconKey: 'furn_barrel',
  },
  furn_table: {
    id: 'furn_table',
    name: 'Round Table',
    category: 'placeable',
    rarity: 'uncommon',
    description: 'Warm round dining table for your Cozy House or courtyard.',
    placeLandOnly: true,
    iconKey: 'furn_table',
  },
  furn_signpost: {
    id: 'furn_signpost',
    name: 'Arrow Signpost',
    category: 'placeable',
    rarity: 'common',
    description: 'Multi-directional wooden trail signpost. Press USE to edit text!',
    placeLandOnly: true,
    iconKey: 'furn_signpost',
  },
  furn_hanging_sign: {
    id: 'furn_hanging_sign',
    name: 'Hanging Sign',
    category: 'placeable',
    rarity: 'uncommon',
    description: 'Tall stone-footed hanging signboard. Press USE to edit text!',
    placeLandOnly: true,
    iconKey: 'furn_hanging_sign',
  },
  backpack: {
    id: 'backpack',
    name: 'Explorer Backpack',
    category: 'equipment',
    equipSlot: 'extra',
    description: 'Equip in Extra slot: expands Inventory from 24 to 48 slots!',
    iconKey: 'icon_backpack',
  },
  leaf_hat: {
    id: 'leaf_hat',
    name: 'Shade Hat',
    category: 'equipment',
    equipSlot: 'head',
    description: 'Equip in Head slot: slows thirst drain during heatwaves',
    iconKey: 'icon_leaf_hat',
  },
  wood_vest: {
    id: 'wood_vest',
    name: 'Bark Vest',
    category: 'equipment',
    equipSlot: 'body',
    description: 'Equip in Body slot: reduces spirit damage by 35%',
    iconKey: 'icon_wood_vest',
  },
  explorer_pants: {
    id: 'explorer_pants',
    name: 'Ranger Trousers',
    category: 'equipment',
    equipSlot: 'bottom',
    description: 'Equip in Bottom slot: +8% movement speed',
    iconKey: 'icon_explorer_pants',
  },
  leaf_boots: {
    id: 'leaf_boots',
    name: 'Swift Boots',
    category: 'equipment',
    equipSlot: 'shoes',
    description: 'Equip in Shoes slot: +12% movement speed',
    iconKey: 'icon_leaf_boots',
  },
};

export const RECIPES: RecipeDef[] = [
  // --- HAND CRAFTING (Right-side Craft button: Carpenter Bench, Starter Clothes/Gear, All Seeds) ---
  {
    id: 'craft_bench',
    result: 'bench',
    amount: 1,
    station: 'hand',
    desc: 'Place in world to craft Workbench, wooden gear, campfires, fences, boats & Pan.',
    cost: { wood: 4 },
  },
  {
    id: 'craft_backpack',
    result: 'backpack',
    amount: 1,
    station: 'hand',
    desc: 'Equip in Extra slot to expand Inventory to 48 slots!',
    cost: { fiber: 3, wood: 2 },
  },
  {
    id: 'craft_leaf_hat',
    result: 'leaf_hat',
    amount: 1,
    station: 'hand',
    desc: 'Head gear: shields you from summer heatwave thirst.',
    cost: { fiber: 2, shade_leaf: 1 },
  },
  {
    id: 'craft_wood_vest',
    result: 'wood_vest',
    amount: 1,
    station: 'hand',
    desc: 'Body gear: sturdy bark armor against night spirits.',
    cost: { wood: 3, fiber: 2 },
  },
  {
    id: 'craft_explorer_pants',
    result: 'explorer_pants',
    amount: 1,
    station: 'hand',
    desc: 'Bottom gear: nimble trousers for faster travel.',
    cost: { fiber: 3 },
  },
  {
    id: 'craft_leaf_boots',
    result: 'leaf_boots',
    amount: 1,
    station: 'hand',
    desc: 'Shoes gear: swift woodland boots (+12% speed).',
    cost: { fiber: 2, wood: 2 },
  },
  {
    id: 'craft_seeds_carrot',
    result: 'seed_carrot',
    amount: 2,
    station: 'hand',
    desc: 'Plant on tilled soil for crisp carrots.',
    cost: { fiber: 2 },
  },
  {
    id: 'craft_seeds_cabbage',
    result: 'seed_cabbage',
    amount: 2,
    station: 'hand',
    desc: 'Plant on tilled soil for hearty cabbages.',
    cost: { fiber: 2 },
  },
  {
    id: 'craft_seeds_pumpkin',
    result: 'seed_pumpkin',
    amount: 2,
    station: 'hand',
    desc: 'Plant on tilled soil for golden pumpkins.',
    cost: { fiber: 3 },
  },
  {
    id: 'craft_seeds_berry',
    result: 'seed_strawberry',
    amount: 2,
    station: 'hand',
    desc: 'Juicy strawberries restore lots of hydration!',
    cost: { fiber: 2 },
  },

  // --- CARPENTER BENCH (Workbench & Wooden items; also available at Workbench) ---
  {
    id: 'craft_workbench',
    result: 'workbench',
    amount: 1,
    station: 'carpenter',
    desc: 'Upgraded crafting table! Crafts all Carpenter items plus Bed, Repair Box & Cozy House.',
    cost: { plank: 8, wood: 4, stone: 8, slime_ball: 6 },
  },
  {
    id: 'craft_plank',
    result: 'plank',
    amount: 2,
    station: 'carpenter',
    desc: 'Sturdy cut timber planks used to craft structures, furniture & the Cozy House.',
    cost: { wood: 2 },
  },
  {
    id: 'craft_sign',
    result: 'sign',
    amount: 1,
    station: 'carpenter',
    desc: 'Place a wooden trail marker anywhere on land.',
    cost: { wood: 2 },
  },
  {
    id: 'craft_torch',
    result: 'torch',
    amount: 1,
    station: 'hand',
    desc: 'Keep in Inventory to always emit warm torchlight!',
    cost: { wood: 2, fiber: 1 },
  },
  {
    id: 'craft_campfire',
    result: 'campfire',
    amount: 1,
    station: 'carpenter',
    desc: 'Warmth, night light, lantern recharge & Cooking station.',
    cost: { wood: 3, stone: 2 },
  },
  {
    id: 'craft_pan',
    result: 'pan',
    amount: 1,
    station: 'carpenter',
    desc: 'Required to cook tasty meals at a Campfire!',
    cost: { wood: 3 },
  },
  {
    id: 'craft_fence',
    result: 'fence',
    amount: 2,
    station: 'carpenter',
    desc: 'Warm brown fences that auto-connect & block night phantoms.',
    cost: { plank: 2 },
  },
  {
    id: 'craft_fence_gate',
    result: 'fence_gate',
    amount: 1,
    station: 'carpenter',
    desc: 'Swing-open brown wooden gate that connects to fences.',
    cost: { plank: 2, wood: 1 },
  },
  {
    id: 'craft_chest',
    result: 'chest',
    amount: 1,
    station: 'carpenter',
    desc: 'Animated chest with 18 storage slots.',
    cost: { plank: 4 },
  },
  {
    id: 'craft_well',
    result: 'well',
    amount: 1,
    station: 'carpenter',
    desc: 'Cool water source immune to summer heatwaves.',
    cost: { stone: 5, plank: 2 },
  },
  {
    id: 'craft_boat',
    result: 'boat',
    amount: 1,
    station: 'carpenter',
    desc: 'Sail safely across deep winding rivers.',
    cost: { plank: 5, fiber: 2 },
  },
  {
    id: 'craft_furn_chair',
    result: 'furn_chair',
    amount: 1,
    station: 'carpenter',
    desc: 'Cozy carved wooden chair for your Cozy House or camp.',
    cost: { plank: 3 },
  },
  {
    id: 'craft_furn_crate',
    result: 'furn_crate',
    amount: 1,
    station: 'carpenter',
    desc: 'Wooden supply crate for rustic interior or yard decor.',
    cost: { plank: 3 },
  },
  {
    id: 'craft_furn_shelf',
    result: 'furn_shelf',
    amount: 1,
    station: 'carpenter',
    desc: 'Timber wooden shelf for Cozy House furnishings.',
    cost: { plank: 4 },
  },
  {
    id: 'craft_furn_barrel',
    result: 'furn_barrel',
    amount: 1,
    station: 'carpenter',
    desc: 'Iron-banded oak barrel on a wooden stand.',
    cost: { plank: 4, stone: 1 },
  },
  {
    id: 'craft_furn_table',
    result: 'furn_table',
    amount: 1,
    station: 'carpenter',
    desc: 'Round wooden table for dining & cozy rooms.',
    cost: { plank: 5 },
  },
  {
    id: 'craft_furn_bulletin',
    result: 'furn_bulletin',
    amount: 1,
    station: 'carpenter',
    desc: 'Woodland bulletin board pinned with notes.',
    cost: { plank: 4, fiber: 2 },
  },
  {
    id: 'craft_furn_signpost',
    result: 'furn_signpost',
    amount: 1,
    station: 'carpenter',
    desc: 'Multi-arrow wooden signpost. Press USE to customize text!',
    cost: { plank: 2, wood: 1 },
  },

  // --- WORKBENCH EXCLUSIVES (Workbench also includes all Carpenter items above) ---
  {
    id: 'craft_bed',
    result: 'bed',
    amount: 1,
    station: 'workbench',
    desc: 'Place anywhere (not buildings/farms) & USE to sleep until Morning!',
    cost: { plank: 6, fiber: 4 },
  },
  {
    id: 'craft_lamppost',
    result: 'lamppost',
    amount: 1,
    station: 'workbench',
    desc: 'Warm night beacon that repels spirits.',
    cost: { plank: 3, stone: 2 },
  },
  {
    id: 'craft_furn_hanging_sign',
    result: 'furn_hanging_sign',
    amount: 1,
    station: 'workbench',
    desc: 'Tall stone-footed hanging signboard. Press USE to customize text!',
    cost: { plank: 3, stone: 1 },
  },
  {
    id: 'craft_wand_repair_box',
    result: 'wand_repair_box',
    amount: 1,
    station: 'workbench',
    desc: 'Repairs your Magic Wand back to 100% durability!',
    cost: { wood: 10, stone: 11, bat_wing: 2 },
  },
  {
    id: 'craft_house',
    result: 'house',
    amount: 1,
    station: 'workbench',
    desc: 'Repairs the ruined Cozy House west of the farm! Rest inside to heal & sleep until morning.',
    cost: { plank: 24, wood: 20, stone: 30, slime_ball: 5 },
  },
];

export const COOKING_RECIPES: CookingRecipeDef[] = [
  {
    id: 'cook_roasted_shroom',
    result: 'roasted_shroom',
    amount: 1,
    desc: 'Restores +44 Food & +18 HP.',
    cost: { mushroom: 2 },
  },
  {
    id: 'cook_carrot_stew',
    result: 'carrot_stew',
    amount: 1,
    desc: 'Restores +52 Food, +26 H2O & +24 HP.',
    cost: { carrot: 2 },
  },
  {
    id: 'cook_cabbage_soup',
    result: 'cabbage_soup',
    amount: 1,
    desc: 'Restores +62 Food, +24 H2O & +30 HP.',
    cost: { cabbage: 1, mushroom: 1 },
  },
  {
    id: 'cook_berry_jam',
    result: 'berry_jam',
    amount: 1,
    desc: 'Restores +36 Food, +58 H2O, +18 HP & Heat Shield!',
    cost: { strawberry: 2, shade_leaf: 1 },
  },
  {
    id: 'cook_pumpkin_pie',
    result: 'pumpkin_pie',
    amount: 1,
    desc: 'Restores +82 Food, +20 H2O & +42 HP!',
    cost: { pumpkin: 1, strawberry: 1 },
  },
  {
    id: 'cook_fried_chicken',
    result: 'fried_chicken',
    amount: 1,
    desc: '+55 Food, +18 HP & heals +1 HP every 5s for 30s!',
    cost: { raw_chicken: 1 },
  },
  {
    id: 'cook_chicken_soup',
    result: 'chicken_soup',
    amount: 1,
    desc: '+50 Food, +35 H2O, +22 HP & reduces Storm breeze chill by 5!',
    cost: { raw_chicken: 1, carrot: 1 },
  },
  {
    id: 'cook_steak',
    result: 'steak',
    amount: 1,
    desc: '+75 Food, +35 HP & permanently increases Max HP by +10!',
    cost: { raw_beef: 1 },
  },
  {
    id: 'cook_shrimp_skewer',
    result: 'shrimp_skewer',
    amount: 1,
    desc: 'Char-grilled skewer: +40 Food, +15 H2O & +18 HP!',
    cost: { fish_shrimp: 1 },
  },
  {
    id: 'cook_grilled_bluefin',
    result: 'grilled_bluefin',
    amount: 1,
    desc: 'Flaky campfire fish: +54 Food & +24 HP!',
    cost: { fish_bluefin: 1 },
  },
  {
    id: 'cook_herb_bass',
    result: 'herb_bass',
    amount: 1,
    desc: '+60 Food, +25 H2O, +28 HP & 20s Heat Shield!',
    cost: { fish_green_bass: 1, shade_leaf: 1 },
  },
  {
    id: 'cook_sunfish_stew',
    result: 'sunfish_stew',
    amount: 1,
    desc: '+64 Food, +35 H2O, +28 HP & heals +1 HP every 5s for 35s!',
    cost: { fish_sunfish: 1, carrot: 1 },
  },
  {
    id: 'cook_clownfish_roll',
    result: 'clownfish_roll',
    amount: 1,
    desc: '+58 Food, +30 H2O, +32 HP & reduces Storm chill by 5!',
    cost: { fish_clownfish: 1, cabbage: 1 },
  },
  {
    id: 'cook_grilled_octopus',
    result: 'grilled_octopus',
    amount: 1,
    desc: '+80 Food, +45 HP & permanently increases Max HP by +5!',
    cost: { fish_octopus: 1, mushroom: 1 },
  },
  {
    id: 'cook_grilled_swordfish',
    result: 'grilled_swordfish',
    amount: 1,
    desc: '+84 Food, +20 H2O, +42 HP & 25s Heat Shield!',
    cost: { fish_swordfish: 1, shade_leaf: 1 },
  },
  {
    id: 'cook_tuna_sashimi',
    result: 'tuna_sashimi',
    amount: 1,
    desc: '+88 Food, +35 H2O, +46 HP & heals +1 HP every 5s for 40s!',
    cost: { fish_tuna: 1, red_berry: 1 },
  },
  {
    id: 'cook_shark_fin_soup',
    result: 'shark_fin_soup',
    amount: 1,
    desc: '+95 Food, +45 H2O, +55 HP & permanently +8 Max HP!',
    cost: { fish_shark: 1, carrot: 1 },
  },
  {
    id: 'cook_whale_feast',
    result: 'whale_feast',
    amount: 1,
    desc: '+100 Food, +60 H2O, +80 HP & permanently +12 Max HP!',
    cost: { fish_whale: 1, pumpkin: 1 },
  },
];

export interface FishSpeciesDef {
  itemId: ItemId;
  name: string;
  weight: number;      // spawn chance weight
  driftSpeed: number;  // random dot speed in minigame (units/sec on 0..100 scale)
  changeRate: number;  // avg seconds between direction shifts
  exp: number;
  score: number;
  sellPrice: number;
  seaOnly?: boolean;   // if true, can ONLY be caught in the Sea (not rivers)
}

export const FISH_SPECIES: FishSpeciesDef[] = [
  { itemId: 'fish_shrimp', name: 'River Shrimp', weight: 26, driftSpeed: 18, changeRate: 1.5, exp: 10, score: 25, sellPrice: 12 },
  { itemId: 'fish_bluefin', name: 'River Bluefin', weight: 24, driftSpeed: 23, changeRate: 1.3, exp: 14, score: 35, sellPrice: 18 },
  { itemId: 'fish_green_bass', name: 'Green Bass', weight: 18, driftSpeed: 28, changeRate: 1.15, exp: 18, score: 45, sellPrice: 28 },
  { itemId: 'fish_sunfish', name: 'Striped Sunfish', weight: 15, driftSpeed: 31, changeRate: 1.05, exp: 20, score: 55, sellPrice: 40 },
  { itemId: 'fish_clownfish', name: 'Clownfish', weight: 10, driftSpeed: 35, changeRate: 0.95, exp: 24, score: 70, sellPrice: 65 },
  { itemId: 'fish_octopus', name: 'River Octopus', weight: 7, driftSpeed: 40, changeRate: 0.85, exp: 32, score: 95, sellPrice: 95 },
  // Sea-only big catches!
  { itemId: 'fish_swordfish', name: 'Swordfish', weight: 14, driftSpeed: 42, changeRate: 0.82, exp: 42, score: 130, sellPrice: 140, seaOnly: true },
  { itemId: 'fish_tuna', name: 'Giant Tuna', weight: 12, driftSpeed: 44, changeRate: 0.78, exp: 48, score: 155, sellPrice: 165, seaOnly: true },
  { itemId: 'fish_shark', name: 'Great Shark', weight: 7, driftSpeed: 48, changeRate: 0.72, exp: 65, score: 220, sellPrice: 240, seaOnly: true },
  { itemId: 'fish_whale', name: 'Ocean Whale', weight: 4, driftSpeed: 52, changeRate: 0.68, exp: 95, score: 350, sellPrice: 380, seaOnly: true },
];

export interface FishingRodTier {
  level: number;
  name: string;
  cost: number;
  biteMult: number;      // lower = faster bite
  greenHalfWidth: number; // +/- from 50 (e.g. 17 -> 33..67 = 34% bar)
  catchRate: number;     // progress gain per sec in green
  rareLuckBonus: number; // extra weight multiplier for rare fish
  desc: string;
}

export const FISHING_ROD_TIERS: FishingRodTier[] = [
  {
    level: 1,
    name: 'Basic Rod',
    cost: 0,
    biteMult: 1.0,
    greenHalfWidth: 17,
    catchRate: 24,
    rareLuckBonus: 1.0,
    desc: 'Simple bamboo fishing rod. Reliable for catching everyday river fish.',
  },
  {
    level: 2,
    name: 'Sturdy Rod',
    cost: 75,
    biteMult: 0.75,
    greenHalfWidth: 22,
    catchRate: 30,
    rareLuckBonus: 1.25,
    desc: 'Reinforced cedar rod: 25% faster bites, wider green zone & faster reeling!',
  },
  {
    level: 3,
    name: 'Master Rod',
    cost: 180,
    biteMult: 0.55,
    greenHalfWidth: 27,
    catchRate: 38,
    rareLuckBonus: 1.6,
    desc: 'Golden angler rod: 45% faster bites, huge green zone & boosted rare fish luck!',
  },
];

export const ITEM_OBTAIN_INFO: Record<ItemId, string> = {
  magic_wand: 'Starter tool in your Hotbar. Repair at a Workbench using a Repair Box.',
  lantern: 'Starter tool in your Hotbar. Recharges automatically in daylight or near Campfires.',
  torch: 'Hand Craft from your Craft menu (2 Wood, 1 Plant Fiber).',
  fade_coin: 'Rare, valuable ancient treasure (future deep mining drop!). Also traded by Kai (5 spare Emblems) or rare finds. Toss into Glitter Pond!',
  pan: 'Craft at Carpenter Bench or Workbench (3 Wood). Keep in bag to cook at Campfires.',
  wood: 'Chop Oak Trees, Pine Trees, Stumps, or Twigs anywhere in the Woodland or Northern Wilds.',
  stone: 'Mine Boulders & Rocks scattered across the Woodland and Northern Wilds.',
  fiber: 'Forage Bushes & Grasses across Grids 1–15 using your Magic Wand.',
  slime_ball: 'Defeat Slimes roaming the Woodland & Northern Wilds during the day.',
  bat_wing: 'Defeat Night Bats that emerge after dusk in the Woodland & Northern Wilds.',
  wand_repair_box: 'Craft at a Workbench (10 Wood, 11 Stone, 2 Bat Wings).',
  shade_leaf: 'Forage leafy green Bushes across the Woodland & Northern Wilds.',
  mushroom: 'Forage Wild Mushrooms growing in forest clearings (abundant in Grid 8 Shroom Hollow).',
  carrot: 'Grow Carrot Seeds on tilled soil in the 5x3 farm plot in Grid 5 (Sunlit Clearing).',
  cabbage: 'Grow Cabbage Seeds on tilled soil in the 5x3 farm plot in Grid 5.',
  pumpkin: 'Grow Pumpkin Seeds on tilled soil in the 5x3 farm plot in Grid 5.',
  strawberry: 'Grow Berry Seeds on tilled soil in the 5x3 farm plot in Grid 5.',
  red_berry: 'Destroy wild Bushes that have red berries growing on them across the Woodland & Northern Wilds.',
  raw_chicken: 'Hunt wandering Chickens across the Woodland & Northern Wilds.',
  raw_beef: 'Hunt wandering Cows across the Woodland & Northern Wilds.',
  fish_shrimp: 'Fish in any River or Sea tile. Common catch.',
  fish_bluefin: 'Fish in any River or Sea tile. Common catch.',
  fish_green_bass: 'Fish in any River or Sea tile. Uncommon catch.',
  fish_sunfish: 'Fish in any River or Sea tile. Uncommon catch.',
  fish_clownfish: 'Fish in any River or Sea tile. Rare catch—upgraded Fishing Rods improve luck!',
  fish_octopus: 'Fish in any River or Sea tile. Rare catch—upgraded Fishing Rods improve luck!',
  fish_swordfish: 'Fish ONLY in the Southern Sea (Grids 16–24). Large ocean billfish!',
  fish_tuna: 'Fish ONLY in the Southern Sea (Grids 16–24). Heavy deep-sea tuna!',
  fish_shark: 'Fish ONLY in the Southern Sea (Grids 16–24). Super Rare ocean predator!',
  fish_whale: 'Fish ONLY in the Southern Sea (Grids 16–24). Ultra Rare giant sea legend!',
  roasted_shroom: 'Cook at any Campfire with a Wooden Pan (2 Wild Shrooms).',
  carrot_stew: 'Cook at any Campfire with a Wooden Pan (2 Carrots).',
  cabbage_soup: 'Cook at any Campfire with a Wooden Pan (1 Cabbage, 1 Wild Shroom).',
  pumpkin_pie: 'Cook at any Campfire with a Wooden Pan (1 Pumpkin, 1 Strawberry), or find in Northern chest.',
  berry_jam: 'Cook at any Campfire with a Wooden Pan (2 Strawberries, 1 Shade Leaf).',
  fried_chicken: 'Cook at any Campfire with a Wooden Pan (1 Raw Chicken).',
  chicken_soup: 'Cook at any Campfire with a Wooden Pan (1 Raw Chicken, 1 Carrot).',
  steak: 'Cook at any Campfire with a Wooden Pan (1 Beef).',
  shrimp_skewer: 'Cook at any Campfire with a Wooden Pan (1 River Shrimp).',
  grilled_bluefin: 'Cook at any Campfire with a Wooden Pan (1 River Bluefin).',
  herb_bass: 'Cook at any Campfire with a Wooden Pan (1 Green Bass, 1 Shade Leaf).',
  sunfish_stew: 'Cook at any Campfire with a Wooden Pan (1 Striped Sunfish, 1 Carrot).',
  clownfish_roll: 'Cook at any Campfire with a Wooden Pan (1 Clownfish, 1 Cabbage).',
  grilled_octopus: 'Cook at any Campfire with a Wooden Pan (1 River Octopus, 1 Wild Shroom).',
  grilled_swordfish: 'Cook at any Campfire with a Wooden Pan (1 Swordfish, 1 Shade Leaf).',
  tuna_sashimi: 'Cook at any Campfire with a Wooden Pan (1 Giant Tuna, 1 Red Berry).',
  shark_fin_soup: 'Cook at any Campfire with a Wooden Pan (1 Great Shark, 1 Carrot).',
  whale_feast: 'Cook at any Campfire with a Wooden Pan (1 Ocean Whale, 1 Pumpkin).',
  seed_carrot: 'Hand Craft (2 Plant Fiber) or receive starter seeds in Grid 5.',
  seed_cabbage: 'Hand Craft from your Craft menu (2 Plant Fiber).',
  seed_pumpkin: 'Hand Craft (3 Plant Fiber) or loot from the Cascading Falls island chest.',
  seed_strawberry: 'Hand Craft (2 Plant Fiber) or receive starter seeds in Grid 5.',
  bench: 'Hand Craft from your Craft menu (4 Wood Logs).',
  workbench: 'Craft at a Carpenter Bench (8 Planks, 4 Wood, 8 Stone, 6 Slime Balls).',
  campfire: 'Craft at Carpenter Bench or Workbench (3 Wood, 2 Stone).',
  bed: 'Craft at Workbench (6 Planks, 4 Plant Fiber).',
  sign: 'Craft at Carpenter Bench or Workbench (2 Wood Logs).',
  plank: 'Craft at Carpenter Bench or Workbench (2 Wood Logs).',
  fence: 'Craft at Carpenter Bench or Workbench (2 Planks).',
  fence_gate: 'Craft at Carpenter Bench or Workbench (2 Planks, 1 Wood).',
  chest: 'Craft at Carpenter Bench or Workbench (4 Planks).',
  house: 'Craft at Workbench (24 Planks, 20 Wood, 30 Stone, 5 Slime Balls).',
  lamppost: 'Craft at Workbench (3 Planks, 2 Stone).',
  boat: 'Craft at Carpenter Bench or Workbench (5 Planks, 2 Plant Fiber).',
  well: 'Craft at Carpenter Bench or Workbench (5 Stone, 2 Planks).',
  furn_shelf: 'Craft at Carpenter Bench or Workbench (4 Planks).',
  furn_bulletin: 'Craft at Carpenter Bench or Workbench (4 Planks, 2 Plant Fiber).',
  furn_chair: 'Craft at Carpenter Bench or Workbench (3 Planks).',
  furn_crate: 'Craft at Carpenter Bench or Workbench (3 Planks).',
  furn_barrel: 'Craft at Carpenter Bench or Workbench (4 Planks, 1 Stone).',
  furn_table: 'Craft at Carpenter Bench or Workbench (5 Planks).',
  furn_signpost: 'Craft at Carpenter Bench or Workbench (2 Planks, 1 Wood).',
  furn_hanging_sign: 'Craft at Workbench (3 Planks, 1 Stone).',
  backpack: 'Hand Craft from your Craft menu (3 Plant Fiber, 2 Wood).',
  leaf_hat: 'Hand Craft from your Craft menu (2 Plant Fiber, 1 Shade Leaf).',
  wood_vest: 'Hand Craft from your Craft menu (3 Wood, 2 Plant Fiber).',
  explorer_pants: 'Hand Craft from your Craft menu (3 Plant Fiber).',
  leaf_boots: 'Hand Craft from your Craft menu (2 Plant Fiber, 2 Wood).',
};

export interface TravelerTradeDef {
  id: string;
  label: string;
  desc: string;
  giveItem?: ItemId;
  giveCount?: number;
  giveCoins?: number;
  receiveItem?: ItemId;
  receiveCount?: number;
  receiveCoins?: number;
  minStock: number;
  maxStock: number;
  rare?: boolean;
}

export interface TravelerTradeOffer {
  tradeId: string;
  remaining: number;
  max: number;
}

export const TRAVELER_EMBLEM_EXCHANGE_COST = 5;
export const TRAVELER_MAX_OFFERS = 6;

export const TRAVELER_TRADES: TravelerTradeDef[] = [
  // --- Item-for-item wilderness trades ---
  {
    id: 'trade_bat_slime',
    label: 'Slime Ball x3',
    desc: 'Trade Bat Wings for bouncy Slime Balls.',
    giveItem: 'bat_wing',
    giveCount: 1,
    receiveItem: 'slime_ball',
    receiveCount: 3,
    minStock: 2,
    maxStock: 5,
  },
  {
    id: 'trade_slime_bat',
    label: 'Bat Wing x1',
    desc: 'Trade Slime Balls for a rare Bat Wing.',
    giveItem: 'slime_ball',
    giveCount: 4,
    receiveItem: 'bat_wing',
    receiveCount: 1,
    minStock: 1,
    maxStock: 3,
  },
  {
    id: 'trade_leaf_carrot_seeds',
    label: 'Carrot Seeds x3',
    desc: 'Trade Shade Leaves from bushes for Carrot Seeds.',
    giveItem: 'shade_leaf',
    giveCount: 2,
    receiveItem: 'seed_carrot',
    receiveCount: 3,
    minStock: 2,
    maxStock: 5,
  },
  {
    id: 'trade_leaf_berry_seeds',
    label: 'Berry Seeds x3',
    desc: 'Trade Shade Leaves from bushes for Berry Seeds.',
    giveItem: 'shade_leaf',
    giveCount: 2,
    receiveItem: 'seed_strawberry',
    receiveCount: 3,
    minStock: 2,
    maxStock: 5,
  },
  {
    id: 'trade_redberry_pumpkin_seeds',
    label: 'Pumpkin Seeds x3',
    desc: 'Trade wild Red Berries for Pumpkin Seeds.',
    giveItem: 'red_berry',
    giveCount: 2,
    receiveItem: 'seed_pumpkin',
    receiveCount: 3,
    minStock: 2,
    maxStock: 4,
  },
  {
    id: 'trade_redberry_cabbage_seeds',
    label: 'Cabbage Seeds x3',
    desc: 'Trade wild Red Berries for Cabbage Seeds.',
    giveItem: 'red_berry',
    giveCount: 2,
    receiveItem: 'seed_cabbage',
    receiveCount: 3,
    minStock: 2,
    maxStock: 5,
  },
  {
    id: 'trade_fiber_wood',
    label: 'Wood Log x6',
    desc: 'Trade Plant Fiber for bundled Wood Logs.',
    giveItem: 'fiber',
    giveCount: 4,
    receiveItem: 'wood',
    receiveCount: 6,
    minStock: 2,
    maxStock: 5,
  },
  {
    id: 'trade_wood_stone',
    label: 'Stone x4',
    desc: 'Swap Wood Logs for sturdy Stone.',
    giveItem: 'wood',
    giveCount: 6,
    receiveItem: 'stone',
    receiveCount: 4,
    minStock: 2,
    maxStock: 5,
  },
  {
    id: 'trade_stone_wood',
    label: 'Wood Log x8',
    desc: 'Swap Stone for seasoned Wood Logs.',
    giveItem: 'stone',
    giveCount: 5,
    receiveItem: 'wood',
    receiveCount: 8,
    minStock: 2,
    maxStock: 5,
  },
  {
    id: 'trade_shroom_jam',
    label: 'Cool Berry Jam x1',
    desc: 'Trade Wild Shrooms for refreshing Berry Jam.',
    giveItem: 'mushroom',
    giveCount: 3,
    receiveItem: 'berry_jam',
    receiveCount: 1,
    minStock: 1,
    maxStock: 3,
  },
  {
    id: 'trade_bluefin_pie',
    label: 'Pumpkin Pie x1',
    desc: 'Trade River Bluefin for a hearty Pumpkin Pie.',
    giveItem: 'fish_bluefin',
    giveCount: 2,
    receiveItem: 'pumpkin_pie',
    receiveCount: 1,
    minStock: 1,
    maxStock: 3,
  },
  {
    id: 'trade_slime_repair',
    label: 'Wand Repair Box',
    desc: 'Trade Slime Balls for a Magic Wand Repair Box.',
    giveItem: 'slime_ball',
    giveCount: 5,
    receiveItem: 'wand_repair_box',
    receiveCount: 1,
    minStock: 1,
    maxStock: 2,
  },
  // --- Gold & Valuable Fade Coin trades ---
  {
    id: 'trade_fade_sell_coins',
    label: '100 Gold Coins',
    desc: 'Sell a rare Fade Coin to Kai for a hefty pouch of Gold!',
    giveItem: 'fade_coin',
    giveCount: 1,
    receiveCoins: 100,
    minStock: 1,
    maxStock: 2,
    rare: true,
  },
  {
    id: 'trade_coins_fade',
    label: 'Fade Coin x1',
    desc: 'Buy a rare, precious Fade Coin from Kai.',
    giveCoins: 120,
    receiveItem: 'fade_coin',
    receiveCount: 1,
    minStock: 1,
    maxStock: 1,
    rare: true,
  },
  {
    id: 'trade_bat_fade',
    label: 'Fade Coin x1',
    desc: 'Trade a bundle of rare Bat Wings for a Fade Coin.',
    giveItem: 'bat_wing',
    giveCount: 8,
    receiveItem: 'fade_coin',
    receiveCount: 1,
    minStock: 1,
    maxStock: 1,
    rare: true,
  },
  {
    id: 'trade_wood_coins',
    label: '18 Gold Coins',
    desc: 'Sell bundled Wood Logs to Kai.',
    giveItem: 'wood',
    giveCount: 10,
    receiveCoins: 18,
    minStock: 2,
    maxStock: 4,
  },
  {
    id: 'trade_stone_coins',
    label: '24 Gold Coins',
    desc: 'Sell sturdy Stone to Kai.',
    giveItem: 'stone',
    giveCount: 8,
    receiveCoins: 24,
    minStock: 2,
    maxStock: 4,
  },
  {
    id: 'trade_coins_jam',
    label: 'Cool Berry Jam x2',
    desc: 'Refreshing berry jam with Heatwave Shield.',
    giveCoins: 20,
    receiveItem: 'berry_jam',
    receiveCount: 2,
    minStock: 1,
    maxStock: 3,
  },
];

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    score: number;
    coins?: number;
    rodLevel?: number;
    registeredCount?: number;
    totalCollectibles?: number;
    lives: number;
    day: number;
    phase: string;
    heatwave: boolean;
    fallWinds?: boolean;
    benchUnlocked: boolean;
    workbenchUnlocked?: boolean;
    bridgeRepaired?: boolean;
    houseBuilt?: boolean;
    zone?: ZoneId;
    tutorialStep?: string | null;
    fishingState?: string;
    wandDurability?: number;
    level?: number;
    exp?: number;
    expNext?: number;
    inBoat: boolean;
    regionIndex: number;
    regionName: string;
    inventoryCapacity: number;
    torchAttached: boolean;
    devFlags: DevFlags;
    monsters?: { total: number; bats: number; slimes: number };
    animals?: { total: number; chickens: number; cows: number };
    traveler?: { active: boolean; x: number; y: number; state: string; lifeTimer: number } | null;
    gravestones?: number;
    player: { x: number; y: number; hp: number; maxHp?: number; hunger: number; thirst: number; lantern: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  warp?(zone: ZoneId, tx: number, ty: number): void;
  setWeather?(weather: 'clear' | 'heatwave' | 'fall_winds'): void;
  openBook?(): void;
  spawnTraveler?(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
