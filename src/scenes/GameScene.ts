import Phaser from 'phaser';
import {
  COLLECTION_RARITY_EXP,
  COOKING_RECIPES,
  EMBLEMS,
  EMBLEM_LIST,
  EMBLEM_RARITY_META,
  FISH_SPECIES,
  FISHING_ROD_TIERS,
  ITEMS,
  MAGIC_WAND_MAX_DURABILITY,
  MAX_EQUIPPED_EMBLEMS,
  MAX_ITEM_STACK,
  RECIPES,
  TRAVELER_EMBLEM_EXCHANGE_COST,
  TRAVELER_MAX_OFFERS,
  TRAVELER_TRADES,
  type CraftStation,
  type CropType,
  type DailyQuest,
  type DailyQuestKind,
  type DevFlags,
  type Direction,
  type EmblemId,
  type EmblemRarity,
  type EquipSlot,
  type EquipmentState,
  type FishSpeciesDef,
  type GraphicsSettings,
  type InventorySlot,
  type ItemId,
  type ItemRarity,
  type SaveData,
  type SavedFarm,
  type SavedProp,
  type SavedStructure,
  type SignDirections,
  type TravelerTradeOffer,
  type ZoneId,
} from '../types';
import {
  extractIconDataUrl,
  extractSharedTrimmedFrames,
  preloadSpriteSheets,
  registerSpriteFramesAndAnims,
} from '../sprites';
import {
  EAST_MAP_H,
  EAST_MAP_W,
  FISHING_HUT_FOOTPRINT,
  FISHING_HUT_POS,
  generateEasternWilds,
  generateGlitterGrasslands,
  generateNorthernWilds,
  generateSouthernCoast,
  generateWilderness,
  getEastRegionAt,
  getGlitterRegionAt,
  getNorthRegionAt,
  getRegionAt,
  getSouthRegionAt,
  GLITTER_MAP_H,
  GLITTER_MAP_W,
  GLITTER_POND_BOUNDS,
  HOUSE_BUILD_POS,
  HOUSE_DOOR_EXIT,
  HOUSE_DOORMAT,
  HOUSE_FOOTPRINT,
  HOUSE_INTERIOR_H,
  HOUSE_INTERIOR_W,
  isFarmableTile,
  isGlitterPondTile,
  MAP_H,
  MAP_W,
  NORTH_MAP_H,
  NORTH_MAP_W,
  SOUTH_MAP_H,
  SOUTH_MAP_W,
  TILE_SIZE,
  type GroundType,
  type PropKind,
} from '../worldGen';
import { GameUI, type SlotRef, type TutorialUiPayload } from '../ui';
import { CollectionsBookRenderer } from '../collectionsBook';
import { sound } from '../audio';
import {
  clearSavedGame,
  exportBackupData,
  getDailyQuestWibKey,
  hasSavedGame,
  hasTutorialCompleted,
  importBackupData,
  loadBestRecord,
  loadDailyQuestResetKey,
  loadDevFlags,
  loadGraphicsSettings,
  loadRegisteredCollections,
  loadSavedGame,
  loadStoredDailyQuests,
  resetAllGameData,
  writeBestRecord,
  writeDailyQuestResetKey,
  writeDevFlags,
  writeGraphicsSettings,
  writeRegisteredCollections,
  writeSavedGame,
  writeStoredDailyQuests,
  writeTutorialCompleted,
  type BestRecord,
} from '../storage';
import { setTouchControls } from '@pillowfort/web-kit/platform';

interface PropEntity {
  id: number;
  tx: number;
  ty: number;
  kind: PropKind;
  variant: number;
  hp: number;
  maxHp: number;
  solid: boolean;
  sprite: Phaser.GameObjects.Image;
}

interface FarmPlot {
  tx: number;
  ty: number;
  watered: boolean;
  waterTimer: number;
  crop: CropType | null;
  stage: number; // 0..3
  growthTimer: number;
  withered: boolean;
  emptyTimer: number;
  soilSprite: Phaser.GameObjects.Image;
  cropSprite: Phaser.GameObjects.Image | null;
}

type StructureKind =
  | 'bench'
  | 'workbench'
  | 'campfire'
  | 'bed'
  | 'sign'
  | 'fence'
  | 'fence_gate'
  | 'chest'
  | 'house'
  | 'house_ruin'
  | 'lamppost'
  | 'plank'
  | 'cliff_bridge'
  | 'pier'
  | 'broken_bridge_left'
  | 'broken_bridge_gap'
  | 'broken_bridge_right'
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
  | 'bigger_chest'
  | 'bigger_chest_part'
  | 'gravestone';

interface StructureEntity {
  id: number;
  tx: number;
  ty: number;
  kind: StructureKind;
  solid: boolean;
  hp: number;
  maxHp: number;
  open?: boolean;
  orientation?: 'h' | 'v';
  signText?: string;
  signDirections?: SignDirections;
  chestSlots?: Array<InventorySlot | null>;
  linkedTx?: number;
  linkedTy?: number;
  sprite: Phaser.GameObjects.Sprite | Phaser.GameObjects.Image;
  glow?: Phaser.GameObjects.Image;
}

type MonsterKind = 'bat' | 'slime';

interface MonsterEntity {
  id: number;
  kind: MonsterKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: Direction;
  hp: number;
  maxHp: number;
  hostile: boolean;
  wanderAngle: number;
  wanderTimer: number;
  animTimer: number;
  hopTimer: number;
  attackAnimTimer: number;
  hitFlashTimer: number;
  dying: boolean;
  sprite: Phaser.GameObjects.Sprite;
  shadow?: Phaser.GameObjects.Ellipse;
  glow?: Phaser.GameObjects.Image;
}

type AnimalKind = 'chicken' | 'cow';

interface AnimalEntity {
  id: number;
  kind: AnimalKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: Direction;
  hp: number;
  maxHp: number;
  wanderAngle: number;
  wanderTimer: number;
  fleeTimer: number;
  hitFlashTimer: number;
  sprite: Phaser.GameObjects.Sprite;
  shadow?: Phaser.GameObjects.Ellipse;
}

interface TravelerEntity {
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: Direction;
  state: 'wandering' | 'leaving';
  lifeTimer: number;
  wanderAngle: number;
  wanderTimer: number;
  exitPath: Array<{ tx: number; ty: number }>;
  exitPathIdx: number;
  repathCooldown: number;
  arrivalAnimDelay: number;
  arrivalAnimState: 'waiting' | 'playing' | 'done';
  arrivalAnimTimer: number;
  offers: TravelerTradeOffer[];
  sprite: Phaser.GameObjects.Sprite;
  shadow?: Phaser.GameObjects.Ellipse;
}

type RobuScheduleMode = 'inside' | 'fishing' | 'sunset_walk' | 'closed';

interface OutdoorRobuEntity {
  x: number;
  y: number;
  facing: Direction;
  activity: 'walking' | 'idle' | 'fishing' | 'returning';
  fishingPhase: 'cast' | 'wait' | 'catch';
  fishingPhaseTimer: number;
  waypoints: Array<{ x: number; y: number }>;
  timer: number;
  sprite: Phaser.GameObjects.Sprite;
  shadow?: Phaser.GameObjects.Ellipse;
}

type TutorialStep =
  | 'move'
  | 'wand_use'
  | 'gather_wood_bench'
  | 'craft_bench'
  | 'place_bench'
  | 'gather_workbench_mats'
  | 'craft_workbench'
  | 'place_workbench'
  | 'go_sea_fish'
  | 'craft_pan'
  | 'go_camp_cook';

const DAY_LENGTH_SEC = 300;
const ROBU_WALK_SPEED = 24;
const TRAVELER_LIFETIME_SEC = 600; // 10 minutes
const TRAVELER_DIALOG_INTERVAL_SEC = 180; // 3 minutes
const TRAVELER_ARRIVAL_ANIM_DELAY_SEC = 5; // 5 seconds after arrival
const TRAVELER_ARRIVAL_ANIM_DURATION_SEC = 8 / 6 + 0.08; // 8 frames at 6 fps + small buffer
const HOTBAR_SIZE = 8;
const BASE_INV_SIZE = 24;
const BACKPACK_INV_SIZE = 48;
const CHEST_SIZE = 18;
const BIGGER_CHEST_SIZE = 48;
const MAX_ACTIVE_MONSTERS = 3;
const MAX_ACTIVE_ANIMALS = 4;
const BRIDGE_REPAIR_WOOD_COST = 6;
const BAT_AGGRO_RANGE_PX = 5 * TILE_SIZE; // 5 blocks
const SLIME_AGGRO_RANGE_PX = 3 * TILE_SIZE; // 3 blocks
const MAX_HP_CAP = 200;

export class GameScene extends Phaser.Scene {
  private ui!: GameUI;
  private screenState: 'title' | 'playing' | 'gameover' = 'title';
  private paused = false;

  // Active Zone & Map Dimensions
  private currentZone: ZoneId = 'main';
  private mapW = MAP_W;
  private mapH = MAP_H;
  private isLoadingZone = false;
  private zoneStaticObjects: Phaser.GameObjects.GameObject[] = [];
  private currentOutdoorWorld: ReturnType<typeof generateWilderness> | null = null;
  private terrainImage: Phaser.GameObjects.Image | null = null;
  private terrainRecoveryHandler: (() => void) | null = null;
  private waterfallSprites: Phaser.GameObjects.Image[] = [];
  private waterfallAnimTimer = 0;
  private waterfallFrame = 0;
  private seaWaveSprites: Phaser.GameObjects.Image[] = [];
  private seaSparkleSprites: Phaser.GameObjects.Image[] = [];
  private seaWaveAnimTimer = 0;
  private seaWaveFrame = 0;
  private lastCullCamX = -9999;
  private lastCullCamY = -9999;
  private ambienceCheckTimer = 0;
  private mobSfxCooldown = 5.5;

  // Cached per-zone saved data so switching between main / north / south / house preserves everything
  private savedMainProps: SavedProp[] | null = null;
  private savedMainFarms: SavedFarm[] | null = null;
  private savedMainStructures: SavedStructure[] | null = null;
  private northLoaded = false;
  private savedNorthProps: SavedProp[] | null = null;
  private savedNorthStructures: SavedStructure[] | null = null;
  private southLoaded = false;
  private savedSouthProps: SavedProp[] | null = null;
  private savedSouthStructures: SavedStructure[] | null = null;
  private glitterLoaded = false;
  private savedGlitterProps: SavedProp[] | null = null;
  private savedGlitterStructures: SavedStructure[] | null = null;
  private eastLoaded = false;
  private savedEastProps: SavedProp[] | null = null;
  private savedEastStructures: SavedStructure[] | null = null;
  private savedHouseStructures: SavedStructure[] = [];

  // Glitter Pond visuals, gacha toss lock, & Emblems
  private glitterSparkleGfx?: Phaser.GameObjects.Graphics;
  private glitterSparkles: Array<{
    x: number;
    y: number;
    phase: number;
    speed: number;
    color: number;
    size: number;
    cross: boolean;
    style: 'star' | 'cross' | 'glint';
  }> = [];
  private glitterRipples: Array<{
    sprite: Phaser.GameObjects.Image;
    phase: number;
    speed: number;
  }> = [];
  private glitterPromptText?: Phaser.GameObjects.Text;
  private glitterPromptPhase = 0;
  private glitterPromptWasNear = false;
  private glitterPromptTimer = 0;
  private glitterSfxTimer = 0.8;
  private glitterTossBusy = false;
  private ownedEmblems: Partial<Record<EmblemId, number>> = {};
  private ownedEmblemOrder: EmblemId[] = [];
  private equippedEmblems: Array<EmblemId | null> = [null, null, null];
  private fadeCoinsGranted = false;
  private vitalBloomTimer = 0;

  // World data (for currently loaded zone)
  private ground: GroundType[][] = [];
  private props = new Map<string, PropEntity>();
  private farms = new Map<string, FarmPlot>();
  private structures = new Map<string, StructureEntity>();
  private boats: StructureEntity[] = [];
  private monsters: MonsterEntity[] = [];
  private animals: AnimalEntity[] = [];
  private animalSpawnTimer = 2.5;
  private traveler: TravelerEntity | null = null;
  private travelerSpawnTimer = 55;
  private travelerWasNear = false;
  private travelerDialogCooldown = 0;
  private nextEntityId = 1;

  // Player
  private player!: Phaser.GameObjects.Sprite;
  private playerShadow?: Phaser.GameObjects.Ellipse;
  private boatSprite!: Phaser.GameObjects.Image;
  private playerGlow!: Phaser.GameObjects.Image;
  private targetReticle!: Phaser.GameObjects.Rectangle;
  private placementPreviewGfx?: Phaser.GameObjects.Graphics;
  private placementGhostSprite?: Phaser.GameObjects.Image;
  private fenceOrientation: 'h' | 'v' = 'h';
  private px = 24 * TILE_SIZE + 8;
  private py = 21 * TILE_SIZE + 8;
  private facing: Direction = 'down';
  private inBoat = false;
  private activeBoatId: number | null = null;
  private boatBobTimer = 0;
  private boatRowTimer = 0;
  private foliageAnimTimer = 0;
  private foliageAnimPhase = 0;
  private campfireFxTimer = 0;

  // Fishing Rod, Bobber & Minigame State
  private fishingState: 'idle' | 'casting' | 'waiting' | 'biting' | 'minigame' | 'catching' = 'idle';
  private fishingTargetTx = 0;
  private fishingTargetTy = 0;
  private fishingTimer = 0;
  private fishingBobPhase = 0;
  private fishingSplashTimer = 0;
  private fishingRippleTimer = 0;
  private fishingRodSprite?: Phaser.GameObjects.Image;
  private fishingBobberSprite?: Phaser.GameObjects.Image;
  private fishingLineGfx?: Phaser.GameObjects.Graphics;
  private fishingAlertText?: Phaser.GameObjects.Text;
  private hookedFish: FishSpeciesDef | null = null;
  private fishDotPos = 50;
  private fishDotVel = 0;
  private fishDriftDir = 1;
  private fishDriftTimer = 0;
  private fishCatchProgress = 25;

  // Survival stats & food buffs
  private hp = 100;
  private maxHp = 100;
  private hunger = 100;
  private thirst = 100;
  private hungerDialogCooldown = 0;
  private thirstDialogCooldown = 0;
  private lantern = 100;
  private coolingSec = 0;
  private regenSec = 0;
  private regenTickTimer = 0;
  private coldChill = 0;
  private stormWarmthSec = 0;
  private hurtCooldown = 0;
  private swingCooldown = 0;
  private actionAnimTimer = 0;
  private isDefeated = false;
  private swingCombo = 0;
  private stepTimer = 0;

  // Progression
  private day = 1;
  private dayTime = 45;
  private score = 0;
  private coins = 0;
  private rodLevel = 1;
  private dailyQuestDay = 1;
  private dailyQuestResetKey = '';
  private dailyQuestCheckTimer = 0;
  private dailyQuests: DailyQuest[] = [];
  private analogX = 0;
  private analogY = 0;
  private registeredItems = new Set<ItemId>();
  private collectionsBook!: CollectionsBookRenderer;
  private exp = 0;
  private level = 1;
  private heatwave = false;
  private fallWinds = false;
  private weatherOverride: 'auto' | 'clear' | 'heatwave' | 'fall_winds' = 'auto';
  private benchUnlocked = false;
  private workbenchUnlocked = false;
  private bridgeRepaired = false;
  private northBridgeRepaired = false;
  private houseBuilt = false;
  private activeCraftStation: CraftStation = 'hand';
  private bestRecord: BestRecord = { bestDay: 1, bestScore: 0 };

  // Fishing Hut interior & outdoor Robu NPC state
  private hutNpcSprite?: Phaser.GameObjects.Sprite;
  private hutNpcShadow?: Phaser.GameObjects.Ellipse;
  private outdoorRobu: OutdoorRobuEntity | null = null;
  private robuFishesToday = true;
  private prevRobuSchedule: RobuScheduleMode = 'inside';
  private hutBlockedTiles = new Set<string>();
  private npcDialogWorldX = 0;
  private npcDialogWorldY = 0;
  private npcDialogActive = false;
  private npcDialogSpeaker: 'robu' | 'kai' | 'player' | 'fairy' | null = null;
  private npcDialogTimer = 0;
  private npcDialogDelayId: number | null = null;
  private doorCloseTimerId: number | null = null;

  // First-time visual & gesture tutorial state
  private tutorialStep: TutorialStep | null = null;
  private tutorialSpawnX = 0;
  private tutorialSpawnY = 0;
  private tutorialWandUsed = false;
  private tutorialFishCaught = false;
  private tutorialFishCooked = false;
  private tutorialTimer = 0;
  private tutorialBeacon!: Phaser.GameObjects.Triangle;
  private tutorialWorldRing!: Phaser.GameObjects.Arc;

  // Light Fairy tutorial guide entity (Sea & Camp guide)
  private lightFairySprite?: Phaser.GameObjects.Image;
  private lightFairyGlow?: Phaser.GameObjects.Image;
  private lightFairyActive = false;
  private lightFairyX = 0;
  private lightFairyY = 0;
  private lightFairyAnimTimer = 0;
  private lightFairySparkleTimer = 0;
  private lightFairyDialogKey = '';

  // Broken bridge proximity bubble state
  private wasNearBrokenBridge = false;
  private brokenBridgeDialogCooldown = 0;

  // Inventory, Hotbar, Equipment
  private hotbar: Array<InventorySlot | null> = [];
  private inventory: Array<InventorySlot | null> = [];
  private equipment: EquipmentState = { head: null, body: null, bottom: null, shoes: null, extra: null };
  private selectedIndex = 0;
  private openChest: StructureEntity | null = null;
  private openGravestone: StructureEntity | null = null;
  private editingSign: StructureEntity | null = null;
  private loadedSaveVersion = 7;
  private signTooltip?: Phaser.GameObjects.Container;
  private signTooltipBg?: Phaser.GameObjects.Graphics;
  private signTooltipText?: Phaser.GameObjects.Text;
  private signTooltipLastKey = '';
  private signBubbleLastPos = '';
  private npcDialogLastPos = '';
  private lastRobuNamePos = '';
  private lastKaiNamePos = '';

  // Graphics settings (persisted in localStorage)
  private graphicsSettings: GraphicsSettings = {
    quality: 'high',
    noCharacterShadow: false,
    outlineIndicator: false,
  };

  // Developer Mode flags (persisted in localStorage)
  private devFlags: DevFlags = {
    unlocked: false,
    godMode: false,
    ignoredByMonsters: false,
    fly: false,
    freeCrafting: false,
    infiniteFadeCoins: false,
    timeSpeed: false,
    alwaysDay: false,
    loggingEnabled: true,
  };
  private timeSpeedActive = false;
  private isSleeping = false;
  private sleepTimerId: number | null = null;

  // Atmosphere overlays & Fall Winds particles
  private nightOverlay!: Phaser.GameObjects.Rectangle;
  private nightLightCanvasTex?: Phaser.Textures.CanvasTexture;
  private nightLightImage?: Phaser.GameObjects.Image;
  private heatOverlay!: Phaser.GameObjects.Rectangle;
  private fallWindsOverlay!: Phaser.GameObjects.Rectangle;
  private fallLeaves: Array<{
    sprite: Phaser.GameObjects.Sprite;
    vx: number;
    vy: number;
    swayPhase: number;
    swayAmp: number;
  }> = [];
  private windGusts: Array<{
    sprite: Phaser.GameObjects.Image;
    vx: number;
    vy: number;
    life: number;
    maxLife: number;
  }> = [];
  private fallLeafSpawnTimer = 0;
  private windGustSpawnTimer = 0;
  private phantomSpawnTimer = 0;
  private hudSyncTimer = 0;
  private autoSaveTimer = 8;

  // Input
  private keys!: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
    UP: Phaser.Input.Keyboard.Key;
    DOWN: Phaser.Input.Keyboard.Key;
    LEFT: Phaser.Input.Keyboard.Key;
    RIGHT: Phaser.Input.Keyboard.Key;
    SPACE: Phaser.Input.Keyboard.Key;
    E: Phaser.Input.Keyboard.Key;
    C: Phaser.Input.Keyboard.Key;
    I: Phaser.Input.Keyboard.Key;
    B: Phaser.Input.Keyboard.Key;
    TAB: Phaser.Input.Keyboard.Key;
    F: Phaser.Input.Keyboard.Key;
    Q: Phaser.Input.Keyboard.Key;
    ESC: Phaser.Input.Keyboard.Key;
  };
  private resizeHandler?: () => void;
  private unloadHandler?: () => void;

  constructor() {
    super('GameScene');
  }

  preload(): void {
    preloadSpriteSheets(this);
  }

  create(): void {
    registerSpriteFramesAndAnims(this);
    this.resetRunVariables();
    this.bestRecord = loadBestRecord();
    this.devFlags = loadDevFlags();
    this.graphicsSettings = loadGraphicsSettings();
    this.registeredItems = new Set<ItemId>(loadRegisteredCollections());

    this.ui = new GameUI({
      onStartNewGame: () => this.startNewGame(),
      onContinueGame: () => this.continueSavedGame(),
      onReturnToMenu: () => this.returnToMenu(),
      onRetryGame: () => this.respawnAtCamp(),
      onResetAllData: () => this.handleResetAllData(),
      onSelectSlot: (idx) => this.selectSlot(idx),
      onCraftRecipe: (id) => this.craftRecipe(id),
      onCookRecipe: (id) => this.cookRecipe(id),
      onToggleCraft: (open, station) => this.toggleCraft(open, station),
      onCloseCook: () => this.closeCook(),
      onToggleInventory: (open) => this.toggleInventory(open),
      onSortInventory: () => this.sortInventory(),
      onSortChest: () => this.sortOpenChest(),
      onOpenEmblems: () => this.openEmblems(),
      onCloseEmblems: () => this.closeEmblems(),
      onEquipEmblem: (id) => this.equipEmblem(id),
      onDestroyEquippedEmblem: (slotIndex) => this.destroyEquippedEmblem(slotIndex),
      onDismissGachaReveal: () => this.dismissGachaReveal(),
      onCloseChest: () => this.closeChest(),
      onCloseBulletin: () => this.closeBulletinModal(),
      onClaimQuest: (questId) => this.claimDailyQuest(questId),
      onCloseGravestone: () => this.closeGravestone(),
      onCollectAllGravestone: () => this.collectAllFromGravestone(),
      onCloseCave: () => this.closeCaveModal(),
      onSaveSignText: (text) => this.saveSignText(text),
      onCloseSign: () => this.closeSignModal(),
      onSaveArrowSignDirections: (dirs) => this.saveArrowSignDirections(dirs),
      onCloseArrowSign: () => this.closeArrowSignModal(),
      onToggleBook: () => this.toggleCollectionsBook(),
      onCloseFishShop: () => this.closeFishShopModal(),
      onSellFish: (fishId, sellAll) => this.sellFish(fishId, sellAll),
      onSellAllFish: () => this.sellAllFish(),
      onUpgradeRod: () => this.upgradeFishingRod(),
      onCloseTravelerTrade: () => this.closeTravelerTrade(),
      onTravelerTrade: (tradeId) => this.executeTravelerTrade(tradeId),
      onTravelerConvertEmblems: () => this.convertEmblemsToFadeCoin(),
      onActionPrimary: () => {
        if (this.screenState === 'playing' && !this.isModalOpen() && !this.isLoadingZone && !this.isSleeping) {
          this.useSelectedItem();
        }
      },
      onActionSecondary: () => {
        if (this.screenState === 'playing' && !this.isModalOpen() && !this.isLoadingZone && !this.isSleeping) {
          this.secondaryAction();
        }
      },
      onActionLamp: () => {
        if (this.screenState === 'playing' && !this.isModalOpen() && !this.isLoadingZone && !this.isSleeping) {
          this.triggerLanternPulse();
        }
      },
      onActionRotate: () => {
        if (this.screenState === 'playing' && !this.isModalOpen() && !this.isLoadingZone && !this.isSleeping) {
          this.rotateHeldFence();
        }
      },
      onAnalogMove: (dx, dy) => {
        this.analogX = dx;
        this.analogY = dy;
      },
      onMoveItem: (from, to, amount) => this.moveItem(from, to, amount),
      onQuickTransfer: (from, amount) => this.quickTransfer(from, amount),
      onToggleMusic: (enabled) => sound.setMusicEnabled(enabled),
      onToggleSfx: (enabled) => sound.setSfxEnabled(enabled),
      onToggleGraphicsQuality: () => this.toggleGraphicsQuality(),
      onToggleNoCharacterShadow: () => this.toggleNoCharacterShadow(),
      onToggleOutlineIndicator: () => this.toggleOutlineIndicator(),
      onDevMasterToggle: () => this.handleDevMasterToggle(),
      onDevToggle: (flag) => this.handleDevToggle(flag),
      onToggleTimeSpeed: () => this.handleToggleTimeSpeed(),
      onDevSpawnTraveler: () => this.spawnTravelerInFrontOfPlayer(),
      onSkipTutorial: () => this.completeTutorial(true),
      onFishingSteer: (dir) => this.handleFishingSteer(dir),
      onSaveBackup: () => this.handleSaveBackup(),
      onRestoreBackup: (rawJson) => this.handleRestoreBackup(rawJson),
    });

    this.ui.setToastHandler((msg, durationMs) => {
      if (this.screenState === 'playing') {
        this.showPlayerBubble(msg, Math.max(2.2, durationMs / 1000));
      }
    });

    // Update DOM dialog bubble & nameplates in postupdate (after Phaser camera follow updates worldView)
    // so the bubble tracks the walking player with zero frame-lag jitter.
    this.events.on(Phaser.Scenes.Events.POST_UPDATE, () => {
      if (this.npcDialogActive) {
        this.updateNpcDialogBubblePosition();
      }
    });

    const bookCanvas = document.getElementById('collections-book-canvas') as HTMLCanvasElement;
    this.collectionsBook = new CollectionsBookRenderer(bookCanvas, {
      onRegisterItem: (itemId) => this.registerCollectionItem(itemId),
      onRegisterAll: () => this.registerAllCollectionItems(),
      onClose: () => this.toggleCollectionsBook(false),
    });

    // Extract pixel-art item icons & RPG UI icons from loaded sprite sheets
    const iconUrls: Partial<Record<ItemId, string>> = {};
    (Object.keys(ITEMS) as ItemId[]).forEach((id) => {
      const def = ITEMS[id];
      iconUrls[id] = extractIconDataUrl(this, def.iconKey, def.iconFrame);
    });
    this.collectionsBook.setIconUrls(iconUrls);
    this.ui.setAssets(iconUrls, {
      mascot: extractIconDataUrl(this, 'rabbit', 24, true),
      attack: extractIconDataUrl(this, 'icon_magic_wand'),
      plow: extractIconDataUrl(this, 'rpg_icon_plow'),
      harvest: extractIconDataUrl(this, 'rpg_icon_harvest'),
      water: extractIconDataUrl(this, 'rpg_icon_water'),
      fish: extractIconDataUrl(this, 'rpg_icon_fish'),
      hand: extractIconDataUrl(this, 'rpg_icon_hand'),
      lamp: extractIconDataUrl(this, 'icon_lantern'),
      craft: extractIconDataUrl(this, 'rpg_icon_craft'),
      bag: extractIconDataUrl(this, 'icon_backpack'),
      settings: extractIconDataUrl(this, 'rpg_icon_settings'),
      book: extractIconDataUrl(this, 'rpg_icon_book'),
      coin: extractIconDataUrl(this, 'rpg_icon_coin'),
      brokenWand: extractIconDataUrl(this, 'icon_magic_wand_broken'),
    });

    const emblemIconUrls: Partial<Record<EmblemId, string>> = {};
    for (const def of EMBLEM_LIST) {
      emblemIconUrls[def.id] = extractIconDataUrl(this, def.iconKey);
    }
    this.ui.setEmblemIcons(emblemIconUrls);

    // Extract 5 front-facing idle frames (bottom row 3: frames 15..19) using a shared bottom-aligned crop
    // so Inventory displays the exact in-game idle animation from assets/sprites/54711.png
    const charIdleFrames = extractSharedTrimmedFrames(this, 'rabbit_idle', [15, 16, 17, 18, 19]).filter(
      (u) => u.length > 0,
    );
    if (charIdleFrames.length > 0) {
      this.ui.setCharIdleFrames(charIdleFrames);
    }

    // Extract front-facing death animation frames (standing -> falling -> lying on ground: row 3, cols 3..11)
    // for the Dead Screen character animation
    const charDeathFrames = extractSharedTrimmedFrames(
      this,
      'rabbit_death',
      [39, 40, 41, 42, 43, 44, 45, 46, 47],
    ).filter((u) => u.length > 0);
    if (charDeathFrames.length > 0) {
      this.ui.setCharDeathFrames(charDeathFrames);
    }

    this.ui.setBestRecord(this.bestRecord.bestDay, this.bestRecord.bestScore);
    this.ui.syncAudioButtons();
    this.ui.syncGraphicsControls(this.graphicsSettings);
    this.ui.syncDevControls(this.devFlags);

    this.buildWorld(null);
    this.createPlayerAndOverlays();
    this.applyGraphicsSettings();
    this.setupCameraAndResize();
    this.setupInputs();
    this.registerWindowHandle();

    this.ui.showTitle(hasSavedGame());
    setTouchControls(null);

    this.unloadHandler = () => {
      if (this.screenState === 'playing') {
        this.saveGameNow();
      }
    };
    window.addEventListener('beforeunload', this.unloadHandler);
    window.addEventListener('pagehide', this.unloadHandler);

    this.terrainRecoveryHandler = () => {
      if (document.visibilityState === 'hidden') return;
      this.recoverTerrainAfterResume();
    };
    document.addEventListener('visibilitychange', this.terrainRecoveryHandler);
    window.addEventListener('focus', this.terrainRecoveryHandler);
    window.addEventListener('pageshow', this.terrainRecoveryHandler);
    this.game.canvas?.addEventListener('webglcontextrestored', this.terrainRecoveryHandler);

    this.events.once('shutdown', () => {
      sound.setAmbienceLevels(0, 0);
      this.clearNpcDialogBubble();
      this.hideNpcNameplates();
      if (this.doorCloseTimerId !== null) {
        window.clearTimeout(this.doorCloseTimerId);
        this.doorCloseTimerId = null;
      }
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
      if (this.unloadHandler) {
        window.removeEventListener('beforeunload', this.unloadHandler);
        window.removeEventListener('pagehide', this.unloadHandler);
      }
      if (this.terrainRecoveryHandler) {
        document.removeEventListener('visibilitychange', this.terrainRecoveryHandler);
        window.removeEventListener('focus', this.terrainRecoveryHandler);
        window.removeEventListener('pageshow', this.terrainRecoveryHandler);
        this.game.canvas?.removeEventListener('webglcontextrestored', this.terrainRecoveryHandler);
      }
      this.collectionsBook.destroy();
      this.ui.destroy();
      setTouchControls(null);
    });
  }

  private devLog(message: string, ...args: unknown[]): void {
    if (this.devFlags.unlocked && this.devFlags.loggingEnabled) {
      console.log(`[DEV] ${message}`, ...args);
    }
  }

  private resetRunVariables(): void {
    this.screenState = 'title';
    this.paused = false;
    this.isLoadingZone = false;
    this.currentZone = 'main';
    this.mapW = MAP_W;
    this.mapH = MAP_H;
    this.savedMainProps = null;
    this.savedMainFarms = null;
    this.savedMainStructures = null;
    this.northLoaded = false;
    this.savedNorthProps = null;
    this.savedNorthStructures = null;
    this.southLoaded = false;
    this.savedSouthProps = null;
    this.savedSouthStructures = null;
    this.glitterLoaded = false;
    this.savedGlitterProps = null;
    this.savedGlitterStructures = null;
    this.eastLoaded = false;
    this.savedEastProps = null;
    this.savedEastStructures = null;
    this.savedHouseStructures = [];
    this.glitterTossBusy = false;
    this.glitterPromptWasNear = false;
    this.glitterPromptTimer = 0;
    this.ownedEmblems = {};
    this.ownedEmblemOrder = [];
    this.equippedEmblems = [null, null, null];
    this.fadeCoinsGranted = true;
    this.vitalBloomTimer = 0;
    this.travelerSpawnTimer = Phaser.Math.FloatBetween(45, 95);
    this.mobSfxCooldown = 5.5;
    this.ambienceCheckTimer = 0;
    sound.setAmbienceLevels(0, 0);
    // Destroy existing dynamic sprites before clearing maps so collected props never leave orphaned ghosts!
    this.clearDynamicWorldObjects();
    this.clearFallWindsParticles();
    this.nextEntityId = 1;

    this.hp = 100;
    this.maxHp = 100;
    this.hunger = 100;
    this.thirst = 100;
    this.lantern = 100;
    this.coolingSec = 0;
    this.regenSec = 0;
    this.regenTickTimer = 0;
    this.coldChill = 0;
    this.stormWarmthSec = 0;
    this.hurtCooldown = 0;
    this.swingCooldown = 0;
    this.actionAnimTimer = 0;
    this.isDefeated = false;
    this.swingCombo = 0;
    this.stepTimer = 0;

    this.day = 1;
    this.dayTime = 45;
    this.timeSpeedActive = false;
    this.robuFishesToday = true;
    this.prevRobuSchedule = 'inside';
    this.fishingState = 'idle';
    this.hookedFish = null;
    this.score = 0;
    this.coins = 0;
    this.rodLevel = 1;
    this.dailyQuestDay = 1;
    this.dailyQuestResetKey = '';
    this.dailyQuestCheckTimer = 0;
    this.dailyQuests = [];
    this.analogX = 0;
    this.analogY = 0;
    this.exp = 0;
    this.level = 1;
    this.heatwave = false;
    this.fallWinds = false;
    this.weatherOverride = 'auto';
    this.benchUnlocked = false;
    this.workbenchUnlocked = false;
    this.bridgeRepaired = false;
    this.northBridgeRepaired = false;
    this.houseBuilt = false;
    this.activeCraftStation = 'hand';
    this.tutorialStep = null;
    this.tutorialWandUsed = false;
    this.tutorialFishCaught = false;
    this.tutorialFishCooked = false;
    this.tutorialTimer = 0;
    this.inBoat = false;
    this.activeBoatId = null;
    this.openChest = null;
    this.openGravestone = null;
    this.editingSign = null;
    this.phantomSpawnTimer = 3;
    this.animalSpawnTimer = 2.0;

    this.hotbar = new Array<InventorySlot | null>(HOTBAR_SIZE).fill(null);
    this.hotbar[0] = {
      itemId: 'magic_wand',
      count: 1,
      durability: MAGIC_WAND_MAX_DURABILITY,
      maxDurability: MAGIC_WAND_MAX_DURABILITY,
    };
    this.hotbar[1] = { itemId: 'lantern', count: 1 };
    this.hotbar[2] = { itemId: 'seed_carrot', count: 3 };
    this.hotbar[3] = { itemId: 'seed_strawberry', count: 2 };
    this.hotbar[4] = { itemId: 'carrot', count: 2 };
    this.selectedIndex = 0;

    this.inventory = new Array<InventorySlot | null>(BASE_INV_SIZE).fill(null);
    this.equipment = { head: null, body: null, bottom: null, shoes: null, extra: null };
    this.ensureInfiniteFadeCoinSlot();
  }

  private tileKey(tx: number, ty: number): string {
    return `${tx},${ty}`;
  }

  private isWaterTile(g?: GroundType): boolean {
    return g === 'water' || g === 'sea';
  }

  private clearStaticZoneObjects(): void {
    for (const obj of this.zoneStaticObjects) {
      obj.destroy();
    }
    this.zoneStaticObjects = [];
    this.terrainImage = null;
    this.waterfallSprites = [];
    this.seaWaveSprites = [];
    this.seaSparkleSprites = [];
    this.glitterSparkleGfx = undefined;
    this.glitterSparkles = [];
    this.glitterRipples = [];
    this.glitterPromptText = undefined;
    this.glitterPromptWasNear = false;
    this.glitterPromptTimer = 0;
    this.lastCullCamX = -9999;
    this.lastCullCamY = -9999;
  }

  private clearNpcDialogBubble(): void {
    if (this.npcDialogDelayId !== null) {
      window.clearTimeout(this.npcDialogDelayId);
      this.npcDialogDelayId = null;
    }
    this.npcDialogActive = false;
    this.npcDialogSpeaker = null;
    this.npcDialogTimer = 0;
    const el = document.getElementById('npc-dialog-bubble');
    if (el) {
      el.classList.remove('visible');
      el.style.opacity = '';
    }
  }

  private hideNpcNameplates(): void {
    const robuEl = document.getElementById('npc-name-robu');
    const kaiEl = document.getElementById('npc-name-kai');
    if (robuEl) robuEl.classList.remove('visible');
    if (kaiEl) kaiEl.classList.remove('visible');
    this.lastRobuNamePos = '';
    this.lastKaiNamePos = '';
  }

  private updateNpcNameplates(): void {
    const robuEl = document.getElementById('npc-name-robu');
    const kaiEl = document.getElementById('npc-name-kai');
    const cam = this.cameras.main;
    if (!cam || this.screenState !== 'playing' || this.isLoadingZone) {
      this.hideNpcNameplates();
      return;
    }

    const canvasRect = this.game.canvas?.getBoundingClientRect();
    const offsetX = canvasRect ? canvasRect.left : 0;
    const offsetY = canvasRect ? canvasRect.top : 0;

    const positionTag = (
      el: HTMLElement | null,
      visible: boolean,
      worldX: number,
      worldY: number,
      lastKey: string,
    ): string => {
      if (!el) return '';
      if (!visible) {
        if (el.classList.contains('visible')) el.classList.remove('visible');
        return '';
      }
      const screenX = offsetX + (worldX - cam.worldView.x) * cam.zoom;
      const screenY = offsetY + (worldY - cam.worldView.y) * cam.zoom;
      if (
        screenX < -40 ||
        screenX > window.innerWidth + 40 ||
        screenY < -20 ||
        screenY > window.innerHeight + 20
      ) {
        if (el.classList.contains('visible')) el.classList.remove('visible');
        return '';
      }
      if (!el.classList.contains('visible')) el.classList.add('visible');
      const bw = el.offsetWidth;
      const bh = el.offsetHeight;
      const left = Math.round(screenX - bw / 2);
      const top = Math.round(screenY - bh);
      const key = `${left},${top}`;
      if (key !== lastKey) {
        el.style.left = `${left}px`;
        el.style.top = `${top}px`;
      }
      return key;
    };

    const robuSpeaking = this.npcDialogActive && this.npcDialogSpeaker === 'robu';
    const indoorRobuActive =
      this.currentZone === 'fishing_hut' &&
      Boolean(this.hutNpcSprite && this.hutNpcSprite.active && this.hutNpcSprite.visible);
    const outdoorRobuActive =
      this.currentZone === 'north' &&
      Boolean(this.outdoorRobu && this.outdoorRobu.sprite && this.outdoorRobu.sprite.active);
    const showRobu = !robuSpeaking && (indoorRobuActive || outdoorRobuActive);
    const robuX = indoorRobuActive
      ? this.hutNpcSprite!.x
      : outdoorRobuActive
        ? this.outdoorRobu!.x
        : 0;
    const robuY = indoorRobuActive
      ? this.hutNpcSprite!.y - 22
      : outdoorRobuActive
        ? this.outdoorRobu!.y - 21
        : 0;
    this.lastRobuNamePos = positionTag(robuEl, showRobu, robuX, robuY, this.lastRobuNamePos);

    const kaiSpeaking = this.npcDialogActive && this.npcDialogSpeaker === 'kai';
    const showKai =
      !kaiSpeaking &&
      !this.isInteriorZone() &&
      Boolean(this.traveler && this.traveler.sprite && this.traveler.sprite.active);
    this.lastKaiNamePos = positionTag(
      kaiEl,
      showKai,
      this.traveler ? this.traveler.x : 0,
      this.traveler ? this.traveler.y - 21 : 0,
      this.lastKaiNamePos,
    );
  }

  private updateNpcDialogBubblePosition(): void {
    if (!this.npcDialogActive) return;
    if (this.npcDialogSpeaker === 'kai' && this.traveler && this.traveler.sprite && this.traveler.sprite.active) {
      this.npcDialogWorldX = this.traveler.x;
      this.npcDialogWorldY = this.traveler.y - 19;
    } else if (
      this.npcDialogSpeaker === 'robu' &&
      this.currentZone === 'north' &&
      this.outdoorRobu &&
      this.outdoorRobu.sprite.active
    ) {
      this.npcDialogWorldX = this.outdoorRobu.x;
      this.npcDialogWorldY = this.outdoorRobu.y - 19;
    } else if (this.npcDialogSpeaker === 'player') {
      this.npcDialogWorldX = this.px;
      this.npcDialogWorldY = this.py - 18;
    } else if (this.npcDialogSpeaker === 'fairy' && this.lightFairyActive) {
      this.npcDialogWorldX = this.lightFairyX;
      this.npcDialogWorldY = this.lightFairyY - 12;
    }
    const el = document.getElementById('npc-dialog-bubble');
    const tail = document.getElementById('npc-dialog-tail');
    const cam = this.cameras.main;
    if (!el || !cam) return;

    const canvasRect = this.game.canvas?.getBoundingClientRect();
    const offsetX = canvasRect ? canvasRect.left : 0;
    const offsetY = canvasRect ? canvasRect.top : 0;
    const screenX = offsetX + (this.npcDialogWorldX - cam.worldView.x) * cam.zoom;
    const screenY = offsetY + (this.npcDialogWorldY - cam.worldView.y) * cam.zoom;

    const bw = el.offsetWidth;
    const bh = el.offsetHeight;
    const margin = 8;
    const left = Math.round(
      Math.max(margin, Math.min(window.innerWidth - bw - margin, screenX - bw / 2)),
    );
    const top = Math.round(
      Math.max(margin, Math.min(window.innerHeight - bh - 14, screenY - bh - 10)),
    );
    el.style.transform = `translate3d(${left}px, ${top}px, 0)`;

    if (tail && bw > 24) {
      const tailX = Math.round(Math.max(14, Math.min(bw - 14, screenX - left)));
      tail.style.left = `${tailX}px`;
    }
  }

  private showNpcDialogBubble(
    x: number,
    y: number,
    text: string,
    durationSec = 5.0,
    speaker: 'robu' | 'kai' | 'player' | 'fairy' | null = null,
  ): void {
    this.clearNpcDialogBubble();

    const el = document.getElementById('npc-dialog-bubble');
    const textEl = document.getElementById('npc-dialog-text');
    if (!el || !textEl) return;

    this.npcDialogWorldX = x;
    this.npcDialogWorldY = y;
    this.npcDialogActive = true;
    this.npcDialogSpeaker = speaker;
    this.npcDialogTimer = durationSec;

    textEl.textContent = text;
    el.style.opacity = '1';
    el.classList.add('visible');
    this.updateNpcNameplates();
    this.updateNpcDialogBubblePosition();
    sound.play('bubble_pop', 1.0, 0.68);
  }

  private showPlayerBubble(text: string, durationSec = 3.2): void {
    if (!text) return;
    this.showNpcDialogBubble(this.px, this.py - 18, text, durationSec, 'player');
  }

  private handleSaveBackup(): void {
    if (this.screenState === 'playing') {
      this.saveGameNow();
    }
    const { filename, json } = exportBackupData();
    try {
      const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.rel = 'noopener';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 5000);
      this.ui.showBackupStatus(`Downloaded: ${filename}`, false);
    } catch {
      this.ui.showBackupStatus('Could not download backup file.', true);
    }
  }

  private handleRestoreBackup(rawJson: string): void {
    const res = importBackupData(rawJson);
    if (!res.ok) {
      this.ui.showBackupStatus(res.error ?? 'Invalid backup file!', true);
      return;
    }

    // Re-sync settings & records from restored localStorage
    this.graphicsSettings = loadGraphicsSettings();
    this.devFlags = loadDevFlags();
    this.bestRecord = loadBestRecord();
    this.registeredItems = new Set(loadRegisteredCollections());
    this.ui.setBestRecord(this.bestRecord.bestDay, this.bestRecord.bestScore);
    this.ui.syncAudioButtons();
    this.ui.syncGraphicsControls(this.graphicsSettings);
    this.ui.syncDevControls(this.devFlags);
    this.applyGraphicsSettings();
    this.ui.showBackupStatus('Backup restored!', false);
    this.ui.setSettingsOpen(false, false);
    this.ui.showBannerNotice('BACKUP RESTORED!', 2600);

    // Reload restored game state immediately if a save exists, else refresh title menu
    if (hasSavedGame()) {
      this.continueSavedGame();
    } else {
      this.ui.showTitle(false);
    }
  }

  private showFishingHutNpcGreeting(): void {
    if (this.currentZone !== 'fishing_hut' || !this.hutNpcSprite) return;
    if (this.getRobuScheduleMode() !== 'inside') {
      this.ui.showToast('Looks like Robu is out by the harbor right now.', 2800);
      return;
    }
    const dialogs = [
      'Fresh catch today, traveler? I pay top gold for river fish!',
      'The falls are biting! Bring your fish or upgrade your rod here.',
      'Welcome to my hut! A sturdier rod hooks the rarest fish.',
    ];
    const msg = dialogs[Math.floor(Math.random() * dialogs.length)];
    this.showNpcDialogBubble(this.hutNpcSprite.x, this.hutNpcSprite.y - 19, msg, 5.0, 'robu');
  }

  private showFishingHutClosedDialog(customMsg?: string): void {
    // Fishing Hut sprite is 60x58 anchored at (FISHING_HUT_POS.tx*16+8, FISHING_HUT_POS.ty*16+28) with origin (0.5, 0.93).
    // Its front door sits around local x = 22 (left-center of the hut) and local y = 45.
    const doorX = FISHING_HUT_POS.tx * TILE_SIZE + 8 - 8;
    const doorY = FISHING_HUT_POS.ty * TILE_SIZE + 14;
    const msg =
      customMsg ??
      "Robu's Fishing Hut is closed for the night! It will open again in the morning.";
    this.showNpcDialogBubble(doorX, doorY, msg, 5.0, null);
  }

  private showTravelerGreeting(): void {
    if (!this.traveler || !this.traveler.sprite || !this.traveler.sprite.active) return;
    const dialogs = [
      'Rare goods from afar! Check my rotating trades before I head out!',
      'Got spare Emblems? I trade 5 Emblems for an ancient Fade Coin!',
      'I never stay in one grid for long — grab my deals while they last!',
      'Seeds, jam, or ancient Fade Coins — let us make a trade!',
      'The wilds are restless tonight! Stock up before dark, friend.',
      'Fresh pack, limited stock! Tap Trade to browse my wares!',
    ];
    const msg = dialogs[Math.floor(Math.random() * dialogs.length)];
    this.showNpcDialogBubble(this.traveler.x, this.traveler.y - 19, msg, 4.8, 'kai');
  }

  private clearDynamicWorldObjects(): void {
    this.clearNpcDialogBubble();
    this.hideNpcNameplates();
    for (const p of this.props.values()) p.sprite.destroy();
    this.props.clear();
    this.waterfallSprites = [];
    for (const f of this.farms.values()) {
      f.soilSprite.destroy();
      f.cropSprite?.destroy();
    }
    this.farms.clear();
    for (const st of this.structures.values()) {
      st.sprite.destroy();
      st.glow?.destroy();
    }
    this.structures.clear();
    this.boats = [];
    for (const m of this.monsters) {
      m.sprite.destroy();
      m.shadow?.destroy();
      m.glow?.destroy();
    }
    this.monsters = [];
    for (const a of this.animals) {
      a.sprite.destroy();
      a.shadow?.destroy();
    }
    this.animals = [];
    if (this.traveler) {
      this.traveler.sprite.destroy();
      this.traveler.shadow?.destroy();
      this.traveler = null;
    }
    if (this.outdoorRobu) {
      this.outdoorRobu.sprite.destroy();
      this.outdoorRobu.shadow?.destroy();
      this.outdoorRobu = null;
    }
    if (this.hutNpcShadow) {
      this.hutNpcShadow.destroy();
      this.hutNpcShadow = undefined;
    }
  }

  private createEntityShadow(x: number, y: number, visible = true): Phaser.GameObjects.Ellipse | undefined {
    if (this.graphicsSettings.noCharacterShadow) return undefined;
    return this.add
      .ellipse(x, y - 2.5, 12, 4.5, 0x000000, 0.32)
      .setVisible(visible)
      .setDepth(y - 1);
  }

  private serializeCurrentProps(): SavedProp[] {
    return Array.from(this.props.values()).map((p) => ({
      tx: p.tx,
      ty: p.ty,
      kind: p.kind,
      variant: p.variant,
      hp: p.hp,
      maxHp: p.maxHp,
      solid: p.solid,
    }));
  }

  private serializeCurrentFarms(): SavedFarm[] {
    return Array.from(this.farms.values()).map((f) => ({
      tx: f.tx,
      ty: f.ty,
      watered: f.watered,
      waterTimer: f.waterTimer,
      crop: f.crop,
      stage: f.stage,
      growthTimer: f.growthTimer,
      withered: f.withered,
      emptyTimer: Math.round(f.emptyTimer * 10) / 10,
    }));
  }

  private resolvePrimaryStructure(st: StructureEntity | undefined): StructureEntity | undefined {
    if (!st) return undefined;
    if (st.kind === 'bigger_chest_part' && st.linkedTx !== undefined && st.linkedTy !== undefined) {
      return this.structures.get(this.tileKey(st.linkedTx, st.linkedTy));
    }
    return st;
  }

  private serializeCurrentStructures(): SavedStructure[] {
    return Array.from(this.structures.values())
      .filter((st) => st.kind !== 'house_ruin' && st.kind !== 'bigger_chest_part')
      .map((st) => ({
        tx: st.tx,
        ty: st.ty,
        kind: st.kind,
        solid: st.solid,
        open: st.open,
        orientation: st.orientation,
        signText: st.signText,
        signDirections: st.signDirections ? { ...st.signDirections } : undefined,
        chestSlots: st.chestSlots?.map((c) => (c ? { ...c } : null)),
      }));
  }

  private snapshotCurrentZoneState(): void {
    if (this.currentZone === 'main') {
      this.savedMainProps = this.serializeCurrentProps();
      this.savedMainFarms = this.serializeCurrentFarms();
      this.savedMainStructures = this.serializeCurrentStructures();
    } else if (this.currentZone === 'north') {
      this.northLoaded = true;
      this.savedNorthProps = this.serializeCurrentProps();
      this.savedNorthStructures = this.serializeCurrentStructures();
    } else if (this.currentZone === 'south') {
      this.southLoaded = true;
      this.savedSouthProps = this.serializeCurrentProps();
      this.savedSouthStructures = this.serializeCurrentStructures();
    } else if (this.currentZone === 'glitter') {
      this.glitterLoaded = true;
      this.savedGlitterProps = this.serializeCurrentProps();
      this.savedGlitterStructures = this.serializeCurrentStructures();
    } else if (this.currentZone === 'east') {
      this.eastLoaded = true;
      this.savedEastProps = this.serializeCurrentProps();
      this.savedEastStructures = this.serializeCurrentStructures();
    } else if (this.currentZone === 'house') {
      this.savedHouseStructures = this.serializeCurrentStructures();
    }
  }

  private drawTextureFrameToCtx(
    ctx: CanvasRenderingContext2D,
    texKey: string,
    frameName: string | undefined,
    dx: number,
    dy: number,
    alpha = 1,
  ): void {
    const tex = this.textures.get(texKey);
    if (!tex) return;
    const frame = frameName !== undefined ? tex.get(frameName) : tex.get('__BASE');
    if (!frame || !frame.source?.image) return;
    if (alpha !== 1) ctx.globalAlpha = alpha;
    ctx.drawImage(
      frame.source.image as HTMLImageElement | HTMLCanvasElement,
      frame.cutX,
      frame.cutY,
      frame.cutWidth,
      frame.cutHeight,
      dx,
      dy,
      frame.cutWidth,
      frame.cutHeight,
    );
    if (alpha !== 1) ctx.globalAlpha = 1;
  }

  private recoverTerrainAfterResume(): void {
    if (!this.scene || !this.sys || !this.sys.isActive()) return;
    // Re-upload any procedural CanvasTextures (sand, sea, cliffs, interior floor, props) if GPU memory was evicted
    const texKeys = this.textures.getTextureKeys();
    for (const key of texKeys) {
      if (key.startsWith('baked_terrain_')) continue;
      const tex = this.textures.get(key);
      if (tex instanceof Phaser.Textures.CanvasTexture) {
        try {
          tex.refresh();
        } catch {
          // Ignore transient refresh errors during context transition
        }
      }
    }

    // Re-bake and re-bind the active outdoor terrain CanvasTexture so ground tiles never disappear after tab minimize
    if (!this.isInteriorZone() && this.currentOutdoorWorld) {
      const bakedKey = `baked_terrain_${this.currentZone}`;
      this.bakeOutdoorTerrainTexture(bakedKey, this.currentOutdoorWorld, true);
      if (this.terrainImage && this.terrainImage.scene) {
        this.terrainImage.setTexture(bakedKey);
        this.terrainImage.setVisible(true);
      }
    }
  }

  private bakeOutdoorTerrainTexture(
    bakedKey: string,
    world: ReturnType<typeof generateWilderness>,
    forceRebuild = false,
  ): void {
    const pixelW = this.mapW * TILE_SIZE;
    const pixelH = this.mapH * TILE_SIZE;

    let needBake = forceRebuild || !this.textures.exists(bakedKey);
    if (!needBake) {
      const existing = this.textures.get(bakedKey);
      if (!(existing instanceof Phaser.Textures.CanvasTexture)) {
        needBake = true;
      } else if (existing.canvas.width !== pixelW || existing.canvas.height !== pixelH) {
        needBake = true;
      } else {
        try {
          const sample = existing.getContext().getImageData(8, 8, 1, 1).data;
          if (sample[3] === 0) needBake = true;
        } catch {
          needBake = true;
        }
      }
    }

    if (!needBake) return;

    let bakedTex: Phaser.Textures.CanvasTexture | null = null;
    if (this.textures.exists(bakedKey)) {
      const existing = this.textures.get(bakedKey);
      if (
        existing instanceof Phaser.Textures.CanvasTexture &&
        existing.canvas.width === pixelW &&
        existing.canvas.height === pixelH
      ) {
        bakedTex = existing;
      } else {
        this.textures.remove(bakedKey);
      }
    }
    if (!bakedTex) {
      bakedTex = this.textures.createCanvas(bakedKey, pixelW, pixelH);
    }
    if (!bakedTex) return;

    const ctx = bakedTex.getContext();
    ctx.clearRect(0, 0, pixelW, pixelH);
    ctx.imageSmoothingEnabled = false;

    const isDirt = (tx: number, ty: number) =>
      tx >= 0 && ty >= 0 && tx < this.mapW && ty < this.mapH && this.ground[ty][tx] === 'dirt';
    const isLand = (tx: number, ty: number) => {
      const gg = this.ground[ty]?.[tx];
      return gg === 'sand' || gg === 'grass' || gg === 'dirt';
    };

    for (let y = 0; y < this.mapH; y++) {
      for (let x = 0; x < this.mapW; x++) {
        const g = this.ground[y][x];
        const wx = x * TILE_SIZE;
        const wy = y * TILE_SIZE;

        if (g === 'stairs') {
          const stL = x > 0 && this.ground[y][x - 1] === 'stairs';
          const stR = x + 1 < this.mapW && this.ground[y][x + 1] === 'stairs';
          const stairKey =
            stL && stR
              ? 'cliff_stairs_m'
              : stR
                ? 'cliff_stairs_l'
                : stL
                  ? 'cliff_stairs_r'
                  : 'cliff_stairs';
          this.drawTextureFrameToCtx(ctx, stairKey, undefined, wx, wy);
          continue;
        }

        if (g === 'cliff') {
          const waterRight = x + 1 < this.mapW && this.isWaterTile(this.ground[y][x + 1]);
          const waterLeft = x > 0 && this.isWaterTile(this.ground[y][x - 1]);
          const hgLeft = x > 0 && this.ground[y][x - 1] === 'highground';
          const hgRight = x + 1 < this.mapW && this.ground[y][x + 1] === 'highground';
          const cliffLeft =
            x > 0 &&
            (this.ground[y][x - 1] === 'cliff' ||
              this.ground[y][x - 1] === 'stairs' ||
              hgLeft);
          const cliffRight =
            x + 1 < this.mapW &&
            (this.ground[y][x + 1] === 'cliff' ||
              this.ground[y][x + 1] === 'stairs' ||
              hgRight);
          // Draw lower grass underneath outer cliff edges so 5px rounded bottom corners show seamless #afc259 grass
          if (!waterLeft && !waterRight && (!cliffLeft || !cliffRight)) {
            this.drawTextureFrameToCtx(ctx, 'terrain', this.pickGrassFrame(x, y), wx, wy);
          }
          const cliffKey = waterRight
            ? 'cliff_face_right_cap'
            : waterLeft
              ? 'cliff_face_left_cap'
              : !cliffLeft && !cliffRight
                ? 'cliff_face_single'
                : !cliffLeft
                  ? 'cliff_face_left_edge'
                  : !cliffRight
                    ? 'cliff_face_right_edge'
                    : 'cliff_face_mid';
          this.drawTextureFrameToCtx(ctx, cliffKey, undefined, wx, wy);
          // Soft warm earth shadow bevel where a cliff face tucks against an adjacent higher terrace
          if (hgLeft) {
            ctx.fillStyle = '#733e21';
            ctx.fillRect(wx, wy + 1, 1, 14);
            ctx.fillStyle = '#854b2a';
            ctx.fillRect(wx + 1, wy + 2, 1, 12);
          }
          if (hgRight) {
            ctx.fillStyle = '#733e21';
            ctx.fillRect(wx + 15, wy + 1, 1, 14);
            ctx.fillStyle = '#854b2a';
            ctx.fillRect(wx + 14, wy + 2, 1, 12);
          }
          continue;
        }

        if (g === 'highground') {
          const below = y + 1 < this.mapH ? this.ground[y + 1][x] : null;
          const cliffBelow = below === 'cliff';
          const stairsBelow = below === 'stairs';
          const waterRight = x + 1 < this.mapW && this.isWaterTile(this.ground[y][x + 1]);
          const waterLeft = x > 0 && this.isWaterTile(this.ground[y][x - 1]);
          const waterAdj = waterRight || waterLeft || (y > 0 && this.isWaterTile(this.ground[y - 1][x]));
          if (cliffBelow && !waterAdj) {
            this.drawTextureFrameToCtx(ctx, 'highground_rim_s', undefined, wx, wy);
          } else {
            const frame = this.pickGrassFrame(x, y);
            this.drawTextureFrameToCtx(ctx, 'terrain', frame, wx, wy);
            if (cliffBelow) {
              const lipKey = waterRight
                ? 'highground_rim_lip_right'
                : waterLeft
                  ? 'highground_rim_lip_left'
                  : 'highground_rim_lip';
              this.drawTextureFrameToCtx(ctx, lipKey, undefined, wx, wy);
            }
          }
          // Clean, soft olive-meadow plateau edges with 5px ROUNDED corners matching flat riverbank grass
          const isHighground = (tx: number, ty: number) =>
            tx < 0 ||
            ty < 0 ||
            tx >= this.mapW ||
            ty >= this.mapH ||
            this.ground[ty][tx] === 'highground';
          const openW = !isHighground(x - 1, y) && !waterLeft;
          const openE = !isHighground(x + 1, y) && !waterRight;
          const openN = !isHighground(x, y - 1);
          const openS = !isHighground(x, y + 1) && !cliffBelow && !stairsBelow;

          const EDGE_OUT = '#4c5b22';
          const EDGE_MID = '#7d9139';
          const EDGE_HI = '#bed168';
          const EDGE_SH = '#99ac4a';
          const sideH = cliffBelow ? 15 : 16;

          if (openW) {
            ctx.fillStyle = EDGE_OUT;
            ctx.fillRect(wx, wy, 1, sideH);
            ctx.fillStyle = EDGE_MID;
            ctx.fillRect(wx + 1, wy, 1, sideH);
            ctx.fillStyle = EDGE_HI;
            ctx.fillRect(wx + 2, wy, 1, cliffBelow ? 13 : 16);
            // Subtle organic grass tuft notches matching flat riverbank grass
            ctx.fillStyle = '#6c7e2f';
            ctx.fillRect(wx + 1, wy + 3, 1, 2);
            ctx.fillRect(wx + 1, wy + 9, 1, 2);
            if (cliffBelow) {
              ctx.fillStyle = EDGE_OUT;
              ctx.fillRect(wx, wy + 15, 1, 1);
            }
          }
          if (openE) {
            ctx.fillStyle = EDGE_OUT;
            ctx.fillRect(wx + 15, wy, 1, sideH);
            ctx.fillStyle = EDGE_MID;
            ctx.fillRect(wx + 14, wy, 1, sideH);
            ctx.fillStyle = EDGE_SH;
            ctx.fillRect(wx + 13, wy, 1, cliffBelow ? 13 : 16);
            ctx.fillStyle = '#6c7e2f';
            ctx.fillRect(wx + 14, wy + 4, 1, 2);
            ctx.fillRect(wx + 14, wy + 10, 1, 2);
            if (cliffBelow) {
              ctx.fillStyle = EDGE_OUT;
              ctx.fillRect(wx + 15, wy + 15, 1, 1);
            }
          }
          if (openN) {
            ctx.fillStyle = EDGE_OUT;
            ctx.fillRect(wx, wy, 16, 1);
            ctx.fillStyle = EDGE_MID;
            ctx.fillRect(wx, wy + 1, 16, 1);
            ctx.fillStyle = EDGE_HI;
            ctx.fillRect(wx, wy + 2, 16, 1);
            ctx.fillStyle = '#6c7e2f';
            ctx.fillRect(wx + 3, wy + 1, 2, 1);
            ctx.fillRect(wx + 10, wy + 1, 2, 1);
          }

          // Smooth 5px quarter-circle ROUNDED outer top-left corner (openN && openW)
          if (openN && openW) {
            ctx.fillStyle = '#afc259';
            ctx.fillRect(wx, wy, 5, 1);
            ctx.fillRect(wx, wy + 1, 3, 1);
            ctx.fillRect(wx, wy + 2, 2, 1);
            ctx.fillRect(wx, wy + 3, 1, 2);
            // Smooth 1px outer olive contour
            ctx.fillStyle = EDGE_OUT;
            ctx.fillRect(wx + 5, wy, 1, 1);
            ctx.fillRect(wx + 3, wy + 1, 2, 1);
            ctx.fillRect(wx + 2, wy + 2, 1, 1);
            ctx.fillRect(wx + 1, wy + 3, 1, 2);
            ctx.fillRect(wx, wy + 5, 1, 1);
            // Smooth 1px mid-olive grass band
            ctx.fillStyle = EDGE_MID;
            ctx.fillRect(wx + 5, wy + 1, 1, 1);
            ctx.fillRect(wx + 3, wy + 2, 2, 1);
            ctx.fillRect(wx + 2, wy + 3, 1, 2);
            ctx.fillRect(wx + 1, wy + 5, 1, 1);
            // Inner sunlit grass highlight
            ctx.fillStyle = EDGE_HI;
            ctx.fillRect(wx + 3, wy + 3, 2, 1);
            ctx.fillRect(wx + 3, wy + 4, 1, 1);
          }
          // Smooth 5px quarter-circle ROUNDED outer top-right corner (openN && openE)
          if (openN && openE) {
            ctx.fillStyle = '#afc259';
            ctx.fillRect(wx + 11, wy, 5, 1);
            ctx.fillRect(wx + 13, wy + 1, 3, 1);
            ctx.fillRect(wx + 14, wy + 2, 2, 1);
            ctx.fillRect(wx + 15, wy + 3, 1, 2);
            // Smooth 1px outer olive contour
            ctx.fillStyle = EDGE_OUT;
            ctx.fillRect(wx + 10, wy, 1, 1);
            ctx.fillRect(wx + 11, wy + 1, 2, 1);
            ctx.fillRect(wx + 13, wy + 2, 1, 1);
            ctx.fillRect(wx + 14, wy + 3, 1, 2);
            ctx.fillRect(wx + 15, wy + 5, 1, 1);
            // Smooth 1px mid-olive grass band
            ctx.fillStyle = EDGE_MID;
            ctx.fillRect(wx + 10, wy + 1, 1, 1);
            ctx.fillRect(wx + 11, wy + 2, 2, 1);
            ctx.fillRect(wx + 13, wy + 3, 1, 2);
            ctx.fillRect(wx + 14, wy + 5, 1, 1);
            // Inner shaded grass edge
            ctx.fillStyle = EDGE_SH;
            ctx.fillRect(wx + 11, wy + 3, 2, 1);
            ctx.fillRect(wx + 12, wy + 4, 1, 1);
          }
          // Smooth 5px rounded bottom outer corners if highground ever borders open lower grass on south
          if (openS && openW) {
            ctx.fillStyle = '#afc259';
            ctx.fillRect(wx, wy + 15, 5, 1);
            ctx.fillRect(wx, wy + 14, 3, 1);
            ctx.fillRect(wx, wy + 13, 2, 1);
            ctx.fillRect(wx, wy + 11, 1, 2);
            ctx.fillStyle = EDGE_OUT;
            ctx.fillRect(wx + 5, wy + 15, 1, 1);
            ctx.fillRect(wx + 3, wy + 14, 2, 1);
            ctx.fillRect(wx + 2, wy + 13, 1, 1);
            ctx.fillRect(wx + 1, wy + 11, 1, 2);
            ctx.fillRect(wx, wy + 10, 1, 1);
          }
          if (openS && openE) {
            ctx.fillStyle = '#afc259';
            ctx.fillRect(wx + 11, wy + 15, 5, 1);
            ctx.fillRect(wx + 13, wy + 14, 3, 1);
            ctx.fillRect(wx + 14, wy + 13, 2, 1);
            ctx.fillRect(wx + 15, wy + 11, 1, 2);
            ctx.fillStyle = EDGE_OUT;
            ctx.fillRect(wx + 10, wy + 15, 1, 1);
            ctx.fillRect(wx + 11, wy + 14, 2, 1);
            ctx.fillRect(wx + 13, wy + 13, 1, 1);
            ctx.fillRect(wx + 14, wy + 11, 1, 2);
            ctx.fillRect(wx + 15, wy + 10, 1, 1);
          }
          // Seamless pixel-aligned inner concave corners for stepped L-shaped plateaus
          if (!openN && !openW && !isHighground(x - 1, y - 1)) {
            ctx.fillStyle = EDGE_OUT;
            ctx.fillRect(wx, wy, 1, 1);
            ctx.fillStyle = EDGE_MID;
            ctx.fillRect(wx + 1, wy, 1, 1);
            ctx.fillRect(wx, wy + 1, 1, 1);
            ctx.fillStyle = EDGE_HI;
            ctx.fillRect(wx + 2, wy, 1, 1);
            ctx.fillRect(wx + 1, wy + 1, 1, 1);
            ctx.fillRect(wx, wy + 2, 1, 1);
          }
          if (!openN && !openE && !isHighground(x + 1, y - 1)) {
            ctx.fillStyle = EDGE_OUT;
            ctx.fillRect(wx + 15, wy, 1, 1);
            ctx.fillStyle = EDGE_MID;
            ctx.fillRect(wx + 14, wy, 1, 1);
            ctx.fillRect(wx + 15, wy + 1, 1, 1);
            ctx.fillStyle = EDGE_SH;
            ctx.fillRect(wx + 13, wy, 1, 1);
            ctx.fillRect(wx + 14, wy + 1, 1, 1);
            ctx.fillStyle = EDGE_HI;
            ctx.fillRect(wx + 15, wy + 2, 1, 1);
          }
          if (!cliffBelow && !stairsBelow && !openS && !openE && !isHighground(x + 1, y + 1)) {
            ctx.fillStyle = EDGE_OUT;
            ctx.fillRect(wx + 15, wy + 15, 1, 1);
            ctx.fillStyle = EDGE_MID;
            ctx.fillRect(wx + 14, wy + 15, 1, 1);
            ctx.fillStyle = '#8fa343';
            ctx.fillRect(wx + 15, wy + 14, 1, 1);
            ctx.fillRect(wx + 14, wy + 14, 1, 1);
            ctx.fillRect(wx + 15, wy + 13, 1, 1);
            ctx.fillStyle = EDGE_SH;
            ctx.fillRect(wx + 13, wy + 15, 1, 1);
          }
          if (!cliffBelow && !stairsBelow && !openS && !openW && !isHighground(x - 1, y + 1)) {
            ctx.fillStyle = EDGE_OUT;
            ctx.fillRect(wx, wy + 15, 1, 1);
            ctx.fillStyle = EDGE_MID;
            ctx.fillRect(wx + 1, wy + 15, 1, 1);
            ctx.fillStyle = '#8fa343';
            ctx.fillRect(wx, wy + 14, 1, 1);
            ctx.fillRect(wx + 1, wy + 14, 1, 1);
            ctx.fillRect(wx, wy + 13, 1, 1);
            ctx.fillStyle = EDGE_HI;
            ctx.fillRect(wx + 2, wy + 15, 1, 1);
          }
          continue;
        }

        if (g === 'sea') {
          const isShoreAt = (tx: number, ty: number): boolean => {
            if (tx < 0 || ty < 0 || tx >= this.mapW || ty >= this.mapH) return false;
            return isLand(tx, ty) || this.ground[ty][tx] === 'water';
          };

          // Collect nearby shore tiles within 3-tile radius for smooth Euclidean depth blending
          const shoreRects: Array<{ x0: number; y0: number; x1: number; y1: number }> = [];
          for (let dy = -3; dy <= 3; dy++) {
            const ty = y + dy;
            if (ty < 0 || ty >= this.mapH) continue;
            for (let dx = -3; dx <= 3; dx++) {
              const tx = x + dx;
              if (tx < 0 || tx >= this.mapW) continue;
              if (isShoreAt(tx, ty)) {
                shoreRects.push({
                  x0: tx * 16,
                  y0: ty * 16,
                  x1: tx * 16 + 16,
                  y1: ty * 16 + 16,
                });
              }
            }
          }

          if (shoreRects.length === 0) {
            this.drawTextureFrameToCtx(ctx, 'sea_deep', undefined, wx, wy);
            continue;
          }

          const px = (rx: number, ry: number, rw: number, rh: number, c: string) => {
            ctx.fillStyle = c;
            ctx.fillRect(wx + rx, wy + ry, rw, rh);
          };

          // Smooth 6-stop 16-bit ocean depth palette from shallow turquoise to deep sea
          const DEPTH_COLORS = ['#3ba8cf', '#359ec8', '#2f94c2', '#2a8abb', '#2685b7', '#2482b5'];
          const THRESHOLDS = [18, 24, 30, 36, 41];

          let centerDist = 999;
          const cxWorld = wx + 8;
          const cyWorld = wy + 8;
          for (let i = 0; i < shoreRects.length; i++) {
            const r = shoreRects[i];
            const ddx = cxWorld < r.x0 ? r.x0 - cxWorld : cxWorld > r.x1 ? cxWorld - r.x1 : 0;
            const ddy = cyWorld < r.y0 ? r.y0 - cyWorld : cyWorld > r.y1 ? cyWorld - r.y1 : 0;
            const d = Math.hypot(ddx, ddy);
            if (d < centerDist) centerDist = d;
          }

          // Render smooth, organically contoured 2x2 pixel-art depth bands with zero tile seams
          for (let ry = 0; ry < 16; ry += 2) {
            const pyWorld = wy + ry + 1;
            for (let rx = 0; rx < 16; rx += 2) {
              const pxWorld = wx + rx + 1;
              let minDist = 999;
              for (let i = 0; i < shoreRects.length; i++) {
                const r = shoreRects[i];
                const ddx = pxWorld < r.x0 ? r.x0 - pxWorld : pxWorld > r.x1 ? pxWorld - r.x1 : 0;
                const ddy = pyWorld < r.y0 ? r.y0 - pyWorld : pyWorld > r.y1 ? pyWorld - r.y1 : 0;
                const d = Math.hypot(ddx, ddy);
                if (d < minDist) minDist = d;
              }
              // Continuous world-space wave undulation so curves flow seamlessly across tiles
              const wobble =
                Math.sin(pxWorld * 0.11 + pyWorld * 0.04) * 1.7 +
                Math.cos(pxWorld * 0.06 - pyWorld * 0.12) * 1.1;
              const bayer = (((rx >> 1) + (ry >> 1)) & 1) === 0 ? -0.85 : 0.85;
              const dEff = minDist + wobble + bayer;

              let band = 0;
              while (band < THRESHOLDS.length && dEff >= THRESHOLDS[band]) {
                band++;
              }
              ctx.fillStyle = DEPTH_COLORS[band];
              ctx.fillRect(wx + rx, wy + ry, 2, 2);
            }
          }

          // Subtle water-surface ripple highlights matched to local depth (no abrupt cutoff)
          if (centerDist < 19) {
            px(1, 3, 6, 1, '#52bfe0');
            px(8, 10, 6, 1, '#52bfe0');
            px(4, 13, 5, 1, '#3198c2');
          } else if (centerDist >= 35) {
            px(2, 5, 5, 1, '#1f74a3');
            px(9, 12, 5, 1, '#1f74a3');
            px(3, 4, 4, 1, '#3399cc');
            px(10, 11, 4, 1, '#3399cc');
          } else {
            // Soft mid-depth wave glint that bridges shallow and deep ripples cleanly
            px((x * 3 + y * 5) % 8 + 2, 6, 4, 1, '#3ea6cf');
            px((x * 7 + y * 3) % 8 + 3, 12, 4, 1, '#2886b6');
          }

          // Smoothly fade river water (#59a8d2) into shallow sea (#3ba8cf) across the river mouth (y = 6..9)
          if (this.currentZone === 'south' && x >= 33 && x <= 37 && y === 9) {
            const RIVER_SEA_STOPS = ['#59a8d2', '#54a8d2', '#4ea8d1', '#47a8d0', '#41a8cf', '#3ba8cf'];
            for (let ry = 0; ry < 16; ry += 2) {
              const pyWorld = wy + ry + 1;
              for (let rx = 0; rx < 16; rx += 2) {
                const pxWorld = wx + rx + 1;
                const wave = Math.sin(pxWorld * 0.14) * 2.4 + Math.cos(pxWorld * 0.08 + pyWorld * 0.05) * 1.4;
                const bayer = (((rx >> 1) + (ry >> 1)) & 1) === 0 ? -1.4 : 1.4;
                const t = Phaser.Math.Clamp((pyWorld + wave + bayer - 96) / 62, 0, 1);
                if (t < 0.98) {
                  const idx = Math.min(RIVER_SEA_STOPS.length - 1, Math.floor(t * RIVER_SEA_STOPS.length));
                  px(rx, ry, 2, 2, RIVER_SEA_STOPS[idx]);
                }
              }
            }
          }
          continue;
        }

        if (g === 'sand') {
          const sv = (x * 13 + y * 29) % 11 === 0 ? 1 : (x * 7 + y * 19) % 13 === 0 ? 2 : 0;
          this.drawTextureFrameToCtx(ctx, `sand_${sv}`, undefined, wx, wy);

          const isGrassAt = (tx: number, ty: number) =>
            tx >= 0 && ty >= 0 && tx < this.mapW && ty < this.mapH && this.ground[ty][tx] === 'grass';
          const gN = isGrassAt(x, y - 1);
          const gE = isGrassAt(x + 1, y);
          const gS = isGrassAt(x, y + 1);
          const gW = isGrassAt(x - 1, y);
          const gNE = isGrassAt(x + 1, y - 1);
          const gSE = isGrassAt(x + 1, y + 1);
          const gSW = isGrassAt(x - 1, y + 1);
          const gNW = isGrassAt(x - 1, y - 1);

          // Seamless 16-bit pixel-art Grass-to-Sand blending (exact grass #afc259 -> mid #c8c86a -> sand #f2d38a)
          const px = (rx: number, ry: number, rw: number, rh: number, c: string) => {
            ctx.fillStyle = c;
            ctx.fillRect(wx + rx, wy + ry, rw, rh);
          };

          if (gN) {
            px(0, 0, 16, 2, '#afc259');
            for (let sx = 0; sx < 16; sx += 4) {
              const h = ((x * 5 + sx) % 3 === 0) ? 2 : 1;
              px(sx, 2, 3, h, '#afc259');
              px(sx + 1, 2 + h, 2, 1, '#92ad48');
              px(sx + 2, 3 + h, 2, 1, '#d6cb74');
            }
            px(1, 3, 2, 1, '#c4c868');
            px(9, 4, 2, 1, '#decb78');
          }
          if (gS) {
            px(0, 14, 16, 2, '#afc259');
            for (let sx = 0; sx < 16; sx += 4) {
              const h = ((x * 3 + sx) % 3 === 0) ? 2 : 1;
              px(sx, 14 - h, 3, h, '#afc259');
              px(sx + 1, 13 - h, 2, 1, '#92ad48');
              px(sx + 2, 12 - h, 2, 1, '#d6cb74');
            }
            px(2, 12, 2, 1, '#c4c868');
            px(10, 11, 2, 1, '#decb78');
          }
          if (gW) {
            px(0, 0, 2, 16, '#afc259');
            for (let sy = 0; sy < 16; sy += 4) {
              const w = ((y * 5 + sy) % 3 === 0) ? 2 : 1;
              px(2, sy, w, 3, '#afc259');
              px(2 + w, sy + 1, 1, 2, '#92ad48');
              px(3 + w, sy + 2, 1, 2, '#d6cb74');
            }
          }
          if (gE) {
            px(14, 0, 2, 16, '#afc259');
            for (let sy = 0; sy < 16; sy += 4) {
              const w = ((y * 7 + sy) % 3 === 0) ? 2 : 1;
              px(14 - w, sy, w, 3, '#afc259');
              px(13 - w, sy + 1, 1, 2, '#92ad48');
              px(12 - w, sy + 2, 1, 2, '#d6cb74');
            }
          }

          // Rounded concave inner corners where two grass edges meet
          if (gN && gW) {
            px(0, 0, 6, 4, '#afc259');
            px(0, 4, 4, 2, '#afc259');
            px(4, 4, 2, 1, '#c8c86a');
            px(6, 2, 1, 2, '#c8c86a');
          }
          if (gN && gE) {
            px(10, 0, 6, 4, '#afc259');
            px(12, 4, 4, 2, '#afc259');
            px(10, 4, 2, 1, '#c8c86a');
            px(9, 2, 1, 2, '#c8c86a');
          }
          if (gS && gW) {
            px(0, 12, 6, 4, '#afc259');
            px(0, 10, 4, 2, '#afc259');
            px(4, 11, 2, 1, '#c8c86a');
          }
          if (gS && gE) {
            px(10, 12, 6, 4, '#afc259');
            px(12, 10, 4, 2, '#afc259');
            px(10, 11, 2, 1, '#c8c86a');
          }

          // Soft diagonal outer grass corners bleeding into sand
          if (!gN && !gW && gNW) {
            px(0, 0, 3, 2, '#afc259');
            px(0, 2, 2, 1, '#afc259');
            px(2, 2, 2, 1, '#c8c86a');
            px(3, 0, 1, 2, '#c8c86a');
          }
          if (!gN && !gE && gNE) {
            px(13, 0, 3, 2, '#afc259');
            px(14, 2, 2, 1, '#afc259');
            px(12, 2, 2, 1, '#c8c86a');
            px(12, 0, 1, 2, '#c8c86a');
          }
          if (!gS && !gW && gSW) {
            px(0, 14, 3, 2, '#afc259');
            px(0, 13, 2, 1, '#afc259');
            px(2, 13, 2, 1, '#c8c86a');
          }
          if (!gS && !gE && gSE) {
            px(13, 14, 3, 2, '#afc259');
            px(14, 13, 2, 1, '#afc259');
            px(12, 13, 2, 1, '#c8c86a');
          }

          // Soft wet-sand shoreline shading & rounded corners where sand meets sea/water
          const wN = y > 0 && this.isWaterTile(this.ground[y - 1][x]);
          const wS = y + 1 < this.mapH && this.isWaterTile(this.ground[y + 1][x]);
          const wW = x > 0 && this.isWaterTile(this.ground[y][x - 1]);
          const wE = x + 1 < this.mapW && this.isWaterTile(this.ground[y][x + 1]);
          const riverW = x > 0 && this.ground[y][x - 1] === 'water';
          const riverE = x + 1 < this.mapW && this.ground[y][x + 1] === 'water';
          const RIVER_SEA_STOPS = ['#59a8d2', '#54a8d2', '#4ea8d1', '#47a8d0', '#41a8cf', '#3ba8cf'];
          const bankWaterColorAt = (ry: number) => {
            if (this.currentZone === 'south' && x >= 31 && x <= 39 && y >= 6 && y <= 9) {
              const t = Phaser.Math.Clamp((wy + ry - 96) / 62, 0, 1);
              return RIVER_SEA_STOPS[Math.min(RIVER_SEA_STOPS.length - 1, Math.floor(t * RIVER_SEA_STOPS.length))];
            }
            return (riverW || riverE || (y <= 8 && x >= 31 && x <= 39)) ? '#59a8d2' : '#3ba8cf';
          };
          const waterEdgeColor = bankWaterColorAt(8);

          if (wS) {
            px(0, 13, 16, 2, '#d9b166');
            px(0, 15, 16, 1, '#c99c4e');
          }
          if (wN) {
            px(0, 0, 16, 2, '#d9b166');
          }
          if (wW) {
            if (riverW) {
              // Align flush with grass bank_8 (water at x=0, bank edge at x=1) so grass->sand riverbanks never step!
              for (let ry = 0; ry < 16; ry += 2) {
                px(0, ry, 1, 2, bankWaterColorAt(ry));
              }
              px(1, 0, 1, 16, '#b88d46');
              px(2, 0, 1, 16, '#d9b166');
              if (gN) {
                px(1, 0, 1, 2, '#5c7238');
                px(1, 2, 1, 2, '#8e8444');
                px(2, 0, 2, 2, '#92ad48');
              }
            } else {
              px(0, 0, 2, 16, '#d9b166');
              px(0, 0, 1, 16, '#c99c4e');
            }
          }
          if (wE) {
            if (riverE) {
              // Align flush with grass bank_2 (bank edge at x=14, water at x=15) so grass->sand riverbanks never step!
              for (let ry = 0; ry < 16; ry += 2) {
                px(15, ry, 1, 2, bankWaterColorAt(ry));
              }
              px(14, 0, 1, 16, '#b88d46');
              px(13, 0, 1, 16, '#d9b166');
              if (gN) {
                px(14, 0, 1, 2, '#5c7238');
                px(14, 2, 1, 2, '#8e8444');
                px(12, 0, 2, 2, '#92ad48');
              }
            } else {
              px(14, 0, 2, 16, '#d9b166');
              px(15, 0, 1, 16, '#c99c4e');
            }
          }
          // Round off outer sand corners into water/sea so islands & river mouths have organic curves
          if (wN && wW) {
            px(0, 0, 3, 2, waterEdgeColor);
            px(0, 2, 2, 1, waterEdgeColor);
            px(2, 2, 2, 2, '#d9b166');
          }
          if (wN && wE) {
            px(13, 0, 3, 2, waterEdgeColor);
            px(14, 2, 2, 1, waterEdgeColor);
            px(12, 2, 2, 2, '#d9b166');
          }
          if (wS && wW) {
            px(0, 14, 3, 2, waterEdgeColor);
            px(0, 13, 2, 1, waterEdgeColor);
            px(2, 12, 2, 2, '#d9b166');
          }
          if (wS && wE) {
            px(13, 14, 3, 2, waterEdgeColor);
            px(14, 13, 2, 1, waterEdgeColor);
            px(12, 12, 2, 2, '#d9b166');
          }
          continue;
        }

        let frame = 'grass_0';
        if (g === 'water') {
          frame = 'water_deep';
        } else if (g === 'dirt') {
          frame = this.pickDirtFrame(x, y);
        } else {
          frame = this.pickGrassFrame(x, y);
        }
        this.drawTextureFrameToCtx(ctx, 'terrain', frame, wx, wy);

        // Smooth river-to-sea color fade from y = 6 (marked transition line) down to y = 8 before meeting the sea at y = 9
        if (g === 'water' && this.currentZone === 'south' && x >= 33 && x <= 37 && y >= 6 && y <= 8) {
          const RIVER_SEA_STOPS = ['#59a8d2', '#54a8d2', '#4ea8d1', '#47a8d0', '#41a8cf', '#3ba8cf'];
          for (let ry = 0; ry < 16; ry += 2) {
            const pyWorld = wy + ry + 1;
            for (let rx = 0; rx < 16; rx += 2) {
              const pxWorld = wx + rx + 1;
              const wave = Math.sin(pxWorld * 0.14) * 2.4 + Math.cos(pxWorld * 0.08 + pyWorld * 0.05) * 1.4;
              const bayer = (((rx >> 1) + (ry >> 1)) & 1) === 0 ? -1.4 : 1.4;
              const t = Phaser.Math.Clamp((pyWorld + wave + bayer - 96) / 62, 0, 1);
              if (t > 0.02) {
                const idx = Math.min(RIVER_SEA_STOPS.length - 1, Math.floor(t * RIVER_SEA_STOPS.length));
                ctx.fillStyle = RIVER_SEA_STOPS[idx];
                ctx.fillRect(wx + rx, wy + ry, 2, 2);
              }
            }
          }
          // Subtle sea-like shimmer emerging near the bottom of the transition (y = 8)
          if (y === 8) {
            ctx.fillStyle = '#52bfe0';
            ctx.fillRect(wx + ((x * 5) % 9) + 1, wy + 10, 5, 1);
          }
        }

        // Soft two-sided grass-to-sand edge speckles & flush riverbank taper where grass meets sand
        if (g === 'grass') {
          const sN = y > 0 && this.ground[y - 1][x] === 'sand';
          const sS = y + 1 < this.mapH && this.ground[y + 1][x] === 'sand';
          const sE = x + 1 < this.mapW && this.ground[y][x + 1] === 'sand';
          const sW = x > 0 && this.ground[y][x - 1] === 'sand';
          if (sN) {
            ctx.fillStyle = '#c8c86a';
            for (let sx = 1; sx < 15; sx += 5) {
              ctx.fillRect(wx + sx, wy, 2, 1);
            }
          }
          if (sS) {
            const waterEast = x + 1 < this.mapW && this.isWaterTile(this.ground[y][x + 1]);
            const waterWest = x > 0 && this.isWaterTile(this.ground[y][x - 1]);
            const maxSx = waterEast ? 12 : 15;
            const minSx = waterWest ? 3 : 1;
            ctx.fillStyle = '#c8c86a';
            for (let sx = minSx; sx < maxSx; sx += 5) {
              ctx.fillRect(wx + sx, wy + 15, 2, 1);
            }
            if (waterEast) {
              // Keep x=15 water untouched; taper bank_2's x=14 outline smoothly into the sand bank below
              ctx.fillStyle = '#5c7238';
              ctx.fillRect(wx + 14, wy + 14, 1, 2);
              ctx.fillStyle = '#92ad48';
              ctx.fillRect(wx + 13, wy + 14, 1, 2);
            }
            if (waterWest) {
              // Keep x=0 water untouched; taper bank_8's x=1 outline smoothly into the sand bank below
              ctx.fillStyle = '#5c7238';
              ctx.fillRect(wx + 1, wy + 14, 1, 2);
              ctx.fillStyle = '#92ad48';
              ctx.fillRect(wx + 2, wy + 14, 1, 2);
            }
          }
          if (sE) {
            ctx.fillStyle = '#c8c86a';
            for (let sy = 2; sy < 15; sy += 5) {
              ctx.fillRect(wx + 15, wy + sy, 1, 2);
            }
          }
          if (sW) {
            ctx.fillStyle = '#c8c86a';
            for (let sy = 2; sy < 15; sy += 5) {
              ctx.fillRect(wx, wy + sy, 1, 2);
            }
          }
        }

        if (g === 'dirt') {
          const n = isDirt(x, y - 1);
          const e = isDirt(x + 1, y);
          const s = isDirt(x, y + 1);
          const w = isDirt(x - 1, y);
          if (n && e && !isDirt(x + 1, y - 1)) {
            this.drawTextureFrameToCtx(ctx, 'terrain', 'dirt_ic_ne', wx + 10, wy);
          }
          if (s && e && !isDirt(x + 1, y + 1)) {
            this.drawTextureFrameToCtx(ctx, 'terrain', 'dirt_ic_se', wx + 10, wy + 10);
          }
          if (s && w && !isDirt(x - 1, y + 1)) {
            this.drawTextureFrameToCtx(ctx, 'terrain', 'dirt_ic_sw', wx, wy + 10);
          }
          if (n && w && !isDirt(x - 1, y - 1)) {
            this.drawTextureFrameToCtx(ctx, 'terrain', 'dirt_ic_nw', wx, wy);
          }
        }
      }
    }

    // Second pass: cliff base shadows directly below cliffs (tapered at rounded outer corners)
    for (let y = 0; y < this.mapH - 1; y++) {
      for (let x = 0; x < this.mapW; x++) {
        if (this.ground[y][x] === 'cliff' && !this.isWaterTile(this.ground[y + 1][x])) {
          const waterL = x > 0 && this.isWaterTile(this.ground[y][x - 1]);
          const waterR = x + 1 < this.mapW && this.isWaterTile(this.ground[y][x + 1]);
          const cliffL =
            x > 0 &&
            (this.ground[y][x - 1] === 'cliff' ||
              this.ground[y][x - 1] === 'stairs' ||
              this.ground[y][x - 1] === 'highground');
          const cliffR =
            x + 1 < this.mapW &&
            (this.ground[y][x + 1] === 'cliff' ||
              this.ground[y][x + 1] === 'stairs' ||
              this.ground[y][x + 1] === 'highground');
          const roundL = !waterL && !cliffL;
          const roundR = !waterR && !cliffR;
          const shadowKey =
            roundL && roundR
              ? 'cliff_base_shadow_single'
              : roundL
                ? 'cliff_base_shadow_l'
                : roundR
                  ? 'cliff_base_shadow_r'
                  : 'cliff_base_shadow';
          this.drawTextureFrameToCtx(ctx, shadowKey, undefined, x * TILE_SIZE, (y + 1) * TILE_SIZE);
        }
      }
    }

    // Third pass: static ground details (flowers, grass tufts, clover, petals, & embedded pebbles)
    for (const d of world.details) {
      if (d.frame.startsWith('glitter_pebble_')) {
        this.drawTextureFrameToCtx(ctx, d.frame, undefined, d.tx * TILE_SIZE, d.ty * TILE_SIZE, 1);
      } else {
        this.drawTextureFrameToCtx(ctx, 'details', d.frame, d.tx * TILE_SIZE, d.ty * TILE_SIZE, 0.95);
      }
    }

    bakedTex.refresh();
  }

  private renderOutdoorTerrain(world: ReturnType<typeof generateWilderness>): void {
    this.clearStaticZoneObjects();
    this.currentOutdoorWorld = world;
    this.ground = world.ground;
    this.mapW = world.width;
    this.mapH = world.height;
    this.cameras.main?.setBackgroundColor(this.currentZone === 'south' ? '#1c6d99' : '#1b261d');

    const bakedKey = `baked_terrain_${this.currentZone}`;

    // Bake all static terrain tiles + ground details into ONE cached CanvasTexture per zone!
    // Reduces ~2,700 Phaser GameObjects on the main map down to a single Image draw call.
    this.bakeOutdoorTerrainTexture(bakedKey, world, false);

    // Single Phaser Image object for the entire outdoor terrain layer!
    this.terrainImage = this.add.image(0, 0, bakedKey).setOrigin(0, 0).setDepth(0);
    this.zoneStaticObjects.push(this.terrainImage);

    // Spawn lightweight animated shoreline wave foam & open-sea glints on beach/sea maps
    if (this.currentZone === 'south' || this.currentZone === 'glitter') {
      for (let y = 1; y < this.mapH - 1; y++) {
        for (let x = 1; x < this.mapW - 1; x++) {
          if (this.ground[y][x] !== 'sea') continue;
          const sandNorth = this.ground[y - 1][x] === 'sand';
          const sandSouth = this.ground[y + 1][x] === 'sand';
          if (sandNorth || sandSouth) {
            const wave = this.add
              .image(x * TILE_SIZE + 8, y * TILE_SIZE + 8, 'sea_wave_0')
              .setOrigin(0.5, 0.5)
              .setDepth(1.5)
              .setAlpha(0.9);
            if (sandSouth && !sandNorth) wave.setFlipY(true);
            this.zoneStaticObjects.push(wave);
            this.seaWaveSprites.push(wave);
          } else if ((x * 17 + y * 31) % 29 === 0) {
            const sp = this.add
              .image(x * TILE_SIZE + 8, y * TILE_SIZE + 8, 'sea_sparkle_0')
              .setOrigin(0.5, 0.5)
              .setDepth(1.2)
              .setAlpha(0.7);
            this.zoneStaticObjects.push(sp);
            this.seaSparkleSprites.push(sp);
          }
        }
      }
    }

    // Glitter Pond water animation, capped gentle sparkles, & floating world prompt
    if (this.currentZone === 'glitter') {
      this.setupGlitterPondEffects();
    }
  }

  private setupGlitterPondEffects(): void {
    // 1. Calm shimmering water ripple sprites spread across the pond surface
    const rippleSpots = [
      { tx: 25.2, ty: 7.9, phase: 0.0, speed: 0.45 },
      { tx: 28.0, ty: 8.1, phase: 1.4, speed: 0.40 },
      { tx: 26.6, ty: 8.7, phase: 2.7, speed: 0.44 },
      { tx: 25.5, ty: 9.7, phase: 3.9, speed: 0.38 },
      { tx: 27.9, ty: 9.8, phase: 5.1, speed: 0.42 },
    ];
    for (const rs of rippleSpots) {
      const spr = this.add
        .image(rs.tx * TILE_SIZE, rs.ty * TILE_SIZE, 'water_ripple_0')
        .setOrigin(0.5, 0.5)
        .setDepth(1.8)
        .setAlpha(0.48);
      this.zoneStaticObjects.push(spr);
      this.glitterRipples.push({ sprite: spr, phase: rs.phase, speed: rs.speed });
    }

    // 2. Smooth, single-batch pool of 26 twinkling pixel glitter sparkles across the pond surface
    this.glitterSparkleGfx = this.add.graphics().setDepth(2.6);
    this.zoneStaticObjects.push(this.glitterSparkleGfx);
    const sparkleColors = [0xffffff, 0xfff3b0, 0x9ef5ff, 0xffe478, 0xffd1f7, 0xd4fbff];
    const sparkleCount = 26;
    for (let i = 0; i < sparkleCount; i++) {
      const pt = this.pickRandomGlitterPondPoint();
      const style: 'star' | 'cross' | 'glint' =
        i % 4 === 0 ? 'star' : i % 3 === 0 ? 'cross' : 'glint';
      this.glitterSparkles.push({
        x: pt.x,
        y: pt.y,
        phase: (i / sparkleCount) * Math.PI * 2,
        speed: 1.35 + (i % 5) * 0.28,
        color: sparkleColors[i % sparkleColors.length],
        size: i % 2 === 0 ? 1 : 2,
        cross: style !== 'glint',
        style,
      });
    }

    // 3. Subtle floating world prompt "Glitter Pond" centered in the middle of Glitter Pond
    const promptX = ((GLITTER_POND_BOUNDS.minX + GLITTER_POND_BOUNDS.maxX + 1) * 0.5) * TILE_SIZE;
    const promptY = ((GLITTER_POND_BOUNDS.minY + GLITTER_POND_BOUNDS.maxY + 1) * 0.5) * TILE_SIZE;
    this.glitterPromptText = this.add
      .text(promptX, promptY, 'Glitter Pond', {
        fontFamily: 'Silkscreen, monospace',
        fontSize: '8px',
        color: '#fff9db',
        stroke: '#4a2610',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5)
      .setResolution(2)
      .setDepth(950)
      .setVisible(false);
    this.zoneStaticObjects.push(this.glitterPromptText);
  }

  private pickRandomGlitterPondPoint(): { x: number; y: number } {
    const pondTiles: Array<[number, number]> = [];
    for (let ty = GLITTER_POND_BOUNDS.minY; ty <= GLITTER_POND_BOUNDS.maxY; ty++) {
      for (let tx = GLITTER_POND_BOUNDS.minX; tx <= GLITTER_POND_BOUNDS.maxX; tx++) {
        if (isGlitterPondTile(tx, ty)) {
          pondTiles.push([tx, ty]);
        }
      }
    }
    const pick = pondTiles[Math.floor(Math.random() * pondTiles.length)] ?? [26, 8];
    return {
      x: pick[0] * TILE_SIZE + 3 + Math.floor(Math.random() * 10),
      y: pick[1] * TILE_SIZE + 3 + Math.floor(Math.random() * 10),
    };
  }

  private cullWorldObjects(force = false): void {
    if (this.isInteriorZone()) return;
    const cam = this.cameras.main;
    if (!cam) return;
    const view = cam.worldView;
    if (view.width <= 0 || view.height <= 0) return;

    if (!force && Math.abs(view.x - this.lastCullCamX) < 8 && Math.abs(view.y - this.lastCullCamY) < 8) {
      return;
    }
    this.lastCullCamX = view.x;
    this.lastCullCamY = view.y;

    const pad = 52;
    const minX = view.left - pad;
    const maxX = view.right + pad;
    const minY = view.top - pad;
    const maxY = view.bottom + pad;

    for (const p of this.props.values()) {
      const sp = p.sprite;
      const vis = sp.x >= minX && sp.x <= maxX && sp.y >= minY && sp.y <= maxY;
      if (sp.visible !== vis) sp.setVisible(vis);
    }
    for (const st of this.structures.values()) {
      const sp = st.sprite;
      if (st.kind === 'bigger_chest_part') {
        if (sp.visible) sp.setVisible(false);
        continue;
      }
      if (st.kind === 'boat' && this.inBoat && this.activeBoatId === st.id) continue;
      const vis = sp.x >= minX && sp.x <= maxX && sp.y >= minY && sp.y <= maxY;
      if (sp.visible !== vis) sp.setVisible(vis);
      if (st.glow && st.glow.visible !== vis) st.glow.setVisible(vis);
    }
  }

  private isInteriorZone(): boolean {
    return this.currentZone === 'house' || this.currentZone === 'fishing_hut';
  }

  private renderHouseInterior(): void {
    this.clearStaticZoneObjects();
    this.hutNpcSprite = undefined;
    this.hutBlockedTiles.clear();
    this.mapW = HOUSE_INTERIOR_W;
    this.mapH = HOUSE_INTERIOR_H;
    this.ground = [];
    for (let y = 0; y < this.mapH; y++) {
      const row: GroundType[] = [];
      for (let x = 0; x < this.mapW; x++) {
        row.push('grass');
      }
      this.ground.push(row);
    }

    // Pure dark void outside the house walls — ZERO grass/trees/exterior tiles!
    this.cameras.main?.setBackgroundColor('#120e0b');

    for (let y = 0; y < this.mapH; y++) {
      for (let x = 0; x < this.mapW; x++) {
        const wx = x * TILE_SIZE;
        const wy = y * TILE_SIZE;
        let texKey = 'house_floor';
        if (y === 0) {
          texKey = 'house_wall_side';
        } else if (y === 1) {
          if (x === 0 || x === this.mapW - 1) {
            texKey = 'house_wall_side';
          } else if (x === 3 || x === 7) {
            texKey = 'house_wall_window';
          } else {
            texKey = 'house_wall_top';
          }
        } else if (y === this.mapH - 1) {
          texKey = x === HOUSE_DOOR_EXIT.tx ? 'house_exit_door' : 'house_wall_side';
        } else if (x === 0 || x === this.mapW - 1) {
          texKey = 'house_wall_side';
        }
        this.zoneStaticObjects.push(this.add.image(wx, wy, texKey).setOrigin(0, 0).setDepth(0));
      }
    }

    // Cozy woven doormat right in front of the exit door
    this.zoneStaticObjects.push(
      this.add
        .image(HOUSE_DOORMAT.tx * TILE_SIZE, HOUSE_DOORMAT.ty * TILE_SIZE, 'house_doormat')
        .setOrigin(0, 0)
        .setDepth(1),
    );
  }

  private renderFishingHutInterior(): void {
    this.clearStaticZoneObjects();
    this.hutNpcSprite = undefined;
    this.hutBlockedTiles.clear();
    // Exact same floor size as Cozy House (11x9)
    this.mapW = HOUSE_INTERIOR_W;
    this.mapH = HOUSE_INTERIOR_H;
    this.ground = [];
    for (let y = 0; y < this.mapH; y++) {
      const row: GroundType[] = [];
      for (let x = 0; x < this.mapW; x++) {
        row.push('grass');
      }
      this.ground.push(row);
    }

    this.cameras.main?.setBackgroundColor('#0e141c');

    for (let y = 0; y < this.mapH; y++) {
      for (let x = 0; x < this.mapW; x++) {
        const wx = x * TILE_SIZE;
        const wy = y * TILE_SIZE;
        let texKey = 'hut_floor';
        if (y === 0) {
          texKey = 'hut_wall_side';
        } else if (y === 1) {
          if (x === 0 || x === this.mapW - 1) {
            texKey = 'hut_wall_side';
          } else if (x === 3 || x === 7) {
            texKey = 'hut_wall_window';
          } else {
            texKey = 'hut_wall_top';
          }
        } else if (y === this.mapH - 1) {
          texKey = x === HOUSE_DOOR_EXIT.tx ? 'house_exit_door' : 'hut_wall_side';
        } else if (x === 0 || x === this.mapW - 1) {
          texKey = 'hut_wall_side';
        }
        this.zoneStaticObjects.push(this.add.image(wx, wy, texKey).setOrigin(0, 0).setDepth(0));
      }
    }

    // Nautical blue doormat at exit
    this.zoneStaticObjects.push(
      this.add
        .image(HOUSE_DOORMAT.tx * TILE_SIZE, HOUSE_DOORMAT.ty * TILE_SIZE, 'hut_doormat')
        .setOrigin(0, 0)
        .setDepth(1),
    );

    // Wall-mounted Fishing Rod Racks & Hanging Fishing Tools along the back wall (y=1)
    this.zoneStaticObjects.push(
      this.add.image(2 * TILE_SIZE + 4, 1 * TILE_SIZE + 8, 'hut_rod_rack').setOrigin(0.5, 0.5).setDepth(3),
      this.add.image(8 * TILE_SIZE + 12, 1 * TILE_SIZE + 8, 'hut_rod_rack').setOrigin(0.5, 0.5).setDepth(3),
      this.add.image(5 * TILE_SIZE + 8, 1 * TILE_SIZE + 8, 'hut_tools_wall').setOrigin(0.5, 0.5).setDepth(3),
    );

    // Interior fishing gear, barrels, crates, shelf & tackle boxes along side walls
    const addHutProp = (tx: number, ty: number, key: string, oy = 0.85, solid = true) => {
      const wx = tx * TILE_SIZE + 8;
      const wy = ty * TILE_SIZE + 13;
      this.zoneStaticObjects.push(this.add.image(wx, wy, key).setOrigin(0.5, oy).setDepth(wy));
      if (solid) this.hutBlockedTiles.add(this.tileKey(tx, ty));
    };

    addHutProp(1, 2, 'furn_barrel', 0.85, true);
    addHutProp(2, 2, 'hut_tackle_box', 0.85, true);
    addHutProp(1, 6, 'furn_crate', 0.85, true);
    addHutProp(9, 2, 'furn_shelf', 0.85, true);
    addHutProp(8, 2, 'hut_tackle_box', 0.85, true);
    addHutProp(8, 6, 'furn_chair', 0.85, true);
    addHutProp(9, 6, 'furn_table', 0.85, true);

    // Robu the Fisherman standing BEHIND the glass display table at (5, 3) when inside his store
    const npcX = 5 * TILE_SIZE + 8;
    const npcY = 3 * TILE_SIZE + 15;
    const robuInside = this.getRobuScheduleMode() === 'inside';
    this.hutNpcShadow = this.createEntityShadow(npcX, npcY, robuInside);
    if (this.hutNpcShadow) {
      this.zoneStaticObjects.push(this.hutNpcShadow);
    }
    this.hutNpcSprite = this.add.sprite(npcX, npcY, 'robu_idle', 5).setOrigin(0.5, 0.94).setDepth(npcY);
    if (this.graphicsSettings.quality === 'high') {
      this.hutNpcSprite.play('robu_idle_down');
    }
    this.hutNpcSprite.setVisible(robuInside);
    this.zoneStaticObjects.push(this.hutNpcSprite);
    this.hutBlockedTiles.add(this.tileKey(5, 3));
    this.hutBlockedTiles.add(this.tileKey(4, 3));
    this.hutBlockedTiles.add(this.tileKey(6, 3));

    // Glass Display / Cashier Table (3 tiles wide, centered at tx=4..6, ty=4) in front of NPC
    const tableX = 5 * TILE_SIZE + 8;
    const tableY = 4 * TILE_SIZE + 14;
    this.zoneStaticObjects.push(
      this.add.image(tableX, tableY, 'hut_glass_table').setOrigin(0.5, 0.82).setDepth(tableY + 2),
    );
    this.hutBlockedTiles.add(this.tileKey(4, 4));
    this.hutBlockedTiles.add(this.tileKey(5, 4));
    this.hutBlockedTiles.add(this.tileKey(6, 4));
  }

  private updateCameraForCurrentZone(): void {
    const cam = this.cameras.main;
    if (!cam) return;
    if (this.isInteriorZone()) {
      // Center the cozy interior room cleanly in the viewport with dark void around it
      cam.removeBounds();
      cam.stopFollow();
      cam.centerOn((this.mapW * TILE_SIZE) / 2, (this.mapH * TILE_SIZE) / 2);
    } else {
      cam.setBounds(0, 0, this.mapW * TILE_SIZE, this.mapH * TILE_SIZE);
      cam.startFollow(this.player, true, 0.14, 0.14);
    }
  }

  private buildWorld(saved: SaveData | null): void {
    const world = generateWilderness(20260417);
    this.currentZone = 'main';
    this.renderOutdoorTerrain(world);
    this.px = world.spawn.tx * TILE_SIZE + TILE_SIZE / 2;
    this.py = world.spawn.ty * TILE_SIZE + TILE_SIZE / 2;
    this.populateDynamicWorld(world, saved);
  }

  private ensureCozyHouseRuinInMain(): void {
    if (this.currentZone !== 'main' || this.houseBuilt) return;
    const k = this.tileKey(HOUSE_BUILD_POS.tx, HOUSE_BUILD_POS.ty);
    const existing = this.structures.get(k);
    if (!existing) {
      this.spawnStructureEntity('house_ruin', HOUSE_BUILD_POS.tx, HOUSE_BUILD_POS.ty, false);
    }
  }

  private loadZoneImmediate(targetZone: ZoneId, spawnTx: number, spawnTy: number, facing?: Direction): void {
    this.currentZone = targetZone;
    this.clearDynamicWorldObjects();

    if (targetZone === 'house') {
      this.renderHouseInterior();
      for (const sst of this.savedHouseStructures) {
        this.spawnStructureEntity(
          sst.kind as StructureKind,
          sst.tx,
          sst.ty,
          Boolean(sst.open),
          sst.chestSlots,
          sst.signText,
          sst.signDirections,
          sst.orientation,
        );
      }
      this.inBoat = false;
      this.activeBoatId = null;
      this.boatSprite?.setVisible(false);
    } else if (targetZone === 'fishing_hut') {
      this.renderFishingHutInterior();
      this.inBoat = false;
      this.activeBoatId = null;
      this.boatSprite?.setVisible(false);
    } else if (targetZone === 'north') {
      const northWorld = generateNorthernWilds(20261227);
      this.renderOutdoorTerrain(northWorld);
      if (this.northLoaded && this.savedNorthProps && this.savedNorthStructures) {
        const isNextToWater = (tx: number, ty: number) =>
          (ty > 0 && this.ground[ty - 1]?.[tx] === 'water') ||
          (ty < this.mapH - 1 && this.ground[ty + 1]?.[tx] === 'water') ||
          (tx > 0 && this.ground[ty]?.[tx - 1] === 'water') ||
          (tx < this.mapW - 1 && this.ground[ty]?.[tx + 1] === 'water');

        for (const sp of this.savedNorthProps) {
          // Legacy cliff_wall props are replaced by native highground/cliff terrain tiles
          if (sp.kind === 'cliff_wall') continue;
          // Clear lilypads or props that overlapped the enlarged 4x3 chest island (tx=25..28, ty=6..8)
          if (sp.kind === 'lilypad' && sp.tx >= 25 && sp.tx <= 28 && sp.ty >= 6 && sp.ty <= 8) continue;
          // Remove rocks/boulders placed on water or overhanging the riverbank edge
          if (
            (sp.kind === 'boulder' || sp.kind === 'rock') &&
            (this.ground[sp.ty]?.[sp.tx] === 'water' || isNextToWater(sp.tx, sp.ty))
          ) {
            continue;
          }
          // Clear old props overlapping the Fishing Hut & Fishing Pier clearing
          if (
            sp.kind !== 'fishing_hut' &&
            sp.kind !== 'stone_pillar' &&
            ((sp.tx >= 30 && sp.tx <= 34 && sp.ty >= 13 && sp.ty <= 16) ||
              (sp.kind === 'lilypad' && sp.tx >= 28 && sp.tx <= 30 && sp.ty === 16))
          ) {
            continue;
          }
          this.spawnProp(sp.tx, sp.ty, sp.kind as PropKind, sp.variant ?? 0, sp.hp ?? 1, Boolean(sp.solid));
        }
        // Ensure waterfalls exist at y=4, x=25..28
        for (let wx = 25; wx <= 28; wx++) {
          if (!this.props.has(this.tileKey(wx, 4))) {
            this.spawnProp(wx, 4, 'waterfall', wx % 2, 999, true);
          }
        }
        // Ensure Fishing Hut exists on the east riverside land
        if (!this.props.has(this.tileKey(FISHING_HUT_POS.tx, FISHING_HUT_POS.ty))) {
          this.spawnProp(FISHING_HUT_POS.tx, FISHING_HUT_POS.ty, 'fishing_hut', 0, 999, true);
        }
        const occupiedNorth = new Set(this.savedNorthStructures.map((s) => `${s.tx},${s.ty}`));
        for (const sst of this.savedNorthStructures) {
          // Remove old small southern bridge in Grid 14 (ty=19)
          if (sst.kind === 'plank' && sst.ty === 19 && sst.tx >= 24 && sst.tx <= 32) continue;
          // Migrate old unbroken long bridge from ty=10 to new ty=11 position
          if (sst.kind === 'plank' && sst.ty === 10 && sst.tx >= 22 && sst.tx <= 31) continue;
          // Migrate old wide Fishing Hut bridge at ty=14 (tx=28..30) to new narrow pier at ty=16
          if (sst.kind === 'plank' && sst.ty === 14 && sst.tx >= 28 && sst.tx <= 30) continue;
          // Migrate Highland Camp signpost from (12, 9) closer to the tent at (11, 8)
          let stx = sst.tx;
          let sty = sst.ty;
          if (sst.kind === 'sign' && stx === 12 && sty === 9 && !occupiedNorth.has('11,8')) {
            stx = 11;
            sty = 8;
            occupiedNorth.add('11,8');
          }
          this.spawnStructureEntity(
            sst.kind as StructureKind,
            stx,
            sty,
            Boolean(sst.open),
            sst.chestSlots,
            sst.signText,
            sst.signDirections,
            sst.orientation,
          );
        }
        // Ensure the long northern bridge at ty=11 exists (broken in the middle unless repaired)
        for (let bx = 21; bx <= 32; bx++) {
          const bk = this.tileKey(bx, 11);
          if (!this.structures.has(bk)) {
            let bKind: StructureKind = 'plank';
            if (!this.northBridgeRepaired) {
              if (bx === 25) bKind = 'broken_bridge_left';
              else if (bx === 26 || bx === 27) bKind = 'broken_bridge_gap';
              else if (bx === 28) bKind = 'broken_bridge_right';
            }
            this.spawnStructureEntity(bKind, bx, 11, false);
          }
        }
        // One-time v6 save migration: add Highland Camp campfire
        if (this.loadedSaveVersion < 6) {
          if (!this.structures.has(this.tileKey(9, 9))) {
            this.spawnStructureEntity('campfire', 9, 9, false);
          }
        }
        // Ensure narrow Fishing Pier exists at (30,16), (29,16), (28,16)
        for (const px of [30, 29, 28]) {
          if (!this.structures.has(this.tileKey(px, 16))) {
            this.spawnStructureEntity('pier', px, 16, false);
          }
        }
      } else {
        this.northLoaded = true;
        for (const p of northWorld.props) {
          this.spawnProp(p.tx, p.ty, p.kind, p.variant, p.hp, p.solid);
        }
        for (const st of northWorld.starterStructures) {
          const bonusLoot: Array<InventorySlot | null> | undefined =
            st.kind === 'chest'
              ? [
                  { itemId: 'pumpkin_pie', count: 1 },
                  { itemId: 'wood', count: 8 },
                  { itemId: 'stone', count: 6 },
                  { itemId: 'seed_pumpkin', count: 3 },
                ]
              : undefined;
          this.spawnStructureEntity(st.kind, st.tx, st.ty, false, bonusLoot, st.signText);
        }
      }
      this.updateLamppostStates(this.isNightTime());
    } else if (targetZone === 'south') {
      const southWorld = generateSouthernCoast(20261228);
      this.renderOutdoorTerrain(southWorld);
      if (this.southLoaded && this.savedSouthProps && this.savedSouthStructures) {
        let hasShip = false;
        for (const sp of this.savedSouthProps) {
          if (sp.kind === 'sunken_ship') hasShip = true;
          this.spawnProp(sp.tx, sp.ty, sp.kind as PropKind, sp.variant ?? 0, sp.hp ?? 1, Boolean(sp.solid));
        }
        // Ensure new bottom Sea grids' half-sunken ship & Coral Atoll Islet palms exist on older saves
        if (!hasShip && !this.props.has(this.tileKey(38, 35))) {
          this.spawnProp(38, 35, 'sunken_ship', 0, 999, true);
          if (!this.props.has(this.tileKey(13, 34))) this.spawnProp(13, 34, 'tree_palm', 0, 3, true);
          if (!this.props.has(this.tileKey(16, 35))) this.spawnProp(16, 35, 'tree_palm', 1, 3, true);
        }
        const occupiedSouth = new Set(this.savedSouthStructures.map((s) => `${s.tx},${s.ty}`));
        for (const sst of this.savedSouthStructures) {
          let tx = sst.tx;
          const ty = sst.ty;
          if (sst.kind === 'chest' && tx === 27 && ty === 20 && !occupiedSouth.has('25,20')) {
            tx = 25;
            occupiedSouth.add('25,20');
          }
          this.spawnStructureEntity(
            sst.kind as StructureKind,
            tx,
            ty,
            Boolean(sst.open),
            sst.chestSlots,
            sst.signText,
            sst.signDirections,
            sst.orientation,
          );
        }
      } else {
        this.southLoaded = true;
        for (const p of southWorld.props) {
          this.spawnProp(p.tx, p.ty, p.kind, p.variant, p.hp, p.solid);
        }
        for (const st of southWorld.starterStructures) {
          const islandLoot: Array<InventorySlot | null> | undefined =
            st.kind === 'chest'
              ? [
                  { itemId: 'fish_clownfish', count: 2 },
                  { itemId: 'wood', count: 10 },
                  { itemId: 'berry_jam', count: 2 },
                  { itemId: 'seed_strawberry', count: 3 },
                ]
              : undefined;
          this.spawnStructureEntity(st.kind, st.tx, st.ty, false, islandLoot, st.signText);
        }
      }
      this.updateLamppostStates(this.isNightTime());
    } else if (targetZone === 'glitter') {
      const glitterWorld = generateGlitterGrasslands(20261229);
      this.renderOutdoorTerrain(glitterWorld);
      if (this.glitterLoaded && this.savedGlitterProps && this.savedGlitterStructures) {
        for (const sp of this.savedGlitterProps) {
          let kind = sp.kind as PropKind;
          let variant = sp.variant ?? 0;
          if (
            kind === 'rock' &&
            (sp.hp ?? 1) >= 900 &&
            sp.tx >= 22 &&
            sp.tx <= 31 &&
            sp.ty >= 5 &&
            sp.ty <= 12
          ) {
            kind = 'glitter_stone';
            variant = (sp.tx + sp.ty) % 3;
          }
          this.spawnProp(sp.tx, sp.ty, kind, variant, sp.hp ?? 1, Boolean(sp.solid));
        }
        for (const sst of this.savedGlitterStructures) {
          this.spawnStructureEntity(
            sst.kind as StructureKind,
            sst.tx,
            sst.ty,
            Boolean(sst.open),
            sst.chestSlots,
            sst.signText,
            sst.signDirections,
            sst.orientation,
          );
        }
      } else {
        this.glitterLoaded = true;
        for (const p of glitterWorld.props) {
          this.spawnProp(p.tx, p.ty, p.kind, p.variant, p.hp, p.solid);
        }
        for (const st of glitterWorld.starterStructures) {
          this.spawnStructureEntity(st.kind, st.tx, st.ty, false, undefined, st.signText);
        }
      }
      this.updateLamppostStates(this.isNightTime());
    } else if (targetZone === 'east') {
      const eastWorld = generateEasternWilds(20261230);
      this.renderOutdoorTerrain(eastWorld);
      if (this.eastLoaded && this.savedEastProps && this.savedEastStructures) {
        for (const sp of this.savedEastProps) {
          this.spawnProp(sp.tx, sp.ty, sp.kind as PropKind, sp.variant ?? 0, sp.hp ?? 1, Boolean(sp.solid));
        }
        for (const sst of this.savedEastStructures) {
          this.spawnStructureEntity(
            sst.kind as StructureKind,
            sst.tx,
            sst.ty,
            Boolean(sst.open),
            sst.chestSlots,
            sst.signText,
            sst.signDirections,
            sst.orientation,
          );
        }
        // Ensure the Amber Pine Glade -> Sunbeam Crossing cliff bridge exists on older saves too
        for (const st of eastWorld.starterStructures) {
          if (st.kind === 'cliff_bridge' && !this.structures.has(this.tileKey(st.tx, st.ty))) {
            this.spawnStructureEntity(st.kind, st.tx, st.ty, false);
          }
        }
      } else {
        this.eastLoaded = true;
        for (const p of eastWorld.props) {
          this.spawnProp(p.tx, p.ty, p.kind, p.variant, p.hp, p.solid);
        }
        for (const st of eastWorld.starterStructures) {
          const eastLoot: Array<InventorySlot | null> | undefined =
            st.kind === 'chest'
              ? [
                  { itemId: 'wood', count: 14 },
                  { itemId: 'stone', count: 10 },
                  { itemId: 'carrot_stew', count: 2 },
                  { itemId: 'seed_pumpkin', count: 3 },
                ]
              : undefined;
          this.spawnStructureEntity(st.kind, st.tx, st.ty, false, eastLoot, st.signText);
        }
      }
      this.updateLamppostStates(this.isNightTime());
    } else {
      const mainWorld = generateWilderness(20260417);
      this.renderOutdoorTerrain(mainWorld);
      if (this.savedMainProps && this.savedMainFarms && this.savedMainStructures) {
        for (const sf of this.savedMainFarms) {
          const plot = this.createFarmPlot(sf.tx, sf.ty);
          plot.watered = Boolean(sf.watered);
          plot.waterTimer = Number.isFinite(sf.waterTimer) ? sf.waterTimer : 0;
          plot.crop = sf.crop ?? null;
          plot.stage = Number.isFinite(sf.stage) ? sf.stage : 0;
          plot.growthTimer = Number.isFinite(sf.growthTimer) ? sf.growthTimer : 0;
          plot.withered = Boolean(sf.withered);
          plot.emptyTimer = Number.isFinite(sf.emptyTimer) ? sf.emptyTimer! : 0;
          this.refreshFarmPlotVisual(plot);
        }
        for (const sp of this.savedMainProps) {
          this.spawnProp(sp.tx, sp.ty, sp.kind as PropKind, sp.variant ?? 0, sp.hp ?? 1, Boolean(sp.solid));
        }
        for (const sst of this.savedMainStructures) {
          if (sst.kind === 'house_ruin') continue;
          this.spawnStructureEntity(
            sst.kind as StructureKind,
            sst.tx,
            sst.ty,
            Boolean(sst.open),
            sst.chestSlots,
            sst.signText,
            sst.signDirections,
            sst.orientation,
          );
        }
        this.ensureCozyHouseRuinInMain();
      } else {
        this.populateDynamicWorld(mainWorld, null);
      }
      this.updateLamppostStates(this.isNightTime());
    }

    const safe = this.findSafeSpawnTile(spawnTx, spawnTy);
    this.px = safe.tx * TILE_SIZE + TILE_SIZE / 2;
    this.py = safe.ty * TILE_SIZE + TILE_SIZE / 2;
    if (facing) this.facing = facing;

    if (this.inBoat && !this.isInteriorZone()) {
      if (this.isWaterTile(this.ground[safe.ty]?.[safe.tx])) {
        const boatSt = this.spawnStructureEntity('boat', safe.tx, safe.ty, false);
        boatSt.sprite.setVisible(false);
        this.activeBoatId = boatSt.id;
        this.boatSprite?.setVisible(true).setPosition(this.px, this.py);
      } else {
        this.inBoat = false;
        this.activeBoatId = null;
        this.boatSprite?.setVisible(false);
      }
    }

    if (this.player) {
      this.player.setPosition(this.px, this.py);
      this.setPlayerIdleFrame();
      this.updateCameraForCurrentZone();
      this.cullWorldObjects(true);
    }
  }

  private findSafeSpawnTile(tx: number, ty: number): { tx: number; ty: number } {
    const clampedTx = Phaser.Math.Clamp(tx, 1, this.mapW - 2);
    const clampedTy = Phaser.Math.Clamp(ty, 1, this.mapH - 2);
    const canFly = this.isFlyActive();
    if (!this.isTileBlocked(clampedTx, clampedTy, this.inBoat, canFly)) {
      return { tx: clampedTx, ty: clampedTy };
    }
    const maxR = this.inBoat ? 14 : 6;
    const maxDy = this.inBoat ? 4 : 0;
    const dyDir = clampedTy <= 3 ? 1 : -1;
    for (let dyStep = 0; dyStep <= maxDy; dyStep++) {
      const cy = Phaser.Math.Clamp(clampedTy + dyStep * dyDir, 1, this.mapH - 2);
      for (let r = 0; r <= maxR; r++) {
        for (const dx of r === 0 ? [0] : [-r, r]) {
          const cx = Phaser.Math.Clamp(clampedTx + dx, 1, this.mapW - 2);
          if (!this.isTileBlocked(cx, cy, this.inBoat, canFly)) {
            return { tx: cx, ty: cy };
          }
        }
      }
    }
    return { tx: clampedTx, ty: clampedTy };
  }

  private transitionToZone(
    targetZone: ZoneId,
    spawnTx: number,
    spawnTy: number,
    loadingTitle: string,
    loadingSub: string,
    facing?: Direction,
  ): void {
    if (this.isLoadingZone) return;
    this.isLoadingZone = true;
    this.snapshotCurrentZoneState();
    this.ui.setLoadingOverlay(true, loadingTitle, loadingSub);

    const enteringBuilding = targetZone === 'house' || targetZone === 'fishing_hut';
    if (enteringBuilding) {
      sound.play('door_open', 1.0, 0.72);
      if (this.doorCloseTimerId !== null) {
        window.clearTimeout(this.doorCloseTimerId);
      }
      this.doorCloseTimerId = window.setTimeout(() => {
        this.doorCloseTimerId = null;
        sound.play('door_close', 1.0, 0.72);
      }, 1000);
    } else {
      sound.play('ui', 0.95, 0.4);
    }

    window.setTimeout(() => {
      this.loadZoneImmediate(targetZone, spawnTx, spawnTy, facing);
      this.ui.setLoadingOverlay(false);
      this.cameras.main?.fadeIn(220, 14, 16, 18);
      this.isLoadingZone = false;
      this.saveGameNow();
      this.syncHudAndHandle();
      if (targetZone === 'fishing_hut') {
        this.npcDialogDelayId = window.setTimeout(() => {
          this.npcDialogDelayId = null;
          this.showFishingHutNpcGreeting();
        }, 160);
      }
    }, 420);
  }

  private populateDynamicWorld(
    world: ReturnType<typeof generateWilderness>,
    saved: SaveData | null,
  ): void {
    this.clearDynamicWorldObjects();

    if (saved) {
      // Hydrate saved farms
      for (const sf of saved.farms ?? []) {
        const plot = this.createFarmPlot(sf.tx, sf.ty);
        plot.watered = Boolean(sf.watered);
        plot.waterTimer = Number.isFinite(sf.waterTimer) ? sf.waterTimer : 0;
        plot.crop = sf.crop ?? null;
        plot.stage = Number.isFinite(sf.stage) ? sf.stage : 0;
        plot.growthTimer = Number.isFinite(sf.growthTimer) ? sf.growthTimer : 0;
        plot.withered = Boolean(sf.withered);
        plot.emptyTimer = Number.isFinite(sf.emptyTimer) ? sf.emptyTimer! : 0;
        this.refreshFarmPlotVisual(plot);
      }
      // Hydrate saved props (filter out any legacy rocks/boulders overhanging water edges)
      const isNextToWater = (tx: number, ty: number) =>
        (ty > 0 && this.ground[ty - 1]?.[tx] === 'water') ||
        (ty < this.mapH - 1 && this.ground[ty + 1]?.[tx] === 'water') ||
        (tx > 0 && this.ground[ty]?.[tx - 1] === 'water') ||
        (tx < this.mapW - 1 && this.ground[ty]?.[tx + 1] === 'water');
      for (const sp of saved.props ?? []) {
        if (
          (sp.kind === 'boulder' || sp.kind === 'rock') &&
          (this.ground[sp.ty]?.[sp.tx] === 'water' || isNextToWater(sp.tx, sp.ty))
        ) {
          continue;
        }
        this.spawnProp(sp.tx, sp.ty, sp.kind as PropKind, sp.variant ?? 0, sp.hp ?? 1, Boolean(sp.solid));
      }
      // Hydrate saved structures (skip removed wall/door structures from older saves)
      for (const sst of saved.structures ?? []) {
        if (sst.kind === 'wall' || sst.kind === 'door' || sst.kind === 'house_ruin') continue;
        this.spawnStructureEntity(
          sst.kind as StructureKind,
          sst.tx,
          sst.ty,
          Boolean(sst.open),
          sst.chestSlots,
          sst.signText,
          sst.signDirections,
          sst.orientation,
        );
      }
      // Ensure starter river bridge exists on older saves if river crossing is unbridged
      for (const st of world.starterStructures) {
        if (!this.structures.has(this.tileKey(st.tx, st.ty))) {
          this.spawnStructureEntity(st.kind, st.tx, st.ty, false, undefined, st.signText);
        }
      }
    } else {
      for (const sf of world.starterFarms) {
        const plot = this.createFarmPlot(sf.tx, sf.ty);
        if (sf.crop) {
          plot.crop = sf.crop;
          plot.stage = sf.stage ?? 0;
          plot.watered = true;
          plot.waterTimer = 45;
          this.refreshFarmPlotVisual(plot);
        }
      }
      for (const p of world.props) {
        this.spawnProp(p.tx, p.ty, p.kind, p.variant, p.hp, p.solid);
      }
      for (const st of world.starterStructures) {
        this.spawnStructureEntity(st.kind, st.tx, st.ty, false, undefined, st.signText);
      }
    }
    this.ensureCozyHouseRuinInMain();
  }

  private pickGrassFrame(x: number, y: number): string {
    const isWater = (tx: number, ty: number) =>
      tx >= 0 && ty >= 0 && tx < this.mapW && ty < this.mapH && this.isWaterTile(this.ground[ty][tx]);

    const n = isWater(x, y - 1);
    const e = isWater(x + 1, y);
    const s = isWater(x, y + 1);
    const w = isWater(x - 1, y);

    let mask = 0;
    if (n) mask |= 1;
    if (e) mask |= 2;
    if (s) mask |= 4;
    if (w) mask |= 8;
    // Diagonal inner corners only apply when both adjacent cardinal neighbors are NOT water
    if (!n && !e && isWater(x + 1, y - 1)) mask |= 16; // NE
    if (!s && !e && isWater(x + 1, y + 1)) mask |= 32; // SE
    if (!s && !w && isWater(x - 1, y + 1)) mask |= 64; // SW
    if (!n && !w && isWater(x - 1, y - 1)) mask |= 128; // NW

    if (mask !== 0) {
      return `bank_${mask}`;
    }
    return ((x * 37 + y * 17) & 1) === 0 ? 'grass_0' : 'grass_1';
  }

  private pickDirtFrame(x: number, y: number): string {
    const isDirt = (tx: number, ty: number) =>
      tx >= 0 && ty >= 0 && tx < this.mapW && ty < this.mapH && this.ground[ty][tx] === 'dirt';

    let mask = 0;
    if (!isDirt(x, y - 1)) mask |= 1; // N is not dirt -> grass border on N
    if (!isDirt(x + 1, y)) mask |= 2; // E
    if (!isDirt(x, y + 1)) mask |= 4; // S
    if (!isDirt(x - 1, y)) mask |= 8; // W

    return `dirt_${mask}`;
  }

  private spawnProp(
    tx: number,
    ty: number,
    kind: PropKind,
    variant: number,
    hp: number,
    solid: boolean,
  ): void {
    const cx = tx * TILE_SIZE + 8;
    const cy = ty * TILE_SIZE + 14;
    let tex = 'nature';
    let frame: string | undefined = 'tree_oak';
    let oy = 0.88;

    switch (kind) {
      case 'tree_oak':
        frame = 'tree_oak';
        oy = 0.9;
        break;
      case 'tree_pine':
        frame = 'tree_pine';
        oy = 0.9;
        break;
      case 'tree_palm':
        tex = variant % 2 === 0 ? 'tree_palm_0' : 'tree_palm_1';
        frame = undefined;
        oy = 0.9;
        break;
      case 'stump_big':
      case 'stump_small':
        frame = 'stump_big';
        oy = 0.85;
        break;
      case 'boulder':
        frame = 'boulder';
        oy = 0.85;
        break;
      case 'rock':
        frame = variant === 0 ? 'rock_med' : 'rock_tall';
        oy = 0.85;
        break;
      case 'glitter_stone':
        tex = `glitter_stone_${Math.abs(variant) % 3}`;
        frame = undefined;
        oy = 0.72;
        break;
      case 'bush':
        if (variant >= 2) {
          tex = variant === 2 ? 'bush_berry_0' : 'bush_berry_1';
          frame = undefined;
        } else {
          frame = variant === 0 ? 'bush_0' : 'bush_1';
        }
        oy = 0.85;
        break;
      case 'mushroom': {
        const shrooms = ['shroom_red', 'shroom_brown', 'shroom_tall', 'shroom_white'];
        frame = shrooms[variant % shrooms.length];
        oy = 0.85;
        break;
      }
      case 'twig':
        tex = 'details';
        frame = variant === 0 ? 'twig_0' : 'twig_1';
        oy = 0.75;
        break;
      case 'well':
        tex = 'props';
        frame = 'roofed_well';
        oy = 0.85;
        break;
      case 'signpost':
        tex = 'props';
        frame = 'signpost';
        oy = 0.85;
        break;
      case 'pond':
        tex = 'crops';
        frame = 'stone_pond';
        oy = 0.5;
        break;
      case 'lilypad':
        frame = variant === 0 ? 'lilypad' : 'lotus';
        oy = 0.5;
        break;
      case 'cave':
        tex = 'cave_entrance';
        frame = undefined;
        oy = 0.85;
        break;
      case 'cliff_wall':
        tex = 'cliff_wall';
        frame = undefined;
        oy = 0.72;
        break;
      case 'waterfall':
        tex = variant % 2 === 0 ? 'waterfall_0' : 'waterfall_1';
        frame = undefined;
        oy = 0;
        break;
      case 'stone_pillar':
        tex = 'stone_pillar';
        frame = undefined;
        oy = 0.86;
        break;
      case 'camp_tent':
        tex = 'camp_tent';
        frame = undefined;
        oy = 0.82;
        break;
      case 'log_fallen':
        frame = 'log_fallen';
        oy = 0.75;
        break;
      case 'fishing_hut':
        tex = this.isNightTime() ? 'fishing_hut_closed' : 'fishing_hut';
        frame = undefined;
        oy = 0.93;
        break;
      case 'sunken_ship':
        tex = 'sunken_ship';
        frame = undefined;
        oy = 0.78;
        break;
    }

    const posX = kind === 'pond' ? tx * TILE_SIZE + 16 : cx;
    const posY =
      kind === 'pond'
        ? ty * TILE_SIZE + 16
        : kind === 'lilypad'
          ? ty * TILE_SIZE + 8
          : kind === 'cave'
            ? ty * TILE_SIZE + 16
            : kind === 'waterfall'
              ? ty * TILE_SIZE - 2
              : kind === 'fishing_hut'
                ? ty * TILE_SIZE + 28
                : kind === 'sunken_ship'
                  ? ty * TILE_SIZE + 16
                  : cy;
    const sprite = this.add.image(posX, posY, tex, frame).setOrigin(0.5, oy);
    sprite.setDepth(
      kind === 'lilypad' || kind === 'pond'
        ? 4
        : kind === 'cliff_wall' || kind === 'waterfall'
          ? 3.5
          : posY,
    );
    if (kind === 'waterfall') {
      this.waterfallSprites.push(sprite);
    }

    this.props.set(this.tileKey(tx, ty), {
      id: this.nextEntityId++,
      tx,
      ty,
      kind,
      variant,
      hp,
      maxHp: hp,
      solid,
      sprite,
    });
  }

  private createPlayerAndOverlays(): void {
    this.targetReticle = this.add
      .rectangle(this.px, this.py, TILE_SIZE, TILE_SIZE)
      .setStrokeStyle(1, 0xffe484, 0.85)
      .setFillStyle(0xffe484, 0.12)
      .setDepth(8)
      .setVisible(this.graphicsSettings.outlineIndicator);

    this.placementPreviewGfx = this.add.graphics().setDepth(9).setVisible(false);
    this.placementGhostSprite = this.add
      .image(this.px, this.py, 'props', 'fence_h')
      .setAlpha(0.62)
      .setDepth(10)
      .setVisible(false);

    if (!this.graphicsSettings.noCharacterShadow) {
      this.playerShadow = this.add
        .ellipse(this.px, this.py - 2.5, 12, 4.5, 0x000000, 0.32)
        .setVisible(true)
        .setDepth(this.py - 1);
    } else {
      this.playerShadow = undefined;
    }

    this.boatSprite = this.add
      .image(this.px, this.py, 'boat_row', 'boat_row_down_idle')
      .setOrigin(0.5, 0.58)
      .setVisible(false)
      .setDepth(this.py - 1);

    this.player = this.add
      .sprite(this.px, this.py, 'rabbit_idle', 15)
      .setOrigin(0.5, 0.72)
      .setDepth(this.py);
    this.player.play('rabbit_idle_down');

    this.playerGlow = this.add
      .image(this.px, this.py - 4, 'soft_glow')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setTint(0xffd270)
      .setScale(1.6)
      .setAlpha(0)
      .setDepth(9010);

    this.nightOverlay = this.add
      .rectangle(0, 0, 2000, 2000, 0x000000, 1)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setAlpha(0)
      .setVisible(false)
      .setDepth(9000);

    if (this.textures.exists('night_light_mask')) {
      this.textures.remove('night_light_mask');
    }
    this.nightLightCanvasTex = this.textures.createCanvas('night_light_mask', 240, 135) ?? undefined;
    if (this.nightLightCanvasTex) {
      this.nightLightCanvasTex.setFilter(Phaser.Textures.FilterMode.LINEAR);
      this.nightLightImage = this.add
        .image(0, 0, 'night_light_mask')
        .setOrigin(0, 0)
        .setScrollFactor(0)
        .setDisplaySize(this.scale.width || 1280, this.scale.height || 720)
        .setVisible(false)
        .setDepth(9000);
    }

    this.heatOverlay = this.add
      .rectangle(0, 0, 2000, 2000, 0xff7b24, 0)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(8995);

    this.fallWindsOverlay = this.add
      .rectangle(0, 0, 2000, 2000, 0xd98438, 0)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(8994);

    this.tutorialWorldRing = this.add
      .circle(this.px, this.py, 11, 0xffe478, 0.14)
      .setStrokeStyle(1.5, 0xffe478, 0.95)
      .setVisible(false)
      .setDepth(9200);

    this.tutorialBeacon = this.add
      .triangle(this.px, this.py - 18, 0, 0, 10, 0, 5, 7, 0xffe478, 1)
      .setStrokeStyle(1.5, 0x241812, 1)
      .setVisible(false)
      .setDepth(9201);

    // Light Fairy tutorial guide (glowing yellow light orb with animated fairy wings)
    this.lightFairyGlow = this.add
      .image(this.px, this.py - 16, 'soft_glow')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setTint(0xffe066)
      .setScale(0.75)
      .setAlpha(0.72)
      .setVisible(false)
      .setDepth(9148);
    this.lightFairySprite = this.add
      .image(this.px, this.py - 16, 'light_fairy_0')
      .setOrigin(0.5, 0.5)
      .setVisible(false)
      .setDepth(9150);

    this.signTooltipBg = this.add.graphics();
    this.signTooltipText = this.add
      .text(0, 0, '', {
        fontFamily: 'Silkscreen, monospace',
        fontSize: '5.5px',
        color: '#fff4d2',
        align: 'center',
        wordWrap: { width: 86, useAdvancedWrap: true },
        lineSpacing: 1,
      })
      .setOrigin(0.5, 0.5)
      .setResolution(4);
    this.signTooltip = this.add
      .container(this.px, this.py, [this.signTooltipBg, this.signTooltipText])
      .setVisible(false)
      .setDepth(9450);

    // Fishing Rod, Bobber, Line & Bite Alert Indicator
    this.fishingLineGfx = this.add.graphics().setDepth(9005).setVisible(false);
    this.fishingRodSprite = this.add
      .image(this.px, this.py, 'fishing_rod')
      .setOrigin(0.15, 0.85)
      .setVisible(false)
      .setDepth(this.py + 2);
    this.fishingBobberSprite = this.add
      .image(this.px, this.py, 'fishing_bobber')
      .setOrigin(0.5, 0.5)
      .setVisible(false)
      .setDepth(9006);
    this.fishingAlertText = this.add
      .text(this.px, this.py - 20, '!', {
        fontFamily: 'Silkscreen, monospace',
        fontSize: '12px',
        color: '#ffe45e',
        stroke: '#241812',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 1)
      .setResolution(4)
      .setVisible(false)
      .setDepth(9500);
  }

  private setupCameraAndResize(): void {
    const cam = this.cameras.main;
    cam.setBounds(0, 0, MAP_W * TILE_SIZE, MAP_H * TILE_SIZE);
    cam.startFollow(this.player, true, 0.14, 0.14);

    const applyLayout = () => {
      const w = this.scale.width;
      const h = this.scale.height;
      const minDim = Math.min(w, h);
      const zoom = minDim < 460 ? 2 : minDim < 960 ? 3 : 4;
      cam.setZoom(zoom);
      this.nightOverlay.setSize(w + 40, h + 40);
      if (this.nightLightImage) {
        this.nightLightImage
          .setOrigin(0.5, 0.5)
          .setPosition(w * 0.5, h * 0.5)
          .setDisplaySize(w / zoom + 4, h / zoom + 4);
      }
      this.heatOverlay.setSize(w + 40, h + 40);
      this.fallWindsOverlay.setSize(w + 40, h + 40);
    };

    applyLayout();
    this.resizeHandler = applyLayout;
    this.scale.on('resize', applyLayout);
  }

  private setupInputs(): void {
    const kb = this.input.keyboard!;
    this.keys = {
      W: kb.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      A: kb.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      S: kb.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      D: kb.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      UP: kb.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
      DOWN: kb.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
      LEFT: kb.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
      RIGHT: kb.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
      SPACE: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      E: kb.addKey(Phaser.Input.Keyboard.KeyCodes.E),
      C: kb.addKey(Phaser.Input.Keyboard.KeyCodes.C),
      I: kb.addKey(Phaser.Input.Keyboard.KeyCodes.I),
      B: kb.addKey(Phaser.Input.Keyboard.KeyCodes.B),
      TAB: kb.addKey(Phaser.Input.Keyboard.KeyCodes.TAB),
      F: kb.addKey(Phaser.Input.Keyboard.KeyCodes.F),
      Q: kb.addKey(Phaser.Input.Keyboard.KeyCodes.Q),
      ESC: kb.addKey(Phaser.Input.Keyboard.KeyCodes.ESC),
    };

    // Allow typing in Settings developer inputs without Phaser swallowing keys
    const isTypingInInput = () => {
      const active = document.activeElement;
      return active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement;
    };

    for (let i = 0; i < HOTBAR_SIZE; i++) {
      kb.on(`keydown-${i + 1}`, () => {
        if (this.screenState === 'playing' && !isTypingInInput()) this.selectSlot(i);
      });
    }
    kb.on('keydown-9', () => {
      if (this.screenState === 'playing' && !isTypingInInput()) {
        sound.play('ui', this.ui.isHotbarHidden() ? 1.12 : 0.92, 0.45);
        this.ui.toggleHotbarHidden();
      }
    });
    kb.on('keydown-R', () => {
      if (
        this.screenState === 'playing' &&
        !isTypingInInput() &&
        !this.isModalOpen() &&
        !this.isLoadingZone &&
        !this.isSleeping
      ) {
        this.rotateHeldFence();
      }
    });

    this.keys.E.on('down', () => {
      if (this.screenState === 'playing' && !isTypingInInput()) {
        this.toggleCraft(!this.ui.isCraftOpen(), 'hand');
      }
    });
    this.keys.C.on('down', () => {
      if (this.screenState === 'playing' && !isTypingInInput()) {
        this.toggleCraft(!this.ui.isCraftOpen(), 'hand');
      }
    });
    this.keys.I.on('down', () => {
      if (this.screenState === 'playing' && !isTypingInInput()) {
        this.toggleInventory(!this.ui.isInventoryOpen());
      }
    });
    this.keys.B.on('down', () => {
      if (this.screenState === 'playing' && !isTypingInInput()) {
        this.toggleCollectionsBook();
      }
    });
    this.keys.TAB.on('down', (evt: KeyboardEvent) => {
      if (this.screenState === 'playing' && !isTypingInInput()) {
        evt.preventDefault();
        this.toggleInventory(!this.ui.isInventoryOpen());
      }
    });
    this.keys.ESC.on('down', () => {
      if (this.ui.isGachaRevealOpen()) {
        this.dismissGachaReveal();
        return;
      }
      if (this.fishingState !== 'idle') {
        this.cancelFishing(true);
        return;
      }
      if (this.collectionsBook.isOpen()) {
        this.toggleCollectionsBook(false);
        return;
      }
      if (this.ui.isAdjustControlsOpen()) {
        this.ui.setAdjustControlsOpen(false);
        return;
      }
      if (this.ui.isCreditsOpen()) {
        this.ui.setCreditsOpen(false);
        return;
      }
      if (this.ui.isSettingsOpen()) {
        this.ui.setSettingsOpen(false, this.screenState === 'playing');
        return;
      }
      if (this.ui.isEmblemsOpen()) {
        this.closeEmblems();
        return;
      }
      if (this.ui.isCraftOpen()) this.toggleCraft(false);
      if (this.ui.isCookOpen()) this.closeCook();
      if (this.ui.isInventoryOpen()) this.toggleInventory(false);
      if (this.ui.isChestOpen()) this.closeChest();
      if (this.ui.isBulletinOpen()) this.closeBulletinModal();
      if (this.ui.isGravestoneOpen()) this.closeGravestone();
      if (this.ui.isCaveOpen()) this.closeCaveModal();
      if (this.ui.isSignOpen()) this.closeSignModal();
      if (this.ui.isArrowSignOpen()) this.closeArrowSignModal();
      if (this.ui.isFishShopOpen()) this.closeFishShopModal();
      if (this.ui.isTravelerTradeOpen()) this.closeTravelerTrade();
    });
    const bindFishKey = (key: Phaser.Input.Keyboard.Key, dir: -1 | 1) => {
      key.on('down', () => {
        if (this.screenState === 'playing' && this.fishingState === 'minigame' && !isTypingInInput()) {
          this.ui.flashFishingButton(dir);
          sound.play('ui', dir < 0 ? 0.96 : 1.08, 0.25);
          this.handleFishingSteer(dir);
        }
      });
    };
    bindFishKey(this.keys.A, -1);
    bindFishKey(this.keys.LEFT, -1);
    bindFishKey(this.keys.D, 1);
    bindFishKey(this.keys.RIGHT, 1);

    this.keys.F.on('down', () => {
      if (this.screenState === 'playing' && !this.isModalOpen() && !this.isLoadingZone && !isTypingInInput() && this.fishingState === 'idle') {
        this.secondaryAction();
      }
    });
    this.keys.Q.on('down', () => {
      if (this.screenState === 'playing' && !this.isModalOpen() && !this.isLoadingZone && !isTypingInInput() && this.fishingState === 'idle') {
        this.triggerLanternPulse();
      }
    });
    this.keys.SPACE.on('down', () => {
      if (this.screenState === 'playing' && !this.isModalOpen() && !this.isLoadingZone && !isTypingInInput()) {
        this.useSelectedItem();
      }
    });

    this.input.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
      if (this.screenState !== 'playing' || this.isModalOpen() || this.isLoadingZone) return;
      if (this.fishingState === 'minigame') return;
      sound.unlockAndLoad();
      if (this.fishingState === 'biting' || this.fishingState === 'waiting' || this.fishingState === 'casting') {
        this.useSelectedItem();
        return;
      }
      const dx = ptr.worldX - this.px;
      const dy = ptr.worldY - this.py;
      if (Math.abs(dx) > Math.abs(dy)) {
        this.facing = dx >= 0 ? 'right' : 'left';
      } else {
        this.facing = dy >= 0 ? 'down' : 'up';
      }
      this.useSelectedItem();
    });

    this.input.on('wheel', (_p: unknown, _go: unknown, _dx: number, dy: number) => {
      if (this.screenState !== 'playing' || this.isModalOpen() || this.isLoadingZone) return;
      const dir = dy > 0 ? 1 : -1;
      this.selectSlot((this.selectedIndex + dir + HOTBAR_SIZE) % HOTBAR_SIZE);
    });
  }

  private registerWindowHandle(): void {
    const reg = getRegionAt(Math.floor(this.px / TILE_SIZE), Math.floor(this.py / TILE_SIZE));
    window.game = {
      state: {
        screen: this.screenState,
        score: this.score,
        coins: this.coins,
        rodLevel: this.rodLevel,
        registeredCount: this.registeredItems.size,
        totalCollectibles: Object.keys(ITEMS).length,
        lives: 1,
        day: this.day,
        phase: this.getPhaseLabel(),
        heatwave: this.heatwave,
        fallWinds: this.fallWinds,
        benchUnlocked: this.benchUnlocked,
        zone: this.currentZone,
        inBoat: this.inBoat,
        regionIndex: reg.index,
        regionName: reg.name,
        inventoryCapacity: this.inventory.length,
        torchAttached: this.hasAttachedTorch(),
        devFlags: { ...this.devFlags },
        player: {
          x: Math.round(this.px),
          y: Math.round(this.py),
          hp: Math.round(this.hp),
          maxHp: Math.round(this.maxHp),
          hunger: Math.round(this.hunger),
          thirst: Math.round(this.thirst),
          lantern: Math.round(this.lantern),
        },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(dt);
        }
        this.syncHudAndHandle();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      warp: (zone: ZoneId, tx: number, ty: number) => {
        if (this.currentZone !== zone) {
          this.snapshotCurrentZoneState();
          this.loadZoneImmediate(zone, tx, ty, 'up');
        } else {
          this.px = tx * TILE_SIZE + TILE_SIZE / 2;
          this.py = ty * TILE_SIZE + TILE_SIZE / 2;
          this.player?.setPosition(this.px, this.py);
        }
        this.updateCameraForCurrentZone();
        if (!this.isInteriorZone()) {
          this.cameras.main?.centerOn(this.px, this.py);
        }
        this.syncHudAndHandle();
      },
      setWeather: (weather: 'clear' | 'heatwave' | 'fall_winds') => {
        this.weatherOverride = weather;
        this.heatwave = weather === 'heatwave';
        this.fallWinds = weather === 'fall_winds';
        if (this.fallWinds && !this.isInteriorZone()) {
          this.spawnInitialFallWindsBurst();
        } else if (!this.fallWinds) {
          this.clearFallWindsParticles();
        }
        this.syncHudAndHandle();
      },
      openBook: () => {
        this.toggleCollectionsBook(true);
      },
      spawnTraveler: () => {
        this.spawnTravelerInFrontOfPlayer();
      },
    };
  }

  private enableGameplayTouchControls(): void {
    // D-pad only; custom RPG-styled buttons handle USE, ACT, LAMP, CRAFT, BAG
    setTouchControls(null);
  }

  private startNewGame(): void {
    sound.unlockAndLoad();
    sound.setBgm('bgm_day');
    this.resetRunVariables();
    const world = generateWilderness(20260417);
    this.renderOutdoorTerrain(world);
    this.px = world.spawn.tx * TILE_SIZE + TILE_SIZE / 2;
    this.py = world.spawn.ty * TILE_SIZE + TILE_SIZE / 2;
    this.populateDynamicWorld(world, null);
    this.player.setPosition(this.px, this.py);
    this.updateCameraForCurrentZone();
    this.boatSprite.setVisible(false);
    this.screenState = 'playing';
    this.ui.showGameplay();
    this.enableGameplayTouchControls();
    if (!hasTutorialCompleted() && !this.devFlags.unlocked) {
      this.startTutorial();
    } else {
      if (this.devFlags.unlocked && !hasTutorialCompleted()) {
        writeTutorialCompleted(true);
      }
      this.hideTutorialVisuals();
      this.ui.showToast('What a lovely clearing! Time to explore!', 2800);
    }
    this.saveGameNow();
    this.syncHudAndHandle();
  }

  private continueSavedGame(): void {
    const saved = loadSavedGame();
    if (!saved) {
      this.startNewGame();
      return;
    }
    sound.unlockAndLoad();
    this.resetRunVariables();

    // Hydrate cached per-zone data before loading active zone
    this.loadedSaveVersion = Number.isFinite(saved.version) ? saved.version : 1;
    this.savedMainProps = saved.props ?? null;
    this.savedMainFarms = saved.farms ?? null;
    this.savedMainStructures = saved.structures ?? null;
    this.northLoaded = Boolean(saved.northLoaded);
    this.savedNorthProps = saved.northProps ?? null;
    this.savedNorthStructures = saved.northStructures ?? null;
    this.southLoaded = Boolean(saved.southLoaded);
    this.savedSouthProps = saved.southProps ?? null;
    this.savedSouthStructures = saved.southStructures ?? null;
    this.glitterLoaded = Boolean(saved.glitterLoaded);
    this.savedGlitterProps = saved.glitterProps ?? null;
    this.savedGlitterStructures = saved.glitterStructures ?? null;
    this.eastLoaded = Boolean(saved.eastLoaded);
    this.savedEastProps = saved.eastProps ?? null;
    this.savedEastStructures = saved.eastStructures ?? null;
    this.savedHouseStructures = saved.houseStructures ?? [];
    this.ownedEmblems = {};
    if (saved.ownedEmblems && typeof saved.ownedEmblems === 'object') {
      for (const def of EMBLEM_LIST) {
        const cnt = saved.ownedEmblems[def.id];
        if (typeof cnt === 'number' && cnt > 0) {
          this.ownedEmblems[def.id] = Math.floor(cnt);
        }
      }
    }
    this.ownedEmblemOrder = [];
    if (Array.isArray(saved.ownedEmblemOrder)) {
      for (const id of saved.ownedEmblemOrder) {
        if ((this.ownedEmblems[id] ?? 0) > 0 && !this.ownedEmblemOrder.includes(id)) {
          this.ownedEmblemOrder.push(id);
        }
      }
    }
    for (const def of EMBLEM_LIST) {
      if ((this.ownedEmblems[def.id] ?? 0) > 0 && !this.ownedEmblemOrder.includes(def.id)) {
        this.ownedEmblemOrder.push(def.id);
      }
    }
    this.equippedEmblems = [null, null, null];
    if (Array.isArray(saved.equippedEmblems)) {
      for (let i = 0; i < MAX_EQUIPPED_EMBLEMS; i++) {
        const id = saved.equippedEmblems[i];
        if (id && EMBLEMS[id]) {
          this.equippedEmblems[i] = id;
        }
      }
    }
    this.fadeCoinsGranted = Boolean(saved.fadeCoinsGranted);

    const targetZone: ZoneId =
      saved.zone === 'house' ||
      saved.zone === 'north' ||
      saved.zone === 'south' ||
      saved.zone === 'glitter' ||
      saved.zone === 'east'
        ? saved.zone
        : 'main';

    this.facing = saved.facing ?? 'down';
    this.inBoat = targetZone === 'house' ? false : Boolean(saved.inBoat);
    this.maxHp = Number.isFinite(saved.maxHp) && saved.maxHp! >= 100
      ? Math.min(MAX_HP_CAP, saved.maxHp!)
      : 100;
    this.hp = Number.isFinite(saved.hp) && saved.hp > 0 ? Math.min(this.maxHp, saved.hp) : this.maxHp;
    this.hunger = Number.isFinite(saved.hunger) ? saved.hunger : 100;
    this.thirst = Number.isFinite(saved.thirst) ? saved.thirst : 100;
    this.lantern = Number.isFinite(saved.lantern) ? saved.lantern : 100;
    this.coolingSec = Number.isFinite(saved.coolingSec) ? saved.coolingSec : 0;
    this.coldChill = Number.isFinite(saved.coldChill) ? saved.coldChill! : 0;
    this.stormWarmthSec = Number.isFinite(saved.stormWarmthSec) ? saved.stormWarmthSec! : 0;
    this.regenSec = Number.isFinite(saved.regenSec) ? saved.regenSec! : 0;
    this.day = Number.isFinite(saved.day) ? Math.max(1, saved.day) : 1;
    this.dayTime = Number.isFinite(saved.dayTime) ? saved.dayTime : 18;
    this.score = Number.isFinite(saved.score) ? saved.score : 0;
    this.coins = Number.isFinite(saved.coins) ? Math.max(0, saved.coins!) : 0;
    this.rodLevel = Number.isFinite(saved.rodLevel) ? Phaser.Math.Clamp(saved.rodLevel!, 1, FISHING_ROD_TIERS.length) : 1;
    this.registeredItems = new Set<ItemId>(loadRegisteredCollections());
    if (Array.isArray(saved.registeredItems)) {
      for (const id of saved.registeredItems) {
        if (ITEMS[id]) this.registeredItems.add(id);
      }
    }
    this.dailyQuestDay = Number.isFinite(saved.dailyQuestDay) ? saved.dailyQuestDay! : this.day;
    this.dailyQuestResetKey = typeof saved.dailyQuestResetKey === 'string' ? saved.dailyQuestResetKey : '';
    this.dailyQuests = Array.isArray(saved.dailyQuests) ? saved.dailyQuests.map((q) => ({ ...q })) : [];
    this.ensureDailyQuestsForDay();
    this.exp = Number.isFinite(saved.exp) ? Math.max(0, saved.exp!) : 0;
    this.level = Number.isFinite(saved.level) ? Math.max(1, saved.level!) : 1;
    this.heatwave = Boolean(saved.heatwave);
    this.fallWinds = Boolean(saved.fallWinds);
    this.benchUnlocked = Boolean(saved.benchUnlocked);
    this.workbenchUnlocked = Boolean(saved.workbenchUnlocked);
    this.bridgeRepaired = Boolean(saved.bridgeRepaired);
    this.northBridgeRepaired = Boolean(saved.northBridgeRepaired);
    this.houseBuilt = Boolean(saved.houseBuilt) || this.houseBuilt;
    this.selectedIndex = Number.isFinite(saved.selectedIndex)
      ? Phaser.Math.Clamp(saved.selectedIndex, 0, HOTBAR_SIZE - 1)
      : 0;

    if (targetZone === 'main') {
      const world = generateWilderness(20260417);
      this.renderOutdoorTerrain(world);
      this.populateDynamicWorld(world, saved);
      this.px = Number.isFinite(saved.px) ? saved.px : world.spawn.tx * TILE_SIZE + 8;
      this.py = Number.isFinite(saved.py) ? saved.py : world.spawn.ty * TILE_SIZE + 8;
    } else {
      const stx = Number.isFinite(saved.px) ? Math.floor(saved.px / TILE_SIZE) : HOUSE_DOORMAT.tx;
      const sty = Number.isFinite(saved.py) ? Math.floor(saved.py / TILE_SIZE) : HOUSE_DOORMAT.ty;
      this.loadZoneImmediate(targetZone, stx, sty, this.facing);
      if (Number.isFinite(saved.px) && Number.isFinite(saved.py)) {
        this.px = saved.px;
        this.py = saved.py;
      }
    }

    let hasWand = false;
    const hydrateSlot = (s: InventorySlot | null | undefined): InventorySlot | null => {
      if (!s) return null;
      const rawId = s.itemId as string;
      if (rawId === 'axe' && !hasWand) {
        hasWand = true;
        return {
          itemId: 'magic_wand',
          count: 1,
          durability: MAGIC_WAND_MAX_DURABILITY,
          maxDurability: MAGIC_WAND_MAX_DURABILITY,
        };
      }
      if (rawId === 'axe' || rawId === 'hoe' || rawId === 'sword') return null;
      if (!ITEMS[s.itemId]) return null;
      if (s.itemId === 'magic_wand') {
        hasWand = true;
        const oldMax = Number.isFinite(s.maxDurability) && s.maxDurability! > 0 ? s.maxDurability! : 100;
        const oldDur = Number.isFinite(s.durability) ? s.durability! : oldMax;
        // Scale up legacy 100-durability wands to the improved max durability preserving percentage
        const maxDur = Math.max(oldMax, MAGIC_WAND_MAX_DURABILITY);
        const dur = oldMax < maxDur ? Math.round((oldDur / oldMax) * maxDur) : oldDur;
        return { itemId: 'magic_wand', count: 1, durability: dur, maxDurability: maxDur };
      }
      return { itemId: s.itemId, count: s.count };
    };

    const overflowHotbarItems: InventorySlot[] = [];
    if (Array.isArray(saved.hotbar)) {
      this.hotbar = new Array<InventorySlot | null>(HOTBAR_SIZE).fill(null);
      for (let i = 0; i < saved.hotbar.length; i++) {
        const hydrated = hydrateSlot(saved.hotbar[i]);
        if (i < HOTBAR_SIZE) {
          this.hotbar[i] = hydrated;
        } else if (hydrated) {
          overflowHotbarItems.push(hydrated);
        }
      }
    }
    if (saved.equipment && typeof saved.equipment === 'object') {
      const slots: EquipSlot[] = ['head', 'body', 'bottom', 'shoes', 'extra'];
      for (const ek of slots) {
        this.equipment[ek] = hydrateSlot(saved.equipment[ek]);
      }
    }
    const targetCap = this.equipment.extra?.itemId === 'backpack' ? BACKPACK_INV_SIZE : BASE_INV_SIZE;
    this.inventory = new Array<InventorySlot | null>(targetCap).fill(null);
    if (Array.isArray(saved.inventory)) {
      for (let i = 0; i < Math.min(targetCap, saved.inventory.length); i++) {
        this.inventory[i] = hydrateSlot(saved.inventory[i]);
      }
    }
    for (const extra of overflowHotbarItems) {
      const freeHb = this.hotbar.findIndex((s) => s === null);
      if (freeHb >= 0) {
        this.hotbar[freeHb] = extra;
      } else {
        const freeInv = this.inventory.findIndex((s) => s === null);
        if (freeInv >= 0) this.inventory[freeInv] = extra;
      }
    }
    if (!hasWand) {
      if (!this.hotbar[0]) {
        this.hotbar[0] = {
          itemId: 'magic_wand',
          count: 1,
          durability: MAGIC_WAND_MAX_DURABILITY,
          maxDurability: MAGIC_WAND_MAX_DURABILITY,
        };
      } else {
        this.addItem('magic_wand', 1);
      }
    }
    if (!this.fadeCoinsGranted) {
      this.fadeCoinsGranted = true;
    }
    this.ensureInfiniteFadeCoinSlot();

    this.player.setPosition(this.px, this.py);
    this.updateCameraForCurrentZone();
    this.boatSprite.setVisible(this.inBoat).setPosition(this.px, this.py);
    sound.setBgm(this.isNightTime() ? 'bgm_night' : 'bgm_day');
    this.updateLamppostStates(this.isNightTime());

    this.screenState = 'playing';
    this.hideTutorialVisuals();
    this.ui.showGameplay();
    this.ui.showToast(`Alright, back to Day ${this.day}!`, 2400);
    this.enableGameplayTouchControls();
    this.syncHudAndHandle();
  }

  private returnToMenu(): void {
    if (this.screenState === 'playing' || this.screenState === 'gameover') {
      this.saveGameNow(true);
      this.devLog('Saved progress and returned to Main Menu');
    }
    sound.setAmbienceLevels(0, 0);
    this.clearNpcDialogBubble();
    this.screenState = 'title';
    this.hideTutorialVisuals();
    setTouchControls(null);
    this.ui.showTitle(hasSavedGame());
    this.syncHudAndHandle();
  }

  private handleResetAllData(): void {
    resetAllGameData();
    this.registeredItems.clear();
    this.collectionsBook.setOpen(false);
    this.bestRecord = { bestDay: 1, bestScore: 0 };
    this.ui.setBestRecord(1, 0);
    this.resetRunVariables();
    this.hideTutorialVisuals();
    const world = generateWilderness(20260417);
    this.renderOutdoorTerrain(world);
    this.px = world.spawn.tx * TILE_SIZE + 8;
    this.py = world.spawn.ty * TILE_SIZE + 8;
    this.populateDynamicWorld(world, null);
    this.player.setPosition(this.px, this.py);
    this.updateCameraForCurrentZone();
    this.boatSprite.setVisible(false);
    setTouchControls(null);
    this.ui.showTitle(false);
    this.syncHudAndHandle();
  }

  private respawnAtCamp(): void {
    const world = generateWilderness(20260417);
    if (this.currentZone !== 'main') {
      this.snapshotCurrentZoneState();
      this.loadZoneImmediate('main', world.spawn.tx, world.spawn.ty, 'down');
    } else {
      this.px = world.spawn.tx * TILE_SIZE + TILE_SIZE / 2;
      this.py = world.spawn.ty * TILE_SIZE + TILE_SIZE / 2;
      this.facing = 'down';
    }
    this.inBoat = false;
    this.activeBoatId = null;
    this.boatSprite.setVisible(false);

    this.hp = this.maxHp;
    this.hunger = 100;
    this.thirst = 100;
    this.lantern = 100;
    this.coolingSec = 0;
    this.coldChill = 0;
    this.hurtCooldown = 1.5;
    this.actionAnimTimer = 0;
    this.isDefeated = false;

    this.player.setPosition(this.px, this.py);
    this.player.play('rabbit_idle_down', true);
    this.updateCameraForCurrentZone();
    this.screenState = 'playing';
    this.ui.showGameplay();
    this.ui.showToast('Oof... better go find my gravestone and grab my stuff.', 3200);
    this.enableGameplayTouchControls();
    this.saveGameNow(true);
    this.syncHudAndHandle();
    this.devLog('Player respawned at camp after death');
  }

  private saveGameNow(force = false): void {
    if (!force && this.screenState !== 'playing') return;
    this.snapshotCurrentZoneState();
    const data: SaveData = {
      version: 7,
      savedAt: Date.now(),
      px: Math.round(this.px),
      py: Math.round(this.py),
      facing: this.facing,
      inBoat: this.inBoat,
      hp: Math.round(this.hp),
      maxHp: Math.round(this.maxHp),
      hunger: Math.round(this.hunger),
      thirst: Math.round(this.thirst),
      lantern: Math.round(this.lantern),
      coolingSec: Math.round(this.coolingSec),
      coldChill: Math.round(this.coldChill),
      stormWarmthSec: Math.round(this.stormWarmthSec),
      regenSec: Math.round(this.regenSec),
      day: this.day,
      dayTime: Math.round(this.dayTime * 10) / 10,
      score: this.score,
      coins: this.coins,
      rodLevel: this.rodLevel,
      registeredItems: Array.from(this.registeredItems),
      dailyQuestDay: this.dailyQuestDay,
      dailyQuestResetKey: this.dailyQuestResetKey,
      dailyQuests: this.dailyQuests.map((q) => ({ ...q })),
      exp: this.exp,
      level: this.level,
      heatwave: this.heatwave,
      fallWinds: this.fallWinds,
      benchUnlocked: this.benchUnlocked,
      workbenchUnlocked: this.workbenchUnlocked,
      bridgeRepaired: this.bridgeRepaired,
      northBridgeRepaired: this.northBridgeRepaired,
      houseBuilt: this.houseBuilt,
      zone: this.currentZone,
      selectedIndex: this.selectedIndex,
      hotbar: this.hotbar.map((s) => (s ? { ...s } : null)),
      inventory: this.inventory.map((s) => (s ? { ...s } : null)),
      equipment: {
        head: this.equipment.head ? { ...this.equipment.head } : null,
        body: this.equipment.body ? { ...this.equipment.body } : null,
        bottom: this.equipment.bottom ? { ...this.equipment.bottom } : null,
        shoes: this.equipment.shoes ? { ...this.equipment.shoes } : null,
        extra: this.equipment.extra ? { ...this.equipment.extra } : null,
      },
      props: this.savedMainProps ?? [],
      farms: this.savedMainFarms ?? [],
      structures: this.savedMainStructures ?? [],
      houseStructures: this.savedHouseStructures,
      northLoaded: this.northLoaded,
      northProps: this.savedNorthProps ?? undefined,
      northStructures: this.savedNorthStructures ?? undefined,
      southLoaded: this.southLoaded,
      southProps: this.savedSouthProps ?? undefined,
      southStructures: this.savedSouthStructures ?? undefined,
      glitterLoaded: this.glitterLoaded,
      glitterProps: this.savedGlitterProps ?? undefined,
      glitterStructures: this.savedGlitterStructures ?? undefined,
      eastLoaded: this.eastLoaded,
      eastProps: this.savedEastProps ?? undefined,
      eastStructures: this.savedEastStructures ?? undefined,
      ownedEmblems: { ...this.ownedEmblems },
      ownedEmblemOrder: [...this.ownedEmblemOrder],
      equippedEmblems: [...this.equippedEmblems],
      fadeCoinsGranted: this.fadeCoinsGranted,
    };
    writeSavedGame(data);
  }

  private handleDevMasterToggle(): void {
    this.devFlags.unlocked = !this.devFlags.unlocked;
    if (!this.devFlags.unlocked) {
      this.timeSpeedActive = false;
    }
    writeDevFlags(this.devFlags);
    this.ui.syncDevControls(this.devFlags);
    if (this.devFlags.unlocked && this.tutorialStep) {
      this.completeTutorial(true);
    }
    if (this.isGodModeActive()) {
      this.hp = this.maxHp;
      this.hunger = 100;
      this.thirst = 100;
      this.lantern = 100;
    }
    if (this.isInfiniteFadeCoinsActive()) {
      this.ensureInfiniteFadeCoinSlot();
    }
    if (this.ui.isCraftOpen()) {
      this.ui.renderCrafting(
        this.getItemCounts(),
        this.activeCraftStation,
        this.isFreeCraftingActive(),
        this.houseBuilt,
      );
    }
    if (this.ui.isCookOpen()) {
      this.ui.renderCooking(this.getItemCounts(), this.hasPan(), this.isFreeCraftingActive());
    }
    this.ui.showDevToast(
      this.devFlags.unlocked ? 'Developer Settings Active!' : 'Developer Settings Disabled',
      2400,
    );
    this.devLog(`Developer Mode toggled ${this.devFlags.unlocked ? 'ON' : 'OFF'}`);
    this.syncHudAndHandle();
  }

  private isGodModeActive(): boolean {
    return this.devFlags.unlocked && this.devFlags.godMode;
  }

  private isFlyActive(): boolean {
    return this.devFlags.unlocked && this.devFlags.fly;
  }

  private isIgnoredByMonstersActive(): boolean {
    return this.devFlags.unlocked && this.devFlags.ignoredByMonsters;
  }

  private isFreeCraftingActive(): boolean {
    return this.devFlags.unlocked && this.devFlags.freeCrafting;
  }

  private isInfiniteFadeCoinsActive(): boolean {
    return this.devFlags.unlocked && this.devFlags.infiniteFadeCoins;
  }

  private isTimeSpeedEnabled(): boolean {
    return this.devFlags.unlocked && this.devFlags.timeSpeed;
  }

  private isTimeSpeed3xActive(): boolean {
    return this.isTimeSpeedEnabled() && this.timeSpeedActive;
  }

  private isAlwaysDayActive(): boolean {
    return this.devFlags.unlocked && this.devFlags.alwaysDay;
  }

  private handleToggleTimeSpeed(): void {
    if (!this.isTimeSpeedEnabled() || this.screenState !== 'playing') return;
    this.timeSpeedActive = !this.timeSpeedActive;
    sound.play('ui', this.timeSpeedActive ? 1.25 : 0.9, 0.5);
    this.devLog(`Time Speed toggled ${this.timeSpeedActive ? '3X' : '1X'}`);
    this.syncHudAndHandle();
  }

  private ensureInfiniteFadeCoinSlot(): void {
    if (!this.isInfiniteFadeCoinsActive()) return;
    const slotIdx = 7; // Slot 8 (0-indexed 7)
    if (this.hotbar.length <= slotIdx) return;
    const existing = this.hotbar[slotIdx];
    if (existing && existing.itemId === 'fade_coin') {
      if (existing.count < 1) existing.count = 1;
      return;
    }
    if (existing) {
      // Relocate existing item to an open hotbar/inventory slot if available so nothing is lost
      const freeHb = this.hotbar.findIndex((s, i) => i !== slotIdx && s === null);
      if (freeHb >= 0) {
        this.hotbar[freeHb] = existing;
      } else {
        const freeInv = this.inventory.findIndex((s) => s === null);
        if (freeInv >= 0) {
          this.inventory[freeInv] = existing;
        }
      }
    }
    this.hotbar[slotIdx] = { itemId: 'fade_coin', count: 1 };
  }

  private handleDevToggle(
    flag:
      | 'godMode'
      | 'ignoredByMonsters'
      | 'fly'
      | 'freeCrafting'
      | 'infiniteFadeCoins'
      | 'timeSpeed'
      | 'alwaysDay'
      | 'loggingEnabled',
  ): void {
    if (!this.devFlags.unlocked) return;
    this.devFlags[flag] = !this.devFlags[flag];
    if (flag === 'timeSpeed' && !this.devFlags.timeSpeed) {
      this.timeSpeedActive = false;
    }
    writeDevFlags(this.devFlags);
    this.ui.syncDevControls(this.devFlags);
    if (flag === 'godMode' && this.devFlags.godMode) {
      this.hp = this.maxHp;
      this.hunger = 100;
      this.thirst = 100;
      this.lantern = 100;
    }
    if (flag === 'alwaysDay' && this.devFlags.alwaysDay) {
      // Immediately snap to bright daylight & clear night state
      this.dayTime = DAY_LENGTH_SEC * 0.25;
      this.nightOverlay?.setAlpha(0);
      this.updateLamppostStates(false);
      sound.setBgm('bgm_day');
      for (let i = this.monsters.length - 1; i >= 0; i--) {
        const m = this.monsters[i];
        if (m.kind === 'bat' && !m.dying) {
          m.sprite.destroy();
          m.shadow?.destroy();
          m.glow?.destroy();
          this.monsters.splice(i, 1);
        }
      }
    }
    if (flag === 'infiniteFadeCoins' && this.devFlags.infiniteFadeCoins) {
      this.ensureInfiniteFadeCoinSlot();
    }
    if (flag === 'freeCrafting') {
      if (this.ui.isCraftOpen()) {
        this.ui.renderCrafting(
          this.getItemCounts(),
          this.activeCraftStation,
          this.isFreeCraftingActive(),
          this.houseBuilt,
        );
      }
      if (this.ui.isCookOpen()) {
        this.ui.renderCooking(this.getItemCounts(), this.hasPan(), this.isFreeCraftingActive());
      }
    }
    if (flag !== 'loggingEnabled' || this.devFlags.loggingEnabled) {
      this.devLog(`Dev flag "${flag}" set to ${this.devFlags[flag]}`);
    }
    this.syncHudAndHandle();
  }

  private isModalOpen(): boolean {
    return this.ui.isAnyModalOpen() || this.collectionsBook.isOpen();
  }

  // --- Collections Index (Pixel-Art Book) ---
  private isCollectibleBookItem(id: ItemId): boolean {
    return id !== 'magic_wand' && id !== 'lantern';
  }

  private hasAnyRegisterableItem(): boolean {
    const counts = this.getItemCounts();
    for (const id of Object.keys(ITEMS) as ItemId[]) {
      if (!this.isCollectibleBookItem(id)) continue;
      if (!this.registeredItems.has(id) && (counts[id] ?? 0) > 0) return true;
    }
    return false;
  }

  private toggleCollectionsBook(force?: boolean): void {
    const next = force !== undefined ? force : !this.collectionsBook.isOpen();
    if (next) {
      this.ui.setCraftOpen(false);
      this.ui.setCookOpen(false);
      this.ui.setInventoryOpen(false);
      this.ui.setChestOpen(false);
      this.ui.setGravestoneOpen(false);
      this.ui.setFishShopOpen(false);
      this.ui.setTravelerTradeOpen(false);
      this.collectionsBook.setOpen(true, this.registeredItems, this.getItemCounts());
      setTouchControls(null);
    } else {
      this.collectionsBook.setOpen(false);
      if (this.screenState === 'playing' && !this.isModalOpen()) {
        this.enableGameplayTouchControls();
      }
    }
    this.syncHudAndHandle();
  }

  private registerCollectionItem(itemId: ItemId): boolean {
    if (!this.isCollectibleBookItem(itemId) || this.registeredItems.has(itemId)) return false;
    const counts = this.getItemCounts();
    if ((counts[itemId] ?? 0) < 1) {
      this.ui.showToast('I need to have one on me first!');
      return false;
    }
    this.consumeItem(itemId, 1);
    this.registeredItems.add(itemId);
    writeRegisteredCollections(Array.from(this.registeredItems));

    const def = ITEMS[itemId];
    const rarity: ItemRarity = def.rarity ?? 'common';
    const expGain = COLLECTION_RARITY_EXP[rarity];
    this.gainExp(expGain);
    this.score += expGain * 2;
    this.ui.showToast(`Logged ${def.name} in my book!`, 2400);
    this.collectionsBook.setState(this.registeredItems, this.getItemCounts());
    this.saveGameNow();
    this.syncHudAndHandle();
    return true;
  }

  private registerAllCollectionItems(): number {
    const counts = this.getItemCounts();
    let count = 0;
    let totalExp = 0;
    for (const id of Object.keys(ITEMS) as ItemId[]) {
      if (!this.isCollectibleBookItem(id) || this.registeredItems.has(id)) continue;
      if ((counts[id] ?? 0) < 1) continue;
      this.consumeItem(id, 1);
      this.registeredItems.add(id);
      const rarity: ItemRarity = ITEMS[id].rarity ?? 'common';
      totalExp += COLLECTION_RARITY_EXP[rarity];
      count++;
    }
    if (count > 0) {
      writeRegisteredCollections(Array.from(this.registeredItems));
      this.gainExp(totalExp);
      this.score += totalExp * 2;
      this.ui.showToast(`Logged ${count} new ${count === 1 ? 'find' : 'finds'} in my book!`, 2600);
      this.collectionsBook.setState(this.registeredItems, this.getItemCounts());
      this.saveGameNow();
      this.syncHudAndHandle();
    } else {
      this.ui.showToast('Nothing new to log right now.', 2200);
    }
    return count;
  }

  // --- Fishing Hut Shop (Sell Fish & Upgrade Rod) ---
  private isNearFishingShopCounter(): boolean {
    if (this.currentZone !== 'fishing_hut') return false;
    const curTx = Math.floor(this.px / TILE_SIZE);
    const curTy = Math.floor(this.py / TILE_SIZE);
    return curTx >= 3 && curTx <= 7 && curTy >= 4 && curTy <= 6;
  }

  private openFishShopModal(): void {
    sound.play('ui', 1.05);
    this.ui.renderFishShop(this.getItemCounts(), this.coins, this.rodLevel);
    this.ui.setFishShopOpen(true);
    setTouchControls(null);
  }

  private closeFishShopModal(): void {
    this.ui.setFishShopOpen(false);
    if (this.screenState === 'playing') this.enableGameplayTouchControls();
    this.syncHudAndHandle();
  }

  private sellFish(fishId: ItemId, sellAllOfSpecies: boolean): void {
    const species = FISH_SPECIES.find((f) => f.itemId === fishId);
    if (!species) return;
    const owned = this.getItemCounts()[fishId] ?? 0;
    if (owned <= 0) return;
    const qty = sellAllOfSpecies ? owned : 1;
    this.consumeItem(fishId, qty);
    const earned = qty * species.sellPrice;
    this.coins += earned;
    this.score += earned;
    sound.play('craft', 1.2, 0.55);
    this.spawnFloatingText(this.px, this.py - 18, `+${earned} G!`, '#ffe066');
    this.ui.showToast(`Nice! Sold ${qty}x ${species.name} for ${earned} G!`, 2400);
    this.ui.renderFishShop(this.getItemCounts(), this.coins, this.rodLevel);
    this.saveGameNow();
    this.syncHudAndHandle();
  }

  private sellAllFish(): void {
    const counts = this.getItemCounts();
    let totalEarned = 0;
    let totalSold = 0;
    for (const species of FISH_SPECIES) {
      const owned = counts[species.itemId] ?? 0;
      if (owned > 0) {
        this.consumeItem(species.itemId, owned);
        totalEarned += owned * species.sellPrice;
        totalSold += owned;
      }
    }
    if (totalSold <= 0) return;
    this.coins += totalEarned;
    this.score += totalEarned;
    sound.play('craft', 1.25, 0.65);
    this.spawnFloatingText(this.px, this.py - 18, `+${totalEarned} G!`, '#ffe066');
    this.ui.showToast(`Awesome! Got ${totalEarned} G for my catch!`, 2600);
    this.ui.renderFishShop(this.getItemCounts(), this.coins, this.rodLevel);
    this.saveGameNow();
    this.syncHudAndHandle();
  }

  private upgradeFishingRod(): void {
    const nextTier = FISHING_ROD_TIERS.find((t) => t.level === this.rodLevel + 1);
    if (!nextTier) return;
    if (this.coins < nextTier.cost) {
      this.ui.showToast(`Hmm, I need ${nextTier.cost} G for that rod.`);
      return;
    }
    this.coins -= nextTier.cost;
    this.rodLevel = nextTier.level;
    this.score += 150;
    sound.play('craft', 1.12, 0.7);
    this.spawnParticles(this.px, this.py - 8, 0xffe066, 14);
    this.spawnFloatingText(this.px, this.py - 20, `${nextTier.name.toUpperCase()}!`, '#ffe066');
    this.ui.showToast(`Whoa, a ${nextTier.name}! Can't wait to try it!`, 2800);
    this.ui.renderFishShop(this.getItemCounts(), this.coins, this.rodLevel);
    this.saveGameNow();
    this.syncHudAndHandle();
  }

  private getActiveRodTier() {
    return FISHING_ROD_TIERS.find((t) => t.level === this.rodLevel) ?? FISHING_ROD_TIERS[0];
  }

  private selectSlot(idx: number): void {
    if (idx < 0 || idx >= HOTBAR_SIZE) return;
    this.selectedIndex = idx;
    this.syncHudAndHandle();
    this.ui.flashSlotNameTag(3000);
  }

  private hasAttachedTorch(): boolean {
    return Boolean(this.equipment.extra?.itemId === 'backpack' && this.equipment.extra.torchAttached);
  }

  private hasLampOnHotbar(): boolean {
    return this.hotbar.some((s) => s?.itemId === 'lantern');
  }

  private ensureDailyQuestsForDay(forceRegen = false, notifyIfChanged = false): void {
    const currentWibKey = getDailyQuestWibKey();
    const prevKey = this.dailyQuestResetKey || loadDailyQuestResetKey() || '';

    if (!forceRegen) {
      if (this.dailyQuestResetKey === currentWibKey && this.dailyQuests.length > 0) {
        return;
      }
      const stored = loadStoredDailyQuests();
      if (stored && stored.resetKey === currentWibKey && stored.quests.length > 0) {
        this.dailyQuestResetKey = currentWibKey;
        this.dailyQuests = stored.quests.map((q) => ({ ...q }));
        writeDailyQuestResetKey(currentWibKey);
        return;
      }
    }

    this.dailyQuestResetKey = currentWibKey;
    this.dailyQuestDay = this.day;
    const pool: Array<Omit<DailyQuest, 'id' | 'progress' | 'claimed'>> = [
      {
        kind: 'chop_wood',
        title: 'Timber Gatherer',
        desc: 'Chop trees or logs to collect 3 Wood.',
        iconItemId: 'wood',
        target: 3,
        rewardCoins: 15,
        rewardExp: 15,
      },
      {
        kind: 'mine_stone',
        title: 'Pebble Miner',
        desc: 'Mine rocks or boulders to collect 2 Stone.',
        iconItemId: 'stone',
        target: 2,
        rewardCoins: 15,
        rewardExp: 15,
      },
      {
        kind: 'catch_fish',
        title: 'River Angler',
        desc: 'Catch 1 fresh Fish from any river or sea.',
        iconItemId: 'fish_bluefin',
        target: 1,
        rewardCoins: 20,
        rewardExp: 20,
      },
      {
        kind: 'defeat_slime',
        title: 'Slime Bouncer',
        desc: 'Defeat 2 bouncy Slimes in the wilds.',
        iconItemId: 'slime_ball',
        target: 2,
        rewardCoins: 20,
        rewardExp: 20,
      },
      {
        kind: 'defeat_bat',
        title: 'Night Watch',
        desc: 'Defeat 1 Night Bat after dusk.',
        iconItemId: 'bat_wing',
        target: 1,
        rewardCoins: 25,
        rewardExp: 25,
      },
      {
        kind: 'craft_item',
        title: 'Handy Crafter',
        desc: 'Craft any 1 item by hand or at a Bench.',
        iconItemId: 'bench',
        target: 1,
        rewardCoins: 15,
        rewardExp: 15,
      },
      {
        kind: 'harvest_crop',
        title: 'Cozy Gardener',
        desc: 'Harvest 2 ripe crops from your farm.',
        iconItemId: 'carrot',
        target: 2,
        rewardCoins: 18,
        rewardExp: 18,
      },
    ];
    // Shuffle with Fisher-Yates and pick 3 distinct daily quests
    const shuffled = [...pool];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    this.dailyQuests = shuffled.slice(0, 3).map((tpl, idx) => ({
      ...tpl,
      id: `wib_${currentWibKey}_q${idx}_${tpl.kind}`,
      progress: 0,
      claimed: false,
    }));
    writeDailyQuestResetKey(currentWibKey);
    writeStoredDailyQuests(currentWibKey, this.dailyQuests);

    if (notifyIfChanged && prevKey && prevKey !== currentWibKey) {
      this.ui.showToast('Ooh, new quests on the board today!', 2800);
      if (this.ui.isBulletinOpen()) {
        this.ui.renderBulletinQuests(this.day, this.dailyQuests);
      }
    }
  }

  private advanceDailyQuest(kind: DailyQuestKind, amount = 1): void {
    if (amount <= 0) return;
    this.ensureDailyQuestsForDay();
    let newlyCompleted = false;
    let changed = false;
    for (const q of this.dailyQuests) {
      if (q.kind !== kind || q.claimed || q.progress >= q.target) continue;
      q.progress = Math.min(q.target, q.progress + amount);
      changed = true;
      if (q.progress >= q.target) {
        newlyCompleted = true;
      }
    }
    if (changed && this.dailyQuestResetKey) {
      writeStoredDailyQuests(this.dailyQuestResetKey, this.dailyQuests);
    }
    if (newlyCompleted) {
      sound.play('craft', 1.15, 0.5);
      this.ui.showToast('Quest done! I should check the bulletin board.', 2800);
    }
    if (changed && this.ui.isBulletinOpen()) {
      this.ui.renderBulletinQuests(this.day, this.dailyQuests);
    }
  }

  private openBulletinModal(): void {
    this.ensureDailyQuestsForDay(false, true);
    sound.play('ui');
    this.ui.renderBulletinQuests(this.day, this.dailyQuests);
    this.ui.setBulletinOpen(true);
    setTouchControls(null);
  }

  private closeBulletinModal(): void {
    this.ui.setBulletinOpen(false);
    this.enableGameplayTouchControls();
  }

  private claimDailyQuest(questId: string): void {
    const q = this.dailyQuests.find((item) => item.id === questId);
    if (!q || q.claimed || q.progress < q.target) return;
    q.claimed = true;
    this.coins += q.rewardCoins;
    this.score += q.rewardCoins * 2;
    this.gainExp(q.rewardExp);
    this.addItem('fade_coin', 1);
    sound.play('craft', 1.2, 0.65);
    this.spawnParticles(this.px, this.py - 8, 0xffe478, 12);
    this.ui.showToast(`Sweet! Got ${q.rewardCoins} G and a Fade Coin!`, 2600);
    if (this.dailyQuestResetKey) {
      writeStoredDailyQuests(this.dailyQuestResetKey, this.dailyQuests);
    }
    this.ui.renderBulletinQuests(this.day, this.dailyQuests);
    this.saveGameNow();
    this.syncHudAndHandle();
  }

  private hasEmblem(id: EmblemId): boolean {
    return this.equippedEmblems.includes(id);
  }

  private openEmblems(): void {
    this.ui.renderEmblems(this.ownedEmblems, this.equippedEmblems, this.ownedEmblemOrder);
    this.ui.setEmblemsOpen(true);
    setTouchControls(null);
  }

  private closeEmblems(): void {
    this.ui.setEmblemsOpen(false);
    if (!this.ui.isInventoryOpen()) {
      this.enableGameplayTouchControls();
    }
  }

  private equipEmblem(id: EmblemId): void {
    const owned = this.ownedEmblems[id] ?? 0;
    if (owned <= 0) return;
    if (this.equippedEmblems.includes(id)) {
      return;
    }
    const emptyIdx = this.equippedEmblems.findIndex((s) => s === null);
    if (emptyIdx === -1) {
      return;
    }
    this.equippedEmblems[emptyIdx] = id;
    this.ownedEmblems[id] = owned - 1;
    if ((this.ownedEmblems[id] ?? 0) <= 0) {
      delete this.ownedEmblems[id];
      this.ownedEmblemOrder = this.ownedEmblemOrder.filter((eid) => eid !== id);
    }
    this.ui.renderEmblems(this.ownedEmblems, this.equippedEmblems, this.ownedEmblemOrder);
    this.saveGameNow();
    this.syncHudAndHandle();
  }

  private destroyEquippedEmblem(slotIndex: number): void {
    if (slotIndex < 0 || slotIndex >= MAX_EQUIPPED_EMBLEMS) return;
    const prev = this.equippedEmblems[slotIndex];
    if (!prev) return;
    this.equippedEmblems[slotIndex] = null;
    this.ui.renderEmblems(this.ownedEmblems, this.equippedEmblems, this.ownedEmblemOrder);
    this.saveGameNow();
    this.syncHudAndHandle();
  }

  private dismissGachaReveal(): void {
    this.ui.hideGachaReveal();
    this.glitterTossBusy = false;
  }

  private rollRandomEmblem(): EmblemId {
    const rarities: EmblemRarity[] = ['common', 'rare', 'epic', 'legendary'];
    const totalWeight = rarities.reduce((sum, r) => sum + EMBLEM_RARITY_META[r].weight, 0);
    let roll = Math.random() * totalWeight;
    let chosenRarity: EmblemRarity = 'common';
    for (const r of rarities) {
      roll -= EMBLEM_RARITY_META[r].weight;
      if (roll <= 0) {
        chosenRarity = r;
        break;
      }
    }
    const pool = EMBLEM_LIST.filter((e) => e.rarity === chosenRarity);
    const pick = pool[Math.floor(Math.random() * pool.length)] ?? EMBLEM_LIST[0];
    return pick.id;
  }

  private isNearGlitterPond(): boolean {
    if (this.currentZone !== 'glitter' || this.inBoat) return false;
    const ptx = this.px / TILE_SIZE;
    const pty = this.py / TILE_SIZE;
    for (let ty = GLITTER_POND_BOUNDS.minY; ty <= GLITTER_POND_BOUNDS.maxY; ty++) {
      for (let tx = GLITTER_POND_BOUNDS.minX; tx <= GLITTER_POND_BOUNDS.maxX; tx++) {
        if (!isGlitterPondTile(tx, ty)) continue;
        if (Math.hypot(ptx - (tx + 0.5), pty - (ty + 0.5)) <= 2.2) {
          return true;
        }
      }
    }
    return false;
  }

  private tryTossFadeCoin(): void {
    if (this.glitterTossBusy) return;
    const slot = this.hotbar[this.selectedIndex];
    if (!slot || slot.itemId !== 'fade_coin' || slot.count <= 0) {
      this.ui.showToast('No Fade Coins left...', 1800);
      return;
    }
    if (!this.isNearGlitterPond()) {
      this.ui.showToast('I should toss this into Glitter Pond.', 2000);
      return;
    }

    // Consume 1 Fade Coin (unless Infinite Fade Coins dev mode is enabled) and lock interaction during toss + reveal
    if (!this.isInfiniteFadeCoinsActive()) {
      this.consumeItem('fade_coin', 1);
    } else {
      this.ensureInfiniteFadeCoinSlot();
    }
    this.glitterTossBusy = true;
    this.swingCooldown = 0.4;
    this.syncHudAndHandle();

    const startX = this.px;
    const startY = this.py - 8;
    const targetX = GLITTER_POND_BOUNDS.centerTx * TILE_SIZE;
    const targetY = GLITTER_POND_BOUNDS.centerTy * TILE_SIZE;

    // Face toward the pond center
    this.facing = this.vectorToDirection(targetX - this.px, targetY - this.py, this.facing);
    this.setPlayerIdleFrame();
    sound.play('ui', 1.25, 0.55);

    const coinSpr = this.add
      .image(startX, startY, 'icon_fade_coin')
      .setOrigin(0.5, 0.5)
      .setScale(0.75)
      .setDepth(960);

    const arcPeak = 28;
    const progress = { t: 0 };
    this.tweens.add({
      targets: progress,
      t: 1,
      duration: 520,
      ease: 'Linear',
      onUpdate: () => {
        const t = progress.t;
        const cx = Phaser.Math.Linear(startX, targetX, t);
        const cy = Phaser.Math.Linear(startY, targetY, t) - Math.sin(t * Math.PI) * arcPeak;
        coinSpr.setPosition(cx, cy);
        coinSpr.setScale(0.75 - Math.abs(t - 0.5) * 0.2, 0.75 * Math.max(0.25, Math.abs(Math.cos(t * Math.PI * 3))));
      },
      onComplete: () => {
        coinSpr.destroy();
        sound.play('splash', 1.05, 0.65);

        // Roll weighted Emblem reward and add to player's Emblem bag (newest first!)
        const emblemId = this.rollRandomEmblem();
        const def = EMBLEMS[emblemId];
        const meta = EMBLEM_RARITY_META[def.rarity];
        this.ownedEmblems[emblemId] = (this.ownedEmblems[emblemId] ?? 0) + 1;
        this.ownedEmblemOrder = [emblemId, ...this.ownedEmblemOrder.filter((id) => id !== emblemId)];

        // Animated water splash ripple at pond center
        const ripple = this.add
          .image(targetX, targetY, 'water_ripple_0')
          .setOrigin(0.5, 0.5)
          .setScale(0.7)
          .setDepth(4);
        this.time.delayedCall(120, () => {
          if (ripple.active) ripple.setTexture('water_ripple_1').setScale(1.1);
        });
        this.time.delayedCall(250, () => {
          if (ripple.active) ripple.setTexture('water_ripple_2').setScale(1.45).setAlpha(0.65);
        });
        this.tweens.add({
          targets: ripple,
          alpha: 0,
          duration: 420,
          onComplete: () => ripple.destroy(),
        });

        // Glitter burst particles (white, pale-gold, cyan, and rarity color)
        this.spawnParticles(targetX, targetY, 0xffffff, 8);
        this.spawnParticles(targetX, targetY, 0xfff3b0, 6);
        this.spawnParticles(targetX, targetY, meta.glow, 10);

        this.saveGameNow();
        this.syncHudAndHandle();

        this.time.delayedCall(340, () => {
          sound.play('craft', def.rarity === 'legendary' ? 1.35 : def.rarity === 'epic' ? 1.25 : 1.12, 0.7);
          this.ui.showGachaReveal(emblemId, 3800);
        });
      },
    });
  }

  private updateGlitterPondEffects(dt: number): void {
    if (this.currentZone !== 'glitter') return;

    // 1. Subtle slow water shimmer/ripple pulse
    for (const r of this.glitterRipples) {
      if (!r.sprite.active) continue;
      r.phase = (r.phase + dt * r.speed) % 3;
      const frameIdx = Math.floor(r.phase) % 3;
      r.sprite.setTexture(`water_ripple_${frameIdx}`);
      const frac = r.phase - Math.floor(r.phase);
      r.sprite.setAlpha(0.2 + Math.sin(frac * Math.PI) * 0.35);
      r.sprite.setScale(0.75 + (r.phase / 3) * 0.45);
    }

    // 2. Smooth, single-batch animated pixel glitter sparkles twinkling across the pond surface
    if (this.glitterSparkleGfx && this.glitterSparkleGfx.active) {
      this.glitterSparkleGfx.clear();
      for (const sp of this.glitterSparkles) {
        sp.phase += dt * sp.speed;
        if (sp.phase >= Math.PI * 2) {
          sp.phase -= Math.PI * 2;
          const nextPt = this.pickRandomGlitterPondPoint();
          sp.x = nextPt.x;
          sp.y = nextPt.y;
        }
        const wave = Math.sin(sp.phase);
        if (wave <= 0.04) continue;
        const alpha = Math.min(1, wave * 1.05);
        const sx = Math.round(sp.x);
        const sy = Math.round(sp.y);

        if (sp.style === 'star' && wave > 0.72) {
          // Bright 5x5 4-point diamond starburst with crisp white core
          this.glitterSparkleGfx.fillStyle(sp.color, alpha * 0.78);
          this.glitterSparkleGfx.fillRect(sx - 2, sy, 5, 1);
          this.glitterSparkleGfx.fillRect(sx, sy - 2, 1, 5);
          this.glitterSparkleGfx.fillStyle(0xffffff, alpha);
          this.glitterSparkleGfx.fillRect(sx - 1, sy, 3, 1);
          this.glitterSparkleGfx.fillRect(sx, sy - 1, 1, 3);
        } else if ((sp.style === 'star' || sp.style === 'cross') && wave > 0.42) {
          // Crisp 3x3 cross sparkle
          this.glitterSparkleGfx.fillStyle(sp.color, alpha * 0.85);
          this.glitterSparkleGfx.fillRect(sx - 1, sy, 3, 1);
          this.glitterSparkleGfx.fillRect(sx, sy - 1, 1, 3);
          this.glitterSparkleGfx.fillStyle(0xffffff, alpha);
          this.glitterSparkleGfx.fillRect(sx, sy, 1, 1);
        } else if (sp.style === 'glint' && wave > 0.5) {
          // Horizontal water shimmer glint
          this.glitterSparkleGfx.fillStyle(sp.color, alpha * 0.9);
          this.glitterSparkleGfx.fillRect(sx, sy, 2, 1);
        } else {
          // Subtle emerging/fading glitter pixel
          this.glitterSparkleGfx.fillStyle(sp.color, alpha * 0.85);
          this.glitterSparkleGfx.fillRect(sx, sy, sp.size, sp.size);
        }
      }
    }

    // 3. Floating "Glitter Pond" world prompt — visible for 5s on approach, then hidden until player leaves and returns
    if (this.glitterPromptText && this.glitterPromptText.active) {
      const near = this.isNearGlitterPond();
      if (near && !this.glitterPromptWasNear) {
        this.glitterPromptTimer = 5.0;
      } else if (!near) {
        this.glitterPromptTimer = 0;
      }
      this.glitterPromptWasNear = near;

      if (near && this.glitterPromptTimer > 0) {
        this.glitterPromptTimer = Math.max(0, this.glitterPromptTimer - dt);
        const show = this.glitterPromptTimer > 0;
        this.glitterPromptText.setVisible(show);
        if (show) {
          this.glitterPromptPhase += dt * 3.0;
          const baseY = ((GLITTER_POND_BOUNDS.minY + GLITTER_POND_BOUNDS.maxY + 1) * 0.5) * TILE_SIZE;
          this.glitterPromptText.setY(baseY + Math.sin(this.glitterPromptPhase) * 1.8);
        }
      } else {
        this.glitterPromptText.setVisible(false);
      }
    }

    // 4. Gentle periodic Glitter chime SFX when player is near Glitter Pond (respects SFX toggle/volume)
    if (this.screenState === 'playing' && sound.isSfxEnabled()) {
      const pondCx = GLITTER_POND_BOUNDS.centerTx * TILE_SIZE;
      const pondCy = GLITTER_POND_BOUNDS.centerTy * TILE_SIZE;
      const dist = Math.hypot(this.px - pondCx, this.py - pondCy);
      if (dist <= 120) {
        this.glitterSfxTimer -= dt;
        if (this.glitterSfxTimer <= 0) {
          const proximity = Math.max(0.2, 1 - dist / 128);
          sound.playGlitterChime(proximity);
          this.glitterSfxTimer = Phaser.Math.FloatBetween(1.6, 3.1);
        }
      } else {
        this.glitterSfxTimer = Math.min(this.glitterSfxTimer, 0.45);
      }
    }
  }

  private hasPan(): boolean {
    return (
      this.inventory.some((s) => s?.itemId === 'pan') ||
      this.hotbar.some((s) => s?.itemId === 'pan')
    );
  }

  private getExpForNextLevel(level: number): number {
    return 20 + (level - 1) * 15;
  }

  private gainExp(amount: number, wx?: number, wy?: number): void {
    if (amount <= 0) return;
    const boosted = this.hasEmblem('golden_fortune') ? Math.round(amount * 1.5) : amount;
    this.exp += boosted;
    this.spawnFloatingText(wx ?? this.px, wy ?? this.py - 24, `+${amount} EXP`, '#a8f582');
    let leveledUp = false;
    while (this.exp >= this.getExpForNextLevel(this.level)) {
      this.exp -= this.getExpForNextLevel(this.level);
      this.level += 1;
      this.hp = Math.min(this.maxHp, this.hp + 20);
      leveledUp = true;
    }
    if (leveledUp) {
      sound.play('craft', 1.25);
      this.spawnParticles(this.px, this.py - 8, 0xa8f582, 14);
      this.spawnFloatingText(this.px, this.py - 22, `LEVEL UP! LV ${this.level}`, '#ffe985');
      this.ui.showToast(`Whoa, I feel stronger! Level ${this.level}!`, 2800);
    }
    this.syncHudAndHandle();
  }

  private syncBackpackCapacity(): void {
    const target = this.equipment.extra?.itemId === 'backpack' ? BACKPACK_INV_SIZE : BASE_INV_SIZE;
    if (this.inventory.length < target) {
      while (this.inventory.length < target) this.inventory.push(null);
    } else if (this.inventory.length > target) {
      this.inventory.length = target;
    }
  }

  private toggleCraft(open: boolean, station: CraftStation = 'hand'): void {
    if (open) {
      this.activeCraftStation = station;
      this.ui.renderCrafting(
        this.getItemCounts(),
        this.activeCraftStation,
        this.isFreeCraftingActive(),
        this.houseBuilt,
      );
      this.ui.setCraftOpen(true);
      setTouchControls(null);
    } else {
      this.ui.setCraftOpen(false);
      if (this.screenState === 'playing') this.enableGameplayTouchControls();
    }
  }

  private openCookModal(): void {
    this.ui.renderCooking(this.getItemCounts(), this.hasPan(), this.isFreeCraftingActive());
    this.ui.setCookOpen(true);
    setTouchControls(null);
    sound.play('ui');
  }

  private closeCook(): void {
    this.ui.setCookOpen(false);
    if (this.screenState === 'playing') this.enableGameplayTouchControls();
  }

  private toggleInventory(open: boolean): void {
    if (open) {
      this.syncBackpackCapacity();
      this.ui.renderInventoryAndEquip(
        this.inventory,
        this.equipment,
        this.hasAttachedTorch(),
        this.level,
        this.exp,
        this.getExpForNextLevel(this.level),
      );
      this.ui.setInventoryOpen(true);
      setTouchControls(null);
    } else {
      this.ui.setInventoryOpen(false);
      if (this.screenState === 'playing') this.enableGameplayTouchControls();
    }
  }

  private closeCaveModal(): void {
    this.ui.setCaveOpen(false);
    if (this.screenState === 'playing') this.enableGameplayTouchControls();
  }

  private getItemCounts(): Partial<Record<ItemId, number>> {
    const counts: Partial<Record<ItemId, number>> = {};
    for (const slot of [...this.hotbar, ...this.inventory]) {
      if (slot) {
        counts[slot.itemId] = (counts[slot.itemId] ?? 0) + slot.count;
      }
    }
    return counts;
  }

  private addItem(itemId: ItemId, amount = 1): boolean {
    if (amount <= 0) return true;
    const def = ITEMS[itemId];
    const stackable = def.category !== 'tool' && def.category !== 'equipment';

    if (!stackable) {
      let freeSlots = 0;
      for (let i = 0; i < HOTBAR_SIZE; i++) if (!this.hotbar[i]) freeSlots++;
      for (let i = 0; i < this.inventory.length; i++) if (!this.inventory[i]) freeSlots++;
      if (freeSlots < amount) {
        this.ui.showToast('My bag is full...');
        return false;
      }
      let rem = amount;
      for (let i = 0; i < HOTBAR_SIZE && rem > 0; i++) {
        if (!this.hotbar[i]) {
          this.hotbar[i] = { itemId, count: 1 };
          rem--;
        }
      }
      for (let i = 0; i < this.inventory.length && rem > 0; i++) {
        if (!this.inventory[i]) {
          this.inventory[i] = { itemId, count: 1 };
          rem--;
        }
      }
      return true;
    }

    // Check total available capacity across existing stacks (< MAX_ITEM_STACK) and empty slots
    let capacity = 0;
    for (let i = 0; i < HOTBAR_SIZE; i++) {
      const slot = this.hotbar[i];
      if (!slot) capacity += MAX_ITEM_STACK;
      else if (slot.itemId === itemId && slot.count < MAX_ITEM_STACK) {
        capacity += MAX_ITEM_STACK - slot.count;
      }
    }
    for (let i = 0; i < this.inventory.length; i++) {
      const slot = this.inventory[i];
      if (!slot) capacity += MAX_ITEM_STACK;
      else if (slot.itemId === itemId && slot.count < MAX_ITEM_STACK) {
        capacity += MAX_ITEM_STACK - slot.count;
      }
    }
    if (capacity < amount) {
      this.ui.showToast('My bag is full...');
      return false;
    }

    let rem = amount;
    // 1. Fill existing stacks in hotbar then inventory up to MAX_ITEM_STACK
    for (const list of [this.hotbar, this.inventory]) {
      for (let i = 0; i < list.length && rem > 0; i++) {
        const slot = list[i];
        if (slot && slot.itemId === itemId && slot.count < MAX_ITEM_STACK) {
          const add = Math.min(rem, MAX_ITEM_STACK - slot.count);
          slot.count += add;
          rem -= add;
        }
      }
    }
    // 2. Fill empty slots in hotbar then inventory in chunks of MAX_ITEM_STACK
    for (let i = 0; i < HOTBAR_SIZE && rem > 0; i++) {
      if (!this.hotbar[i]) {
        const add = Math.min(rem, MAX_ITEM_STACK);
        this.hotbar[i] = { itemId, count: add };
        rem -= add;
      }
    }
    for (let i = 0; i < this.inventory.length && rem > 0; i++) {
      if (!this.inventory[i]) {
        const add = Math.min(rem, MAX_ITEM_STACK);
        this.inventory[i] = { itemId, count: add };
        rem -= add;
      }
    }
    return true;
  }

  private consumeItem(itemId: ItemId, amount = 1): boolean {
    const counts = this.getItemCounts();
    if ((counts[itemId] ?? 0) < amount) return false;
    let rem = amount;
    for (const list of [this.hotbar, this.inventory]) {
      for (let i = 0; i < list.length && rem > 0; i++) {
        const slot = list[i];
        if (slot && slot.itemId === itemId) {
          const take = Math.min(slot.count, rem);
          slot.count -= take;
          rem -= take;
          if (slot.count <= 0) list[i] = null;
        }
      }
    }
    return true;
  }

  private getSlotByRef(ref: SlotRef): InventorySlot | null {
    if (ref.container === 'hotbar') return this.hotbar[ref.index as number] ?? null;
    if (ref.container === 'inventory') return this.inventory[ref.index as number] ?? null;
    if (ref.container === 'chest') return this.openChest?.chestSlots?.[ref.index as number] ?? null;
    if (ref.container === 'gravestone') {
      return this.openGravestone?.chestSlots?.[ref.index as number] ?? null;
    }
    if (ref.container === 'equip') return this.equipment[ref.index as EquipSlot] ?? null;
    return null;
  }

  private setSlotByRef(ref: SlotRef, val: InventorySlot | null): void {
    if (ref.container === 'hotbar') this.hotbar[ref.index as number] = val;
    else if (ref.container === 'inventory') this.inventory[ref.index as number] = val;
    else if (ref.container === 'chest' && this.openChest?.chestSlots) {
      this.openChest.chestSlots[ref.index as number] = val;
    } else if (ref.container === 'gravestone' && this.openGravestone?.chestSlots) {
      this.openGravestone.chestSlots[ref.index as number] = val;
    } else if (ref.container === 'equip') {
      this.equipment[ref.index as EquipSlot] = val;
    }
  }

  private canPlaceInEquip(slotKey: EquipSlot, item: InventorySlot | null): boolean {
    if (!item) return true;
    return ITEMS[item.itemId].equipSlot === slotKey;
  }

  private canUnequipBackpack(): boolean {
    for (let i = BASE_INV_SIZE; i < this.inventory.length; i++) {
      if (this.inventory[i]) return false;
    }
    return true;
  }

  private moveItem(from: SlotRef, to: SlotRef, amount?: number): void {
    const src = this.getSlotByRef(from);
    if (!src) return;
    const dst = this.getSlotByRef(to);

    // Combine Pack Torch + Backpack by dragging Torch onto Backpack (or Backpack onto Torch)
    if (
      dst &&
      ((src.itemId === 'torch' && dst.itemId === 'backpack') ||
        (src.itemId === 'backpack' && dst.itemId === 'torch'))
    ) {
      const bpSlot = src.itemId === 'backpack' ? src : dst;
      const torchSlot = src.itemId === 'torch' ? src : dst;
      const torchRef = src.itemId === 'torch' ? from : to;
      if (bpSlot.torchAttached) {
        this.ui.showToast('Already got a torch on this pack!');
        return;
      }
      bpSlot.torchAttached = true;
      torchSlot.count -= 1;
      if (torchSlot.count <= 0) {
        this.setSlotByRef(torchRef, null);
      }
      sound.play('craft', 1.15, 0.6);
      this.ui.showToast('Nice and bright with the torch attached!', 2600);
      this.refreshOpenStorageUis();
      this.saveGameNow();
      this.syncHudAndHandle();
      return;
    }

    // Check equipment slot compatibility
    if (to.container === 'equip' && !this.canPlaceInEquip(to.index as EquipSlot, src)) {
      this.ui.showToast(`That doesn't fit there...`);
      return;
    }
    if (from.container === 'equip' && dst && !this.canPlaceInEquip(from.index as EquipSlot, dst)) {
      this.ui.showToast(`That doesn't fit there...`);
      return;
    }
    // Prevent unequipping Backpack if extra slots (25..48) still hold items
    if (
      from.container === 'equip' &&
      from.index === 'extra' &&
      src.itemId === 'backpack' &&
      (!dst || dst.itemId !== 'backpack') &&
      !this.canUnequipBackpack()
    ) {
      this.ui.showToast('I should empty my extra pack slots first.');
      return;
    }

    const moveQty = amount ? Math.min(amount, src.count) : src.count;
    const stackable = ITEMS[src.itemId].category !== 'tool' && ITEMS[src.itemId].category !== 'equipment';

    if (!dst) {
      if (moveQty >= src.count && (!stackable || src.count <= MAX_ITEM_STACK)) {
        this.setSlotByRef(to, { ...src });
        this.setSlotByRef(from, null);
      } else {
        const take = stackable ? Math.min(moveQty, MAX_ITEM_STACK) : moveQty;
        this.setSlotByRef(to, { itemId: src.itemId, count: take });
        src.count -= take;
        if (src.count <= 0) this.setSlotByRef(from, null);
      }
    } else if (stackable && dst.itemId === src.itemId) {
      const space = MAX_ITEM_STACK - dst.count;
      if (space > 0) {
        const take = Math.min(moveQty, space);
        dst.count += take;
        src.count -= take;
        if (src.count <= 0) this.setSlotByRef(from, null);
      } else if (moveQty >= src.count) {
        this.setSlotByRef(to, { ...src });
        this.setSlotByRef(from, { ...dst });
      }
    } else if (moveQty >= src.count) {
      // Swap full slots
      this.setSlotByRef(to, { ...src });
      this.setSlotByRef(from, { ...dst });
    }

    this.syncBackpackCapacity();
    sound.play('ui', 1.05, 0.35);
    this.cleanupEmptyGravestoneIfNeeded();
    this.refreshOpenStorageUis();
    this.saveGameNow();
    this.syncHudAndHandle();
  }

  private quickTransfer(from: SlotRef, amount?: number): void {
    const src = this.getSlotByRef(from);
    if (!src) return;
    const qty = amount ? Math.min(amount, src.count) : src.count;
    const def = ITEMS[src.itemId];

    // If Gravestone is open, double-tap pulls item into hotbar/inventory
    if (this.ui.isGravestoneOpen() && this.openGravestone?.chestSlots) {
      if (from.container === 'gravestone') {
        if (this.addItem(src.itemId, qty)) {
          src.count -= qty;
          if (src.count <= 0) this.setSlotByRef(from, null);
          sound.play('ui', 1.1, 0.4);
          this.cleanupEmptyGravestoneIfNeeded();
          this.refreshOpenStorageUis();
          this.saveGameNow();
          this.syncHudAndHandle();
        }
      }
      return;
    }

    // If Inventory is open & item is equipment, double-tap equips/unequips!
    if (this.ui.isInventoryOpen()) {
      if (from.container === 'equip') {
        if (from.index === 'extra' && src.itemId === 'backpack' && !this.canUnequipBackpack()) {
          this.ui.showToast('I should empty my extra pack slots first.');
          return;
        }
        const freeIdx = this.inventory.findIndex((s) => !s);
        if (freeIdx !== -1) {
          this.moveItem(from, { container: 'inventory', index: freeIdx });
        } else {
          this.ui.showToast('My bag is full!');
        }
        return;
      }
      if (def.equipSlot) {
        this.moveItem(from, { container: 'equip', index: def.equipSlot });
        return;
      }
      // Move between hotbar <-> inventory
      if (from.container === 'hotbar') {
        this.transferToList(from, 'inventory', this.inventory, qty);
      } else if (from.container === 'inventory') {
        this.transferToList(from, 'hotbar', this.hotbar, qty);
      }
      return;
    }

    // If Chest is open, move between Inventory/Hotbar <-> Chest
    if (this.ui.isChestOpen() && this.openChest?.chestSlots) {
      if (from.container === 'chest') {
        this.transferToList(from, 'inventory', this.inventory, qty);
      } else {
        this.transferToList(from, 'chest', this.openChest.chestSlots, qty);
      }
    }
  }

  private transferToList(
    from: SlotRef,
    destContainer: 'hotbar' | 'inventory' | 'chest',
    destList: Array<InventorySlot | null>,
    qty: number,
  ): void {
    const src = this.getSlotByRef(from);
    if (!src) return;
    const stackable = ITEMS[src.itemId].category !== 'tool' && ITEMS[src.itemId].category !== 'equipment';

    if (!stackable) {
      const emptyIdx = destList.findIndex((s) => !s);
      if (emptyIdx !== -1) {
        this.moveItem(from, { container: destContainer, index: emptyIdx }, qty);
      } else {
        this.ui.showToast(`No room left in there!`);
      }
      return;
    }

    let rem = Math.min(qty, src.count);
    let movedAny = false;

    // 1. Top up existing partial stacks in destList up to MAX_ITEM_STACK
    for (let i = 0; i < destList.length && rem > 0; i++) {
      const dst = destList[i];
      if (dst && dst.itemId === src.itemId && dst.count < MAX_ITEM_STACK) {
        const take = Math.min(rem, MAX_ITEM_STACK - dst.count);
        dst.count += take;
        src.count -= take;
        rem -= take;
        movedAny = true;
      }
    }

    // 2. Place any remainder into empty slots in chunks of MAX_ITEM_STACK
    for (let i = 0; i < destList.length && rem > 0; i++) {
      if (!destList[i]) {
        const take = Math.min(rem, MAX_ITEM_STACK);
        destList[i] = { itemId: src.itemId, count: take };
        src.count -= take;
        rem -= take;
        movedAny = true;
      }
    }

    if (src.count <= 0) {
      this.setSlotByRef(from, null);
    }

    if (movedAny) {
      this.syncBackpackCapacity();
      sound.play('ui', 1.05, 0.35);
      this.cleanupEmptyGravestoneIfNeeded();
      this.refreshOpenStorageUis();
      this.saveGameNow();
      this.syncHudAndHandle();
    } else {
      this.ui.showToast(`No room left in there!`);
    }
  }

  private sortSlotList(slots: Array<InventorySlot | null>): void {
    const cap = slots.length;
    const categoryOrder: Record<string, number> = {
      tool: 0,
      equipment: 1,
      food: 2,
      seed: 3,
      resource: 4,
      placeable: 5,
    };

    const nonStackables: InventorySlot[] = [];
    const stackTotals = new Map<ItemId, number>();

    for (const slot of slots) {
      if (!slot || slot.count <= 0) continue;
      const def = ITEMS[slot.itemId];
      if (!def) continue;
      const stackable = def.category !== 'tool' && def.category !== 'equipment';
      if (stackable) {
        stackTotals.set(slot.itemId, (stackTotals.get(slot.itemId) ?? 0) + slot.count);
      } else {
        nonStackables.push({ ...slot });
      }
    }

    const result: InventorySlot[] = [...nonStackables];
    for (const [itemId, total] of stackTotals.entries()) {
      let rem = total;
      while (rem > 0) {
        const chunk = Math.min(rem, MAX_ITEM_STACK);
        result.push({ itemId, count: chunk });
        rem -= chunk;
      }
    }

    result.sort((a, b) => {
      const da = ITEMS[a.itemId];
      const db = ITEMS[b.itemId];
      const ca = categoryOrder[da.category] ?? 9;
      const cb = categoryOrder[db.category] ?? 9;
      if (ca !== cb) return ca - cb;
      const nameCmp = da.name.localeCompare(db.name);
      if (nameCmp !== 0) return nameCmp;
      return b.count - a.count;
    });

    for (let i = 0; i < cap; i++) {
      slots[i] = i < result.length ? result[i] : null;
    }
  }

  private sortInventory(): void {
    this.sortSlotList(this.inventory);
    sound.play('ui', 1.15, 0.45);
    this.refreshOpenStorageUis();
    this.saveGameNow();
    this.syncHudAndHandle();
  }

  private sortOpenChest(): void {
    if (!this.openChest?.chestSlots) return;
    this.sortSlotList(this.openChest.chestSlots);
    sound.play('ui', 1.15, 0.45);
    this.refreshOpenStorageUis();
    this.saveGameNow();
  }

  private refreshOpenStorageUis(): void {
    if (this.ui.isInventoryOpen()) {
      this.ui.renderInventoryAndEquip(
        this.inventory,
        this.equipment,
        this.hasAttachedTorch(),
        this.level,
        this.exp,
        this.getExpForNextLevel(this.level),
      );
    }
    if (this.ui.isChestOpen() && this.openChest?.chestSlots) {
      this.ui.renderChestAndInventory(this.inventory, this.openChest.chestSlots);
    }
    if (this.ui.isGravestoneOpen() && this.openGravestone?.chestSlots) {
      this.ui.renderGravestone(this.openGravestone.chestSlots);
    }
  }

  private isRecipeAllowedAtStation(recStation: CraftStation, openStation: CraftStation): boolean {
    if (openStation === 'hand') return recStation === 'hand';
    if (openStation === 'carpenter') return recStation === 'carpenter';
    return recStation === 'carpenter' || recStation === 'workbench';
  }

  private craftRecipe(recipeId: string): void {
    const rec = RECIPES.find((r) => r.id === recipeId);
    if (!rec) return;
    if (!this.isRecipeAllowedAtStation(rec.station, this.activeCraftStation)) return;
    if (rec.result === 'house' && this.houseBuilt) {
      this.ui.showToast('My cozy house is already built!');
      return;
    }

    const free = this.isFreeCraftingActive();
    if (!free) {
      const counts = this.getItemCounts();
      for (const [k, req] of Object.entries(rec.cost)) {
        if ((counts[k as ItemId] ?? 0) < (req ?? 0)) return;
      }
      for (const [k, req] of Object.entries(rec.cost)) {
        this.consumeItem(k as ItemId, req ?? 0);
      }
    }

    if (rec.result === 'house') {
      this.buildCozyHouse();
      this.toggleCraft(false);
      this.saveGameNow();
      this.syncHudAndHandle();
      return;
    }

    this.addItem(rec.result, rec.amount);
    this.score += 25;
    sound.play('craft');
    if (rec.result === 'backpack') {
      this.ui.showToast('Nice! A bigger backpack to equip!', 2800);
    } else if (rec.result === 'torch') {
      this.ui.showToast('Made a Pack Torch! So warm and bright!', 2800);
    } else if (rec.result === 'workbench') {
      this.ui.showToast('Made a Workbench! Let me place it down.', 2800);
    } else if (rec.result === 'wand_repair_box') {
      this.ui.showToast('Got a Repair Box for my wand!', 2600);
    } else if (rec.result === 'pan') {
      this.ui.showToast('Made a Wooden Pan! Now I can cook at camp!', 2800);
    } else if (rec.result === 'bed') {
      this.ui.showToast('Made a Cozy Bed! Looks super comfy.', 2800);
    } else {
      this.ui.showToast(`Made ${ITEMS[rec.result].name}!`);
    }
    this.ui.renderCrafting(
      this.getItemCounts(),
      this.activeCraftStation,
      this.isFreeCraftingActive(),
      this.houseBuilt,
    );
    this.advanceDailyQuest('craft_item', 1);
    this.saveGameNow();
    this.syncHudAndHandle();
    if (this.tutorialStep) {
      this.evaluateTutorialProgress();
      this.syncTutorialUi();
    }
  }

  private buildCozyHouse(): void {
    // Remove the broken Cozy House ruin at HOUSE_BUILD_POS before repairing it into the full house
    const ruinKey = this.tileKey(HOUSE_BUILD_POS.tx, HOUSE_BUILD_POS.ty);
    const ruinSt = this.structures.get(ruinKey);
    if (ruinSt && ruinSt.kind === 'house_ruin') {
      ruinSt.sprite.destroy();
      ruinSt.glow?.destroy();
      this.structures.delete(ruinKey);
    }
    // Clear any props overlapping the house clearing footprint so the cottage sits cleanly
    for (let hy = HOUSE_FOOTPRINT.minY; hy <= HOUSE_FOOTPRINT.maxY; hy++) {
      for (let hx = HOUSE_FOOTPRINT.minX; hx <= HOUSE_FOOTPRINT.maxX; hx++) {
        const pk = this.tileKey(hx, hy);
        const existingProp = this.props.get(pk);
        if (existingProp) {
          existingProp.sprite.destroy();
          this.props.delete(pk);
        }
      }
    }
    this.houseBuilt = true;
    this.spawnStructureEntity('house', HOUSE_BUILD_POS.tx, HOUSE_BUILD_POS.ty, false);
    const hx = HOUSE_BUILD_POS.tx * TILE_SIZE + 8;
    const hy = HOUSE_BUILD_POS.ty * TILE_SIZE + 8;
    sound.play('craft', 0.92);
    this.score += 250;
    this.spawnParticles(hx, hy, 0xffe484, 18);
    this.spawnFloatingText(hx, hy - 22, 'COZY HOUSE REPAIRED!', '#ffe985');
    this.ui.showToast('My cozy house is all fixed up! Let me check inside!', 3200);
  }

  private cookRecipe(recipeId: string): void {
    const free = this.isFreeCraftingActive();
    if (!free && !this.hasPan()) {
      this.ui.showToast('I need a Wooden Pan to cook here.', 2600);
      return;
    }
    const rec = COOKING_RECIPES.find((r) => r.id === recipeId);
    if (!rec) return;
    if (!free) {
      const counts = this.getItemCounts();
      for (const [k, req] of Object.entries(rec.cost)) {
        if ((counts[k as ItemId] ?? 0) < (req ?? 0)) return;
      }
      for (const [k, req] of Object.entries(rec.cost)) {
        this.consumeItem(k as ItemId, req ?? 0);
      }
    }
    this.addItem(rec.result, rec.amount);
    this.score += 20;
    if (this.tutorialStep === 'go_camp_cook') {
      this.tutorialFishCooked = true;
    }
    sound.play('craft', 1.12);
    this.spawnParticles(this.px, this.py - 8, 0xffbe5c, 8);
    this.ui.showToast(`Mmm, ${ITEMS[rec.result].name}! Smells delicious!`, 2400);
    this.ui.renderCooking(this.getItemCounts(), this.hasPan(), this.isFreeCraftingActive());
    this.saveGameNow();
    this.syncHudAndHandle();
  }

  private openChestModal(st: StructureEntity): void {
    const primary = this.resolvePrimaryStructure(st) ?? st;
    this.openChest = primary;
    const targetSize = primary.kind === 'bigger_chest' ? BIGGER_CHEST_SIZE : CHEST_SIZE;
    if (!primary.chestSlots || primary.chestSlots.length < targetSize) {
      const old = primary.chestSlots ?? [];
      primary.chestSlots = new Array<InventorySlot | null>(targetSize).fill(null);
      for (let i = 0; i < Math.min(targetSize, old.length); i++) primary.chestSlots[i] = old[i];
    }
    if (primary.sprite instanceof Phaser.GameObjects.Sprite) {
      primary.sprite.play(primary.kind === 'bigger_chest' ? 'bigger_chest_open' : 'chest_open');
    }
    sound.play('chest');
    this.ui.renderChestAndInventory(this.inventory, primary.chestSlots, true);
    this.ui.setChestOpen(true);
    setTouchControls(null);
  }

  private closeChest(): void {
    if (this.openChest && this.openChest.sprite instanceof Phaser.GameObjects.Sprite) {
      this.openChest.sprite.play(this.openChest.kind === 'bigger_chest' ? 'bigger_chest_close' : 'chest_close');
    }
    this.openChest = null;
    this.ui.setChestOpen(false);
    this.saveGameNow();
    if (this.screenState === 'playing') this.enableGameplayTouchControls();
  }

  private openGravestoneModal(st: StructureEntity): void {
    this.openGravestone = st;
    if (!st.chestSlots) {
      st.chestSlots = [];
    }
    sound.play('chest', 0.9);
    this.ui.renderGravestone(st.chestSlots);
    this.ui.setGravestoneOpen(true);
    setTouchControls(null);
  }

  private closeGravestone(): void {
    this.openGravestone = null;
    this.ui.setGravestoneOpen(false);
    this.saveGameNow();
    if (this.screenState === 'playing') this.enableGameplayTouchControls();
  }

  private cleanupEmptyGravestoneIfNeeded(): void {
    if (!this.openGravestone?.chestSlots) return;
    const hasAny = this.openGravestone.chestSlots.some((s) => s !== null);
    if (!hasAny) {
      const st = this.openGravestone;
      const wx = st.tx * TILE_SIZE + 8;
      const wy = st.ty * TILE_SIZE + 8;
      this.structures.delete(this.tileKey(st.tx, st.ty));
      st.sprite.destroy();
      st.glow?.destroy();
      this.openGravestone = null;
      this.ui.setGravestoneOpen(false);
      this.spawnParticles(wx, wy, 0xffe484, 10);
      this.ui.showToast('Phew! Got all my things back!', 2600);
      if (this.screenState === 'playing') this.enableGameplayTouchControls();
    }
  }

  private collectAllFromGravestone(): void {
    const st = this.openGravestone;
    if (!st?.chestSlots) return;

    // Auto-equip Backpack first if it was dropped so all 48 slots are available for recovery
    const packIdx = st.chestSlots.findIndex((s) => s?.itemId === 'backpack');
    if (packIdx !== -1 && !this.equipment.extra) {
      this.equipment.extra = st.chestSlots[packIdx];
      st.chestSlots[packIdx] = null;
      this.syncBackpackCapacity();
    }

    let collected = 0;
    let remaining = 0;
    for (let i = 0; i < st.chestSlots.length; i++) {
      const slot = st.chestSlots[i];
      if (!slot) continue;
      if (this.addItem(slot.itemId, slot.count)) {
        st.chestSlots[i] = null;
        collected++;
      } else {
        remaining++;
      }
    }

    if (remaining === 0) {
      this.cleanupEmptyGravestoneIfNeeded();
    } else {
      this.ui.renderGravestone(st.chestSlots);
      this.ui.showToast(`Grabbed what I could... still ${remaining} left in there.`, 2800);
    }
    this.saveGameNow();
    this.syncHudAndHandle();
  }

  private spendStamina(hungerCost: number, thirstCost: number): void {
    if (this.isGodModeActive()) return;
    const hatFactor = this.equipment.head ? 0.72 : 1.0;
    const heatMult = this.heatwave && this.coolingSec <= 0 ? 1.45 * hatFactor : 1.0;
    const emblemStaminaMult = this.hasEmblem('timber_striker') ? 1.25 : 1.0;
    this.hunger = Math.max(0, this.hunger - hungerCost * emblemStaminaMult);
    this.thirst = Math.max(0, this.thirst - thirstCost * heatMult * emblemStaminaMult);
  }

  private findMagicWandSlot(): InventorySlot | null {
    for (const s of this.hotbar) {
      if (s?.itemId === 'magic_wand') return s;
    }
    for (const s of this.inventory) {
      if (s?.itemId === 'magic_wand') return s;
    }
    return null;
  }

  private consumeWandDurability(slot: InventorySlot, cost = 1): void {
    if (this.isGodModeActive()) return;
    if (slot.maxDurability === undefined) slot.maxDurability = MAGIC_WAND_MAX_DURABILITY;
    if (slot.durability === undefined) slot.durability = slot.maxDurability;
    const totalCost = this.hasEmblem('berserk_wand') ? cost + 1 : cost;
    slot.durability = Math.max(0, slot.durability - totalCost);
    if (slot.durability <= 0) {
      sound.play('hurt', 0.85, 0.55);
      this.spawnParticles(this.px, this.py - 8, 0xff7a7a, 10);
      this.spawnFloatingText(this.px, this.py - 18, 'WAND BROKEN!', '#ff7a7a');
      this.ui.showToast('Oh no, my wand broke! Need a Repair Box.', 3000);
    }
    this.syncHudAndHandle();
  }

  private isBrokenBridgeKind(kind: StructureKind): boolean {
    return (
      kind === 'broken_bridge_left' ||
      kind === 'broken_bridge_gap' ||
      kind === 'broken_bridge_right'
    );
  }

  private isNearHouseDoor(): boolean {
    if (this.currentZone !== 'main' || !this.houseBuilt) return false;
    const curTx = Math.floor(this.px / TILE_SIZE);
    const curTy = Math.floor(this.py / TILE_SIZE);
    // Player standing directly in front of the Cozy House front door (tiles x=16..17, row y=22)
    return (
      curTx >= HOUSE_FOOTPRINT.minX &&
      curTx <= HOUSE_FOOTPRINT.minX + 1 &&
      curTy === HOUSE_FOOTPRINT.maxY + 1
    );
  }

  private isAtHouseInteriorExit(): boolean {
    if (!this.isInteriorZone()) return false;
    const curTx = Math.floor(this.px / TILE_SIZE);
    const curTy = Math.floor(this.py / TILE_SIZE);
    return Math.abs(curTx - HOUSE_DOORMAT.tx) <= 1 && curTy >= HOUSE_DOORMAT.ty;
  }

  private openSignModal(st: StructureEntity): void {
    this.editingSign = st;
    sound.play('ui');
    this.ui.setSignOpen(true, st.signText ?? '');
    setTouchControls(null);
  }

  private saveSignText(text: string): void {
    if (this.editingSign) {
      this.editingSign.signText = text;
      const wx = this.editingSign.tx * TILE_SIZE + 8;
      const wy = this.editingSign.ty * TILE_SIZE;
      this.spawnFloatingText(wx, wy, text ? `"${text.slice(0, 18)}"` : 'Sign Cleared', '#ffe985');
      this.ui.showToast(text ? 'There, wrote it on the sign!' : 'Wiped the sign clean.', 2200);
      this.saveGameNow();
    }
    this.closeSignModal();
  }

  private closeSignModal(): void {
    this.editingSign = null;
    this.ui.setSignOpen(false);
    if (this.screenState === 'playing') this.enableGameplayTouchControls();
    this.syncHudAndHandle();
  }

  private openArrowSignModal(st: StructureEntity): void {
    this.editingSign = st;
    sound.play('ui');
    this.ui.setArrowSignOpen(true, st.signDirections);
    setTouchControls(null);
  }

  private saveArrowSignDirections(dirs: SignDirections): void {
    if (this.editingSign) {
      const cleaned: SignDirections = {
        up: dirs.up?.trim() || undefined,
        right: dirs.right?.trim() || undefined,
        left: dirs.left?.trim() || undefined,
        down: dirs.down?.trim() || undefined,
      };
      this.editingSign.signDirections = cleaned;
      this.signTooltipLastKey = '';
      const wx = this.editingSign.tx * TILE_SIZE + 8;
      const wy = this.editingSign.ty * TILE_SIZE;
      const hasAny = Boolean(cleaned.up || cleaned.right || cleaned.left || cleaned.down);
      this.spawnFloatingText(wx, wy, hasAny ? 'Directions Set!' : 'Sign Cleared', '#ffe985');
      this.ui.showToast(hasAny ? 'Nice, now I won\'t get lost!' : 'Cleared the signpost.', 2200);
      this.saveGameNow();
    }
    this.closeArrowSignModal();
  }

  private closeArrowSignModal(): void {
    this.editingSign = null;
    this.ui.setArrowSignOpen(false);
    if (this.screenState === 'playing') this.enableGameplayTouchControls();
    this.syncHudAndHandle();
  }

  private toggleGraphicsQuality(): void {
    this.graphicsSettings.quality = this.graphicsSettings.quality === 'high' ? 'low' : 'high';
    writeGraphicsSettings(this.graphicsSettings);
    this.ui.syncGraphicsControls(this.graphicsSettings);
    this.applyGraphicsSettings();
  }

  private toggleNoCharacterShadow(): void {
    this.graphicsSettings.noCharacterShadow = !this.graphicsSettings.noCharacterShadow;
    writeGraphicsSettings(this.graphicsSettings);
    this.ui.syncGraphicsControls(this.graphicsSettings);
    this.applyGraphicsSettings();
  }

  private toggleOutlineIndicator(): void {
    this.graphicsSettings.outlineIndicator = !this.graphicsSettings.outlineIndicator;
    writeGraphicsSettings(this.graphicsSettings);
    this.ui.syncGraphicsControls(this.graphicsSettings);
    this.applyGraphicsSettings();
  }

  private applyGraphicsSettings(): void {
    const isLow = this.graphicsSettings.quality === 'low';

    // 0. Hide targetReticle immediately when Outline Indicator is turned Off
    if (!this.graphicsSettings.outlineIndicator && this.targetReticle) {
      this.targetReticle.setVisible(false);
    }

    // 1. Completely destroy or recreate player, mob & NPC shadows when No Character Shadow is toggled
    if (this.graphicsSettings.noCharacterShadow) {
      if (this.playerShadow) {
        this.playerShadow.destroy();
        this.playerShadow = undefined;
      }
      if (this.hutNpcShadow) {
        this.hutNpcShadow.destroy();
        this.hutNpcShadow = undefined;
      }
      if (this.outdoorRobu?.shadow) {
        this.outdoorRobu.shadow.destroy();
        this.outdoorRobu.shadow = undefined;
      }
      if (this.traveler?.shadow) {
        this.traveler.shadow.destroy();
        this.traveler.shadow = undefined;
      }
      for (const a of this.animals) {
        if (a.shadow) {
          a.shadow.destroy();
          a.shadow = undefined;
        }
      }
      for (const m of this.monsters) {
        if (m.shadow) {
          m.shadow.destroy();
          m.shadow = undefined;
        }
      }
    } else {
      if (!this.playerShadow && this.player) {
        this.playerShadow = this.createEntityShadow(this.px, this.py, !this.inBoat);
      }
      if (!this.hutNpcShadow && this.hutNpcSprite && this.hutNpcSprite.active) {
        this.hutNpcShadow = this.createEntityShadow(this.hutNpcSprite.x, this.hutNpcSprite.y, this.hutNpcSprite.visible);
        if (this.hutNpcShadow) this.zoneStaticObjects.push(this.hutNpcShadow);
      }
      if (this.outdoorRobu && !this.outdoorRobu.shadow) {
        this.outdoorRobu.shadow = this.createEntityShadow(this.outdoorRobu.x, this.outdoorRobu.y, true);
      }
      if (this.traveler && !this.traveler.shadow) {
        this.traveler.shadow = this.createEntityShadow(this.traveler.x, this.traveler.y, true);
      }
      for (const a of this.animals) {
        if (!a.shadow) {
          a.shadow = this.createEntityShadow(a.x, a.y, true);
        }
      }
      for (const m of this.monsters) {
        if (!m.dying && !m.shadow) {
          m.shadow = this.createEntityShadow(m.x, m.y, true);
        }
      }
    }

    // 2. Campfire fire animations: genuinely stop animation in Low mode, resume in High mode
    for (const st of this.structures.values()) {
      if (st.kind === 'campfire' && st.sprite instanceof Phaser.GameObjects.Sprite) {
        if (isLow) {
          st.sprite.anims.stop();
          st.sprite.setFrame(0);
          st.glow?.setScale(1.7).setAlpha(0.28);
        } else {
          if (!st.sprite.anims.isPlaying) {
            st.sprite.play('campfire_burn');
          }
        }
      }
    }

    // 3. Trees & Bushes idle sway: reset cleanly to static when Low mode is active
    if (isLow) {
      for (const p of this.props.values()) {
        if (p.kind === 'tree_oak' || p.kind === 'tree_pine' || p.kind === 'tree_palm' || p.kind === 'bush') {
          p.sprite.setRotation(0);
          p.sprite.setScale(1, 1);
        }
      }
    }

    // 4. Fisherman NPC (Robu) idle animation inside Fishing Hut & outdoors
    if (this.hutNpcSprite && this.hutNpcSprite.active) {
      if (isLow) {
        this.hutNpcSprite.anims.stop();
        this.hutNpcSprite.setTexture('robu_idle', 5);
      } else if (!this.hutNpcSprite.anims.isPlaying) {
        this.hutNpcSprite.play('robu_idle_down');
      }
    }
    if (this.outdoorRobu && this.outdoorRobu.sprite.active) {
      if (isLow) {
        this.outdoorRobu.sprite.anims.stop();
        if (this.outdoorRobu.activity === 'fishing') {
          this.outdoorRobu.sprite.setOrigin(0.625, 0.94).setTexture('robu_fish', 3);
        } else {
          const frameByDir: Record<Direction, number> = { up: 0, down: 5, left: 10, right: 15 };
          this.outdoorRobu.sprite.setOrigin(0.5, 0.94).setTexture('robu_idle', frameByDir[this.outdoorRobu.facing]);
        }
      }
    }
  }

  private isNearCampTent(): boolean {
    if (this.currentZone !== 'north') return false;
    const curTx = Math.floor(this.px / TILE_SIZE);
    const curTy = Math.floor(this.py / TILE_SIZE);
    for (const p of this.props.values()) {
      if (p.kind === 'camp_tent') {
        if (Math.abs(p.tx - curTx) <= 1 && curTy >= p.ty - 1 && curTy <= p.ty + 2) {
          return true;
        }
      }
    }
    return false;
  }

  private isNearFishingHutDoor(): boolean {
    if (this.currentZone !== 'north') return false;
    const curTx = Math.floor(this.px / TILE_SIZE);
    const curTy = Math.floor(this.py / TILE_SIZE);
    // Player standing directly in front of the Fishing Hut front door (tiles x=31..32, row y=16)
    return (
      curTx >= FISHING_HUT_FOOTPRINT.minX &&
      curTx <= FISHING_HUT_POS.tx &&
      curTy === FISHING_HUT_FOOTPRINT.maxY + 1
    );
  }

  private isNearCaveEntrance(): boolean {
    const curTx = Math.floor(this.px / TILE_SIZE);
    const curTy = Math.floor(this.py / TILE_SIZE);
    for (const p of this.props.values()) {
      if (p.kind === 'cave') {
        if (Math.abs(curTx - p.tx) <= 1 && curTy >= p.ty + 1 && curTy <= p.ty + 2) {
          return true;
        }
      }
    }
    return false;
  }

  private isBreakableStructure(kind: StructureKind): boolean {
    return (
      kind === 'bench' ||
      kind === 'workbench' ||
      kind === 'campfire' ||
      kind === 'bed' ||
      kind === 'sign' ||
      kind === 'fence' ||
      kind === 'fence_gate' ||
      kind === 'chest' ||
      kind === 'lamppost' ||
      kind === 'plank' ||
      kind === 'boat' ||
      kind === 'well' ||
      kind === 'furn_shelf' ||
      kind === 'furn_bulletin' ||
      kind === 'furn_chair' ||
      kind === 'furn_crate' ||
      kind === 'furn_barrel' ||
      kind === 'furn_table' ||
      kind === 'furn_signpost' ||
      kind === 'furn_hanging_sign' ||
      kind === 'bigger_chest' ||
      kind === 'bigger_chest_part'
    );
  }

  private isTileInteractableOrResource(tx: number, ty: number): boolean {
    if (tx < 0 || ty < 0 || tx >= this.mapW || ty >= this.mapH) return false;
    const k = this.tileKey(tx, ty);
    const st = this.structures.get(k);
    if (
      st &&
      (st.kind === 'chest' ||
        st.kind === 'bigger_chest' ||
        st.kind === 'bigger_chest_part' ||
        st.kind === 'bench' ||
        st.kind === 'workbench' ||
        st.kind === 'campfire' ||
        st.kind === 'bed' ||
        st.kind === 'house' ||
        st.kind === 'sign' ||
        st.kind === 'fence' ||
        st.kind === 'fence_gate' ||
        st.kind === 'lamppost' ||
        st.kind === 'boat' ||
        st.kind === 'well' ||
        st.kind === 'gravestone' ||
        this.isBrokenBridgeKind(st.kind))
    ) {
      return true;
    }
    const prop = this.props.get(k);
    if (
      prop &&
      prop.kind !== 'lilypad' &&
      prop.kind !== 'cliff_wall' &&
      prop.kind !== 'waterfall' &&
      prop.kind !== 'stone_pillar'
    ) {
      return true;
    }
    return false;
  }

  private getAutoTarget(): {
    tx: number;
    ty: number;
    lockedKind: 'none' | 'object' | 'monster' | 'animal';
    monster?: MonsterEntity;
    animal?: AnimalEntity;
  } {
    const curTx = Math.floor(this.px / TILE_SIZE);
    const curTy = Math.floor(this.py / TILE_SIZE);
    const d =
      this.facing === 'up'
        ? [0, -1]
        : this.facing === 'down'
          ? [0, 1]
          : this.facing === 'left'
            ? [-1, 0]
            : [1, 0];

    const frontTx = Phaser.Math.Clamp(curTx + d[0], 0, this.mapW - 1);
    const frontTy = Phaser.Math.Clamp(curTy + d[1], 0, this.mapH - 1);

    // 1. Auto-target any very nearby living monster in front of (or right next to) the player
    let bestMonster: MonsterEntity | undefined;
    let bestMonDist = 30;
    for (const m of this.monsters) {
      if (m.dying) continue;
      const dx = m.x - this.px;
      const dy = m.y - this.py;
      const dist = Math.hypot(dx, dy);
      if (dist > 30) continue;
      const dot = dx * d[0] + dy * d[1];
      if (dot >= -6 || dist <= 20) {
        if (dist < bestMonDist) {
          bestMonDist = dist;
          bestMonster = m;
        }
      }
    }
    if (bestMonster) {
      return {
        tx: Phaser.Math.Clamp(Math.floor(bestMonster.x / TILE_SIZE), 0, this.mapW - 1),
        ty: Phaser.Math.Clamp(Math.floor(bestMonster.y / TILE_SIZE), 0, this.mapH - 1),
        lockedKind: 'monster',
        monster: bestMonster,
      };
    }

    // 1b. Auto-target nearby Chicken or Cow when holding Magic Wand
    const held = this.hotbar[this.selectedIndex];
    if (held?.itemId === 'magic_wand') {
      let bestAnimal: AnimalEntity | undefined;
      let bestAnimDist = 28;
      for (const a of this.animals) {
        const dx = a.x - this.px;
        const dy = a.y - this.py;
        const dist = Math.hypot(dx, dy);
        if (dist > 28) continue;
        const dot = dx * d[0] + dy * d[1];
        if (dot >= -4 || dist <= 18) {
          if (dist < bestAnimDist) {
            bestAnimDist = dist;
            bestAnimal = a;
          }
        }
      }
      if (bestAnimal) {
        return {
          tx: Phaser.Math.Clamp(Math.floor(bestAnimal.x / TILE_SIZE), 0, this.mapW - 1),
          ty: Phaser.Math.Clamp(Math.floor(bestAnimal.y / TILE_SIZE), 0, this.mapH - 1),
          lockedKind: 'animal',
          animal: bestAnimal,
        };
      }
    }

    // 2. If holding a placeable (e.g. fence/plank/bench), keep standard front tile so placement is predictable
    if (held && ITEMS[held.itemId].category === 'placeable') {
      return { tx: frontTx, ty: frontTy, lockedKind: 'none' };
    }

    // 3. Direct front tile has an object/resource -> lock onto it
    if (this.isTileInteractableOrResource(frontTx, frontTy)) {
      return { tx: frontTx, ty: frontTy, lockedKind: 'object' };
    }

    // 4. Scan forward-diagonals and player's own tile for very nearby objects in front of character
    const perpX = d[1];
    const perpY = d[0];
    const nearbyCandidates: Array<[number, number]> = [
      [curTx + d[0] + perpX, curTy + d[1] + perpY],
      [curTx + d[0] - perpX, curTy + d[1] - perpY],
      [curTx, curTy],
    ];
    let bestTile: { tx: number; ty: number } | null = null;
    let bestDist = 26;
    for (const [cx, cy] of nearbyCandidates) {
      if (!this.isTileInteractableOrResource(cx, cy)) continue;
      const dist = Math.hypot(cx * TILE_SIZE + 8 - this.px, cy * TILE_SIZE + 8 - this.py);
      if (dist < bestDist) {
        bestDist = dist;
        bestTile = { tx: cx, ty: cy };
      }
    }
    if (bestTile) {
      return { tx: bestTile.tx, ty: bestTile.ty, lockedKind: 'object' };
    }

    return { tx: frontTx, ty: frontTy, lockedKind: 'none' };
  }

  private getTargetTile(): { tx: number; ty: number } {
    const auto = this.getAutoTarget();
    return { tx: auto.tx, ty: auto.ty };
  }

  private canEnterNearbyBuilding(): boolean {
    if (this.inBoat) return false;
    if (this.isNearHouseDoor()) return true;
    if (this.isNearFishingHutDoor()) return true;
    if (this.isNearCaveEntrance()) return true;
    return false;
  }

  private getNearbyFenceGate(): StructureEntity | null {
    const { tx, ty } = this.getTargetTile();
    const front = this.structures.get(this.tileKey(tx, ty));
    if (front && front.kind === 'fence_gate') return front;
    const curTx = Math.floor(this.px / TILE_SIZE);
    const curTy = Math.floor(this.py / TILE_SIZE);
    const under = this.structures.get(this.tileKey(curTx, curTy));
    if (under && under.kind === 'fence_gate') return under;
    return null;
  }

  private toggleFenceGate(gate: StructureEntity): void {
    const curTx = Math.floor(this.px / TILE_SIZE);
    const curTy = Math.floor(this.py / TILE_SIZE);
    if (gate.open && curTx === gate.tx && curTy === gate.ty) {
      sound.play('ui', 0.85, 0.45);
      this.ui.showToast('Step clear of the gate first.', 1800);
      return;
    }
    gate.open = !gate.open;
    gate.solid = !gate.open;
    const orient = gate.orientation === 'v' ? 'v' : 'h';
    const texKey = gate.open ? `fence_gate_${orient}_open` : `fence_gate_${orient}_closed`;
    if (this.textures.exists(texKey)) {
      gate.sprite.setTexture(texKey);
    }
    sound.play(gate.open ? 'door_open' : 'door_close', 1.05, 0.65);
    this.swingCooldown = 0.18;
    this.saveGameNow();
    this.syncHudAndHandle();
  }

  private isNearChest(): boolean {
    const { tx, ty } = this.getTargetTile();
    const curTx = Math.floor(this.px / TILE_SIZE);
    const curTy = Math.floor(this.py / TILE_SIZE);
    for (const k of [this.tileKey(tx, ty), this.tileKey(curTx, curTy)]) {
      const st = this.structures.get(k);
      if (st && (st.kind === 'chest' || st.kind === 'bigger_chest' || st.kind === 'bigger_chest_part')) {
        return true;
      }
    }
    return false;
  }

  private useWandRepairBox(): void {
    if (this.swingCooldown > 0) return;
    const wandSlot = this.findMagicWandSlot();
    if (!wandSlot) {
      this.ui.showToast("I don't have a wand to repair.");
      return;
    }
    const maxDur = wandSlot.maxDurability ?? MAGIC_WAND_MAX_DURABILITY;
    if ((wandSlot.durability ?? maxDur) >= maxDur) {
      this.ui.showToast('My wand is already good as new!');
      return;
    }
    this.consumeItem('wand_repair_box', 1);
    wandSlot.durability = maxDur;
    wandSlot.maxDurability = maxDur;
    sound.play('craft', 1.15);
    this.spawnParticles(this.px, this.py - 8, 0x6ce8ff, 12);
    this.spawnFloatingText(this.px, this.py - 18, 'WAND REPAIRED!', '#7de8ff');
    this.ui.showToast('All fixed! My wand feels good as new!', 2400);
    this.swingCooldown = 0.25;
    this.saveGameNow();
    this.syncHudAndHandle();
  }

  private canUseNearbyObject(): boolean {
    if (this.inBoat) return true;
    if (this.isNearHouseDoor()) return true;
    if (this.isAtHouseInteriorExit()) return true;
    if (this.isNearFishingShopCounter()) return true;
    if (this.isNearOutdoorRobu()) return true;
    if (this.isNearCampTent()) return true;
    if (this.isNearFishingHutDoor()) return true;
    if (this.isNearCaveEntrance()) return true;
    if (this.getNearbyFenceGate()) return true;
    const held = this.hotbar[this.selectedIndex];
    if (held?.itemId === 'wand_repair_box') return true;
    if (held?.itemId === 'fade_coin') return true;
    if (this.isNearGlitterPond()) return true;

    const { tx, ty } = this.getTargetTile();
    const curTx = Math.floor(this.px / TILE_SIZE);
    const curTy = Math.floor(this.py / TILE_SIZE);

    const candidates = [this.tileKey(tx, ty), this.tileKey(curTx, curTy)];
    for (const k of candidates) {
      const st = this.structures.get(k);
      if (
        st &&
        (st.kind === 'chest' ||
          st.kind === 'bigger_chest' ||
          st.kind === 'bigger_chest_part' ||
          st.kind === 'furn_bulletin' ||
          st.kind === 'bench' ||
          st.kind === 'workbench' ||
          st.kind === 'campfire' ||
          st.kind === 'bed' ||
          st.kind === 'sign' ||
          st.kind === 'furn_signpost' ||
          st.kind === 'furn_hanging_sign' ||
          st.kind === 'fence_gate' ||
          st.kind === 'boat' ||
          st.kind === 'well' ||
          st.kind === 'gravestone' ||
          this.isBrokenBridgeKind(st.kind))
      ) {
        return true;
      }
    }

    const prop = this.props.get(this.tileKey(tx, ty));
    if (prop && (prop.kind === 'signpost' || prop.kind === 'well' || prop.kind === 'pond' || prop.kind === 'camp_tent')) {
      return true;
    }

    // Holding any placeable item always activates the USE button for ground/water placement
    if (held && ITEMS[held.itemId].category === 'placeable') {
      return true;
    }

    if (this.isWaterTile(this.ground[ty]?.[tx])) {
      return true;
    }

    return false;
  }

  private secondaryAction(): void {
    if (this.ui.isGachaRevealOpen()) {
      this.dismissGachaReveal();
      return;
    }
    if (this.glitterTossBusy) return;
    if (this.isNearOutdoorRobu()) {
      this.openFishShopModal();
      return;
    }
    if (
      this.inBoat ||
      this.isNearHouseDoor() ||
      this.isNearFishingHutDoor() ||
      this.isNearCaveEntrance() ||
      this.isAtHouseInteriorExit() ||
      this.isNearFishingShopCounter()
    ) {
      this.interactAction();
      return;
    }
    if (this.isNearTraveler()) {
      this.openTravelerTrade();
      return;
    }
    const nearbyGate = this.getNearbyFenceGate();
    if (nearbyGate) {
      this.toggleFenceGate(nearbyGate);
      return;
    }
    if (this.isNearChest()) {
      this.interactAction();
      return;
    }
    const held = this.hotbar[this.selectedIndex];
    if (held?.itemId === 'wand_repair_box') {
      this.useWandRepairBox();
      return;
    }
    if (held?.itemId === 'fade_coin') {
      this.tryTossFadeCoin();
      return;
    }
    if (held && ITEMS[held.itemId].category === 'placeable') {
      const { tx, ty } = this.getAutoTarget();
      const frontKey = this.tileKey(tx, ty);
      const frontStruct = this.structures.get(frontKey);
      const frontProp = this.props.get(frontKey);
      const canInteractFront =
        Boolean(frontStruct && frontStruct.kind !== 'plank') ||
        Boolean(
          frontProp &&
            (frontProp.kind === 'signpost' ||
              frontProp.kind === 'camp_tent'),
        );
      if (!canInteractFront) {
        if (this.swingCooldown <= 0) {
          this.tryPlaceStructure(held.itemId as StructureKind, tx, ty);
        }
        return;
      }
    }
    if (this.isNearGlitterPond() && !this.canUseNearbyObjectExceptPond()) {
      this.ui.showToast('Maybe I can toss a Fade Coin in here...', 2200);
      return;
    }
    if (this.canUseNearbyObject()) {
      this.interactAction();
    } else {
      this.eatHeldItem();
    }
  }

  private canUseNearbyObjectExceptPond(): boolean {
    const { tx, ty } = this.getTargetTile();
    const curTx = Math.floor(this.px / TILE_SIZE);
    const curTy = Math.floor(this.py / TILE_SIZE);
    for (const k of [this.tileKey(tx, ty), this.tileKey(curTx, curTy)]) {
      const st = this.structures.get(k);
      if (st && st.kind !== 'plank') return true;
    }
    return false;
  }

  private eatHeldItem(): void {
    if (this.swingCooldown > 0) return;
    const slot = this.hotbar[this.selectedIndex];
    if (!slot || ITEMS[slot.itemId].category !== 'food') {
      this.ui.showToast('I should hold something to eat first.');
      return;
    }
    const item = ITEMS[slot.itemId];

    const hasSpecialBuff = Boolean(
      (item.maxHpBonus && this.maxHp < MAX_HP_CAP) ||
        (item.regenDurationSec && item.regenDurationSec > 0) ||
        (item.stormWarmth && item.stormWarmth > 0 && (this.coldChill > 0 || this.fallWinds)) ||
        (item.coolingSec && item.coolingSec > 0 && this.heatwave && this.coolingSec <= 0),
    );
    const needsHunger = Boolean(item.hunger && this.hunger < 99.5);
    const needsThirst = Boolean(item.thirst && this.thirst < 99.5);
    const needsHp = Boolean(item.hp && this.hp < this.maxHp - 0.5);
    if (!hasSpecialBuff && !needsHunger && !needsThirst && !needsHp) {
      sound.play('ui', 0.9, 0.35);
      this.showNpcDialogBubble(this.px, this.py - 18, "I'm already full! I'll save this for later.", 3.0, 'player');
      this.swingCooldown = 0.25;
      return;
    }

    this.consumeItem(item.id, 1);
    if (item.hunger) this.hunger = Math.min(100, this.hunger + item.hunger);
    if (item.thirst) this.thirst = Math.min(100, this.thirst + item.thirst);

    // Steak: permanently increases Max HP by +10 (up to MAX_HP_CAP)
    if (item.maxHpBonus) {
      const prevMax = this.maxHp;
      this.maxHp = Math.min(MAX_HP_CAP, this.maxHp + item.maxHpBonus);
      const gainedMax = this.maxHp - prevMax;
      if (gainedMax > 0) {
        this.spawnFloatingText(this.px, this.py - 28, `+${gainedMax} MAX HP!`, '#ff9e9e');
        this.ui.showToast(`Mmm, steak! I feel way tougher now!`, 2600);
      }
    }

    if (item.hp) this.hp = Math.min(this.maxHp, this.hp + item.hp);

    // Fried Chicken: heals +1 HP every 5 seconds for 30s
    if (item.regenDurationSec && item.regenDurationSec > 0) {
      this.regenSec = Math.max(this.regenSec, item.regenDurationSec);
      this.regenTickTimer = item.regenIntervalSec ?? 5;
      this.spawnFloatingText(this.px, this.py - 18, 'REGEN +1 HP/5s!', '#a8f582');
      this.ui.showToast('Crispy! I feel myself recovering already!', 2600);
    } else if (item.stormWarmth && item.stormWarmth > 0) {
      // Chicken Soup: reduces storm breeze chill by 5 & grants warmth buff
      this.coldChill = Math.max(0, this.coldChill - item.stormWarmth);
      this.stormWarmthSec = Math.max(this.stormWarmthSec, 60);
      this.spawnFloatingText(this.px, this.py - 18, `-${item.stormWarmth} CHILL WARMTH!`, '#ffd47a');
      this.ui.showToast('Ahhh, warm soup! That chases the chill away!', 2600);
    } else if (item.coolingSec) {
      this.coolingSec = Math.max(this.coolingSec, item.coolingSec);
      this.spawnFloatingText(this.px, this.py - 16, 'COOL SHADE!', '#7de8ff');
    } else {
      this.spawnFloatingText(this.px, this.py - 16, `+${item.hunger ?? item.thirst ?? 10}`, '#8ff28c');
    }

    sound.play('eat');
    this.swingCooldown = 0.25;
    this.saveGameNow();
    this.syncHudAndHandle();
  }

  private useSelectedItem(): void {
    if (this.ui.isGachaRevealOpen()) {
      this.dismissGachaReveal();
      return;
    }
    if (this.glitterTossBusy) return;
    if (this.fishingState === 'minigame') return;
    if (this.fishingState === 'biting') {
      this.startFishingMinigame();
      return;
    }
    if (this.fishingState === 'waiting' || this.fishingState === 'casting') {
      this.cancelFishing(true);
      this.swingCooldown = 0.25;
      return;
    }
    if (this.swingCooldown > 0) return;
    const slot = this.hotbar[this.selectedIndex];
    if (!slot) return;
    const item = ITEMS[slot.itemId];

    if (item.id === 'fade_coin') {
      this.tryTossFadeCoin();
      return;
    }

    if (item.id === 'lantern') {
      this.triggerLanternPulse();
      return;
    }

    if (item.id === 'wand_repair_box') {
      this.ui.showToast('Press Use (F) to repair my Magic Wand!', 2200);
      this.swingCooldown = 0.22;
      return;
    }

    if (item.category === 'equipment' && item.equipSlot) {
      this.moveItem({ container: 'hotbar', index: this.selectedIndex }, { container: 'equip', index: item.equipSlot });
      this.ui.showToast(`Put on my ${item.name}!`);
      return;
    }

    if (item.category === 'food') {
      this.ui.showToast(`Looks tasty! Maybe I should eat this ${item.name}.`);
      return;
    }

    const auto = this.getAutoTarget();
    const { tx, ty } = auto;
    const tKey = this.tileKey(tx, ty);

    if (item.category === 'seed' && item.cropType) {
      if (this.currentZone !== 'main' || !isFarmableTile(tx, ty)) {
        this.ui.showToast('I should plant this in my dirt farm plot.');
        this.swingCooldown = 0.22;
        return;
      }
      const plot = this.farms.get(tKey);
      if (!plot) {
        this.ui.showToast('Need to plow the dirt plot first!');
        this.swingCooldown = 0.22;
        return;
      }
      if (!plot.crop) {
        this.consumeItem(item.id, 1);
        plot.crop = item.cropType;
        plot.stage = 0;
        plot.growthTimer = 0;
        plot.withered = false;
        plot.emptyTimer = 0;
        this.refreshFarmPlotVisual(plot);
        this.spendStamina(0.2, 0.25);
        sound.play('harvest', 1.15);
        this.spawnFloatingText(tx * TILE_SIZE + 8, ty * TILE_SIZE, 'Planted!', '#a5f58c');
        this.swingCooldown = 0.22;
        this.saveGameNow();
        this.syncHudAndHandle();
      } else {
        this.ui.showToast('Something is already planted here!');
        this.swingCooldown = 0.22;
      }
      return;
    }

    if (item.category === 'placeable') {
      this.ui.showToast(`Where should I place this ${item.name}?`);
      return;
    }

    if (item.id !== 'magic_wand') return;

    // Magic Wand broken check
    if ((slot.durability ?? MAGIC_WAND_MAX_DURABILITY) <= 0) {
      sound.play('hurt', 1.3, 0.3);
      this.ui.showToast('My wand is broken... need a Repair Box!', 2800);
      this.swingCooldown = 0.35;
      return;
    }

    // All-in-one Magic Wand swing (Sword + Axe + Hoe + Watering Can)
    this.swingCooldown = this.hasEmblem('berserk_wand') ? 0.21 : 0.28;
    this.swingCombo = (this.swingCombo + 1) % 3;
    const isCrit = this.swingCombo === 0;
    const emblemBonusDmg =
      (this.hasEmblem('berserk_wand') ? 2 : 0) + (this.hasEmblem('golden_fortune') ? 1 : 0);

    // 1. Attack nearby monster (auto-targeted or within range)
    const hitMonster =
      auto.monster ??
      this.monsters.find(
        (m) => !m.dying && Math.hypot(m.x - (tx * TILE_SIZE + 8), m.y - (ty * TILE_SIZE + 8)) < 28,
      );
    if (hitMonster) {
      this.tutorialWandUsed = true;
      this.facing = this.vectorToDirection(hitMonster.x - this.px, hitMonster.y - this.py, this.facing);
      this.playPlayerAction('sword', 0.38);
      this.playToolSwingVfx(hitMonster.x, hitMonster.y, item.id, isCrit);
      sound.play('slash', 1.0, 0.45);
      this.damageMonster(hitMonster, (isCrit ? 3 : 2) + emblemBonusDmg, isCrit);
      this.spendStamina(0.35, 0.45);
      this.consumeWandDurability(slot, 1);
      return;
    }

    // 1b. Hunt nearby Chicken or Cow
    const hitAnimal =
      auto.animal ??
      this.animals.find(
        (a) => Math.hypot(a.x - (tx * TILE_SIZE + 8), a.y - (ty * TILE_SIZE + 8)) < 24,
      );
    if (hitAnimal) {
      this.facing = this.vectorToDirection(hitAnimal.x - this.px, hitAnimal.y - this.py, this.facing);
      this.playPlayerAction('sword', 0.38);
      this.playToolSwingVfx(hitAnimal.x, hitAnimal.y, item.id, isCrit);
      sound.play('slash', 1.0, 0.45);
      this.damageAnimal(hitAnimal, isCrit ? 2 : 1, isCrit);
      this.spendStamina(0.3, 0.35);
      this.consumeWandDurability(slot, 1);
      return;
    }

    // 2. Harvest or Water farm plot
    const plot = this.farms.get(tKey);
    if (plot) {
      if (plot.crop && plot.stage >= 3 && !plot.withered) {
        this.playPlayerAction('scythe', 0.4);
        this.playToolSwingVfx(tx * TILE_SIZE + 8, ty * TILE_SIZE + 8, item.id, isCrit);
        this.harvestCrop(plot);
        this.advanceDailyQuest('harvest_crop', 1);
        this.spendStamina(0.25, 0.3);
        this.consumeWandDurability(slot, 1);
        return;
      }
      this.playPlayerAction('water', 0.45);
      plot.watered = true;
      plot.waterTimer = 55;
      plot.withered = false;
      this.refreshFarmPlotVisual(plot);
      this.spendStamina(0.2, 0.3);
      sound.play('splash', 1.2, 0.45);
      this.spawnParticles(tx * TILE_SIZE + 8, ty * TILE_SIZE + 8, 0x67c8ff, 6);
      this.spawnFloatingText(tx * TILE_SIZE + 8, ty * TILE_SIZE, 'Watered!', '#7cd7ff');
      this.consumeWandDurability(slot, 1);
      this.saveGameNow();
      return;
    }

    // 3. Chop / Mine / Forage world resource prop
    const prop = this.props.get(tKey);
    if (prop && prop.hp < 500) {
      this.tutorialWandUsed = true;
      const useScythe = prop.kind === 'bush' || prop.kind === 'mushroom' || prop.kind === 'twig';
      this.playPlayerAction(useScythe ? 'scythe' : 'hoe', 0.4);
      this.playToolSwingVfx(tx * TILE_SIZE + 8, ty * TILE_SIZE + 8, item.id, isCrit);
      this.hitWorldProp(prop, isCrit ? 2 : 1, isCrit);
      this.spendStamina(0.35, 0.45);
      this.consumeWandDurability(slot, 1);
      return;
    }

    // 3b. Break & pick up placed structures in 3 Magic Wand attacks
    const hitStructure = this.structures.get(tKey);
    if (hitStructure && this.isBreakableStructure(hitStructure.kind)) {
      this.hitPlacedStructure(hitStructure, slot, isCrit);
      return;
    }

    // 4. Till clear ground into farm soil (ONLY inside the 5x3 dirt farm grid in Grid 5)
    if (
      this.currentZone === 'main' &&
      isFarmableTile(tx, ty) &&
      this.ground[ty][tx] !== 'water' &&
      !this.props.has(tKey) &&
      !this.structures.has(tKey) &&
      !plot
    ) {
      this.playPlayerAction('hoe', 0.4);
      this.createFarmPlot(tx, ty);
      this.spendStamina(0.25, 0.35);
      sound.play('chop', 1.25, 0.4);
      this.spawnParticles(tx * TILE_SIZE + 8, ty * TILE_SIZE + 8, 0xa8764a, 6);
      this.spawnFloatingText(tx * TILE_SIZE + 8, ty * TILE_SIZE, 'Tilled Soil', '#e5c08b');
      this.consumeWandDurability(slot, 1);
      this.saveGameNow();
      return;
    }

    // 4b. Cast Fishing Rod if standing directly 1 block in front of a River water tile (ponds do NOT count!)
    const riverTile = this.getRiverTileDirectlyInFront();
    if (riverTile) {
      this.startFishingCast(riverTile.tx, riverTile.ty);
      return;
    }

    // 5. Empty sword slash fallback animation + crisp sword SFX
    this.playPlayerAction('sword', 0.36);
    this.playToolSwingVfx(tx * TILE_SIZE + 8, ty * TILE_SIZE + 8, item.id, isCrit);
    sound.play('slash', 1.05, 0.42);
  }

  private getRiverTileDirectlyInFront(): { tx: number; ty: number } | null {
    if (this.inBoat || this.isInteriorZone()) return null;
    const curTx = Math.floor(this.px / TILE_SIZE);
    const curTy = Math.floor(this.py / TILE_SIZE);
    const dx = this.facing === 'right' ? 1 : this.facing === 'left' ? -1 : 0;
    const dy = this.facing === 'down' ? 1 : this.facing === 'up' ? -1 : 0;
    const ftx = curTx + dx;
    const fty = curTy + dy;
    if (ftx < 0 || fty < 0 || ftx >= this.mapW || fty >= this.mapH) return null;
    // Must be actual river or sea water tile (stone ponds are props on grass, so they never match!)
    if (!this.isWaterTile(this.ground[fty]?.[ftx])) return null;
    const fKey = this.tileKey(ftx, fty);
    const st = this.structures.get(fKey);
    if (st && (st.kind === 'plank' || st.kind === 'pier' || st.kind === 'boat' || this.isBrokenBridgeKind(st.kind))) {
      return null;
    }
    const prop = this.props.get(fKey);
    if (prop && prop.solid) return null;
    return { tx: ftx, ty: fty };
  }

  private pickRandomFish(): FishSpeciesDef {
    const rod = this.getActiveRodTier();
    const isSea = this.ground[this.fishingTargetTy]?.[this.fishingTargetTx] === 'sea';
    const pool = FISH_SPECIES.filter((f) => (isSea ? true : !f.seaOnly));
    const weighted = pool.map((f) => {
      const rarity = ITEMS[f.itemId].rarity;
      const rareMult =
        rarity === 'rare' || rarity === 'super_rare' || rarity === 'ultra_rare' ? rod.rareLuckBonus : 1.0;
      const seaBoost = isSea && f.seaOnly ? 1.45 : 1.0;
      return { f, w: f.weight * rareMult * seaBoost };
    });
    const totalWeight = weighted.reduce((sum, item) => sum + item.w, 0);
    let roll = Math.random() * totalWeight;
    for (const item of weighted) {
      roll -= item.w;
      if (roll <= 0) return item.f;
    }
    return pool[0] ?? FISH_SPECIES[0];
  }

  private getFishingBobberWorldPos(): { x: number; y: number } {
    // Exact bobber centers in rebuilt assets/sprites/player_fish.png (48x48 frames, player origin 0.5, 0.72 => anchor at 24, 34.56)
    const px = Math.round(this.px);
    const py = Math.round(this.py);
    switch (this.facing) {
      case 'up':
        return { x: px + 3, y: py - 24 };
      case 'down':
        return { x: px, y: py + 5 };
      case 'left':
        return { x: px - 18, y: py - 4 };
      case 'right':
      default:
        return { x: px + 18, y: py - 4 };
    }
  }

  private spawnFishingRipple(x: number, y: number, energetic = false): void {
    const rx = Math.round(x);
    const ry = Math.round(y);
    const ripple = this.add
      .image(rx, ry, 'water_ripple_0')
      .setOrigin(0.5, 0.5)
      .setScale(0.75)
      .setAlpha(0.92)
      .setDepth(Math.max(1, this.py - 1));

    const dur = energetic ? 380 : 720;
    this.time.delayedCall(Math.round(dur * 0.32), () => {
      if (ripple.active) ripple.setTexture('water_ripple_1');
    });
    this.time.delayedCall(Math.round(dur * 0.66), () => {
      if (ripple.active) ripple.setTexture('water_ripple_2');
    });
    this.tweens.add({
      targets: ripple,
      scale: energetic ? 1.55 : 1.35,
      alpha: 0,
      duration: dur,
      ease: 'Quad.easeOut',
      onComplete: () => ripple.destroy(),
    });
  }

  private startFishingCast(tx: number, ty: number): void {
    this.fishingState = 'casting';
    this.fishingTargetTx = tx;
    this.fishingTargetTy = ty;
    this.fishingTimer = 0.28;
    this.fishingBobPhase = 0;
    this.fishingSplashTimer = 0;
    this.fishingRippleTimer = 0.1;
    this.hookedFish = null;
    // Do NOT play chopping/hoe swing animation when fishing — stay in clean idle stance
    this.actionAnimTimer = 0;
    this.setPlayerIdleFrame();
    sound.play('slash', 1.2, 0.35);
    this.updateFishingRodAndBobberPose(0);
    this.syncHudAndHandle();
  }

  private getActiveFishingGreenHalfWidth(): number {
    const rod = this.getActiveRodTier();
    const base = rod.greenHalfWidth;
    if (!this.hookedFish) return base;
    const rarity: ItemRarity = ITEMS[this.hookedFish.itemId]?.rarity ?? 'common';
    if (rarity === 'ultra_rare') return Math.max(6, Math.round(base * 0.42 * 10) / 10);
    if (rarity === 'super_rare') return Math.max(7.5, Math.round(base * 0.50 * 10) / 10);
    if (rarity === 'rare') return Math.max(9.5, Math.round(base * 0.62 * 10) / 10);
    // Common & Uncommon use normal width
    return base;
  }

  private startFishingMinigame(): void {
    const fish = this.pickRandomFish();
    this.hookedFish = fish;
    this.fishingState = 'minigame';
    this.fishDotPos = 50;
    this.fishDotVel = (Math.random() < 0.5 ? -1 : 1) * fish.driftSpeed * 0.65;
    this.fishDriftDir = this.fishDotVel >= 0 ? 1 : -1;
    this.fishDriftTimer = fish.changeRate * (0.6 + Math.random() * 0.6);
    this.fishCatchProgress = 26;
    this.fishingAlertText?.setVisible(false);
    sound.play('splash', 1.15, 0.55);
    const bob = this.getFishingBobberWorldPos();
    this.spawnParticles(bob.x, bob.y, 0xb8f0ff, 10);
    const greenHalfW = this.getActiveFishingGreenHalfWidth();
    this.ui.setFishingGreenZoneWidth(greenHalfW);
    this.ui.setFishingMinigameOpen(true);
    this.ui.updateFishingMinigame(this.fishDotPos, this.fishCatchProgress, true);
    setTouchControls(null);
    this.syncHudAndHandle();
  }

  private handleFishingSteer(dir: -1 | 1): void {
    if (this.fishingState !== 'minigame') return;
    const greenHalfW = this.getActiveFishingGreenHalfWidth();
    // Each click nudges the dot smoothly toward the clicked side & dampens opposing drift
    this.fishDotPos = Phaser.Math.Clamp(this.fishDotPos + dir * 7.5, 4, 96);
    this.fishDotVel = this.fishDotVel * 0.55 + dir * 18;
    const inGreen = Math.abs(this.fishDotPos - 50) <= greenHalfW;
    this.ui.updateFishingMinigame(this.fishDotPos, this.fishCatchProgress, inGreen);
  }

  private updateFishingRodAndBobberPose(dt: number): void {
    if (this.fishingState === 'idle') return;
    this.fishingBobPhase += dt * 4.2;

    // Hide legacy procedural rod/bobber/line sprites — the crisp rabbit_fish sprite sheet handles the full fishing visual!
    this.fishingRodSprite?.setVisible(false);
    this.fishingBobberSprite?.setVisible(false);
    this.fishingLineGfx?.setVisible(false).clear();

    // Row order in assets/sprites/player_fish.png (5 cols x 4 rows, 48x48 frames):
    // Row 0 = Up/Back, Row 1 = Down/Front, Row 2 = Left, Row 3 = Right
    const rowByDir: Record<Direction, number> = {
      up: 0,
      down: 1,
      left: 2,
      right: 3,
    };
    const row = rowByDir[this.facing];

    // Col 0 = cast, Col 1 = idle/throw, Col 2 = waiting, Col 3 = bite, Col 4 = catch
    let col = 2;
    if (this.fishingState === 'casting') {
      col = this.fishingTimer > 0.14 ? 0 : 1;
    } else if (this.fishingState === 'waiting') {
      col = 2;
    } else if (this.fishingState === 'biting') {
      col = Math.floor(this.fishingBobPhase * 2.2) % 2 === 0 ? 3 : 2;
    } else if (this.fishingState === 'minigame') {
      col = Math.floor(this.fishingBobPhase * 1.8) % 2 === 0 ? 3 : 2;
    } else if (this.fishingState === 'catching') {
      col = 4;
    }

    const frameIdx = row * 5 + col;
    if (this.player.anims.isPlaying) {
      this.player.anims.stop();
    }
    this.player.setTexture('rabbit_fish', frameIdx);
    this.player.setPosition(Math.round(this.px), Math.round(this.py));

    const bob = this.getFishingBobberWorldPos();
    if (this.fishingAlertText) {
      if (this.fishingState === 'biting') {
        this.fishingAlertText
          .setVisible(true)
          .setPosition(bob.x, bob.y - 10 + Math.sin(this.fishingBobPhase * 5) * 1.5);
      } else {
        this.fishingAlertText.setVisible(false);
      }
    }
  }

  private updateFishingState(dt: number): void {
    if (this.fishingState === 'idle') return;
    this.updateFishingRodAndBobberPose(dt);

    if (this.fishingState === 'catching') {
      this.fishingTimer -= dt;
      if (this.fishingTimer <= 0) {
        this.cancelFishing(false);
      }
      return;
    }

    const bob = this.getFishingBobberWorldPos();

    if (this.fishingState === 'casting') {
      this.fishingTimer -= dt;
      if (this.fishingTimer <= 0) {
        const rod = this.getActiveRodTier();
        const anglerMult = this.hasEmblem('keen_angler') ? 0.65 : 1.0;
        this.fishingState = 'waiting';
        this.fishingTimer = Phaser.Math.FloatBetween(2.2, 4.6) * rod.biteMult * anglerMult;
        this.fishingRippleTimer = 0.55;
        sound.play('splash', 1.1, 0.45);
        this.spawnFishingRipple(bob.x, bob.y, true);
        this.spawnParticles(bob.x, bob.y, 0xb8f0ff, 6);
        this.updateFishingRodAndBobberPose(0);
        this.syncHudAndHandle();
      }
      return;
    }

    if (this.fishingState === 'waiting') {
      this.fishingTimer -= dt;
      this.fishingSplashTimer -= dt;
      this.fishingRippleTimer -= dt;
      if (this.fishingRippleTimer <= 0) {
        this.fishingRippleTimer = 0.78;
        this.spawnFishingRipple(bob.x, bob.y, false);
      }
      if (this.fishingSplashTimer <= 0) {
        this.fishingSplashTimer = 1.4;
        this.spawnParticles(bob.x, bob.y, 0xd4f6ff, 2);
      }
      if (this.fishingTimer <= 0) {
        this.fishingState = 'biting';
        this.fishingTimer = 3.5; // auto-reels in if player doesn't strike in time
        this.fishingRippleTimer = 0.12;
        sound.play('splash', 1.35, 0.65);
        this.spawnFishingRipple(bob.x, bob.y, true);
        this.spawnParticles(bob.x, bob.y, 0xffffff, 9);
        this.spawnFloatingText(this.px, this.py - 18, 'STRIKE!', '#ffe45e');
        this.ui.showToast('A fish!', 2000);
        this.syncHudAndHandle();
      }
      return;
    }

    if (this.fishingState === 'biting') {
      this.fishingTimer -= dt;
      this.fishingSplashTimer -= dt;
      this.fishingRippleTimer -= dt;
      if (this.fishingRippleTimer <= 0) {
        this.fishingRippleTimer = 0.25;
        this.spawnFishingRipple(bob.x, bob.y, true);
      }
      if (this.fishingSplashTimer <= 0) {
        this.fishingSplashTimer = 0.35;
        this.spawnParticles(bob.x, bob.y, 0xb8f0ff, 4);
      }
      if (this.fishingTimer <= 0) {
        // Missed the bite — automatically reel the rod back in
        sound.play('splash', 0.85, 0.4);
        this.spawnFloatingText(this.px, this.py - 16, 'Got away...', '#ffba82');
        this.ui.showToast('Aw, it got away...', 2000);
        this.cancelFishing(false);
      }
      return;
    }

    if (this.fishingState === 'minigame' && this.hookedFish) {
      const fish = this.hookedFish;
      this.fishingSplashTimer -= dt;
      this.fishingRippleTimer -= dt;
      if (this.fishingRippleTimer <= 0) {
        this.fishingRippleTimer = 0.34;
        this.spawnFishingRipple(bob.x, bob.y, true);
      }
      if (this.fishingSplashTimer <= 0) {
        this.fishingSplashTimer = 0.45;
        this.spawnParticles(bob.x, bob.y, 0xb8f0ff, 4);
      }

      // Smooth random fish drift based on fish difficulty
      this.fishDriftTimer -= dt;
      if (this.fishDriftTimer <= 0) {
        this.fishDriftTimer = fish.changeRate * (0.55 + Math.random() * 0.9);
        this.fishDriftDir = Math.random() < 0.5 ? -1 : 1;
      }
      // Gently steer away from extreme edges so the fish fights across the bar
      if (this.fishDotPos < 14) this.fishDriftDir = 1;
      if (this.fishDotPos > 86) this.fishDriftDir = -1;

      const targetVel = this.fishDriftDir * fish.driftSpeed;
      this.fishDotVel = Phaser.Math.Linear(this.fishDotVel, targetVel, Math.min(1, dt * 2.8));
      this.fishDotPos = Phaser.Math.Clamp(this.fishDotPos + this.fishDotVel * dt, 4, 96);

      const rod = this.getActiveRodTier();
      const greenHalfW = this.getActiveFishingGreenHalfWidth();
      const inGreen = Math.abs(this.fishDotPos - 50) <= greenHalfW;
      if (inGreen) {
        this.fishCatchProgress = Math.min(100, this.fishCatchProgress + rod.catchRate * dt);
      } else {
        this.fishCatchProgress = Math.max(0, this.fishCatchProgress - 14 * dt);
      }

      this.ui.updateFishingMinigame(this.fishDotPos, this.fishCatchProgress, inGreen);

      if (this.fishCatchProgress >= 100) {
        this.completeFishingCatch(fish);
      } else if (this.fishCatchProgress <= 0) {
        sound.play('splash', 0.85, 0.45);
        this.spawnFloatingText(this.px, this.py - 18, 'Fish escaped!', '#ff9682');
        this.ui.showToast('Aw, it slipped off the hook!', 2200);
        this.cancelFishing(false);
      }
    }
  }

  private completeFishingCatch(fish: FishSpeciesDef): void {
    const added = this.addItem(fish.itemId, 1);
    const wandSlot = this.hotbar[this.selectedIndex];
    if (wandSlot?.itemId === 'magic_wand') {
      this.consumeWandDurability(wandSlot, 1);
    }
    this.spendStamina(0.4, 0.4);
    this.gainExp(fish.exp);
    this.score += fish.score;
    this.advanceDailyQuest('catch_fish', 1);
    const wasFirstTutorialFish =
      Boolean(this.tutorialStep) && !this.tutorialFishCaught && !this.tutorialFishCooked;
    this.tutorialFishCaught = true;
    sound.play('craft', 1.15, 0.6);
    this.spawnParticles(this.px, this.py - 8, 0xffe478, 12);
    this.spawnParticles(this.fishingTargetTx * TILE_SIZE + 8, this.fishingTargetTy * TILE_SIZE + 8, 0xb8f0ff, 10);
    this.spawnFloatingText(this.px, this.py - 18, `+1 ${fish.name}!`, '#a8f582');
    this.ui.showToast(
      !added
        ? `Ooh, a ${fish.name}... but my bag is full!`
        : wasFirstTutorialFish
          ? `Nice! A ${fish.name}! I should cook it at camp.`
          : `Nice! Caught a ${fish.name}!`,
      2600,
    );
    // Display the Catch frame (column 4) briefly before returning to idle
    this.hookedFish = null;
    this.ui.setFishingMinigameOpen(false);
    if (this.screenState === 'playing') {
      this.enableGameplayTouchControls();
    }
    this.fishingState = 'catching';
    this.fishingTimer = 0.55;
    this.updateFishingRodAndBobberPose(0);
    this.saveGameNow();
    this.syncHudAndHandle();
  }

  private cancelFishing(showToast: boolean): void {
    const wasMinigame = this.fishingState === 'minigame';
    const wasFishing = this.fishingState !== 'idle';
    this.fishingState = 'idle';
    this.hookedFish = null;
    this.fishingRodSprite?.setVisible(false);
    this.fishingBobberSprite?.setVisible(false);
    this.fishingLineGfx?.setVisible(false).clear();
    this.fishingAlertText?.setVisible(false);
    this.ui.setFishingMinigameOpen(false);
    if (wasFishing && !this.isDefeated) {
      this.setPlayerIdleFrame();
    }
    if (wasMinigame && this.screenState === 'playing') {
      this.enableGameplayTouchControls();
    }
    if (showToast) {
      this.spawnFloatingText(this.px, this.py - 14, 'Reeled in', '#d9f0ff');
    }
    this.syncHudAndHandle();
  }

  private hitPlacedStructure(targetSt: StructureEntity, wandSlot: InventorySlot, isCrit: boolean): void {
    const st = this.resolvePrimaryStructure(targetSt) ?? targetSt;
    const isBiggerChest = st.kind === 'bigger_chest';
    const wx = isBiggerChest ? (st.tx + 1) * TILE_SIZE : st.tx * TILE_SIZE + 8;
    const wy = st.ty * TILE_SIZE + 4;
    this.playPlayerAction('sword', 0.38);
    this.playToolSwingVfx(wx, wy, 'magic_wand', isCrit);

    const isStone = st.kind === 'well' || st.kind === 'campfire' || st.kind === 'lamppost';
    sound.play(isStone ? 'mine' : 'chop', 1.05, 0.5);
    this.spawnParticles(wx, wy, isStone ? 0xb6c4cc : 0xc98a4b, 6);

    st.hp = Math.max(0, (st.hp ?? 3) - 1);
    const hitsDone = (st.maxHp ?? 3) - st.hp;
    this.flashSpriteWithWhiteOutline(st.sprite, st.hp <= 0);
    this.spendStamina(0.2, 0.25);
    this.consumeWandDurability(wandSlot, 1);

    if (st.hp > 0) {
      this.spawnFloatingText(wx, wy - 8, `${hitsDone}/${st.maxHp ?? 3}`, '#ffe484');
      return;
    }

    // 3rd hit: safely return any chest contents first before picking up the Chest / Bigger Chest itself
    if ((st.kind === 'chest' || st.kind === 'bigger_chest') && st.chestSlots) {
      for (let i = 0; i < st.chestSlots.length; i++) {
        const cs = st.chestSlots[i];
        if (!cs) continue;
        if (this.addItem(cs.itemId, cs.count)) {
          st.chestSlots[i] = null;
        } else {
          st.hp = 1;
          this.ui.showToast('Too heavy! I should empty this chest first.', 2600);
          return;
        }
      }
    }

    const itemId: ItemId = isBiggerChest ? 'chest' : (st.kind as ItemId);
    const returnCount = isBiggerChest ? 2 : 1;
    if (!this.addItem(itemId, returnCount)) {
      st.hp = 1;
      return;
    }

    if (this.openChest === st) this.closeChest();
    if (this.editingSign === st) {
      this.closeSignModal();
      this.closeArrowSignModal();
    }

    this.structures.delete(this.tileKey(st.tx, st.ty));
    if (isBiggerChest) {
      const partnerKey = this.tileKey(st.tx + 1, st.ty);
      const partner = this.structures.get(partnerKey);
      if (partner && partner.kind === 'bigger_chest_part') {
        this.structures.delete(partnerKey);
        partner.sprite.destroy();
      }
    }
    if (st.kind === 'boat') {
      const bi = this.boats.indexOf(st);
      if (bi !== -1) this.boats.splice(bi, 1);
    }
    this.tweens.killTweensOf(st.sprite);
    st.sprite.destroy();
    st.glow?.destroy();
    if (st.kind === 'fence' || st.kind === 'fence_gate') {
      this.refreshFenceConnections(st.tx, st.ty);
    }

    sound.play('harvest', 1.15, 0.55);
    this.spawnParticles(wx, wy, 0xffe484, 10);
    this.spawnFloatingText(wx, wy - 8, `+${returnCount} ${ITEMS[itemId].name}`, '#a8f582');
    this.saveGameNow();
    this.syncHudAndHandle();
  }

  private damageAnimal(a: AnimalEntity, dmg: number, isCrit: boolean): void {
    a.hp -= dmg;
    a.hitFlashTimer = 0.25;
    a.fleeTimer = 3.0;
    const ang = Math.atan2(a.y - this.py, a.x - this.px);
    a.wanderAngle = ang;
    a.vx = Math.cos(ang) * 65;
    a.vy = Math.sin(ang) * 65;
    this.flashSpriteWithWhiteOutline(a.sprite, isCrit);
    sound.play('slash_hit', isCrit ? 1.15 : 1.0, 0.5);

    if (a.hp <= 0) {
      const idx = this.animals.indexOf(a);
      if (idx !== -1) this.animals.splice(idx, 1);
      const ax = a.x;
      const ay = a.y;
      a.sprite.destroy();
      a.shadow?.destroy();
      this.spawnParticles(ax, ay, a.kind === 'chicken' ? 0xfff5e0 : 0xd9a06c, 10);

      if (a.kind === 'chicken') {
        const count = Math.random() < 0.4 ? 2 : 1;
        this.addItem('raw_chicken', count);
        this.score += 20;
        this.spawnFloatingText(ax, ay - 10, `+${count} Raw Chicken`, '#ffe0b5');
        this.gainExp(2, ax, ay - 22);
      } else {
        const count = Math.random() < 0.45 ? 2 : 1;
        this.addItem('raw_beef', count);
        this.score += 35;
        this.spawnFloatingText(ax, ay - 10, `+${count} Beef`, '#ff9c9c');
        this.gainExp(4, ax, ay - 22);
      }
      this.saveGameNow();
      this.syncHudAndHandle();
    } else if (isCrit) {
      this.spawnFloatingText(a.x, a.y - 12, 'CRIT!', '#fff59c');
    }
  }

  private playPlayerAction(
    kind: 'hoe' | 'scythe' | 'sword' | 'water' | 'hurt' | 'defeat',
    durationSec: number,
  ): void {
    this.actionAnimTimer = Math.max(this.actionAnimTimer, durationSec);
    this.player.play(`rabbit_${kind}_${this.facing}`, false);
  }

  private playToolSwingVfx(wx: number, wy: number, toolId: ItemId, isCrit: boolean): void {
    const glow = this.add
      .image(wx, wy, 'soft_glow')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setTint(isCrit ? 0xfff7b8 : 0xffffff)
      .setScale(isCrit ? 0.72 : 0.42)
      .setAlpha(isCrit ? 0.95 : 0.65)
      .setDepth(wy + 30);

    const icon = this.add
      .image(wx, wy, ITEMS[toolId].iconKey)
      .setScale(isCrit ? 1.25 : 1.0)
      .setTint(0xffffff)
      .setTintMode(Phaser.TintModes.FILL)
      .setDepth(wy + 31);

    const startAngle = this.facing === 'left' ? 40 : -40;
    const endAngle = this.facing === 'left' ? -65 : 65;
    icon.setAngle(startAngle);

    this.tweens.add({
      targets: icon,
      angle: endAngle,
      alpha: 0,
      duration: 140,
      ease: 'Cubic.easeOut',
      onComplete: () => icon.destroy(),
    });
    this.tweens.add({
      targets: glow,
      scale: isCrit ? 1.15 : 0.65,
      alpha: 0,
      duration: 180,
      ease: 'Quad.easeOut',
      onComplete: () => glow.destroy(),
    });
  }

  private flashSpriteWithWhiteOutline(
    sprite: Phaser.GameObjects.Image | Phaser.GameObjects.Sprite,
    isCrit: boolean,
  ): void {
    const halo = this.add
      .image(sprite.x, sprite.y - 6, 'soft_glow')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setTint(isCrit ? 0xfff8c8 : 0xffffff)
      .setScale(isCrit ? 0.95 : 0.58)
      .setAlpha(isCrit ? 0.95 : 0.7)
      .setDepth(sprite.depth - 0.1);

    this.tweens.add({
      targets: halo,
      scale: halo.scale * 1.35,
      alpha: 0,
      duration: 210,
      onComplete: () => halo.destroy(),
    });

    sprite.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    const origX = sprite.x;
    this.tweens.add({
      targets: sprite,
      x: origX + (isCrit ? 2.5 : 1.5),
      yoyo: true,
      duration: 50,
      repeat: 1,
      onComplete: () => {
        if (sprite.active) {
          sprite.x = origX;
          sprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
        }
      },
    });
  }

  private hitWorldProp(prop: PropEntity, dmg: number, isCrit: boolean): void {
    prop.hp -= dmg;
    if (prop.hp > 0) {
      this.flashSpriteWithWhiteOutline(prop.sprite, isCrit);
    }

    const wx = prop.tx * TILE_SIZE + 8;
    const wy = prop.ty * TILE_SIZE + 4;

    if (prop.kind === 'boulder' || prop.kind === 'rock') {
      sound.play(isCrit ? 'crit' : 'mine');
      this.spawnParticles(wx, wy, 0xb6c4cc, isCrit ? 10 : 5);
    } else if (prop.kind === 'bush' || prop.kind === 'mushroom') {
      sound.play(isCrit ? 'crit' : 'harvest');
      this.spawnParticles(wx, wy, 0x76d475, isCrit ? 9 : 5);
    } else {
      sound.play(isCrit ? 'crit' : 'chop');
      this.spawnParticles(wx, wy, 0xc98a4b, isCrit ? 10 : 5);
    }

    if (isCrit) {
      this.spawnFloatingText(wx, wy - 10, 'CRIT!', '#fff59c');
    }

    if (prop.hp <= 0) {
      this.props.delete(this.tileKey(prop.tx, prop.ty));
      this.tweens.killTweensOf(prop.sprite);
      prop.sprite.destroy();
      this.score += isCrit ? 20 : 12;

      const timberBonus = this.hasEmblem('timber_striker') ? 1 : 0;
      switch (prop.kind) {
        case 'tree_oak':
        case 'tree_pine':
        case 'tree_palm': {
          const woodAmt = (isCrit ? 3 : 2) + timberBonus;
          this.addItem('wood', woodAmt);
          this.advanceDailyQuest('chop_wood', woodAmt);
          this.spawnFloatingText(wx, wy, `+${woodAmt} Wood`, '#f2cf8d');
          this.spawnProp(prop.tx, prop.ty, 'stump_big', 0, 2, true);
          break;
        }
        case 'stump_big':
        case 'stump_small':
          this.addItem('wood', 1);
          this.advanceDailyQuest('chop_wood', 1);
          this.spawnFloatingText(wx, wy, '+1 Wood', '#f2cf8d');
          break;
        case 'twig':
        case 'log_fallen': {
          const woodAmt = prop.kind === 'log_fallen' ? 2 : 1;
          this.addItem('wood', woodAmt);
          this.advanceDailyQuest('chop_wood', woodAmt);
          this.spawnFloatingText(wx, wy, `+${woodAmt} Wood`, '#f2cf8d');
          break;
        }
        case 'boulder':
        case 'rock': {
          const stoneAmt = (isCrit ? 3 : 2) + timberBonus;
          this.addItem('stone', stoneAmt);
          this.advanceDailyQuest('mine_stone', stoneAmt);
          this.spawnFloatingText(wx, wy, `+${stoneAmt} Stone`, '#cfdbe3');
          break;
        }
        case 'bush':
          if (prop.variant >= 2) {
            this.addItem('red_berry', 1);
            this.addItem('fiber', 1);
            this.spawnFloatingText(wx, wy, '+1 Red Berry', '#ff7a8a');
          } else {
            this.addItem('shade_leaf', 1);
            this.addItem('fiber', 1);
            if (Math.random() < 0.1) this.addItem('seed_strawberry', 1);
            this.spawnFloatingText(wx, wy, '+1 Shade Leaf', '#7ee89c');
          }
          break;
        case 'mushroom':
          this.addItem('mushroom', 1);
          this.spawnFloatingText(wx, wy, '+1 Wild Shroom', '#ff9d8f');
          break;
      }
      this.saveGameNow();
      this.syncHudAndHandle();
    }
  }

  private spawnStructureEntity(
    kind: StructureKind,
    tx: number,
    ty: number,
    open = false,
    savedChestSlots?: Array<InventorySlot | null>,
    signText?: string,
    signDirections?: SignDirections,
    orientation?: 'h' | 'v',
  ): StructureEntity {
    const wx = tx * TILE_SIZE + 8;
    const wy = ty * TILE_SIZE + 12;

    let sprite: Phaser.GameObjects.Sprite | Phaser.GameObjects.Image;
    let glow: Phaser.GameObjects.Image | undefined;
    let solid = true;

    switch (kind) {
      case 'bench':
        sprite = this.add.image(wx, wy, 'carpenter_bench_prop').setOrigin(0.5, 0.85);
        this.benchUnlocked = true;
        break;
      case 'workbench':
        sprite = this.add.image(wx, wy, 'workbench_prop').setOrigin(0.5, 0.85);
        this.benchUnlocked = true;
        this.workbenchUnlocked = true;
        break;
      case 'campfire': {
        const cf = this.add.sprite(wx, wy, 'campfire', 0).setOrigin(0.5, 0.85);
        if (this.graphicsSettings.quality === 'high') {
          cf.play('campfire_burn');
        }
        sprite = cf;
        glow = this.add
          .image(wx, wy - 6, 'soft_glow')
          .setBlendMode(Phaser.BlendModes.ADD)
          .setTint(0xffa43c)
          .setScale(1.7)
          .setAlpha(0.28)
          .setDepth(9010);
        break;
      }
      case 'bed':
        sprite = this.add.image(wx, wy, 'bed_prop').setOrigin(0.5, 0.85);
        break;
      case 'sign':
        sprite = this.add.image(wx, wy, 'props', 'signpost').setOrigin(0.5, 0.85);
        break;
      case 'fence':
        sprite = this.add
          .image(wx, ty * TILE_SIZE + 8, orientation === 'v' ? 'fence_v_single' : 'fence_h_single')
          .setOrigin(0.5, 0.5);
        break;
      case 'fence_gate': {
        const gOrient = orientation === 'v' ? 'v' : 'h';
        const gTex = open ? `fence_gate_${gOrient}_open` : `fence_gate_${gOrient}_closed`;
        sprite = this.add.image(wx, ty * TILE_SIZE + 8, gTex).setOrigin(0.5, 0.5);
        solid = !open;
        break;
      }
      case 'chest':
        sprite = this.add.sprite(wx, ty * TILE_SIZE + 14, 'chest', 0).setOrigin(0.5, 0.92);
        solid = true;
        break;
      case 'house': {
        const houseCenterX = Math.round(((HOUSE_FOOTPRINT.minX + HOUSE_FOOTPRINT.maxX + 1) * TILE_SIZE) / 2);
        const houseBottomY = Math.round((HOUSE_FOOTPRINT.maxY + 1) * TILE_SIZE + 2);
        sprite = this.add.image(houseCenterX, houseBottomY, 'cozy_house').setOrigin(0.5, 1);
        this.houseBuilt = true;
        glow = this.add
          .image(houseCenterX, houseBottomY - 22, 'soft_glow')
          .setBlendMode(Phaser.BlendModes.ADD)
          .setTint(0xffd97d)
          .setScale(2.35)
          .setAlpha(this.isNightTime() ? 0.26 : 0)
          .setDepth(9010);
        break;
      }
      case 'house_ruin': {
        const houseCenterX = Math.round(((HOUSE_FOOTPRINT.minX + HOUSE_FOOTPRINT.maxX + 1) * TILE_SIZE) / 2);
        const houseBottomY = Math.round((HOUSE_FOOTPRINT.maxY + 1) * TILE_SIZE + 2);
        sprite = this.add.image(houseCenterX, houseBottomY, 'cozy_house_ruin').setOrigin(0.5, 1);
        break;
      }
      case 'lamppost':
        sprite = this.add
          .image(wx, wy, 'props', this.isNightTime() ? 'lamppost_on' : 'lamppost_off')
          .setOrigin(0.5, 0.9);
        glow = this.add
          .image(wx, wy - 16, 'soft_glow')
          .setBlendMode(Phaser.BlendModes.ADD)
          .setTint(0xffe082)
          .setScale(1.65)
          .setAlpha(this.isNightTime() ? 0.30 : 0)
          .setDepth(9010);
        break;
      case 'plank':
        sprite = this.add.image(tx * TILE_SIZE + 8, ty * TILE_SIZE + 8, 'props', 'plank_bridge').setOrigin(0.5, 0.5);
        solid = false;
        break;
      case 'cliff_bridge':
        sprite = this.add.image(tx * TILE_SIZE + 8, ty * TILE_SIZE + 8, 'cliff_bridge').setOrigin(0.5, 0.5);
        solid = false;
        break;
      case 'pier': {
        const pierKey =
          tx <= 28
            ? 'fishing_pier_end'
            : this.ground[ty]?.[tx] !== 'water'
              ? 'fishing_pier_bank'
              : 'fishing_pier_mid';
        sprite = this.add.image(tx * TILE_SIZE + 8, ty * TILE_SIZE + 8, pierKey).setOrigin(0.5, 0.5);
        solid = false;
        break;
      }
      case 'broken_bridge_left':
      case 'broken_bridge_gap':
      case 'broken_bridge_right':
        sprite = this.add.image(tx * TILE_SIZE + 8, ty * TILE_SIZE + 8, kind).setOrigin(0.5, 0.5);
        solid = true;
        break;
      case 'boat':
        sprite = this.add.image(tx * TILE_SIZE + 8, ty * TILE_SIZE + 8, 'boat', 'boat_right_0').setOrigin(0.5, 0.5);
        solid = false;
        break;
      case 'well':
        sprite = this.add.image(wx, wy, 'props', 'roofed_well').setOrigin(0.5, 0.85);
        break;
      case 'furn_shelf':
        sprite = this.add.image(wx, wy, 'furn_shelf').setOrigin(0.5, 0.86);
        break;
      case 'furn_bulletin':
        sprite = this.add.image(wx, wy, 'furn_bulletin').setOrigin(0.5, 0.86);
        break;
      case 'furn_chair':
        sprite = this.add.image(wx, wy, 'furn_chair').setOrigin(0.5, 0.86);
        break;
      case 'furn_crate':
        sprite = this.add.image(wx, wy, 'furn_crate').setOrigin(0.5, 0.85);
        break;
      case 'furn_barrel':
        sprite = this.add.image(wx, wy, 'furn_barrel').setOrigin(0.5, 0.86);
        break;
      case 'furn_table':
        sprite = this.add.image(wx, wy, 'furn_table').setOrigin(0.5, 0.85);
        break;
      case 'furn_signpost':
        sprite = this.add.image(wx, wy, 'furn_signpost').setOrigin(0.5, 0.88);
        break;
      case 'furn_hanging_sign':
        sprite = this.add.image(wx, wy, 'furn_hanging_sign').setOrigin(0.5, 0.88);
        break;
      case 'bigger_chest':
        sprite = this.add.sprite((tx + 1) * TILE_SIZE, ty * TILE_SIZE + 14, 'bigger_chest', 0).setOrigin(0.5, 0.92);
        solid = true;
        break;
      case 'bigger_chest_part':
        sprite = this.add.image(wx, wy, 'chest', 0).setAlpha(0).setVisible(false);
        solid = true;
        break;
      case 'gravestone':
        sprite = this.add.image(wx, wy, 'gravestone').setOrigin(0.5, 0.85);
        solid = false;
        glow = this.add
          .image(wx, wy - 8, 'soft_glow')
          .setBlendMode(Phaser.BlendModes.ADD)
          .setTint(0x9bd6ff)
          .setScale(0.9)
          .setAlpha(0.28)
          .setDepth(wy - 0.5);
        break;
      default:
        sprite = this.add.image(wx, wy, 'chest', 0).setVisible(false);
        solid = false;
        break;
    }

    const isBridgeTile =
      kind === 'plank' || kind === 'cliff_bridge' || kind === 'pier' || this.isBrokenBridgeKind(kind);
    sprite.setDepth(
      isBridgeTile
        ? 5
        : kind === 'boat'
          ? 7
          : kind === 'house' || kind === 'house_ruin'
            ? ty * TILE_SIZE + 31
            : wy,
    );
    let chestSlots: Array<InventorySlot | null> | undefined;
    if (kind === 'chest' || kind === 'bigger_chest') {
      const cap = kind === 'bigger_chest' ? BIGGER_CHEST_SIZE : CHEST_SIZE;
      chestSlots = new Array<InventorySlot | null>(cap).fill(null);
      if (Array.isArray(savedChestSlots)) {
        for (let i = 0; i < Math.min(cap, savedChestSlots.length); i++) {
          const s = savedChestSlots[i];
          if (s && ITEMS[s.itemId]) chestSlots[i] = { itemId: s.itemId, count: s.count };
        }
      }
    } else if (kind === 'gravestone') {
      chestSlots = [];
      if (Array.isArray(savedChestSlots)) {
        for (const s of savedChestSlots) {
          if (s && ITEMS[s.itemId]) chestSlots.push({ itemId: s.itemId, count: s.count });
        }
      }
    }

    const st: StructureEntity = {
      id: this.nextEntityId++,
      tx,
      ty,
      kind,
      solid,
      hp: 3,
      maxHp: 3,
      open,
      orientation: kind === 'fence' || kind === 'fence_gate' ? (orientation ?? 'h') : undefined,
      signText:
        kind === 'sign' || kind === 'furn_hanging_sign'
          ? (signText ?? '')
          : undefined,
      signDirections:
        kind === 'furn_signpost'
          ? signDirections
            ? { ...signDirections }
            : {}
          : undefined,
      chestSlots,
      sprite,
      glow,
    };
    this.structures.set(this.tileKey(tx, ty), st);
    if (kind === 'bigger_chest') {
      const partnerKey = this.tileKey(tx + 1, ty);
      const existingPartner = this.structures.get(partnerKey);
      if (existingPartner && existingPartner.kind === 'bigger_chest_part') {
        existingPartner.sprite.destroy();
      }
      const partnerSprite = this.add
        .image((tx + 1) * TILE_SIZE + 8, wy, 'chest', 0)
        .setAlpha(0)
        .setVisible(false);
      const partnerSt: StructureEntity = {
        id: this.nextEntityId++,
        tx: tx + 1,
        ty,
        kind: 'bigger_chest_part',
        solid: true,
        hp: 3,
        maxHp: 3,
        linkedTx: tx,
        linkedTy: ty,
        sprite: partnerSprite,
      };
      this.structures.set(partnerKey, partnerSt);
    }
    if (kind === 'boat') {
      this.boats.push(st);
    }
    if (kind === 'fence' || kind === 'fence_gate') {
      this.refreshFenceConnections(tx, ty);
    }
    return st;
  }

  private isFenceLike(tx: number, ty: number): boolean {
    const st = this.structures.get(this.tileKey(tx, ty));
    return Boolean(st && (st.kind === 'fence' || st.kind === 'fence_gate'));
  }

  private updateSingleFenceVisual(tx: number, ty: number): void {
    const st = this.structures.get(this.tileKey(tx, ty));
    if (!st || st.kind !== 'fence') return;
    let mask = 0;
    if (this.isFenceLike(tx, ty - 1)) mask |= 1;
    if (this.isFenceLike(tx + 1, ty)) mask |= 2;
    if (this.isFenceLike(tx, ty + 1)) mask |= 4;
    if (this.isFenceLike(tx - 1, ty)) mask |= 8;
    const texKey =
      mask > 0
        ? `fence_${mask}`
        : st.orientation === 'v'
          ? 'fence_v_single'
          : 'fence_h_single';
    if (this.textures.exists(texKey)) {
      st.sprite
        .setTexture(texKey)
        .setOrigin(0.5, 0.5)
        .setPosition(tx * TILE_SIZE + 8, ty * TILE_SIZE + 8);
    }
  }

  private refreshFenceConnections(tx: number, ty: number): void {
    this.updateSingleFenceVisual(tx, ty);
    this.updateSingleFenceVisual(tx, ty - 1);
    this.updateSingleFenceVisual(tx + 1, ty);
    this.updateSingleFenceVisual(tx, ty + 1);
    this.updateSingleFenceVisual(tx - 1, ty);
  }

  private isBedSideTileClear(tx: number, ty: number): boolean {
    if (this.isTileBlocked(tx, ty, false, false, false)) return false;
    const k = this.tileKey(tx, ty);
    if (this.structures.has(k)) {
      const st = this.structures.get(k)!;
      if (st.solid) return false;
    }
    const prop = this.props.get(k);
    if (prop && prop.solid) return false;
    return true;
  }

  private rotateHeldFence(): void {
    const heldSlot = this.hotbar[this.selectedIndex];
    if (!heldSlot || (heldSlot.itemId !== 'fence' && heldSlot.itemId !== 'fence_gate')) return;
    this.fenceOrientation = this.fenceOrientation === 'h' ? 'v' : 'h';
    sound.play('ui', 1.15, 0.5);
    this.syncHudAndHandle();
  }

  private getStructureVisualBounds(
    kind: StructureKind,
    tx: number,
    ty: number,
  ): { minX: number; maxX: number; minY: number; maxY: number } {
    const cx = tx * TILE_SIZE + 8;
    const minY = ty * TILE_SIZE + 2;
    const maxY = ty * TILE_SIZE + 14;
    if (kind === 'bench' || kind === 'workbench' || kind === 'furn_bulletin') {
      // Wide prop centered on tile -> needs clearance from adjacent structures
      return { minX: cx - 13, maxX: cx + 13, minY, maxY };
    }
    if (kind === 'well' || kind === 'furn_barrel' || kind === 'furn_shelf') {
      return { minX: cx - 10, maxX: cx + 10, minY, maxY };
    }
    if (kind === 'bigger_chest') {
      return { minX: tx * TILE_SIZE + 1, maxX: (tx + 2) * TILE_SIZE - 1, minY, maxY };
    }
    if (kind === 'bed') {
      return { minX: cx - 8, maxX: cx + 8, minY: ty * TILE_SIZE + 1, maxY: ty * TILE_SIZE + 15 };
    }
    if (kind === 'house') {
      return {
        minX: HOUSE_FOOTPRINT.minX * TILE_SIZE,
        maxX: (HOUSE_FOOTPRINT.maxX + 1) * TILE_SIZE,
        minY: HOUSE_FOOTPRINT.minY * TILE_SIZE,
        maxY: (HOUSE_FOOTPRINT.maxY + 1) * TILE_SIZE,
      };
    }
    return { minX: cx - 7, maxX: cx + 7, minY, maxY };
  }

  private rectsOverlap(
    a: { minX: number; maxX: number; minY: number; maxY: number },
    b: { minX: number; maxX: number; minY: number; maxY: number },
  ): boolean {
    return a.minX < b.maxX && a.maxX > b.minX && a.minY < b.maxY && a.maxY > b.minY;
  }

  private tryPlaceStructure(kind: StructureKind, tx: number, ty: number): void {
    if (
      kind === 'plank' ||
      kind === 'house' ||
      kind === 'gravestone' ||
      kind === 'pier' ||
      kind === 'bigger_chest' ||
      kind === 'bigger_chest_part' ||
      kind === 'broken_bridge_left' ||
      kind === 'broken_bridge_gap' ||
      kind === 'broken_bridge_right'
    ) {
      return;
    }
    if (this.currentZone === 'fishing_hut') {
      this.ui.showToast('Better not leave my stuff in Robu\'s hut.');
      return;
    }
    const tKey = this.tileKey(tx, ty);
    const tileGround = this.ground[ty]?.[tx];
    const isWater = this.isWaterTile(tileGround);
    const isElevated = tileGround === 'highground' || tileGround === 'cliff';
    const def = ITEMS[kind as ItemId];

    // Inside Cozy House rules: allow furniture/stations (Chest, Bench, Workbench, Bed, Campfire, Lamppost, Fence, Furniture)
    // Block Signs, Boats, Planks, Wells inside the House!
    if (this.currentZone === 'house') {
      if (kind === 'sign' || kind === 'furn_signpost' || kind === 'furn_hanging_sign') {
        this.ui.showToast('A sign belongs outside, not indoors.');
        return;
      }
      if (kind === 'boat' || kind === 'well') {
        this.ui.showToast(`I should place this ${def.name} outside.`);
        return;
      }
      // Keep interior walls and doorway/doormat clear
      if (tx <= 0 || tx >= HOUSE_INTERIOR_W - 1 || ty <= 1 || ty >= HOUSE_INTERIOR_H - 1) {
        this.ui.showToast('Needs to go on the wooden floor.');
        return;
      }
      if (
        (kind === 'bench' || kind === 'workbench' || kind === 'furn_bulletin') &&
        (tx <= 1 || tx >= HOUSE_INTERIOR_W - 2)
      ) {
        this.ui.showToast('Too close to the wall...');
        return;
      }
      if (tx === HOUSE_DOORMAT.tx && ty === HOUSE_DOORMAT.ty) {
        this.ui.showToast('Better not block my own doorway!');
        return;
      }
    } else {
      if (isElevated) {
        this.ui.showToast('Can\'t place that on a cliff.');
        return;
      }
      if (def.placeWaterOnly && !isWater) {
        this.ui.showToast(`That needs to go in the water.`);
        return;
      }
      if (def.placeLandOnly && isWater) {
        this.ui.showToast(`That needs solid ground.`);
        return;
      }
      if (
        this.currentZone === 'main' &&
        this.houseBuilt &&
        tx >= HOUSE_FOOTPRINT.minX &&
        tx <= HOUSE_FOOTPRINT.maxX &&
        ty >= HOUSE_FOOTPRINT.minY &&
        ty <= HOUSE_FOOTPRINT.maxY
      ) {
        this.ui.showToast('My house is right there!');
        return;
      }
      if (
        this.currentZone === 'north' &&
        tx >= FISHING_HUT_FOOTPRINT.minX &&
        tx <= FISHING_HUT_FOOTPRINT.maxX &&
        ty >= FISHING_HUT_FOOTPRINT.minY &&
        ty <= FISHING_HUT_FOOTPRINT.maxY
      ) {
        this.ui.showToast('Robu\'s hut is right there!');
        return;
      }
      if (this.currentZone === 'main' && kind === 'bed' && (this.farms.has(tKey) || isFarmableTile(tx, ty))) {
        this.ui.showToast('Don\'t want to put my bed on the crops!');
        return;
      }
    }

    if (this.structures.has(tKey) || (this.props.has(tKey) && this.props.get(tKey)!.kind !== 'lilypad')) {
      this.ui.showToast('Something\'s already there.');
      return;
    }

    // Bed placement rule: both left (tx - 1, ty) and right (tx + 1, ty) tiles must be empty/walkable
    if (kind === 'bed') {
      if (!this.isBedSideTileClear(tx - 1, ty) || !this.isBedSideTileClear(tx + 1, ty)) {
        sound.play('ui', 0.85, 0.45);
        this.showPlayerBubble('No empty room enough for me to get up after bed', 3.4);
        this.swingCooldown = 0.25;
        return;
      }
    }

    // Prevent visual overlap between wide/adjacent placed structures (e.g. Workbench next to Chest)
    const candidateBounds = this.getStructureVisualBounds(kind, tx, ty);
    for (const existing of this.structures.values()) {
      if (existing.kind === 'plank') continue;
      if (this.rectsOverlap(candidateBounds, this.getStructureVisualBounds(existing.kind, existing.tx, existing.ty))) {
        this.ui.showToast('Too close to the other one.');
        return;
      }
    }
    for (const existingProp of this.props.values()) {
      if (!existingProp.solid) continue;
      const pBounds = {
        minX: existingProp.tx * TILE_SIZE + 1,
        maxX: existingProp.tx * TILE_SIZE + 15,
        minY: existingProp.ty * TILE_SIZE + 2,
        maxY: existingProp.ty * TILE_SIZE + 14,
      };
      if (this.rectsOverlap(candidateBounds, pBounds)) {
        this.ui.showToast('Not enough room here.');
        return;
      }
    }

    this.consumeItem(kind as ItemId, 1);

    // Auto-merge 2 normal Chests placed side-by-side horizontally into a Bigger Chest (48 slots)!
    if (kind === 'chest') {
      const leftSt = this.structures.get(this.tileKey(tx - 1, ty));
      const rightSt = this.structures.get(this.tileKey(tx + 1, ty));
      const mergeNeighbor =
        leftSt && leftSt.kind === 'chest'
          ? leftSt
          : rightSt && rightSt.kind === 'chest'
            ? rightSt
            : null;
      if (mergeNeighbor) {
        const leftTx = Math.min(tx, mergeNeighbor.tx);
        const mergedSlots = new Array<InventorySlot | null>(BIGGER_CHEST_SIZE).fill(null);
        if (mergeNeighbor.chestSlots) {
          for (let i = 0; i < Math.min(CHEST_SIZE, mergeNeighbor.chestSlots.length); i++) {
            const s = mergeNeighbor.chestSlots[i];
            if (s) mergedSlots[i] = { ...s };
          }
        }
        if (this.openChest === mergeNeighbor) this.closeChest();
        this.structures.delete(this.tileKey(mergeNeighbor.tx, mergeNeighbor.ty));
        this.tweens.killTweensOf(mergeNeighbor.sprite);
        mergeNeighbor.sprite.destroy();
        mergeNeighbor.glow?.destroy();

        this.spawnStructureEntity('bigger_chest', leftTx, ty, false, mergedSlots);
        sound.play('craft', 1.08, 0.6);
        this.spawnParticles((leftTx + 1) * TILE_SIZE, ty * TILE_SIZE + 8, 0xffe484, 14);
        this.ui.showToast('Merged into a Bigger Chest (48 slots)!', 2600);
        this.saveGameNow();
        this.syncHudAndHandle();
        return;
      }
    }

    this.spawnStructureEntity(
      kind,
      tx,
      ty,
      false,
      undefined,
      undefined,
      undefined,
      kind === 'fence' || kind === 'fence_gate' ? this.fenceOrientation : undefined,
    );

    if (kind === 'bench') {
      this.ui.showToast('Carpenter Bench is ready!', 2400);
    } else if (kind === 'workbench') {
      this.ui.showToast('Workbench is all set up!', 2400);
    } else if (kind === 'bed') {
      this.ui.showToast('Cozy Bed is ready for tonight!', 2400);
    } else if (kind === 'campfire') {
      this.ui.showToast('Nice warm campfire!', 2400);
    } else if (kind === 'sign') {
      this.ui.showToast('Put up a sign!', 2200);
    }

    this.spendStamina(0.2, 0.25);
    sound.play(kind === 'boat' ? 'splash' : 'place');
    this.score += 30;
    this.spawnParticles(tx * TILE_SIZE + 8, ty * TILE_SIZE + 8, 0xf2d38a, 7);
    this.swingCooldown = 0.25;
    this.saveGameNow();
    this.syncHudAndHandle();
    if (this.tutorialStep) {
      this.evaluateTutorialProgress();
      this.syncTutorialUi();
    }
  }

  private repairBrokenBridge(): void {
    const free = this.isFreeCraftingActive();
    if (!free) {
      const counts = this.getItemCounts();
      const woodHave = counts.wood ?? 0;
      if (woodHave < BRIDGE_REPAIR_WOOD_COST) {
        sound.play('ui', 0.85, 0.45);
        this.ui.showToast(
          `Need ${BRIDGE_REPAIR_WOOD_COST} Wood Logs to repair the bridge (${woodHave}/${BRIDGE_REPAIR_WOOD_COST})!`,
          3000,
        );
        return;
      }
      this.consumeItem('wood', BRIDGE_REPAIR_WOOD_COST);
    }

    const isNorth = this.currentZone === 'north';
    const bridgeY = isNorth ? 11 : 21;
    const bridgeTiles = isNorth ? [25, 26, 27, 28] : [33, 34, 35];
    if (isNorth) {
      this.northBridgeRepaired = true;
    } else {
      this.bridgeRepaired = true;
    }

    for (const btx of bridgeTiles) {
      const bk = this.tileKey(btx, bridgeY);
      const existing = this.structures.get(bk);
      if (existing) {
        existing.sprite.destroy();
        existing.glow?.destroy();
        this.structures.delete(bk);
      }
      this.spawnStructureEntity('plank', btx, bridgeY, false);
      this.spawnParticles(btx * TILE_SIZE + 8, bridgeY * TILE_SIZE + 8, 0xf2d38a, 7);
    }

    const midX = isNorth ? 26.5 : 34;
    sound.play('craft', 1.05);
    this.score += 100;
    this.spawnFloatingText(midX * TILE_SIZE + 8, bridgeY * TILE_SIZE - 4, 'BRIDGE REPAIRED!', '#ffe985');
    this.ui.showToast(
      isNorth
        ? 'Northern Bridge repaired! Pine Ridge Overlook & Eastern Timberlands unlocked!'
        : 'Bridge repaired! Eastern Ford & Whispering Cave unlocked!',
      3600,
    );
    this.swingCooldown = 0.35;
    this.saveGameNow();
    this.syncHudAndHandle();
  }

  private interactAction(): void {
    if (this.inBoat) {
      const curTx = Math.floor(this.px / TILE_SIZE);
      const curTy = Math.floor(this.py / TILE_SIZE);
      const dirs = [
        [0, -1],
        [0, 1],
        [-1, 0],
        [1, 0],
      ];
      for (const [dx, dy] of dirs) {
        const nx = curTx + dx;
        const ny = curTy + dy;
        if (
          nx >= 0 &&
          ny >= 0 &&
          nx < this.mapW &&
          ny < this.mapH &&
          !this.isWaterTile(this.ground[ny][nx]) &&
          !this.isTileBlocked(nx, ny, false)
        ) {
          this.inBoat = false;
          this.boatSprite.setVisible(false);
          const boatSt = this.boats.find((b) => b.id === this.activeBoatId);
          if (boatSt) {
            this.structures.delete(this.tileKey(boatSt.tx, boatSt.ty));
            boatSt.tx = curTx;
            boatSt.ty = curTy;
            boatSt.sprite.setPosition(curTx * TILE_SIZE + 8, curTy * TILE_SIZE + 8).setVisible(true);
            this.structures.set(this.tileKey(curTx, curTy), boatSt);
          }
          this.activeBoatId = null;
          this.px = nx * TILE_SIZE + 8;
          this.py = ny * TILE_SIZE + 8;
          sound.play('splash', 1.1);
          this.ui.showToast('Back on dry land!');
          this.saveGameNow();
          return;
        }
      }
      this.ui.showToast('Need to get closer to the bank first.');
      return;
    }

    // Enter Cozy House when pressing USE in front of the house door
    if (this.isNearHouseDoor()) {
      this.transitionToZone(
        'house',
        HOUSE_DOORMAT.tx,
        HOUSE_DOORMAT.ty,
        'ENTERING COZY HOUSE...',
        'Loading house interior...',
        'up',
      );
      return;
    }

    // Exit Cozy House or Fishing Hut when pressing USE at the interior doorway/doormat
    if (this.isAtHouseInteriorExit()) {
      if (this.currentZone === 'fishing_hut') {
        this.transitionToZone(
          'north',
          FISHING_HUT_POS.tx,
          FISHING_HUT_FOOTPRINT.maxY + 1,
          'LEAVING FISHING HUT...',
          'Returning to Cascading Falls...',
          'down',
        );
      } else {
        this.transitionToZone(
          'main',
          HOUSE_FOOTPRINT.minX + 1,
          HOUSE_FOOTPRINT.maxY + 1,
          'LEAVING COZY HOUSE...',
          'Loading woodland exterior...',
          'down',
        );
      }
      return;
    }

    // Interact with Robu outdoors while he is walking around or fishing at the harbor
    if (this.isNearOutdoorRobu()) {
      this.openFishShopModal();
      return;
    }

    // Interact with Robu's glass display / cashier table inside Fishing Hut
    if (this.isNearFishingShopCounter()) {
      if (this.getRobuScheduleMode() !== 'inside') {
        sound.play('ui', 0.85, 0.5);
        this.ui.showToast('Robu must be out by the harbor.', 2600);
        return;
      }
      this.openFishShopModal();
      return;
    }

    // Enter Fishing Hut only when standing directly in front of its front door (closed at night!)
    if (this.isNearFishingHutDoor()) {
      if (this.isNightTime()) {
        sound.play('ui', 0.85, 0.5);
        this.showFishingHutClosedDialog();
        return;
      }
      this.transitionToZone(
        'fishing_hut',
        HOUSE_DOORMAT.tx,
        HOUSE_DOORMAT.ty,
        'ENTERING FISHING HUT...',
        'Loading Robu\'s Fishing Shop...',
        'up',
      );
      return;
    }

    // Inspect Cave Entrance only when standing directly in front of the entrance
    if (this.isNearCaveEntrance()) {
      sound.play('ui');
      this.ui.setCaveOpen(true);
      setTouchControls(null);
      return;
    }

    const { tx, ty } = this.getTargetTile();
    const curTx = Math.floor(this.px / TILE_SIZE);
    const curTy = Math.floor(this.py / TILE_SIZE);

    const candidates = [this.tileKey(tx, ty), this.tileKey(curTx, curTy)];
    for (const k of candidates) {
      const st = this.structures.get(k);
      if (!st) continue;
      if (this.isBrokenBridgeKind(st.kind)) {
        this.repairBrokenBridge();
        return;
      }
      if (st.kind === 'gravestone') {
        this.openGravestoneModal(st);
        return;
      }
      if (st.kind === 'chest' || st.kind === 'bigger_chest' || st.kind === 'bigger_chest_part') {
        this.openChestModal(st);
        return;
      }
      if (st.kind === 'furn_bulletin') {
        this.openBulletinModal();
        return;
      }
      if (st.kind === 'bench') {
        this.toggleCraft(true, 'carpenter');
        return;
      }
      if (st.kind === 'workbench') {
        this.toggleCraft(true, 'workbench');
        return;
      }
      if (st.kind === 'campfire') {
        this.openCookModal();
        return;
      }
      if (st.kind === 'bed') {
        this.sleepInBed(this.currentZone === 'house', 'bed', st.tx, st.ty);
        return;
      }
      if (st.kind === 'house_ruin') {
        sound.play('ui', 0.9, 0.45);
        this.ui.showToast('A ruined house... maybe I can repair it with a Workbench!', 3000);
        return;
      }
      if (st.kind === 'furn_signpost') {
        this.openArrowSignModal(st);
        return;
      }
      if (st.kind === 'sign' || st.kind === 'furn_hanging_sign') {
        this.openSignModal(st);
        return;
      }
      if (st.kind === 'boat') {
        this.inBoat = true;
        this.activeBoatId = st.id;
        st.sprite.setVisible(false);
        this.px = st.tx * TILE_SIZE + 8;
        this.py = st.ty * TILE_SIZE + 8;
        this.boatSprite.setPosition(this.px, this.py).setVisible(true);
        sound.play('splash');
        this.ui.showToast('Off we sail!');
        return;
      }
      if (st.kind === 'well') {
        this.drinkWater();
        return;
      }
    }

    const prop = this.props.get(this.tileKey(tx, ty));
    if (prop?.kind === 'camp_tent' || this.isNearCampTent()) {
      this.sleepInBed(false, 'tent');
      return;
    }
    if (prop?.kind === 'signpost') {
      if (prop.variant === 1) {
        this.ui.showToast('Whoa, a mysterious cave... seems sealed for now.', 3000);
      } else {
        this.ui.showToast('The sign points east toward the bridge and cave.', 2800);
      }
      return;
    }
    if (prop?.kind === 'well' || prop?.kind === 'pond' || this.isWaterTile(this.ground[ty]?.[tx])) {
      this.drinkWater();
      return;
    }
  }

  private sleepInBed(inHouse = false, source: 'bed' | 'tent' = 'bed', bedTx?: number, bedTy?: number): void {
    if (this.isSleeping) return;
    if (!this.isNightTime()) {
      sound.play('ui', 0.85, 0.45);
      this.spawnFloatingText(this.px, this.py - 18, 'Night only!', '#ffe484');
      this.ui.showToast('Not sleepy yet... I should wait for night.', 2400);
      this.swingCooldown = 0.25;
      return;
    }

    this.isSleeping = true;
    this.swingCooldown = 0.45;
    this.analogX = 0;
    this.analogY = 0;
    this.clearNpcDialogBubble();
    setTouchControls(null);
    this.ui.setSleepingOverlay(true);
    sound.play('ui', 0.88, 0.4);

    if (this.sleepTimerId !== null) {
      window.clearTimeout(this.sleepTimerId);
    }

    this.sleepTimerId = window.setTimeout(() => {
      this.sleepTimerId = null;
      this.isSleeping = false;
      this.ui.setSleepingOverlay(false);

      if (this.screenState !== 'playing') return;

      // Place player cleanly on an empty adjacent tile (preferring right or left side of the bed) so they never get stuck inside the bed
      if (source === 'bed' && bedTx !== undefined && bedTy !== undefined) {
        const wakeCandidates: Array<[number, number]> = [
          [bedTx + 1, bedTy],
          [bedTx - 1, bedTy],
          [bedTx, bedTy + 1],
          [bedTx, bedTy - 1],
          [bedTx + 1, bedTy + 1],
          [bedTx - 1, bedTy + 1],
          [bedTx + 1, bedTy - 1],
          [bedTx - 1, bedTy - 1],
        ];
        let placed = false;
        for (const [cx, cy] of wakeCandidates) {
          const wx = cx * TILE_SIZE + TILE_SIZE / 2;
          const wy = cy * TILE_SIZE + TILE_SIZE / 2;
          if (!this.isTileBlocked(cx, cy, false, false, false) && !this.isPlayerBlockedAt(wx, wy, false, false)) {
            this.px = wx;
            this.py = wy;
            this.facing = cx > bedTx ? 'right' : cx < bedTx ? 'left' : 'down';
            placed = true;
            break;
          }
        }
        if (!placed) {
          const safe = this.findSafeSpawnTile(bedTx, bedTy);
          this.px = safe.tx * TILE_SIZE + TILE_SIZE / 2;
          this.py = safe.ty * TILE_SIZE + TILE_SIZE / 2;
        }
        this.player?.setPosition(this.px, this.py);
        this.playerShadow?.setPosition(this.px, this.py - 2.5);
      } else if (this.isPlayerBlockedAt(this.px, this.py, false, false)) {
        const curTx = Math.floor(this.px / TILE_SIZE);
        const curTy = Math.floor(this.py / TILE_SIZE);
        const safe = this.findSafeSpawnTile(curTx, curTy);
        this.px = safe.tx * TILE_SIZE + TILE_SIZE / 2;
        this.py = safe.ty * TILE_SIZE + TILE_SIZE / 2;
        this.player?.setPosition(this.px, this.py);
        this.playerShadow?.setPosition(this.px, this.py - 2.5);
      }

      // Wake at bright Morning (frac = 0.15, well past Dawn) so player can never sleep again immediately
      const morningTime = 45;
      const skippedSec =
        this.dayTime < morningTime
          ? morningTime - this.dayTime
          : DAY_LENGTH_SEC - this.dayTime + morningTime;

      const hpGain = inHouse ? 65 : 45;
      const lampGain = inHouse ? 35 : 25;

      if (this.dayTime >= morningTime) {
        this.day += 1;
        this.ensureDailyQuestsForDay(true);
        this.onDayAdvanced();
      }
      this.dayTime = morningTime;
      this.heatwave = false;
      this.score += 100;
      this.hp = Math.min(this.maxHp, this.hp + hpGain);
      this.lantern = Math.min(100, this.lantern + lampGain);

      // Banish night Bats upon waking in the morning
      for (let i = this.monsters.length - 1; i >= 0; i--) {
        const m = this.monsters[i];
        if (m.kind === 'bat' && !m.dying) {
          m.sprite.destroy();
          m.shadow?.destroy();
          m.glow?.destroy();
          this.monsters.splice(i, 1);
        }
      }

      // Advance empty farm plot decay by the time slept
      this.advanceEmptyPlotDecay(skippedSec);

      sound.setBgm('bgm_day');
      this.updateLamppostStates(false);
      this.nightOverlay.setAlpha(0);
      this.heatOverlay.setAlpha(0);
      this.cameras.main.fadeIn(450, 14, 16, 28);
      sound.play('craft', 1.1);
      this.spawnParticles(this.px, this.py - 8, 0xffe484, 10);
      this.spawnFloatingText(this.px, this.py - 18, `RESTED! +${hpGain} HP`, '#a8f582');
      this.ui.showToast(
        source === 'tent'
          ? `*Yawn*... Slept great in the tent! Morning of Day ${this.day}!`
          : inHouse
            ? `*Yawn*... So cozy indoors! Morning of Day ${this.day}!`
            : `*Yawn*... Good morning! Ready for Day ${this.day}!`,
        3000,
      );
      this.enableGameplayTouchControls();
      this.saveBestRecordIfImproved();
      this.saveGameNow();
      this.syncHudAndHandle();
    }, 3000);
  }

  private onDayAdvanced(): void {
    // Roll whether Robu heads out for daytime fishing at 1:00 PM today
    this.robuFishesToday = Math.random() < 0.65;
    // Weekly sparse nature regrowth after every 7 in-game days (Day 8, 15, 22, ...)
    if (this.day > 1 && (this.day - 1) % 7 === 0) {
      this.regrowWeeklyNature();
    }
  }

  private pickRandomNatureRegrowth(
    zone: 'main' | 'north' | 'south',
    groundTile: string,
  ): { kind: PropKind; variant: number; hp: number; solid: boolean } {
    const r = Math.random();
    if (zone === 'south') {
      if (groundTile === 'sand') {
        if (r < 0.48) return { kind: 'tree_palm', variant: Math.random() < 0.5 ? 0 : 1, hp: 3, solid: true };
        if (r < 0.78) return { kind: 'rock', variant: Math.random() < 0.5 ? 0 : 1, hp: 4, solid: true };
        return { kind: 'twig', variant: Math.random() < 0.5 ? 0 : 1, hp: 1, solid: false };
      }
      if (r < 0.42) return { kind: 'tree_palm', variant: Math.random() < 0.5 ? 0 : 1, hp: 3, solid: true };
      if (r < 0.75) {
        const hasBerries = Math.random() < 0.4;
        return { kind: 'bush', variant: (Math.random() < 0.5 ? 0 : 1) + (hasBerries ? 2 : 0), hp: 2, solid: false };
      }
      return { kind: 'twig', variant: Math.random() < 0.5 ? 0 : 1, hp: 1, solid: false };
    }

    if (zone === 'north') {
      if (r < 0.34) return { kind: 'tree_pine', variant: 0, hp: 3, solid: true };
      if (r < 0.50) return { kind: 'tree_oak', variant: 0, hp: 3, solid: true };
      if (r < 0.72) {
        const hasBerries = Math.random() < 0.38;
        return { kind: 'bush', variant: (Math.random() < 0.5 ? 0 : 1) + (hasBerries ? 2 : 0), hp: 2, solid: false };
      }
      if (r < 0.88) return { kind: Math.random() < 0.5 ? 'boulder' : 'rock', variant: Math.random() < 0.5 ? 0 : 1, hp: 4, solid: true };
      return { kind: 'mushroom', variant: Math.floor(Math.random() * 4), hp: 1, solid: false };
    }

    // Main woodland
    if (r < 0.24) return { kind: 'tree_oak', variant: 0, hp: 3, solid: true };
    if (r < 0.44) return { kind: 'tree_pine', variant: 0, hp: 3, solid: true };
    if (r < 0.66) {
      const hasBerries = Math.random() < 0.38;
      return { kind: 'bush', variant: (Math.random() < 0.5 ? 0 : 1) + (hasBerries ? 2 : 0), hp: 2, solid: false };
    }
    if (r < 0.80) return { kind: Math.random() < 0.5 ? 'boulder' : 'rock', variant: Math.random() < 0.5 ? 0 : 1, hp: 4, solid: true };
    if (r < 0.92) return { kind: 'mushroom', variant: Math.floor(Math.random() * 4), hp: 1, solid: false };
    return { kind: 'twig', variant: Math.random() < 0.5 ? 0 : 1, hp: 1, solid: false };
  }

  private regrowWeeklyNature(): void {
    let totalRegrown = 0;
    const isNearWaterIn = (ground: string[][], w: number, h: number, tx: number, ty: number) => {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const g = ground[ty + dy]?.[tx + dx];
          if (g === 'water' || g === 'sea') return true;
        }
      }
      return false;
    };

    const isReservedTile = (zone: 'main' | 'north' | 'south', tx: number, ty: number) => {
      if (zone === 'main') {
        if (Math.hypot(tx - 24, ty - 21) < 5) return true; // spawn courtyard
        if (tx >= HOUSE_FOOTPRINT.minX - 1 && tx <= HOUSE_FOOTPRINT.maxX + 1 && ty >= HOUSE_FOOTPRINT.minY - 1 && ty <= HOUSE_FOOTPRINT.maxY + 2) return true;
        if (tx >= 31 && tx <= 38 && ty >= 19 && ty <= 23) return true; // bridge
        if (tx >= 40 && tx <= 45 && ty >= 32 && ty <= 36) return true; // cave
        if (tx >= 8 && tx <= 9 && ty >= 7 && ty <= 8) return true; // pond
      } else if (zone === 'north') {
        if (ty <= 5 || ty >= NORTH_MAP_H - 3) return true;
        if (tx >= 5 && tx <= 13 && ty >= 5 && ty <= 12) return true; // highland camp
        if (tx >= 20 && tx <= 35 && ty >= 6 && ty <= 17) return true; // waterfall, bridge, fishing hut
      } else if (zone === 'south') {
        if (ty <= 2) return true;
        if (tx >= 19 && tx <= 35 && ty >= 16 && ty <= 25) return true; // palm cay islet
        if (tx >= 9 && tx <= 19 && ty >= 31) return true; // coral atoll islet
      }
      return false;
    };

    // 1. Sparse regrowth in the currently active outdoor zone (3 to 5 random props)
    if (!this.isInteriorZone()) {
      const zone = this.currentZone as 'main' | 'north' | 'south';
      const targetCount = 3 + Math.floor(Math.random() * 3); // 3..5 sparse regrowths per week
      const ptx = Math.floor(this.px / TILE_SIZE);
      const pty = Math.floor(this.py / TILE_SIZE);
      let spawned = 0;
      for (let attempt = 0; attempt < 90 && spawned < targetCount; attempt++) {
        const tx = 2 + Math.floor(Math.random() * Math.max(1, this.mapW - 4));
        const ty = 2 + Math.floor(Math.random() * Math.max(1, this.mapH - 4));
        const g = this.ground[ty]?.[tx];
        if (g !== 'grass' && !(zone === 'south' && g === 'sand')) continue;
        if (Math.hypot(tx - ptx, ty - pty) < 3.5) continue;
        if (isReservedTile(zone, tx, ty)) continue;
        if (isNearWaterIn(this.ground, this.mapW, this.mapH, tx, ty)) continue;
        const k = this.tileKey(tx, ty);
        if (this.props.has(k) || this.structures.has(k) || this.farms.has(k)) continue;

        const pick = this.pickRandomNatureRegrowth(zone, g);
        this.spawnProp(tx, ty, pick.kind, pick.variant, pick.hp, pick.solid);
        this.spawnParticles(tx * TILE_SIZE + 8, ty * TILE_SIZE + 8, 0x8be06c, 4);
        spawned++;
        totalRegrown++;
      }
    }

    // 2. Also sparsely regrow 2..3 props in any off-screen visited outdoor zones
    const offscreenZones: Array<{
      zone: 'main' | 'north' | 'south';
      loaded: boolean;
      props: SavedProp[] | null;
      structures: SavedStructure[] | null;
      gen: () => ReturnType<typeof generateWilderness>;
    }> = [
      { zone: 'main', loaded: true, props: this.savedMainProps, structures: this.savedMainStructures, gen: () => generateWilderness(20260417) },
      { zone: 'north', loaded: this.northLoaded, props: this.savedNorthProps, structures: this.savedNorthStructures, gen: () => generateNorthernWilds(20261227) },
      { zone: 'south', loaded: this.southLoaded, props: this.savedSouthProps, structures: this.savedSouthStructures, gen: () => generateSouthernCoast(20261228) },
    ];
    for (const oz of offscreenZones) {
      if (oz.zone === this.currentZone || !oz.loaded || !oz.props) continue;
      const w = oz.gen();
      const occ = new Set<string>();
      for (const p of oz.props) occ.add(`${p.tx},${p.ty}`);
      if (oz.structures) for (const s of oz.structures) occ.add(`${s.tx},${s.ty}`);
      const targetCount = 2 + Math.floor(Math.random() * 2); // 2..3 sparse offscreen regrowths
      let added = 0;
      for (let attempt = 0; attempt < 60 && added < targetCount; attempt++) {
        const tx = 2 + Math.floor(Math.random() * Math.max(1, w.width - 4));
        const ty = 2 + Math.floor(Math.random() * Math.max(1, w.height - 4));
        const g = w.ground[ty]?.[tx];
        if (g !== 'grass' && !(oz.zone === 'south' && g === 'sand')) continue;
        if (isReservedTile(oz.zone, tx, ty)) continue;
        if (isNearWaterIn(w.ground, w.width, w.height, tx, ty)) continue;
        const k = `${tx},${ty}`;
        if (occ.has(k)) continue;
        occ.add(k);
        const pick = this.pickRandomNatureRegrowth(oz.zone, g);
        oz.props.push({
          tx,
          ty,
          kind: pick.kind,
          variant: pick.variant,
          hp: pick.hp,
          maxHp: pick.hp,
          solid: pick.solid,
        });
        added++;
        totalRegrown++;
      }
    }

    if (totalRegrown > 0) {
      this.ui.showToast('Look! Fresh trees and herbs regrew around the wilds!', 2800);
    }
  }

  private drinkWater(): void {
    if (this.thirst >= 99.5 && !(this.heatwave && this.coolingSec <= 0)) {
      sound.play('ui', 0.9, 0.35);
      this.showNpcDialogBubble(this.px, this.py - 18, "I'm already full of water!", 3.0, 'player');
      this.swingCooldown = 0.25;
      return;
    }
    this.thirst = Math.min(100, this.thirst + 45);
    this.coolingSec = Math.max(this.coolingSec, 6);
    sound.play('drink');
    this.spawnParticles(this.px, this.py - 6, 0x6dd5ff, 8);
    this.spawnFloatingText(this.px, this.py - 16, '+45 H2O', '#76d8ff');
    this.syncHudAndHandle();
  }

  private triggerLanternPulse(): void {
    if (!this.hasLampOnHotbar()) {
      this.ui.showToast('Need my Spirit Lantern in hand!');
      return;
    }
    if (!this.isGodModeActive() && this.lantern < 12) {
      this.ui.showToast('My lantern is almost out...');
      return;
    }
    if (!this.isGodModeActive()) {
      this.lantern = Math.max(0, this.lantern - 14);
    }
    this.swingCooldown = 0.35;
    sound.play('lantern');

    const ring = this.add
      .circle(this.px, this.py - 4, 10, 0xffe478, 0.28)
      .setStrokeStyle(2, 0xfff8c8, 0.95)
      .setDepth(9015);
    this.tweens.add({
      targets: ring,
      radius: 74,
      alpha: 0,
      duration: 360,
      ease: 'Quad.easeOut',
      onComplete: () => ring.destroy(),
    });

    const glow = this.add
      .image(this.px, this.py - 4, 'soft_glow')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setTint(0xffe07d)
      .setScale(2.8)
      .setAlpha(0.9)
      .setDepth(9016);
    this.tweens.add({
      targets: glow,
      scale: 4.0,
      alpha: 0,
      duration: 380,
      onComplete: () => glow.destroy(),
    });

    // Only Bats are scared/repelled by light! Slimes ignore light completely.
    for (let i = this.monsters.length - 1; i >= 0; i--) {
      const m = this.monsters[i];
      if (m.dying || m.kind !== 'bat') continue;
      const dist = Math.hypot(m.x - this.px, m.y - this.py);
      if (dist < 78) {
        const angle = Math.atan2(m.y - this.py, m.x - this.px);
        m.vx = Math.cos(angle) * 130;
        m.vy = Math.sin(angle) * 130;
        this.damageMonster(m, 2, true);
      }
    }
    this.syncHudAndHandle();
  }

  private damageMonster(m: MonsterEntity, dmg: number, isCrit: boolean): void {
    if (m.dying) return;
    m.hp -= dmg;
    m.hitFlashTimer = 0.24;
    const angle = Math.atan2(m.y - this.py, m.x - this.px);
    m.vx = Math.cos(angle) * (m.kind === 'bat' ? 95 : 70);
    m.vy = Math.sin(angle) * (m.kind === 'bat' ? 95 : 70);

    if (m.hp <= 0) {
      m.dying = true;
      sound.play('slash_hit', 0.9, 0.55);
      sound.play('banish', 1.0, 0.45);
      const particleColor = m.kind === 'bat' ? 0xffe896 : 0x73c2fb;
      this.spawnParticles(m.x, m.y, particleColor, 12);
      const pts = m.kind === 'bat' ? 50 : 35;
      const label = m.kind === 'bat' ? `BAT DEFEATED! +${pts}` : `SLIME DEFEATED! +${pts}`;
      this.spawnFloatingText(m.x, m.y - 10, label, '#ffe985');
      this.score += pts;

      // EXP reward: Slime gives 2-4 EXP, Bat gives 3-5 EXP
      const expReward = m.kind === 'bat' ? Phaser.Math.Between(3, 5) : Phaser.Math.Between(2, 4);
      this.gainExp(expReward, m.x, m.y - 32);
      this.advanceDailyQuest(m.kind === 'bat' ? 'defeat_bat' : 'defeat_slime', 1);

      // Slime Ball drop: 1-2 Slime Balls per kill with a chance of 0 drops
      if (m.kind === 'slime') {
        const roll = Math.random();
        const slimeDrops = roll < 0.22 ? 0 : roll < 0.65 ? 1 : 2;
        if (slimeDrops > 0 && this.addItem('slime_ball', slimeDrops)) {
          this.spawnFloatingText(m.x, m.y - 21, `+${slimeDrops} Slime Ball`, '#7ce8ff');
        }
      }

      // Rare Bat Wing drop (Rare tier: Common < Uncommon < Rare < Super Rare < Ultra Rare)
      if (m.kind === 'bat' && Math.random() < 0.45) {
        if (this.addItem('bat_wing', 1)) {
          this.spawnFloatingText(m.x, m.y - 21, '+1 Bat Wing [RARE]!', '#70c8ff');
        }
      }
      if (Math.random() < 0.45) {
        this.addItem(Math.random() < 0.5 ? 'seed_pumpkin' : 'seed_cabbage', 1);
      }
      m.glow?.destroy();
      m.glow = undefined;
      m.shadow?.destroy();
      m.shadow = undefined;
      m.sprite.play(m.kind === 'bat' ? 'bat_death' : 'slime_death', false);
      m.sprite.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
        m.sprite.destroy();
        const idx = this.monsters.indexOf(m);
        if (idx !== -1) this.monsters.splice(idx, 1);
      });
      this.devLog(`Defeated ${m.kind} #${m.id} (+${expReward} EXP)`);
    } else {
      if (m.kind === 'slime' && !m.hostile) {
        m.hostile = true;
        this.spawnFloatingText(m.x, m.y - 16, '!', '#ff6b6b');
      }
      sound.play('slash_hit', isCrit ? 1.12 : 1.0, 0.58);
      m.sprite.play(`${m.kind}_hurt_${m.facing}`, false);
      this.spawnParticles(m.x, m.y, m.kind === 'bat' ? 0xc8daff : 0x8cd3ff, 7);
      if (isCrit) {
        this.spawnFloatingText(m.x, m.y - 12, 'CRIT!', '#fff59c');
      }
    }
  }

  private createFarmPlot(tx: number, ty: number): FarmPlot {
    // If tilled on a dirt-to-grass edge tile, subtly inset & nudge soil away from the grass border so it never clips
    let ox = 0;
    let oy = 0;
    let scale = 1;
    if (this.ground[ty]?.[tx] === 'dirt') {
      const isDirt = (x: number, y: number) =>
        x >= 0 && y >= 0 && x < MAP_W && y < MAP_H && this.ground[y][x] === 'dirt';
      const nGrass = !isDirt(tx, ty - 1);
      const eGrass = !isDirt(tx + 1, ty);
      const sGrass = !isDirt(tx, ty + 1);
      const wGrass = !isDirt(tx - 1, ty);
      if (nGrass || eGrass || sGrass || wGrass) {
        scale = 0.82;
        if (nGrass && !sGrass) oy += 1.5;
        if (sGrass && !nGrass) oy -= 1.5;
        if (wGrass && !eGrass) ox += 1.5;
        if (eGrass && !wGrass) ox -= 1.5;
      }
    }

    const soilSprite = this.add
      .image(tx * TILE_SIZE + 8 + ox, ty * TILE_SIZE + 8 + oy, 'crops', 'soil_dry')
      .setScale(scale)
      .setDepth(3);
    const plot: FarmPlot = {
      tx,
      ty,
      watered: false,
      waterTimer: 0,
      crop: null,
      stage: 0,
      growthTimer: 0,
      withered: false,
      emptyTimer: 0,
      soilSprite,
      cropSprite: null,
    };
    this.farms.set(this.tileKey(tx, ty), plot);
    return plot;
  }

  private refreshFarmPlotVisual(plot: FarmPlot): void {
    plot.soilSprite.setFrame(plot.watered ? 'soil_wet' : 'soil_dry');
    if (!plot.crop) {
      plot.cropSprite?.destroy();
      plot.cropSprite = null;
      return;
    }
    const frame = plot.withered
      ? `${plot.crop}_dry_${plot.stage}`
      : `${plot.crop}_${plot.stage}`;
    if (!plot.cropSprite) {
      plot.cropSprite = this.add
        .image(plot.tx * TILE_SIZE + 8, plot.ty * TILE_SIZE + 8, 'crops', frame)
        .setDepth(plot.ty * TILE_SIZE + 6);
    } else {
      plot.cropSprite.setFrame(frame);
    }
  }

  private harvestCrop(plot: FarmPlot): void {
    if (!plot.crop) return;
    const crop = plot.crop;
    this.addItem(crop, 2);
    if (Math.random() < 0.1) {
      this.addItem(`seed_${crop}` as ItemId, 1);
    }
    this.score += 35;
    sound.play('harvest');
    this.spawnParticles(plot.tx * TILE_SIZE + 8, plot.ty * TILE_SIZE + 8, 0x9df078, 10);
    this.spawnFloatingText(
      plot.tx * TILE_SIZE + 8,
      plot.ty * TILE_SIZE,
      `+2 ${ITEMS[crop].name}!`,
      '#aef788',
    );
    plot.crop = null;
    plot.stage = 0;
    plot.growthTimer = 0;
    plot.withered = false;
    plot.emptyTimer = 0;
    this.refreshFarmPlotVisual(plot);
    this.saveGameNow();
    this.syncHudAndHandle();
  }

  private spawnParticles(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const p = this.add
        .image(x, y, 'px_dot')
        .setTint(color)
        .setScale(Phaser.Math.FloatBetween(0.55, 1.0))
        .setDepth(y + 40);
      const ang = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const spd = Phaser.Math.FloatBetween(10, 26);
      this.tweens.add({
        targets: p,
        x: x + Math.cos(ang) * spd,
        y: y + Math.sin(ang) * spd - 6,
        alpha: 0,
        duration: Phaser.Math.Between(220, 380),
        ease: 'Quad.easeOut',
        onComplete: () => p.destroy(),
      });
    }
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string): void {
    const t = this.add
      .text(x, y, text, {
        fontFamily: 'Silkscreen, monospace',
        fontSize: '8px',
        color,
        stroke: '#16110e',
        strokeThickness: 2,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(9500);

    this.tweens.add({
      targets: t,
      y: y - 16,
      alpha: 0,
      duration: 900,
      ease: 'Quad.easeOut',
      onComplete: () => t.destroy(),
    });
  }

  private isNightTime(): boolean {
    if (this.isAlwaysDayActive()) return false;
    const frac = this.dayTime / DAY_LENGTH_SEC;
    return frac >= 0.7;
  }

  private getPhaseLabel(): string {
    if (this.fallWinds && !this.heatwave && !this.isNightTime()) return 'FALL WINDS';
    const frac = this.dayTime / DAY_LENGTH_SEC;
    if (frac < 0.14) return 'DAWN';
    if (frac < 0.38) return 'MORNING';
    if (frac < 0.6) return this.heatwave ? 'HEATWAVE' : 'AFTERNOON';
    if (frac < 0.72) return 'DUSK';
    return 'NIGHT';
  }

  private isTileBlocked(
    tx: number,
    ty: number,
    sailing: boolean,
    canFly = false,
    allowHighground = false,
  ): boolean {
    if (this.isInteriorZone()) {
      // Interior walkable floor is x: 1..HOUSE_INTERIOR_W-2, y: 2..HOUSE_INTERIOR_H-2
      if (tx < 1 || tx >= HOUSE_INTERIOR_W - 1 || ty < 2 || ty >= HOUSE_INTERIOR_H - 1) return true;
      if (canFly) return false;
      const k = this.tileKey(tx, ty);
      if (this.currentZone === 'fishing_hut' && this.hutBlockedTiles.has(k)) return true;
      const st = this.structures.get(k);
      if (st && st.solid) return true;
      return false;
    }

    if (tx < 1 || ty < 1 || tx >= this.mapW - 1 || ty >= this.mapH - 1) return true;
    if (canFly) return false;

    const g = this.ground[ty]?.[tx];
    const st = this.structures.get(this.tileKey(tx, ty));
    const prop = this.props.get(this.tileKey(tx, ty));

    if (st?.kind === 'cliff_bridge') {
      // Elevated cliff bridge is walkable only when already on highground, stairs, or the bridge itself
      return !allowHighground;
    }
    if (g === 'cliff') return true;
    if (g === 'highground' && (!allowHighground || this.currentZone !== 'east')) return true;

    if (sailing) {
      // Boat CANNOT pass through/over/under any bridge/pier (broken or fixed) or solid water obstacles!
      if (!this.isWaterTile(g)) return true;
      if (st && (st.kind === 'plank' || st.kind === 'pier' || this.isBrokenBridgeKind(st.kind) || st.solid)) {
        return true;
      }
      // Large half-sunken ship solid footprint in Shipwreck Shoals (Grid 24)
      if (this.currentZone === 'south' && tx >= 36 && tx <= 40 && ty >= 34 && ty <= 36) {
        return true;
      }
      if (prop && prop.solid) return true;
      return false;
    }
    if (this.isWaterTile(g)) {
      return st?.kind !== 'plank' && st?.kind !== 'pier';
    }
    // Full Cozy House (or Ruined Cozy House) solid footprint (leaving row y=22 in front of the door walkable!)
    if (
      this.currentZone === 'main' &&
      tx >= HOUSE_FOOTPRINT.minX &&
      tx <= HOUSE_FOOTPRINT.maxX &&
      ty >= HOUSE_FOOTPRINT.minY &&
      ty <= HOUSE_FOOTPRINT.maxY
    ) {
      return true;
    }
    // Fishing Hut solid footprint in Northern Wilds
    if (
      this.currentZone === 'north' &&
      tx >= FISHING_HUT_FOOTPRINT.minX &&
      tx <= FISHING_HUT_FOOTPRINT.maxX &&
      ty >= FISHING_HUT_FOOTPRINT.minY &&
      ty <= FISHING_HUT_FOOTPRINT.maxY
    ) {
      return true;
    }
    if (st && (st.solid || this.isBrokenBridgeKind(st.kind))) return true;
    if (prop && prop.solid) return true;
    return false;
  }

  private isPlayerBlockedAt(wx: number, wy: number, sailing: boolean, canFly = false): boolean {
    const rx = 4.2;
    const ryTop = 5.2;
    const ryBot = 2.8;
    const minTx = Math.floor((wx - rx) / TILE_SIZE);
    const maxTx = Math.floor((wx + rx) / TILE_SIZE);
    const minTy = Math.floor((wy - ryTop) / TILE_SIZE);
    const maxTy = Math.floor((wy + ryBot) / TILE_SIZE);

    // Elevation check for Eastern Wilds: players walk onto/off highground ONLY via stairs or elevated cliff bridges!
    const curTx = Math.floor(this.px / TILE_SIZE);
    const curTy = Math.floor(this.py / TILE_SIZE);
    const curG = this.ground[curTy]?.[curTx];
    const onBridge = this.structures.get(this.tileKey(curTx, curTy))?.kind === 'cliff_bridge';
    const onHigh = curG === 'highground';
    const onStairs = curG === 'stairs';
    const allowHighground = this.currentZone === 'east' && !sailing && (onHigh || onStairs || onBridge);

    for (let ty = minTy; ty <= maxTy; ty++) {
      for (let tx = minTx; tx <= maxTx; tx++) {
        if (this.isTileBlocked(tx, ty, sailing, canFly, allowHighground)) return true;
        // Prevent walking straight off the top/sides of a highground plateau or cliff bridge onto lower ground without stairs
        if (!canFly && !sailing && (onHigh || onBridge)) {
          const tg = this.ground[ty]?.[tx];
          const isTargetBridge = this.structures.get(this.tileKey(tx, ty))?.kind === 'cliff_bridge';
          if (tg !== 'highground' && tg !== 'stairs' && !isTargetBridge) return true;
        }
      }
    }
    // Extra strict AABB check against Chests so the player can never step on or visually overlap a Chest
    if (!canFly) {
      const cMinTx = Math.floor((wx - 6) / TILE_SIZE);
      const cMaxTx = Math.floor((wx + 6) / TILE_SIZE);
      const cMinTy = Math.floor((wy - 7) / TILE_SIZE);
      const cMaxTy = Math.floor((wy + 3) / TILE_SIZE);
      for (let ty = cMinTy; ty <= cMaxTy; ty++) {
        for (let tx = cMinTx; tx <= cMaxTx; tx++) {
          const st = this.structures.get(this.tileKey(tx, ty));
          if (st && (st.kind === 'chest' || st.kind === 'bigger_chest' || st.kind === 'bigger_chest_part')) {
            return true;
          }
        }
      }
    }
    return false;
  }

  private readMovementVector(): { mx: number; my: number } {
    let mx = 0;
    let my = 0;
    if (this.keys.A.isDown || this.keys.LEFT.isDown) mx -= 1;
    if (this.keys.D.isDown || this.keys.RIGHT.isDown) mx += 1;
    if (this.keys.W.isDown || this.keys.UP.isDown) my -= 1;
    if (this.keys.S.isDown || this.keys.DOWN.isDown) my += 1;

    if (Math.abs(this.analogX) > 0.05 || Math.abs(this.analogY) > 0.05) {
      mx += this.analogX;
      my += this.analogY;
    }

    const pads = navigator.getGamepads?.();
    if (pads) {
      for (const pad of pads) {
        if (!pad) continue;
        if (Math.abs(pad.axes[0] ?? 0) > 0.25) mx = pad.axes[0];
        if (Math.abs(pad.axes[1] ?? 0) > 0.25) my = pad.axes[1];
        if (pad.buttons[0]?.pressed && this.swingCooldown <= 0) this.useSelectedItem();
        if (pad.buttons[1]?.pressed && this.swingCooldown <= 0) this.secondaryAction();
        if (pad.buttons[2]?.pressed && this.swingCooldown <= 0) this.triggerLanternPulse();
      }
    }
    return { mx, my };
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    if (this.paused) return;
    this.stepSimulation(dt);
  }

  private stepSimulation(dt: number): void {
    if (this.screenState !== 'playing') {
      this.boatBobTimer += dt;
      return;
    }

    if (this.isModalOpen() || this.isLoadingZone || this.isSleeping) return;

    this.swingCooldown = Math.max(0, this.swingCooldown - dt);
    this.actionAnimTimer = Math.max(0, this.actionAnimTimer - dt);
    this.hurtCooldown = Math.max(0, this.hurtCooldown - dt);
    this.coolingSec = Math.max(0, this.coolingSec - dt);
    this.stormWarmthSec = Math.max(0, this.stormWarmthSec - dt);

    // Fried Chicken regeneration buff (+1 HP every 5 seconds)
    if (this.regenSec > 0) {
      this.regenSec = Math.max(0, this.regenSec - dt);
      this.regenTickTimer -= dt;
      if (this.regenTickTimer <= 0) {
        this.regenTickTimer += 5;
        if (this.hp < this.maxHp) {
          this.hp = Math.min(this.maxHp, this.hp + 1);
          this.spawnFloatingText(this.px, this.py - 18, '+1 HP', '#a8f582');
        }
      }
    }

    // Animate cascading waterfalls, sea waves, trees & bushes, and campfire flames ONLY in High Graphic mode
    const highGraphics = this.graphicsSettings.quality === 'high';
    if (highGraphics) {
      // Cascading waterfalls in Northern Wilds
      if (this.waterfallSprites.length > 0) {
        this.waterfallAnimTimer += dt;
        if (this.waterfallAnimTimer >= 0.26) {
          this.waterfallAnimTimer = 0;
          this.waterfallFrame = 1 - this.waterfallFrame;
          const texKey = `waterfall_${this.waterfallFrame}`;
          for (const ws of this.waterfallSprites) {
            if (ws.active) ws.setTexture(texKey);
          }
        }
      }

      // Shoreline sea waves & open-sea sparkles in Southern Coast
      if (this.seaWaveSprites.length > 0 || this.seaSparkleSprites.length > 0) {
        this.seaWaveAnimTimer += dt;
        if (this.seaWaveAnimTimer >= 0.34) {
          this.seaWaveAnimTimer = 0;
          this.seaWaveFrame = (this.seaWaveFrame + 1) % 3;
          const waveKey = `sea_wave_${this.seaWaveFrame}`;
          const spKey = `sea_sparkle_${this.seaWaveFrame % 2}`;
          for (const wv of this.seaWaveSprites) {
            if (wv.active) wv.setTexture(waveKey);
          }
          for (const sp of this.seaSparkleSprites) {
            if (sp.active) sp.setTexture(spKey);
          }
        }
      }

      // Gentle idle sway animation for Trees & Bushes (throttled for crisp low-overhead motion)
      this.foliageAnimTimer += dt;
      if (this.foliageAnimTimer >= 0.14) {
        this.foliageAnimTimer = 0;
        this.foliageAnimPhase += 0.28;
        const t = this.foliageAnimPhase;
        for (const p of this.props.values()) {
          if (!p.sprite.active) continue;
          if (p.kind === 'tree_oak' || p.kind === 'tree_pine' || p.kind === 'tree_palm') {
            const phase = p.tx * 0.7 + p.ty * 0.5;
            p.sprite.setRotation(Math.sin(t + phase) * 0.024);
            p.sprite.setScale(1 + Math.sin(t * 0.8 + phase) * 0.015, 1 + Math.cos(t * 0.8 + phase) * 0.018);
          } else if (p.kind === 'bush') {
            const phase = p.tx * 0.9 + p.ty * 0.6;
            const sway = Math.sin(t * 1.15 + phase);
            p.sprite.setScale(1 + sway * 0.028, 1 - sway * 0.022);
          }
        }
      }

      // Lively fire glow flicker & occasional rising ember spark on Campfires
      this.campfireFxTimer += dt;
      if (this.campfireFxTimer >= 0.14) {
        this.campfireFxTimer = 0;
        for (const st of this.structures.values()) {
          if (st.kind !== 'campfire') continue;
          if (st.glow && st.glow.active) {
            const flick = 0.88 + Math.random() * 0.24;
            st.glow.setScale(1.62 * flick);
            st.glow.setAlpha(0.24 + Math.random() * 0.10);
          }
          if (Math.random() < 0.22) {
            const fx = st.tx * TILE_SIZE + 6 + Math.random() * 4;
            const fy = st.ty * TILE_SIZE + 4;
            const spark = this.add
              .rectangle(fx, fy, 1.5, 1.5, Math.random() < 0.5 ? 0xffe46b : 0xff7b2e, 0.95)
              .setDepth(fy + 18);
            this.tweens.add({
              targets: spark,
              y: fy - 10 - Math.random() * 6,
              x: fx + (Math.random() - 0.5) * 6,
              alpha: 0,
              duration: 520,
              ease: 'Sine.easeOut',
              onComplete: () => spark.destroy(),
            });
          }
        }
      }
    }

    // 1. Movement & Boat Sailing / Flying
    const playerFlying = this.isFlyActive();
    const { mx, my } = this.fishingState === 'minigame' ? { mx: 0, my: 0 } : this.readMovementVector();
    const moving = Math.hypot(mx, my) > 0.1;
    if (moving && this.fishingState !== 'idle' && this.fishingState !== 'minigame') {
      this.cancelFishing(false);
    }
    if (this.fishingState !== 'idle') {
      this.updateFishingState(dt);
    }
    this.updateGlitterPondEffects(dt);

    let speedMult = 1.0;
    if (this.equipment.bottom) speedMult += 0.08;
    if (this.equipment.shoes) speedMult += 0.12;
    if (this.hasEmblem('fast_runner')) speedMult += 0.22;
    if (this.hasEmblem('golden_fortune')) speedMult += 0.15;
    if (this.hasEmblem('iron_stomach')) speedMult -= 0.10;
    if (playerFlying) speedMult += 0.45;

    if (moving) {
      const len = Math.hypot(mx, my);
      const nx = mx / len;
      const ny = my / len;
      const speed = (this.inBoat ? 84 : 68) * speedMult;

      if (Math.abs(nx) > Math.abs(ny)) {
        this.facing = nx > 0 ? 'right' : 'left';
      } else {
        this.facing = ny > 0 ? 'down' : 'up';
      }

      const tryX = this.px + nx * speed * dt;
      const tryY = this.py + ny * speed * dt;

      if (!this.isPlayerBlockedAt(tryX, this.py, this.inBoat, playerFlying)) {
        this.px = tryX;
      }

      if (!this.isPlayerBlockedAt(this.px, tryY, this.inBoat, playerFlying)) {
        this.py = tryY;
      }

      const curTx = Math.floor(this.px / TILE_SIZE);

      // Northern Grids boundary transitions (works both on foot and in a Boat!)
      if (this.currentZone === 'main' && ny < -0.25 && this.py <= 1.45 * TILE_SIZE) {
        this.transitionToZone(
          'north',
          curTx,
          NORTH_MAP_H - 3,
          'LOADING NORTHERN WILDS...',
          'Generating new highland grids...',
          'up',
        );
        return;
      }
      if (
        this.currentZone === 'north' &&
        ny > 0.25 &&
        this.py >= (NORTH_MAP_H - 1.45) * TILE_SIZE
      ) {
        this.transitionToZone(
          'main',
          curTx,
          2,
          'LOADING WOODLAND...',
          'Returning to main grids...',
          'down',
        );
        return;
      }

      // Southern Beach & Sea Grids boundary transitions (works both on foot and in a Boat!)
      if (this.currentZone === 'main' && ny > 0.25 && this.py >= (MAP_H - 1.45) * TILE_SIZE) {
        this.transitionToZone(
          'south',
          curTx,
          2,
          'LOADING SOUTHERN COAST...',
          'Heading to the sunlit sandy beach...',
          'down',
        );
        return;
      }
      if (
        this.currentZone === 'south' &&
        ny < -0.25 &&
        this.py <= 1.45 * TILE_SIZE
      ) {
        this.transitionToZone(
          'main',
          curTx,
          MAP_H - 3,
          'LOADING WOODLAND...',
          'Returning to main grids...',
          'up',
        );
        return;
      }

      // Southernmost Glitter Pond Grasslands boundary transitions (Grids 25..27 below Southern Sea)
      if (
        this.currentZone === 'south' &&
        ny > 0.25 &&
        this.py >= (SOUTH_MAP_H - 1.45) * TILE_SIZE
      ) {
        this.transitionToZone(
          'glitter',
          curTx,
          1,
          'LOADING GLITTER POND...',
          'Charting southern grasslands...',
          'down',
        );
        return;
      }
      if (
        this.currentZone === 'glitter' &&
        ny < -0.25 &&
        this.py <= 1.45 * TILE_SIZE
      ) {
        this.transitionToZone(
          'south',
          curTx,
          SOUTH_MAP_H - 3,
          'LOADING SOUTHERN SEA...',
          'Sailing north into deep waters...',
          'up',
        );
        return;
      }

      // Eastern Wilds Grids boundary transitions (right of Grids 3, 6, 9 -> Grids 28..36)
      const curTy = Math.floor(this.py / TILE_SIZE);
      if (
        this.currentZone === 'main' &&
        nx > 0.25 &&
        this.px >= (MAP_W - 1.45) * TILE_SIZE
      ) {
        this.transitionToZone(
          'east',
          2,
          curTy,
          'LOADING EASTERN WILDS...',
          'Exploring new eastern grids...',
          'right',
        );
        return;
      }
      if (
        this.currentZone === 'east' &&
        nx < -0.25 &&
        this.px <= 1.45 * TILE_SIZE
      ) {
        this.transitionToZone(
          'main',
          MAP_W - 3,
          curTy,
          'LOADING WOODLAND...',
          'Returning to main grids...',
          'left',
        );
        return;
      }

      this.stepTimer -= dt;
      if (this.stepTimer <= 0 && !playerFlying) {
        this.stepTimer = this.inBoat ? 0.38 : 0.28;
        sound.play(this.inBoat ? 'splash' : 'step', 1.0, this.inBoat ? 0.35 : 0.22);
        if (this.inBoat) {
          this.spawnParticles(this.px, this.py + 4, 0xa8e6ff, 3);
        }
      }

      if (this.actionAnimTimer <= 0 && !this.isDefeated) {
        if (!this.inBoat) {
          this.player.play(`rabbit_walk_${this.facing}`, true);
        } else {
          this.setPlayerIdleFrame();
        }
      }
    } else if (this.actionAnimTimer <= 0 && !this.isDefeated) {
      this.setPlayerIdleFrame();
    }

    this.boatBobTimer += dt * 4;
    const flyOffset = playerFlying ? -6 + Math.sin(this.boatBobTimer * 1.6) * 2 : 0;
    const boatBobY = this.inBoat ? Math.sin(this.boatBobTimer * 1.5) * 0.8 : 0;
    const isHorizontalBoat = this.facing === 'left' || this.facing === 'right';
    const boatPlayerY = this.inBoat ? this.py + (isHorizontalBoat ? 1 : -4) + boatBobY : this.py;
    if (this.playerShadow) {
      this.playerShadow
        .setVisible(!this.inBoat)
        .setPosition(this.px, this.py - (playerFlying ? 1 : 2.5))
        .setScale(playerFlying ? 0.85 : 1)
        .setAlpha(playerFlying ? 0.25 : 0.32)
        .setDepth(this.py - 1);
    }
    this.player.setPosition(this.px, boatPlayerY + flyOffset);
    this.player.setDepth(playerFlying ? this.py + 120 : this.py);

    if (this.inBoat) {
      if (moving) {
        this.boatRowTimer += dt * 7.5;
        const rowFrame = Math.floor(this.boatRowTimer) % 4;
        this.boatSprite
          .setTexture('boat_row', `boat_row_${this.facing}_${rowFrame}`)
          .setPosition(this.px, this.py + boatBobY)
          .setDepth(this.py - 1);
      } else {
        this.boatRowTimer = 0;
        this.boatSprite
          .setTexture('boat_row', `boat_row_${this.facing}_idle`)
          .setPosition(this.px, this.py + boatBobY)
          .setDepth(this.py - 1);
      }
    }

    const autoTgt = this.getAutoTarget();
    const heldSlot = this.hotbar[this.selectedIndex];
    const heldDef = heldSlot ? ITEMS[heldSlot.itemId] : null;
    const isHoldingPlaceable = Boolean(
      heldDef && heldDef.category === 'placeable' && heldDef.id !== 'house',
    );

    if (isHoldingPlaceable && this.placementPreviewGfx) {
      this.targetReticle.setVisible(false);
      this.placementPreviewGfx.setVisible(true);
      this.drawRoundedPixelPlacementBorder(autoTgt.tx, autoTgt.ty, heldDef!);
    } else {
      this.placementPreviewGfx?.setVisible(false);
      this.placementGhostSprite?.setVisible(false);
      if (!this.graphicsSettings.outlineIndicator) {
        if (this.targetReticle.visible) {
          this.targetReticle.setVisible(false);
        }
      } else {
        this.targetReticle.setVisible(true);
        if (autoTgt.lockedKind === 'monster' && autoTgt.monster) {
          this.targetReticle
            .setPosition(autoTgt.monster.x, autoTgt.monster.y - 4)
            .setStrokeStyle(1.5, 0xff8a7a, 0.95)
            .setFillStyle(0xff8a7a, 0.16);
        } else if (autoTgt.lockedKind === 'animal' && autoTgt.animal) {
          this.targetReticle
            .setPosition(autoTgt.animal.x, autoTgt.animal.y - 4)
            .setStrokeStyle(1.5, 0xffcf7a, 0.95)
            .setFillStyle(0xffcf7a, 0.14);
        } else if (autoTgt.lockedKind === 'object') {
          this.targetReticle
            .setPosition(autoTgt.tx * TILE_SIZE + 8, autoTgt.ty * TILE_SIZE + 8)
            .setStrokeStyle(1.5, 0xfff08a, 0.95)
            .setFillStyle(0xffe484, 0.18);
        } else {
          this.targetReticle
            .setPosition(autoTgt.tx * TILE_SIZE + 8, autoTgt.ty * TILE_SIZE + 8)
            .setStrokeStyle(1, 0xffe484, 0.72)
            .setFillStyle(0xffe484, 0.08);
        }
      }
    }

    // Check 6:00 AM WIB Daily Quest auto-reset periodically while playing
    this.dailyQuestCheckTimer += dt;
    if (this.dailyQuestCheckTimer >= 10) {
      this.dailyQuestCheckTimer = 0;
      this.ensureDailyQuestsForDay(false, true);
    }

    // 2. Day-Night Cycle & Summer Heatwaves
    const prevNight = this.isNightTime();
    const timeDt = dt * (this.isTimeSpeed3xActive() ? 3 : 1);
    if (this.isAlwaysDayActive()) {
      // Keep time locked in bright Morning/Daylight when Developer "Always Day" is ON
      this.dayTime = DAY_LENGTH_SEC * 0.25;
    } else {
      this.dayTime += timeDt;
      if (this.dayTime >= DAY_LENGTH_SEC) {
        this.dayTime -= DAY_LENGTH_SEC;
        this.day += 1;
        this.score += 100;
        this.ensureDailyQuestsForDay(false, true);
        this.ui.showToast(`Morning already! Made it to Day ${this.day}!`, 3000);
        this.onDayAdvanced();
        this.saveBestRecordIfImproved();
        this.saveGameNow();
      }
    }

    const frac = this.dayTime / DAY_LENGTH_SEC;
    const isNight = this.isNightTime();
    const isInterior = this.isInteriorZone();
    if (isNight !== prevNight) {
      sound.setBgm(isNight ? 'bgm_night' : 'bgm_day');
      this.updateLamppostStates(isNight);
      if (isNight && this.currentZone === 'fishing_hut') {
        this.ui.setFishShopOpen(false);
        this.transitionToZone(
          'north',
          FISHING_HUT_POS.tx,
          FISHING_HUT_FOOTPRINT.maxY + 1,
          'FISHING HUT CLOSING...',
          'Robu is closing up for the night...',
          'down',
        );
        if (this.npcDialogDelayId !== null) {
          window.clearTimeout(this.npcDialogDelayId);
        }
        this.npcDialogDelayId = window.setTimeout(() => {
          this.npcDialogDelayId = null;
          if (this.currentZone === 'north') {
            this.showFishingHutClosedDialog(
              "Robu's Fishing Hut is closed for the night! Come back in the morning.",
            );
          }
        }, 580);
      } else if (isNight && !isInterior) {
        this.ui.showToast('Getting dark... better keep my lantern close!', 3000);
      }
    }

    const wasFallWinds = this.fallWinds;
    if (this.weatherOverride === 'auto') {
      this.heatwave = frac >= 0.38 && frac <= 0.6;
      // Fall Winds occurs periodically during crisp morning/breezy daytime windows (frac 0.20..0.35)
      this.fallWinds = !this.heatwave && frac >= 0.20 && frac <= 0.35;
    } else {
      this.heatwave = this.weatherOverride === 'heatwave';
      this.fallWinds = this.weatherOverride === 'fall_winds';
    }

    if (this.fallWinds && !wasFallWinds && !isInterior) {
      this.spawnInitialFallWindsBurst();
    }

    // Keep crisp in-world NPC nameplates (Robu & Kai) aligned above their heads
    this.updateNpcNameplates();

    // Auto-hide DOM dialog bubble after duration (position itself is synced smoothly in POST_UPDATE)
    if (this.npcDialogActive && this.npcDialogTimer > 0) {
      this.npcDialogTimer -= dt;
      if (this.npcDialogTimer <= 0.25 && this.npcDialogTimer > 0) {
        const el = document.getElementById('npc-dialog-bubble');
        if (el) el.style.opacity = `${Math.max(0, this.npcDialogTimer / 0.25)}`;
      } else if (this.npcDialogTimer <= 0) {
        this.clearNpcDialogBubble();
      }
    }

    const hasTorch = this.hasAttachedTorch();
    const holdingLantern = this.hotbar[this.selectedIndex]?.itemId === 'lantern';
    const lanternLit = holdingLantern && this.lantern > 2;

    if (isInterior) {
      // Cozy indoor lighting — no night darkness or outdoor weather overlays inside!
      this.nightOverlay.setAlpha(0).setVisible(false);
      this.nightLightImage?.setVisible(false);
      this.heatOverlay.setAlpha(0);
      this.fallWindsOverlay.setAlpha(0);
      if (this.fallLeaves.length > 0 || this.windGusts.length > 0) {
        this.clearFallWindsParticles();
      }
    } else {
      let nightAlpha = 0;
      const maxNightAlpha = 0.75;
      if (!this.isAlwaysDayActive()) {
        if (frac >= 0.62 && frac < 0.72) {
          nightAlpha = ((frac - 0.62) / 0.1) * maxNightAlpha;
        } else if (frac >= 0.72 || frac < 0.05) {
          nightAlpha = maxNightAlpha;
        } else if (frac >= 0.05 && frac < 0.14) {
          nightAlpha = (1 - (frac - 0.05) / 0.09) * maxNightAlpha;
        }
      }
      this.updateNightLightMask(nightAlpha, lanternLit, hasTorch, flyOffset);
      this.heatOverlay.setAlpha(this.heatwave ? 0.16 + Math.sin(this.dayTime * 3) * 0.03 : 0);
      this.fallWindsOverlay.setAlpha(
        this.fallWinds && !this.heatwave ? 0.07 + Math.sin(this.dayTime * 2.2) * 0.015 : 0,
      );
      this.updateFallWinds(dt);
    }

    // 3. Survival Stats, Equipment Bonuses, Campfire Comfort, Attached Torch & Spirit Lantern
    const nearCampfire = this.isNearStructure('campfire', 68);
    const hatFactor = this.equipment.head ? 0.65 : 1.0;
    const heatMult = !isInterior && this.heatwave && this.coolingSec <= 0 ? 1.65 * hatFactor : 1.0;

    if (this.isGodModeActive()) {
      this.hp = this.maxHp;
      this.hunger = 100;
      this.thirst = 100;
      this.lantern = 100;
    } else {
      const hungerEmblemMult =
        (this.hasEmblem('fast_runner') ? 1.2 : 1.0) *
        (this.hasEmblem('iron_stomach') ? 0.7 : 1.0) *
        (this.hasEmblem('vital_bloom') ? 1.25 : 1.0);
      const thirstEmblemMult =
        (this.hasEmblem('iron_stomach') ? 0.7 : 1.0) *
        (this.hasEmblem('vital_bloom') ? 1.25 : 1.0) *
        (this.hasEmblem('sunlit_ward') && !isNight ? 1.25 : 1.0);

      if (moving) {
        this.hunger = Math.max(0, this.hunger - dt * 0.14 * hungerEmblemMult);
        this.thirst = Math.max(0, this.thirst - dt * 0.18 * heatMult * thirstEmblemMult);
      } else if (!isInterior && this.heatwave && this.coolingSec <= 0) {
        this.thirst = Math.max(0, this.thirst - dt * 0.04 * hatFactor * thirstEmblemMult);
      }

      if (this.hasEmblem('vital_bloom') && this.hp > 0 && this.hp < this.maxHp) {
        this.vitalBloomTimer += dt;
        if (this.vitalBloomTimer >= 6.0) {
          this.vitalBloomTimer -= 6.0;
          this.hp = Math.min(this.maxHp, this.hp + 1);
        }
      } else {
        this.vitalBloomTimer = 0;
      }

      if (!isNight) {
        const lanternChargeMult = this.hasEmblem('sunlit_ward') ? 1.4 : 1.0;
        this.lantern = Math.min(100, this.lantern + dt * 7.5 * lanternChargeMult);
      } else if (nearCampfire) {
        this.lantern = Math.min(100, this.lantern + dt * 11.0);
      } else {
        if (holdingLantern) {
          this.lantern = Math.max(0, this.lantern - dt * 1.4);
        }
      }

      if (nearCampfire && this.hunger > 15 && this.thirst > 15) {
        this.hp = Math.min(this.maxHp, this.hp + dt * 2.2);
      }
      if (this.hunger <= 0 || this.thirst <= 0) {
        this.hp = Math.max(0, this.hp - dt * 2.6);
      }

      if (this.hungerDialogCooldown > 0) this.hungerDialogCooldown = Math.max(0, this.hungerDialogCooldown - dt);
      if (this.thirstDialogCooldown > 0) this.thirstDialogCooldown = Math.max(0, this.thirstDialogCooldown - dt);
      if (!this.npcDialogActive && !this.isSleeping && !this.isModalOpen()) {
        if (this.hunger <= 20 && this.hungerDialogCooldown <= 0) {
          this.hungerDialogCooldown = 35;
          this.showNpcDialogBubble(
            this.px,
            this.py - 18,
            'My tummy is rumbling... I need some food!',
            3.5,
            'player',
          );
        } else if (this.thirst <= 20 && this.thirstDialogCooldown <= 0) {
          this.thirstDialogCooldown = 35;
          this.showNpcDialogBubble(
            this.px,
            this.py - 18,
            'So thirsty... I should find water or Shade Leaf!',
            3.5,
            'player',
          );
        }
      }
    }

    // Player Glow Halo:
    // - ZERO glow if player has no Pack Torch AND is not actively holding a charged Lantern!
    // - Warm golden firelight/lantern tint inside the dynamic darkness cutout.
    const lanternLitNight = isNight && lanternLit;
    this.playerGlow.setPosition(this.px, this.py - 6 + flyOffset);

    if (isInterior) {
      this.playerGlow.setAlpha(0);
    } else if (lanternLitNight && hasTorch) {
      const flicker = Math.sin(this.boatBobTimer * 3.0) * 0.025;
      this.playerGlow
        .setTint(0xffc966)
        .setAlpha(0.32 + flicker)
        .setScale(2.2);
    } else if (lanternLitNight) {
      this.playerGlow.setTint(0xffd070).setAlpha(0.28).setScale(2.0);
    } else if (hasTorch) {
      const flicker = Math.sin(this.boatBobTimer * 3.2) * 0.025;
      this.playerGlow
        .setTint(0xffa642)
        .setAlpha((isNight ? 0.26 : 0.06) + flicker)
        .setScale((isNight ? 1.75 : 1.0) + flicker * 0.4);
    } else {
      this.playerGlow.setAlpha(0);
    }

    // 4. Farms, Monsters, Animals, Robu, Culling, Ambience & First-Time Visual Tutorial
    if (this.currentZone === 'main') {
      this.updateFarms(timeDt);
    }
    this.updateRobuScheduleAndMovement(dt);
    if (!isInterior) {
      this.updateMonsters(dt, isNight);
      this.updateAnimals(dt);
      this.updateTraveler(dt);
      this.cullWorldObjects(false);
      this.updateMobAndAnimalSfx(dt);
    }
    this.updateWaterAmbience(dt);
    this.updateTutorial(dt);
    this.updateNearbySignTooltip();
    this.updateBrokenBridgeProximity(dt);

    // 5. Game Over check
    if (this.hp <= 0 && !this.isGodModeActive()) {
      this.triggerGameOver();
      return;
    }

    // 6. Periodic Auto-Save
    this.autoSaveTimer -= dt;
    if (this.autoSaveTimer <= 0) {
      this.autoSaveTimer = 8;
      this.saveGameNow();
    }

    // 7. Throttled HUD sync
    this.hudSyncTimer -= dt;
    if (this.hudSyncTimer <= 0) {
      this.hudSyncTimer = 0.1;
      this.syncHudAndHandle();
    }
  }

  private updateWaterAmbience(dt: number): void {
    this.ambienceCheckTimer -= dt;
    if (this.ambienceCheckTimer > 0) return;
    this.ambienceCheckTimer = 0.14;

    if (this.screenState !== 'playing' || this.isInteriorZone() || !sound.isSfxEnabled()) {
      sound.setAmbienceLevels(0, 0);
      return;
    }

    const curTx = Math.floor(this.px / TILE_SIZE);
    const curTy = Math.floor(this.py / TILE_SIZE);

    // 1. River & coastal water proximity (within 7 tiles)
    let minWaterDistSq = 999;
    const scanR = 7;
    const minY = Math.max(0, curTy - scanR);
    const maxY = Math.min(this.mapH - 1, curTy + scanR);
    const minX = Math.max(0, curTx - scanR);
    const maxX = Math.min(this.mapW - 1, curTx + scanR);
    for (let y = minY; y <= maxY; y++) {
      const row = this.ground[y];
      if (!row) continue;
      for (let x = minX; x <= maxX; x++) {
        if (this.isWaterTile(row[x])) {
          const d2 = (x - curTx) * (x - curTx) + (y - curTy) * (y - curTy);
          if (d2 < minWaterDistSq) minWaterDistSq = d2;
        }
      }
    }
    const waterDist = Math.sqrt(minWaterDistSq);
    const riverLevel = waterDist < 7 ? Math.max(0, 1 - waterDist / 7) : 0;

    // 2. Waterfall proximity in Northern Wilds (Cascading Falls at tx=25..28, ty=4)
    let waterfallLevel = 0;
    if (this.currentZone === 'north') {
      const wfDist = Math.hypot(curTx - 26.5, curTy - 4.5);
      if (wfDist < 12) {
        waterfallLevel = Math.pow(Math.max(0, 1 - wfDist / 12), 1.35);
      }
    }

    sound.setAmbienceLevels(riverLevel, waterfallLevel);
  }

  private updateMobAndAnimalSfx(dt: number): void {
    this.mobSfxCooldown -= dt;
    if (this.mobSfxCooldown > 0) return;

    // Collect nearby living mobs & animals; play AT MOST ONE sound at a time, rarely!
    const candidates: Array<{ key: 'bat' | 'slime' | 'cow' | 'chicken'; dist: number }> = [];
    for (const m of this.monsters) {
      if (m.dying) continue;
      const d = Math.hypot(m.x - this.px, m.y - this.py);
      if (d <= 145) {
        candidates.push({ key: m.kind, dist: d });
      }
    }
    for (const a of this.animals) {
      const d = Math.hypot(a.x - this.px, a.y - this.py);
      if (d <= 145) {
        candidates.push({ key: a.kind, dist: d });
      }
    }

    if (candidates.length === 0) {
      this.mobSfxCooldown = 2.0;
      return;
    }

    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    const proximity = Math.max(0.28, 1 - pick.dist / 160);
    const baseVol = pick.key === 'bat' ? 0.34 : pick.key === 'cow' ? 0.42 : 0.38;
    sound.play(pick.key, Phaser.Math.FloatBetween(0.93, 1.08), baseVol * proximity);
    // Global lock/cooldown so mob & animal SFX are rare and never overlap!
    this.mobSfxCooldown = Phaser.Math.FloatBetween(6.5, 11.5);
  }

  private setPlayerIdleFrame(): void {
    if (this.fishingState !== 'idle') return;
    this.player.play(`rabbit_idle_${this.facing}`, true);
  }

  private updateLamppostStates(isNight: boolean): void {
    for (const st of this.structures.values()) {
      if (st.kind === 'lamppost') {
        st.sprite.setFrame(isNight ? 'lamppost_on' : 'lamppost_off');
        st.glow?.setAlpha(isNight ? 0.30 : 0);
      } else if (st.kind === 'house') {
        st.glow?.setAlpha(isNight ? 0.24 : 0);
      }
    }
    for (const p of this.props.values()) {
      if (p.kind === 'fishing_hut') {
        p.sprite.setTexture(isNight ? 'fishing_hut_closed' : 'fishing_hut');
      }
    }
  }

  private isNearStructure(kind: StructureKind, radiusPx: number): boolean {
    for (const st of this.structures.values()) {
      if (st.kind !== kind) continue;
      const sx = st.tx * TILE_SIZE + 8;
      const sy = st.ty * TILE_SIZE + 8;
      if (Math.hypot(sx - this.px, sy - this.py) <= radiusPx) return true;
    }
    return false;
  }

  private advanceEmptyPlotDecay(dt: number): void {
    const expiredKeys: string[] = [];
    for (const [key, plot] of this.farms.entries()) {
      if (!plot.crop) {
        plot.emptyTimer += dt;
        if (plot.emptyTimer >= DAY_LENGTH_SEC) {
          expiredKeys.push(key);
        }
      } else {
        plot.emptyTimer = 0;
      }
    }
    for (const key of expiredKeys) {
      const plot = this.farms.get(key);
      if (!plot) continue;
      plot.soilSprite.destroy();
      plot.cropSprite?.destroy();
      this.farms.delete(key);
    }
  }

  private updateFarms(dt: number): void {
    for (const plot of this.farms.values()) {
      let dirty = false;
      if (plot.watered) {
        plot.waterTimer -= dt * (this.heatwave ? 2.8 : 1.0);
        if (plot.waterTimer <= 0) {
          plot.watered = false;
          plot.waterTimer = 0;
          dirty = true;
        }
      }
      if (plot.crop) {
        plot.emptyTimer = 0;
        if (this.heatwave && !plot.watered && !plot.withered) {
          plot.withered = true;
          dirty = true;
        }
        if (!plot.withered && plot.stage < 3) {
          plot.growthTimer += dt * (plot.watered ? 1.8 : 0.45);
          if (plot.growthTimer >= 16) {
            plot.growthTimer = 0;
            plot.stage += 1;
            dirty = true;
          }
        }
      }
      if (dirty) this.refreshFarmPlotVisual(plot);
    }
    // Empty plowed plots revert to normal dirt after 1 full in-game day
    this.advanceEmptyPlotDecay(dt);
  }

  private vectorToDirection(dx: number, dy: number, fallback: Direction): Direction {
    if (Math.hypot(dx, dy) < 0.01) return fallback;
    if (Math.abs(dx) > Math.abs(dy)) {
      return dx >= 0 ? 'right' : 'left';
    }
    return dy >= 0 ? 'down' : 'up';
  }

  private isOnChestIslandArea(tx: number, ty: number): boolean {
    // Northern Wilds Cascading Falls Chest Island (tx=25..28, ty=6..8) + surrounding waterfall basin
    if (this.currentZone === 'north' && tx >= 21 && tx <= 32 && ty >= 4 && ty <= 11) {
      return true;
    }
    // Southern Sea small islands (bottom-most grids 19..21: Palm Cay Islet & western sandbar, ty >= 14)
    if (this.currentZone === 'south' && ty >= 14) {
      return true;
    }
    return false;
  }

  private isGroundMobTileBlocked(tx: number, ty: number): boolean {
    if (tx < 1 || ty < 1 || tx >= this.mapW - 1 || ty >= this.mapH - 1) return true;
    if (this.isOnChestIslandArea(tx, ty)) return true;

    const g = this.ground[ty]?.[tx];
    if (this.isWaterTile(g) || g === 'highground' || g === 'cliff') return true;

    // Covers Cozy House, Fishing Hut, solid structures, and solid props
    if (this.isTileBlocked(tx, ty, false, false)) return true;

    const k = this.tileKey(tx, ty);
    const prop = this.props.get(k);
    if (prop && prop.kind !== 'twig' && prop.kind !== 'lilypad') return true;

    const st = this.structures.get(k);
    if (st && st.kind !== 'plank' && st.kind !== 'pier') return true;

    // Multi-tile landmark footprints (Stone Pond 2x2, Cave 3x2, Camp Tent 3x2)
    if (this.currentZone === 'main') {
      if (tx >= 8 && tx <= 9 && ty >= 7 && ty <= 8 && this.props.has(this.tileKey(8, 7))) return true;
      if (tx >= 40 && tx <= 44 && ty >= 32 && ty <= 34 && this.props.has(this.tileKey(42, 33))) return true;
    } else if (this.currentZone === 'north') {
      if (tx >= 8 && tx <= 10 && ty >= 7 && ty <= 8 && this.props.has(this.tileKey(9, 7))) return true;
    }

    return false;
  }

  private isGroundMobBlockedAt(wx: number, wy: number, radiusX = 6, radiusY = 5): boolean {
    const minTx = Math.floor((wx - radiusX) / TILE_SIZE);
    const maxTx = Math.floor((wx + radiusX) / TILE_SIZE);
    const minTy = Math.floor((wy - radiusY) / TILE_SIZE);
    const maxTy = Math.floor((wy + radiusY) / TILE_SIZE);
    for (let ty = minTy; ty <= maxTy; ty++) {
      for (let tx = minTx; tx <= maxTx; tx++) {
        if (this.isGroundMobTileBlocked(tx, ty)) return true;
      }
    }
    return false;
  }

  private findSpawnPointForMonster(kind: MonsterKind): { x: number; y: number } | null {
    for (let attempt = 0; attempt < 18; attempt++) {
      const ang = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const dist = Phaser.Math.FloatBetween(95, 160);
      const sx = Phaser.Math.Clamp(this.px + Math.cos(ang) * dist, 32, this.mapW * TILE_SIZE - 32);
      const sy = Phaser.Math.Clamp(this.py + Math.sin(ang) * dist, 32, this.mapH * TILE_SIZE - 32);
      const tx = Math.floor(sx / TILE_SIZE);
      const ty = Math.floor(sy / TILE_SIZE);
      if (this.isOnChestIslandArea(tx, ty)) continue;
      if (kind === 'slime') {
        if (this.isGroundMobBlockedAt(sx, sy, 7, 6)) continue;
      }
      return { x: sx, y: sy };
    }
    return null;
  }

  private findSpawnPointForAnimal(): { x: number; y: number } | null {
    for (let attempt = 0; attempt < 20; attempt++) {
      const ang = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const dist = Phaser.Math.FloatBetween(70, 155);
      const sx = Phaser.Math.Clamp(this.px + Math.cos(ang) * dist, 32, this.mapW * TILE_SIZE - 32);
      const sy = Phaser.Math.Clamp(this.py + Math.sin(ang) * dist, 32, this.mapH * TILE_SIZE - 32);
      const tx = Math.floor(sx / TILE_SIZE);
      const ty = Math.floor(sy / TILE_SIZE);
      if (this.isOnChestIslandArea(tx, ty)) continue;
      const g = this.ground[ty]?.[tx];
      if (g !== 'grass' && g !== 'sand') continue;
      if (this.isGroundMobBlockedAt(sx, sy, 7, 6)) continue;
      return { x: sx, y: sy };
    }
    return null;
  }

  private updateAnimals(dt: number): void {
    // Cliffs Lands (Eastern Wilds) has no peaceful animals because stronger monsters inhabit the cliffs
    if (this.currentZone === 'east') {
      if (this.animals.length > 0) {
        for (const a of this.animals) {
          a.sprite.destroy();
          a.shadow?.destroy();
        }
        this.animals = [];
      }
      return;
    }

    // 1. Despawn animals that are far off-screen (> 260px) or inside the protected Chest Island area
    for (let i = this.animals.length - 1; i >= 0; i--) {
      const a = this.animals[i];
      const atx = Math.floor(a.x / TILE_SIZE);
      const aty = Math.floor(a.y / TILE_SIZE);
      if (Math.hypot(a.x - this.px, a.y - this.py) > 260 || this.isOnChestIslandArea(atx, aty)) {
        a.sprite.destroy();
        a.shadow?.destroy();
        this.animals.splice(i, 1);
      }
    }

    // 2. Spawn Chickens & Cows naturally on grass
    this.animalSpawnTimer -= dt;
    if (this.animalSpawnTimer <= 0 && this.animals.length < MAX_ACTIVE_ANIMALS) {
      this.animalSpawnTimer = 3.8;
      const chickens = this.animals.filter((a) => a.kind === 'chicken').length;
      const cows = this.animals.filter((a) => a.kind === 'cow').length;
      const spawnKind: AnimalKind = chickens <= cows ? 'chicken' : 'cow';
      const pt = this.findSpawnPointForAnimal();
      if (pt) {
        const sprite = this.add.sprite(pt.x, pt.y, spawnKind, 24).setOrigin(0.5, 0.72).setDepth(pt.y);
        sprite.play(`${spawnKind}_idle_down`);
        const shadow = this.createEntityShadow(pt.x, pt.y, true);
        this.animals.push({
          id: this.nextEntityId++,
          kind: spawnKind,
          x: pt.x,
          y: pt.y,
          vx: 0,
          vy: 0,
          facing: 'down',
          hp: spawnKind === 'chicken' ? 2 : 4,
          maxHp: spawnKind === 'chicken' ? 2 : 4,
          wanderAngle: Phaser.Math.FloatBetween(0, Math.PI * 2),
          wanderTimer: Phaser.Math.FloatBetween(1.5, 3.5),
          fleeTimer: 0,
          hitFlashTimer: 0,
          sprite,
          shadow,
        });
      }
    }

    // 3. Peaceful wandering & flee AI
    for (const a of this.animals) {
      a.hitFlashTimer = Math.max(0, a.hitFlashTimer - dt);
      a.fleeTimer = Math.max(0, a.fleeTimer - dt);
      a.wanderTimer -= dt;

      let desiredVx = 0;
      let desiredVy = 0;
      if (a.fleeTimer > 0) {
        const fleeSpd = a.kind === 'chicken' ? 38 : 28;
        desiredVx = Math.cos(a.wanderAngle) * fleeSpd;
        desiredVy = Math.sin(a.wanderAngle) * fleeSpd;
      } else {
        if (a.wanderTimer <= 0) {
          a.wanderAngle = Phaser.Math.FloatBetween(0, Math.PI * 2);
          a.wanderTimer = Phaser.Math.FloatBetween(1.8, 4.2);
        }
        const movingPhase = a.wanderTimer > 1.2;
        const roamSpd = movingPhase ? (a.kind === 'chicken' ? 14 : 10) : 0;
        desiredVx = Math.cos(a.wanderAngle) * roamSpd;
        desiredVy = Math.sin(a.wanderAngle) * roamSpd;
      }

      a.vx = Phaser.Math.Linear(a.vx, desiredVx, dt * 4);
      a.vy = Phaser.Math.Linear(a.vy, desiredVy, dt * 4);

      const radX = a.kind === 'cow' ? 7 : 6;
      const radY = a.kind === 'cow' ? 6 : 5;
      const nx = Phaser.Math.Clamp(a.x + a.vx * dt, 24, this.mapW * TILE_SIZE - 24);
      const ny = Phaser.Math.Clamp(a.y + a.vy * dt, 24, this.mapH * TILE_SIZE - 24);

      let blockedAny = false;
      if (!this.isGroundMobBlockedAt(nx, a.y, radX, radY)) {
        a.x = nx;
      } else {
        blockedAny = true;
        a.vx *= -0.4;
      }
      if (!this.isGroundMobBlockedAt(a.x, ny, radX, radY)) {
        a.y = ny;
      } else {
        blockedAny = true;
        a.vy *= -0.4;
      }
      if (blockedAny) {
        a.wanderAngle += Math.PI * 0.75 + Phaser.Math.FloatBetween(-0.35, 0.35);
      }

      const spd = Math.hypot(a.vx, a.vy);
      if (spd > 3) {
        a.facing = this.vectorToDirection(a.vx, a.vy, a.facing);
        a.sprite.play(`${a.kind}_walk_${a.facing}`, true);
      } else {
        a.sprite.play(`${a.kind}_idle_${a.facing}`, true);
      }
      a.sprite.setPosition(a.x, a.y).setDepth(a.y);
      if (a.shadow) {
        a.shadow.setPosition(a.x, a.y - 2.5).setDepth(a.y - 1);
      }
    }
  }

  private getGameHour(): number {
    const frac = (((this.dayTime % DAY_LENGTH_SEC) + DAY_LENGTH_SEC) % DAY_LENGTH_SEC) / DAY_LENGTH_SEC;
    // Daytime [0.08, 0.68) maps smoothly to 6:00 AM .. 7:00 PM (6.0 .. 19.0)
    if (frac >= 0.08 && frac < 0.68) {
      return 6 + ((frac - 0.08) / 0.6) * 13;
    }
    // Nighttime [0.68, 1.0) U [0, 0.08) maps smoothly to 7:00 PM .. 6:00 AM
    const nightFrac = frac >= 0.68 ? (frac - 0.68) / 0.4 : (frac + 0.32) / 0.4;
    return (19 + nightFrac * 11) % 24;
  }

  private getRobuScheduleMode(): RobuScheduleMode {
    if (this.isNightTime()) return 'closed';
    const hour = this.getGameHour();
    // 4:00 PM to 7:00 PM (sunset until 7PM): Robu walks outside around his Fishing Hut & harbor pier
    if (hour >= 16 && hour < 19) return 'sunset_walk';
    // Around 1:00 PM (13:00–15:00): sometimes during the day, Robu goes out to fish near the water
    if (this.robuFishesToday && hour >= 13 && hour < 15) return 'fishing';
    return 'inside';
  }

  private isNearOutdoorRobu(): boolean {
    if (this.currentZone !== 'north' || !this.outdoorRobu || !this.outdoorRobu.sprite.active) {
      return false;
    }
    return Math.hypot(this.px - this.outdoorRobu.x, this.py - this.outdoorRobu.y) <= 28;
  }

  private hasWaterToLeftOfTile(tx: number, ty: number): boolean {
    const leftTx = tx - 1;
    if (!this.isWaterTile(this.ground[ty]?.[leftTx])) return false;
    const leftStruct = this.structures.get(this.tileKey(leftTx, ty));
    if (leftStruct && (leftStruct.kind === 'pier' || leftStruct.kind === 'plank')) {
      return false;
    }
    return true;
  }

  private buildRobuRoute(
    fromX: number,
    fromY: number,
    destTx: number,
    destTy: number,
  ): Array<{ x: number; y: number }> {
    const toWorld = (tx: number, ty: number) => ({
      x: tx * TILE_SIZE + TILE_SIZE / 2,
      y: ty * TILE_SIZE + TILE_SIZE / 2 + 2,
    });
    const curTx = Math.floor(fromX / TILE_SIZE);
    const curTy = Math.floor(fromY / TILE_SIZE);
    const route: Array<{ x: number; y: number }> = [];

    // Corridor along ty=16 connects the pier (28..30,16), hut front (31..33,16), and east side (34,16)
    const needCorridor =
      (curTy < 16 && (destTx !== curTx || destTy >= 16)) ||
      (destTy < 16 && curTx !== destTx) ||
      (curTx <= 29 && destTy !== 16) ||
      (destTx <= 29 && curTy !== 16);

    if (needCorridor) {
      if (curTy < 16) {
        route.push(toWorld(curTx, 16));
      } else if (curTx <= 29) {
        route.push(toWorld(30, 16));
      }
      if (destTy < 16) {
        route.push(toWorld(destTx, 16));
      } else if (destTx <= 29) {
        route.push(toWorld(30, 16));
      }
    }
    route.push(toWorld(destTx, destTy));
    return route;
  }

  private pickRobuHarborDestination(preferWater: boolean): { tx: number; ty: number } {
    const waterSpots: Array<{ tx: number; ty: number }> = [
      { tx: 28, ty: 16 }, // Western tip of the fishing harbor pier (water directly to the LEFT)
      { tx: 30, ty: 15 }, // Riverbank west of Fishing Hut (water directly to the LEFT)
      { tx: 30, ty: 14 }, // Upper riverbank beside Fishing Hut (water directly to the LEFT)
    ];
    const yardSpots: Array<{ tx: number; ty: number }> = [
      { tx: 28, ty: 16 }, // Harbor pier tip
      { tx: 29, ty: 16 }, // Harbor pier middle
      { tx: 30, ty: 16 }, // Harbor pier entrance
      { tx: 31, ty: 16 }, // Outside Fishing Hut door
      { tx: 32, ty: 16 }, // Fishing Hut front yard
      { tx: 33, ty: 16 }, // East front yard
      { tx: 34, ty: 16 }, // Southeast corner of Fishing Hut
      { tx: 34, ty: 14 }, // East side of Fishing Hut
      { tx: 32, ty: 17 }, // South clearing in front of Fishing Hut
      { tx: 30, ty: 15 }, // West riverbank by Fishing Hut
    ];
    const pool = (preferWater ? waterSpots : yardSpots).filter(
      (pt) => !this.isTileBlocked(pt.tx, pt.ty, false, false),
    );
    if (pool.length === 0) return { tx: 31, ty: 16 };
    return pool[Math.floor(Math.random() * pool.length)];
  }

  private applyOutdoorRobuVisual(r: OutdoorRobuEntity, moving: boolean): void {
    const isLow = this.graphicsSettings.quality === 'low';
    if (r.activity === 'fishing') {
      r.facing = 'left';
      r.sprite.setOrigin(0.625, 0.94);
      if (isLow) {
        r.sprite.anims.stop();
        r.sprite.setTexture('robu_fish', 3);
      } else {
        const animKey =
          r.fishingPhase === 'cast'
            ? 'robu_fish_cast'
            : r.fishingPhase === 'catch'
              ? 'robu_fish_catch'
              : 'robu_fish_wait';
        r.sprite.play(animKey, true);
      }
      r.sprite.setPosition(r.x, r.y).setDepth(r.y);
      return;
    }

    r.sprite.setOrigin(0.5, 0.94);
    if (isLow) {
      const frameByDir: Record<Direction, number> = { up: 0, down: 5, left: 10, right: 15 };
      r.sprite.anims.stop();
      r.sprite.setTexture('robu_idle', frameByDir[r.facing]);
    } else {
      r.sprite.play(moving ? `robu_walk_${r.facing}` : `robu_idle_${r.facing}`, true);
    }
    r.sprite.setPosition(r.x, r.y).setDepth(r.y);
    if (r.shadow) {
      r.shadow.setPosition(r.x, r.y - 2.5).setDepth(r.y - 1);
    }
  }

  private spawnOutdoorRobu(schedule: 'fishing' | 'sunset_walk', fromDoor: boolean): void {
    if (this.outdoorRobu) {
      this.outdoorRobu.sprite.destroy();
      this.outdoorRobu.shadow?.destroy();
      this.outdoorRobu = null;
    }
    const doorX = 31 * TILE_SIZE + TILE_SIZE / 2;
    const doorY = 16 * TILE_SIZE + TILE_SIZE / 2 + 2;

    let startX = doorX;
    let startY = doorY;
    let activity: OutdoorRobuEntity['activity'] = 'walking';
    let fishingPhase: OutdoorRobuEntity['fishingPhase'] = 'wait';
    let fishingPhaseTimer = 0;
    let facing: Direction = 'down';
    let waypoints: Array<{ x: number; y: number }> = [];
    let timer = 0;

    if (schedule === 'fishing') {
      const pierTipX = 28 * TILE_SIZE + TILE_SIZE / 2;
      const pierTipY = 16 * TILE_SIZE + TILE_SIZE / 2 + 2;
      if (fromDoor) {
        waypoints = this.buildRobuRoute(startX, startY, 28, 16);
      } else {
        startX = pierTipX;
        startY = pierTipY;
        activity = 'fishing';
        fishingPhase = 'wait';
        fishingPhaseTimer = Phaser.Math.FloatBetween(6.0, 14.0);
        facing = 'left';
        timer = Phaser.Math.FloatBetween(22, 36);
      }
    } else {
      if (!fromDoor) {
        const spot = this.pickRobuHarborDestination(false);
        startX = spot.tx * TILE_SIZE + TILE_SIZE / 2;
        startY = spot.ty * TILE_SIZE + TILE_SIZE / 2 + 2;
        activity = 'idle';
        timer = Phaser.Math.FloatBetween(1.4, 3.0);
      } else {
        const dest = this.pickRobuHarborDestination(false);
        waypoints = this.buildRobuRoute(startX, startY, dest.tx, dest.ty);
      }
    }

    const startFrameByDir: Record<Direction, number> = { up: 0, down: 5, left: 10, right: 15 };
    const shadow = this.createEntityShadow(startX, startY, true);
    const sprite = this.add
      .sprite(startX, startY, activity === 'fishing' ? 'robu_fish' : 'robu_idle', activity === 'fishing' ? 3 : startFrameByDir[facing])
      .setOrigin(activity === 'fishing' ? 0.625 : 0.5, 0.94)
      .setDepth(startY);

    this.outdoorRobu = {
      x: startX,
      y: startY,
      facing,
      activity,
      fishingPhase,
      fishingPhaseTimer,
      waypoints,
      timer,
      sprite,
      shadow,
    };
    this.applyOutdoorRobuVisual(this.outdoorRobu, activity === 'walking');
  }

  private updateRobuScheduleAndMovement(dt: number): void {
    const sched = this.getRobuScheduleMode();
    const justLeftHut = this.prevRobuSchedule === 'inside' && (sched === 'fishing' || sched === 'sunset_walk');
    this.prevRobuSchedule = sched;

    // Keep interior Fishing Hut NPC visibility synced with Robu's schedule
    if (this.currentZone === 'fishing_hut') {
      if (this.hutNpcSprite && this.hutNpcSprite.active) {
        this.hutNpcSprite.setVisible(sched === 'inside');
      }
      if (this.hutNpcShadow && this.hutNpcShadow.active) {
        this.hutNpcShadow.setVisible(sched === 'inside');
      }
      return;
    }

    if (this.currentZone !== 'north') return;

    // Spawn outdoor Robu during daytime fishing (1PM) or sunset walk (4PM–7PM)
    if (sched === 'fishing' || sched === 'sunset_walk') {
      if (!this.outdoorRobu) {
        this.spawnOutdoorRobu(sched, justLeftHut);
      }
    }

    const r = this.outdoorRobu;
    if (!r) return;

    // Pause movement while the player has Robu's Fish Shop open
    if (this.ui.isFishShopOpen()) {
      if (r.activity !== 'fishing') {
        r.facing = this.vectorToDirection(this.px - r.x, this.py - r.y, r.facing);
      }
      this.applyOutdoorRobuVisual(r, false);
      return;
    }

    // If schedule says Robu should be inside or closed for night, walk back to Fishing Hut door and enter
    if (sched === 'inside' || sched === 'closed') {
      if (r.activity !== 'returning') {
        r.activity = 'returning';
        r.waypoints = this.buildRobuRoute(r.x, r.y, 31, 16);
      }
      // If night has already fallen and player is far away, despawn cleanly
      if (sched === 'closed' && Math.hypot(this.px - r.x, this.py - r.y) > 220) {
        r.sprite.destroy();
        r.shadow?.destroy();
        this.outdoorRobu = null;
        return;
      }
    } else if (sched === 'fishing' && r.activity === 'returning') {
      r.activity = 'walking';
      r.waypoints = this.buildRobuRoute(r.x, r.y, 28, 16);
    } else if (sched === 'sunset_walk' && r.activity === 'returning') {
      r.activity = 'idle';
      r.timer = 1.0;
    }

    if (r.activity === 'walking' || r.activity === 'returning') {
      const wp = r.waypoints[0];
      if (!wp) {
        if (r.activity === 'returning') {
          r.sprite.destroy();
          r.shadow?.destroy();
          this.outdoorRobu = null;
          return;
        }
        const tx = Math.floor(r.x / TILE_SIZE);
        const ty = Math.floor(r.y / TILE_SIZE);
        const nearWaterLeft = this.hasWaterToLeftOfTile(tx, ty);
        if (sched === 'fishing' && nearWaterLeft) {
          r.activity = 'fishing';
          r.fishingPhase = 'cast';
          r.fishingPhaseTimer = 0.55;
          r.timer = Phaser.Math.FloatBetween(22, 38);
          this.applyOutdoorRobuVisual(r, false);
        } else if (sched === 'sunset_walk' && nearWaterLeft && Math.random() < 0.65) {
          r.activity = 'fishing';
          r.fishingPhase = 'cast';
          r.fishingPhaseTimer = 0.55;
          r.timer = Phaser.Math.FloatBetween(12, 22);
          this.applyOutdoorRobuVisual(r, false);
        } else {
          r.activity = 'idle';
          r.timer = Phaser.Math.FloatBetween(2.0, 4.5);
          this.applyOutdoorRobuVisual(r, false);
        }
        return;
      }

      const dx = wp.x - r.x;
      const dy = wp.y - r.y;
      const dist = Math.hypot(dx, dy);
      const step = ROBU_WALK_SPEED * dt;
      if (dist <= Math.max(2.5, step)) {
        r.x = wp.x;
        r.y = wp.y;
        r.waypoints.shift();
        this.applyOutdoorRobuVisual(r, r.waypoints.length > 0);
      } else {
        const nx = r.x + (dx / dist) * step;
        const ny = r.y + (dy / dist) * step;
        const nextTx = Math.floor(nx / TILE_SIZE);
        const nextTy = Math.floor(ny / TILE_SIZE);
        if (!this.isTileBlocked(nextTx, nextTy, false, false)) {
          r.x = nx;
          r.y = ny;
          r.facing = this.vectorToDirection(dx, dy, r.facing);
          this.applyOutdoorRobuVisual(r, true);
        } else {
          // Blocked by a player-placed structure: stop and pick another harbor spot
          r.waypoints = [];
          r.activity = 'idle';
          r.timer = 1.5;
          this.applyOutdoorRobuVisual(r, false);
        }
      }
      return;
    }

    // Idle or Fishing state countdown
    r.timer -= dt;
    if (r.activity === 'fishing') {
      r.fishingPhaseTimer -= dt;
      if (r.fishingPhaseTimer <= 0) {
        if (r.fishingPhase === 'cast') {
          // Cast finished -> hold rod in 2-frame waiting animation for a long randomized wait
          r.fishingPhase = 'wait';
          r.fishingPhaseTimer = Phaser.Math.FloatBetween(6.5, 15.0);
        } else if (r.fishingPhase === 'wait') {
          // Randomly catch a fish or keep patiently waiting for a bite
          if (Math.random() < 0.62) {
            r.fishingPhase = 'catch';
            r.fishingPhaseTimer = 1.65;
          } else {
            r.fishingPhaseTimer = Phaser.Math.FloatBetween(4.0, 9.5);
          }
        } else {
          // Caught a fish -> re-cast line for the next wait
          r.fishingPhase = 'cast';
          r.fishingPhaseTimer = 0.55;
        }
      }
      this.applyOutdoorRobuVisual(r, false);
      if (r.timer <= 0 && r.fishingPhase !== 'catch') {
        if (sched === 'fishing') {
          // Stay fishing at the harbor pier, or occasionally stroll to another waterside spot
          if (Math.random() < 0.72) {
            r.timer = Phaser.Math.FloatBetween(20, 34);
          } else {
            const dest = this.pickRobuHarborDestination(true);
            r.waypoints = this.buildRobuRoute(r.x, r.y, dest.tx, dest.ty);
            r.activity = 'walking';
          }
        } else {
          // Sunset walk: finish fishing pause and continue strolling around the Fishing Hut & harbor pier
          const dest = this.pickRobuHarborDestination(false);
          r.waypoints = this.buildRobuRoute(r.x, r.y, dest.tx, dest.ty);
          r.activity = 'walking';
        }
      }
      return;
    }

    // Idle pause before picking next waypoint
    this.applyOutdoorRobuVisual(r, false);
    if (r.timer <= 0) {
      const dest =
        sched === 'fishing'
          ? { tx: 28, ty: 16 }
          : this.pickRobuHarborDestination(false);
      r.waypoints = this.buildRobuRoute(r.x, r.y, dest.tx, dest.ty);
      r.activity = 'walking';
    }
  }

  private findSpawnPointForTraveler(): { x: number; y: number } | null {
    for (let attempt = 0; attempt < 30; attempt++) {
      const ang = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const dist = Phaser.Math.FloatBetween(88, 175);
      const sx = Phaser.Math.Clamp(this.px + Math.cos(ang) * dist, 32, this.mapW * TILE_SIZE - 32);
      const sy = Phaser.Math.Clamp(this.py + Math.sin(ang) * dist, 32, this.mapH * TILE_SIZE - 32);
      const tx = Math.floor(sx / TILE_SIZE);
      const ty = Math.floor(sy / TILE_SIZE);
      if (this.isOnChestIslandArea(tx, ty)) continue;
      const g = this.ground[ty]?.[tx];
      if (g !== 'grass' && g !== 'dirt' && g !== 'sand') continue;
      if (this.isGroundMobBlockedAt(sx, sy, 6, 5)) continue;
      return { x: sx, y: sy };
    }
    return null;
  }

  private generateTravelerOffers(): TravelerTradeOffer[] {
    const shuffle = <T,>(arr: T[]): T[] => {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };

    const rarePool = shuffle(TRAVELER_TRADES.filter((t) => t.rare));
    const normalPool = shuffle(TRAVELER_TRADES.filter((t) => !t.rare));

    // Include 1 rare Fade Coin trade + 5 varied wilderness item-for-item / gold trades = 6 max per visit
    const rareCount = Math.min(rarePool.length, 1);
    const chosen = [
      ...rarePool.slice(0, rareCount),
      ...normalPool.slice(0, TRAVELER_MAX_OFFERS - rareCount),
    ];

    return shuffle(chosen).map((tr) => {
      const max = Phaser.Math.Between(tr.minStock, tr.maxStock);
      return { tradeId: tr.id, remaining: max, max };
    });
  }

  private spawnTravelerAt(x: number, y: number, facing: Direction = 'down'): void {
    if (this.traveler) {
      this.traveler.sprite.destroy();
      this.traveler.shadow?.destroy();
      this.traveler = null;
    }
    const startFrameByDir: Record<Direction, number> = { up: 0, down: 5, left: 10, right: 15 };
    const shadow = this.createEntityShadow(x, y, true);
    const sprite = this.add
      .sprite(x, y, 'kai_idle', startFrameByDir[facing])
      .setOrigin(0.5, 0.94)
      .setDepth(y);
    sprite.play(`traveler_idle_${facing}`);
    this.traveler = {
      x,
      y,
      vx: 0,
      vy: 0,
      facing,
      state: 'wandering',
      lifeTimer: TRAVELER_LIFETIME_SEC,
      wanderAngle: Phaser.Math.FloatBetween(0, Math.PI * 2),
      wanderTimer: Phaser.Math.FloatBetween(1.6, 3.8),
      exitPath: [],
      exitPathIdx: 0,
      repathCooldown: 0,
      arrivalAnimDelay: TRAVELER_ARRIVAL_ANIM_DELAY_SEC,
      arrivalAnimState: 'waiting',
      arrivalAnimTimer: 0,
      offers: this.generateTravelerOffers(),
      sprite,
      shadow,
    };
    this.travelerWasNear = false;
    this.travelerDialogCooldown = TRAVELER_DIALOG_INTERVAL_SEC;
  }

  private spawnTravelerInFrontOfPlayer(): void {
    if (this.screenState !== 'playing') {
      return;
    }
    if (this.isInteriorZone()) {
      return;
    }

    const dirOffsets: Record<Direction, [number, number]> = {
      up: [0, -1],
      down: [0, 1],
      left: [-1, 0],
      right: [1, 0],
    };
    const [dx, dy] = dirOffsets[this.facing];
    const baseTx = Math.floor(this.px / TILE_SIZE);
    const baseTy = Math.floor(this.py / TILE_SIZE);

    // Try 2 tiles in front, then 1 tile in front, then nearby walkable tiles
    const candidates: Array<[number, number]> = [
      [baseTx + dx * 2, baseTy + dy * 2],
      [baseTx + dx, baseTy + dy],
      [baseTx + dx * 2 + dy, baseTy + dy * 2 + dx],
      [baseTx + dx * 2 - dy, baseTy + dy * 2 - dx],
      [baseTx + 1, baseTy],
      [baseTx - 1, baseTy],
      [baseTx, baseTy + 1],
      [baseTx, baseTy - 1],
    ];

    let spawnX = this.px + dx * TILE_SIZE * 2;
    let spawnY = this.py + dy * TILE_SIZE * 2;
    let found = false;
    for (const [tx, ty] of candidates) {
      if (tx < 1 || ty < 1 || tx >= this.mapW - 1 || ty >= this.mapH - 1) continue;
      const cx = tx * TILE_SIZE + TILE_SIZE / 2;
      const cy = ty * TILE_SIZE + TILE_SIZE / 2;
      if (!this.isGroundMobBlockedAt(cx, cy, 6, 5)) {
        spawnX = cx;
        spawnY = cy;
        found = true;
        break;
      }
    }
    if (!found) {
      const fallback = this.findSpawnPointForTraveler();
      if (fallback) {
        spawnX = fallback.x;
        spawnY = fallback.y;
      } else {
        return;
      }
    }

    const oppFacing: Direction =
      this.facing === 'up'
        ? 'down'
        : this.facing === 'down'
          ? 'up'
          : this.facing === 'left'
            ? 'right'
            : 'left';
    this.spawnTravelerAt(spawnX, spawnY, oppFacing);
    this.spawnParticles(spawnX, spawnY - 8, 0xffd24d, 10);
    this.ui.setSettingsOpen(false, true);
    this.travelerWasNear = true;
    this.travelerDialogCooldown = TRAVELER_DIALOG_INTERVAL_SEC;
    this.showTravelerGreeting();
    this.syncHudAndHandle();
  }

  private computeTravelerExitPath(startTx: number, startTy: number): Array<{ tx: number; ty: number }> {
    const W = this.mapW;
    const H = this.mapH;
    const clampX = Phaser.Math.Clamp(startTx, 0, W - 1);
    const clampY = Phaser.Math.Clamp(startTy, 0, H - 1);

    const visited = new Uint8Array(W * H);
    const parent = new Int32Array(W * H).fill(-1);
    const queue = new Int32Array(W * H);
    let head = 0;
    let tail = 0;

    const startIdx = clampY * W + clampX;
    visited[startIdx] = 1;
    queue[tail++] = startIdx;

    const dirs = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    let goalIdx = -1;

    while (head < tail) {
      const cur = queue[head++];
      const cx = cur % W;
      const cy = Math.floor(cur / W);

      if (cx === 0 || cx === W - 1 || cy === 0 || cy === H - 1) {
        goalIdx = cur;
        break;
      }

      for (let d = 0; d < 4; d++) {
        const nx = cx + dirs[d][0];
        const ny = cy + dirs[d][1];
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const nIdx = ny * W + nx;
        if (visited[nIdx]) continue;
        if (this.isGroundMobTileBlocked(nx, ny)) continue;
        visited[nIdx] = 1;
        parent[nIdx] = cur;
        queue[tail++] = nIdx;
      }
    }

    if (goalIdx === -1) return [];

    const path: Array<{ tx: number; ty: number }> = [];
    let cur = goalIdx;
    while (cur !== -1 && cur !== startIdx) {
      path.push({ tx: cur % W, ty: Math.floor(cur / W) });
      cur = parent[cur];
    }
    path.reverse();
    return path;
  }

  private updateTraveler(dt: number): void {
    // 1. Random outdoor spawning when no Traveler is present
    if (!this.traveler) {
      this.travelerSpawnTimer -= dt;
      if (this.travelerSpawnTimer <= 0) {
        const pt = this.findSpawnPointForTraveler();
        if (pt) {
          this.spawnTravelerAt(pt.x, pt.y, 'down');
          this.travelerSpawnTimer = Phaser.Math.FloatBetween(95, 180);
        } else {
          this.travelerSpawnTimer = 18;
        }
      }
      return;
    }

    const t = this.traveler;

    // Pause movement and face the player while trading
    if (this.ui.isTravelerTradeOpen()) {
      t.vx = 0;
      t.vy = 0;
      if (t.arrivalAnimState === 'playing') {
        t.arrivalAnimState = 'done';
      }
      t.facing = this.vectorToDirection(this.px - t.x, this.py - t.y, t.facing);
      t.sprite.play(`traveler_idle_${t.facing}`, true);
      t.sprite.setPosition(t.x, t.y).setDepth(t.y);
      this.ui.updateTravelerTimer(t.lifeTimer, t.state === 'leaving');
      return;
    }

    // Show Kai's dialog bubble every 3 minutes (180 seconds) while he is active
    if (this.travelerDialogCooldown > 0) {
      this.travelerDialogCooldown = Math.max(0, this.travelerDialogCooldown - dt);
    }
    if (this.travelerDialogCooldown <= 0 && !this.isModalOpen()) {
      this.showTravelerGreeting();
      this.travelerDialogCooldown = TRAVELER_DIALOG_INTERVAL_SEC;
    }

    // 2. Countdown 10-minute stay while wandering
    if (t.state === 'wandering') {
      t.lifeTimer -= dt;
      if (t.lifeTimer <= 0) {
        t.state = 'leaving';
        const tx = Math.floor(t.x / TILE_SIZE);
        const ty = Math.floor(t.y / TILE_SIZE);
        t.exitPath = this.computeTravelerExitPath(tx, ty);
        t.exitPathIdx = 0;
        t.repathCooldown = 1.5;
      }
    }

    // 2b. 5 seconds after arriving, pause briefly and play the 8-frame backpack/coin extra animation once
    if (t.state === 'wandering') {
      if (t.arrivalAnimState === 'waiting') {
        t.arrivalAnimDelay -= dt;
        if (t.arrivalAnimDelay <= 0) {
          t.arrivalAnimState = 'playing';
          t.arrivalAnimTimer = 0;
          t.vx = 0;
          t.vy = 0;
          t.facing = 'down';
          t.sprite.play('traveler_arrival', false);
          t.sprite.once(
            Phaser.Animations.Events.ANIMATION_COMPLETE_KEY + 'traveler_arrival',
            () => {
              if (this.traveler === t && t.arrivalAnimState === 'playing') {
                t.arrivalAnimState = 'done';
                t.sprite.play(`traveler_idle_${t.facing}`, true);
              }
            },
          );
          t.sprite.setPosition(t.x, t.y).setDepth(t.y);
          return;
        }
      } else if (t.arrivalAnimState === 'playing') {
        t.vx = 0;
        t.vy = 0;
        t.arrivalAnimTimer += dt;
        t.sprite.setPosition(t.x, t.y).setDepth(t.y);
        if (
          t.arrivalAnimTimer >= TRAVELER_ARRIVAL_ANIM_DURATION_SEC ||
          (t.arrivalAnimTimer > 0.2 &&
            (!t.sprite.anims.isPlaying || t.sprite.anims.currentAnim?.key !== 'traveler_arrival'))
        ) {
          t.arrivalAnimState = 'done';
          t.sprite.play(`traveler_idle_${t.facing}`, true);
        } else {
          return;
        }
      }
    }

    let desiredVx = 0;
    let desiredVy = 0;

    if (t.state === 'wandering') {
      t.wanderTimer -= dt;
      if (t.wanderTimer <= 0) {
        t.wanderAngle = Phaser.Math.FloatBetween(0, Math.PI * 2);
        t.wanderTimer = Phaser.Math.FloatBetween(2.0, 4.6);
      }
      // Pause briefly when the player stands right beside him
      const distToPlayer = Math.hypot(this.px - t.x, this.py - t.y);
      if (distToPlayer < 26) {
        t.facing = this.vectorToDirection(this.px - t.x, this.py - t.y, t.facing);
      } else {
        const movingPhase = t.wanderTimer > 1.4;
        const roamSpd = movingPhase ? 16 : 0;
        desiredVx = Math.cos(t.wanderAngle) * roamSpd;
        desiredVy = Math.sin(t.wanderAngle) * roamSpd;
      }

      t.vx = Phaser.Math.Linear(t.vx, desiredVx, dt * 5);
      t.vy = Phaser.Math.Linear(t.vy, desiredVy, dt * 5);

      const nx = Phaser.Math.Clamp(t.x + t.vx * dt, 20, this.mapW * TILE_SIZE - 20);
      const ny = Phaser.Math.Clamp(t.y + t.vy * dt, 20, this.mapH * TILE_SIZE - 20);

      let blockedAny = false;
      if (!this.isGroundMobBlockedAt(nx, t.y, 6, 5)) {
        t.x = nx;
      } else {
        blockedAny = true;
        t.vx *= -0.35;
      }
      if (!this.isGroundMobBlockedAt(t.x, ny, 6, 5)) {
        t.y = ny;
      } else {
        blockedAny = true;
        t.vy *= -0.35;
      }
      if (blockedAny) {
        t.wanderAngle += Math.PI * 0.75 + Phaser.Math.FloatBetween(-0.35, 0.35);
      }
    } else {
      // Leaving: walk along BFS path to the nearest reachable edge of the current grids, then walk off-screen!
      t.repathCooldown = Math.max(0, t.repathCooldown - dt);
      const leaveSpd = 24;

      if (t.exitPathIdx < t.exitPath.length) {
        const wp = t.exitPath[t.exitPathIdx];
        const wx = wp.tx * TILE_SIZE + TILE_SIZE / 2;
        const wy = wp.ty * TILE_SIZE + TILE_SIZE / 2;
        const dx = wx - t.x;
        const dy = wy - t.y;
        const dist = Math.hypot(dx, dy);

        if (dist <= 3.5) {
          t.x = wx;
          t.y = wy;
          t.exitPathIdx++;
        } else {
          desiredVx = (dx / dist) * leaveSpd;
          desiredVy = (dy / dist) * leaveSpd;
          const nx = t.x + desiredVx * dt;
          const ny = t.y + desiredVy * dt;
          let blocked = false;
          if (!this.isGroundMobBlockedAt(nx, t.y, 5, 4)) {
            t.x = nx;
          } else {
            blocked = true;
          }
          if (!this.isGroundMobBlockedAt(t.x, ny, 5, 4)) {
            t.y = ny;
          } else {
            blocked = true;
          }
          t.vx = desiredVx;
          t.vy = desiredVy;

          if (blocked && t.repathCooldown <= 0) {
            t.exitPath = this.computeTravelerExitPath(
              Math.floor(t.x / TILE_SIZE),
              Math.floor(t.y / TILE_SIZE),
            );
            t.exitPathIdx = 0;
            t.repathCooldown = 1.5;
          }
        }
      } else {
        // Reached the edge tile (or isolated islet fallback): step smoothly past the grid edge and despawn!
        const dLeft = t.x;
        const dRight = this.mapW * TILE_SIZE - t.x;
        const dTop = t.y;
        const dBottom = this.mapH * TILE_SIZE - t.y;
        const minD = Math.min(dLeft, dRight, dTop, dBottom);

        if (t.exitPath.length === 0 && minD > TILE_SIZE * 2) {
          // Completely landlocked islet fallback: despawn cleanly
          t.sprite.destroy();
          t.shadow?.destroy();
          this.traveler = null;
          this.travelerSpawnTimer = Phaser.Math.FloatBetween(95, 180);
          return;
        }

        if (minD === dLeft) {
          desiredVx = -leaveSpd;
          desiredVy = 0;
        } else if (minD === dRight) {
          desiredVx = leaveSpd;
          desiredVy = 0;
        } else if (minD === dTop) {
          desiredVx = 0;
          desiredVy = -leaveSpd;
        } else {
          desiredVx = 0;
          desiredVy = leaveSpd;
        }
        t.vx = desiredVx;
        t.vy = desiredVy;
        t.x += t.vx * dt;
        t.y += t.vy * dt;

        // Despawn once he has walked off the edge of the current grid
        if (
          t.x < -12 ||
          t.x > this.mapW * TILE_SIZE + 12 ||
          t.y < -12 ||
          t.y > this.mapH * TILE_SIZE + 12
        ) {
          t.sprite.destroy();
          t.shadow?.destroy();
          this.traveler = null;
          this.travelerSpawnTimer = Phaser.Math.FloatBetween(95, 180);
          return;
        }
      }
    }

    const spd = Math.hypot(t.vx, t.vy);
    if (spd > 3) {
      t.facing = this.vectorToDirection(t.vx, t.vy, t.facing);
      t.sprite.play(`traveler_walk_${t.facing}`, true);
    } else {
      t.sprite.play(`traveler_idle_${t.facing}`, true);
    }
    t.sprite.setPosition(t.x, t.y).setDepth(t.y);
    if (t.shadow) {
      t.shadow.setPosition(t.x, t.y - 2.5).setDepth(t.y - 1);
    }
  }

  private isNearTraveler(): boolean {
    if (!this.traveler || this.isInteriorZone() || this.inBoat) return false;
    const dx = this.traveler.x - this.px;
    const dy = this.traveler.y - this.py;
    const dist = Math.hypot(dx, dy);
    if (dist > 22) return false;
    if (dist <= 10) return true;
    const fx = this.facing === 'right' ? 1 : this.facing === 'left' ? -1 : 0;
    const fy = this.facing === 'down' ? 1 : this.facing === 'up' ? -1 : 0;
    const dot = (dx * fx + dy * fy) / dist;
    return dot >= 0.35;
  }

  private openTravelerTrade(): void {
    if (!this.traveler) return;
    this.clearNpcDialogBubble();
    sound.play('ui', 1.12, 0.55);
    this.ui.renderTravelerTrade(
      this.getItemCounts(),
      this.coins,
      this.ownedEmblems,
      this.traveler.offers,
      this.traveler.lifeTimer,
      this.traveler.state === 'leaving',
    );
    this.ui.setTravelerTradeOpen(true);
    setTouchControls(null);
  }

  private closeTravelerTrade(): void {
    this.ui.setTravelerTradeOpen(false);
    if (this.screenState === 'playing' && !this.isModalOpen()) {
      this.enableGameplayTouchControls();
    }
  }

  private executeTravelerTrade(tradeId: string): void {
    if (!this.traveler) return;
    const offer = this.traveler.offers.find((o) => o.tradeId === tradeId);
    if (!offer || offer.remaining <= 0) {
      this.ui.showToast('Kai is all out of those for now.', 2000);
      return;
    }
    const tr = TRAVELER_TRADES.find((item) => item.id === tradeId);
    if (!tr) return;
    const counts = this.getItemCounts();
    if (tr.giveCoins !== undefined && this.coins < tr.giveCoins) {
      this.ui.showToast('Not enough gold for that...', 2000);
      return;
    }
    if (tr.giveItem && (counts[tr.giveItem] ?? 0) < (tr.giveCount ?? 1)) {
      this.ui.showToast(`I don\'t have enough ${ITEMS[tr.giveItem].name}...`, 2000);
      return;
    }

    if (tr.giveCoins !== undefined) {
      this.coins -= tr.giveCoins;
    }
    if (tr.giveItem) {
      this.consumeItem(tr.giveItem, tr.giveCount ?? 1);
    }
    if (tr.receiveCoins !== undefined) {
      this.coins += tr.receiveCoins;
      this.spawnFloatingText(this.px, this.py - 20, `+${tr.receiveCoins} G`, '#ffe066');
    }
    if (tr.receiveItem) {
      this.addItem(tr.receiveItem, tr.receiveCount ?? 1);
      this.spawnFloatingText(
        this.px,
        this.py - 20,
        `+${tr.receiveCount ?? 1} ${ITEMS[tr.receiveItem].name}`,
        '#a8f582',
      );
    }

    offer.remaining = Math.max(0, offer.remaining - 1);
    sound.play('craft', 1.18, 0.65);
    this.ui.renderTravelerTrade(
      this.getItemCounts(),
      this.coins,
      this.ownedEmblems,
      this.traveler.offers,
      this.traveler.lifeTimer,
      this.traveler.state === 'leaving',
    );
    this.saveGameNow();
    this.syncHudAndHandle();
  }

  private convertEmblemsToFadeCoin(): void {
    let totalUnequipped = 0;
    for (const def of EMBLEM_LIST) {
      totalUnequipped += this.ownedEmblems[def.id] ?? 0;
    }
    if (totalUnequipped < TRAVELER_EMBLEM_EXCHANGE_COST) {
      this.ui.showToast(
        `Need ${TRAVELER_EMBLEM_EXCHANGE_COST} unequipped Emblems to exchange for 1 Fade Coin!`,
        2200,
      );
      return;
    }

    // Consume 5 unequipped Emblems starting from lowest rarity (common -> rare -> epic -> legendary)
    const rarityOrder: EmblemRarity[] = ['common', 'rare', 'epic', 'legendary'];
    let remaining = TRAVELER_EMBLEM_EXCHANGE_COST;
    for (const rarity of rarityOrder) {
      if (remaining <= 0) break;
      const defs = EMBLEM_LIST.filter((d) => d.rarity === rarity);
      for (const def of defs) {
        if (remaining <= 0) break;
        const have = this.ownedEmblems[def.id] ?? 0;
        if (have <= 0) continue;
        const take = Math.min(have, remaining);
        this.ownedEmblems[def.id] = have - take;
        if ((this.ownedEmblems[def.id] ?? 0) <= 0) {
          delete this.ownedEmblems[def.id];
          this.ownedEmblemOrder = this.ownedEmblemOrder.filter((eid) => eid !== def.id);
        }
        remaining -= take;
      }
    }

    this.addItem('fade_coin', 1);
    sound.play('craft', 1.28, 0.7);
    this.spawnFloatingText(this.px, this.py - 22, '+1 Fade Coin', '#ffe066');
    this.ui.showToast('Whoa, traded 5 emblems for a Fade Coin!', 2400);
    this.ui.renderTravelerTrade(
      this.getItemCounts(),
      this.coins,
      this.ownedEmblems,
      this.traveler?.offers ?? [],
      this.traveler?.lifeTimer ?? 0,
      this.traveler ? this.traveler.state === 'leaving' : true,
    );
    this.saveGameNow();
    this.syncHudAndHandle();
  }

  private updateMonsters(dt: number, isNight: boolean): void {
    // 1. Bats only appear at Night — banish any remaining Bats at Dawn/Daylight
    if (!isNight) {
      for (let i = this.monsters.length - 1; i >= 0; i--) {
        const m = this.monsters[i];
        if (m.kind === 'bat' && !m.dying) {
          this.spawnParticles(m.x, m.y, 0xfff1a6, 8);
          m.sprite.destroy();
          m.shadow?.destroy();
          m.glow?.destroy();
          this.monsters.splice(i, 1);
        }
      }
    }

    // 2. Despawn monsters that are far off-screen (> 245px) or inside the protected Chest Island area
    for (let i = this.monsters.length - 1; i >= 0; i--) {
      const m = this.monsters[i];
      const mtx = Math.floor(m.x / TILE_SIZE);
      const mty = Math.floor(m.y / TILE_SIZE);
      if (!m.dying && (Math.hypot(m.x - this.px, m.y - this.py) > 245 || this.isOnChestIslandArea(mtx, mty))) {
        m.sprite.destroy();
        m.shadow?.destroy();
        m.glow?.destroy();
        this.monsters.splice(i, 1);
      }
    }

    // 3. Spawn up to MAX_ACTIVE_MONSTERS (3) active monsters at a time
    const aliveMonsters = this.monsters.filter((m) => !m.dying);
    const activeSlimes = aliveMonsters.filter((m) => m.kind === 'slime').length;

    this.phantomSpawnTimer -= dt;
    if (this.phantomSpawnTimer <= 0 && aliveMonsters.length < MAX_ACTIVE_MONSTERS) {
      this.phantomSpawnTimer = isNight ? 4.0 : 5.5;

      // Daylight: Slimes only. Night: mostly Bats + fewer Slimes (at most 1 Slime at Night)
      let spawnKind: MonsterKind = 'slime';
      if (isNight) {
        spawnKind = activeSlimes === 0 && Math.random() < 0.25 ? 'slime' : 'bat';
      }

      const pt = this.findSpawnPointForMonster(spawnKind);
      if (pt) {
        const texKey = spawnKind === 'bat' ? 'bat_fly' : 'slime_idle';
        const sprite = this.add.sprite(pt.x, pt.y, texKey, 0).setOrigin(0.5, 0.72).setDepth(pt.y);
        sprite.play(spawnKind === 'bat' ? 'bat_fly_down' : 'slime_idle_down');
        const shadow = this.createEntityShadow(pt.x, pt.y, true);

        const glow =
          spawnKind === 'bat'
            ? this.add
                .image(pt.x, pt.y - 4, 'soft_glow')
                .setBlendMode(Phaser.BlendModes.ADD)
                .setTint(0x9a8cff)
                .setScale(0.55)
                .setAlpha(0.24)
                .setDepth(pt.y - 0.5)
            : undefined;

        const m: MonsterEntity = {
          id: this.nextEntityId++,
          kind: spawnKind,
          x: pt.x,
          y: pt.y,
          vx: 0,
          vy: 0,
          facing: 'down',
          hp: spawnKind === 'bat' ? 3 : 4,
          maxHp: spawnKind === 'bat' ? 3 : 4,
          hostile: spawnKind === 'bat',
          wanderAngle: Phaser.Math.FloatBetween(0, Math.PI * 2),
          wanderTimer: Phaser.Math.FloatBetween(1.4, 3.0),
          animTimer: Phaser.Math.FloatBetween(0, 6),
          hopTimer: Phaser.Math.FloatBetween(0.4, 1.4),
          attackAnimTimer: 0,
          hitFlashTimer: 0,
          dying: false,
          sprite,
          shadow,
          glow,
        };
        this.monsters.push(m);
        this.devLog(`Spawned ${spawnKind} #${m.id} (${this.monsters.length}/${MAX_ACTIVE_MONSTERS})`);
      }
    }

    // 4. Update Monster AI & Animations (with minimum attack/aggro distances: Bat = 5 blocks, Slime = 3 blocks)
    const playerHasLight =
      this.hasAttachedTorch() || (isNight && this.lantern > 2 && this.hotbar[this.selectedIndex]?.itemId === 'lantern');

    for (const m of this.monsters) {
      if (m.dying) continue;

      m.animTimer += dt * 4.5;
      m.hitFlashTimer = Math.max(0, m.hitFlashTimer - dt);
      m.attackAnimTimer = Math.max(0, m.attackAnimTimer - dt);

      let desiredVx = 0;
      let desiredVy = 0;
      const distToPlayer = Math.hypot(this.px - m.x, this.py - m.y);
      const aggroRange = m.kind === 'bat' ? BAT_AGGRO_RANGE_PX : SLIME_AGGRO_RANGE_PX;
      const shouldChase =
        !this.isIgnoredByMonstersActive() &&
        m.hostile &&
        distToPlayer <= aggroRange;

      if (!shouldChase) {
        // Calm wandering / drifting when outside minimum aggro distance (Bat > 5 blocks, Slime > 3 blocks)
        if (m.kind === 'slime') {
          m.wanderTimer -= dt;
          if (m.wanderTimer <= 0) {
            m.wanderAngle = Phaser.Math.FloatBetween(0, Math.PI * 2);
            m.wanderTimer = Phaser.Math.FloatBetween(1.8, 3.6);
          }
          m.hopTimer -= dt;
          if (m.hopTimer <= -1.0) {
            m.hopTimer = Phaser.Math.FloatBetween(0.55, 1.0);
          }
          const calmSpeed = m.hopTimer > 0 ? 11 : 0;
          desiredVx = Math.cos(m.wanderAngle) * calmSpeed;
          desiredVy = Math.sin(m.wanderAngle) * calmSpeed;
        } else {
          const driftAng = m.id * 1.7 + m.animTimer * 0.22;
          desiredVx = Math.cos(driftAng) * 16;
          desiredVy = Math.sin(driftAng) * 16;
        }
      } else {
        const ang = Math.atan2(this.py - m.y, this.px - m.x);
        if (m.kind === 'bat') {
          desiredVx = Math.cos(ang) * 32;
          desiredVy = Math.sin(ang) * 32;
        } else {
          // Provoked Slime within 3 blocks hops toward the player to fight back!
          m.hopTimer -= dt;
          if (m.hopTimer <= -0.65) {
            m.hopTimer = Phaser.Math.FloatBetween(0.75, 1.35);
          }
          const hopping = m.hopTimer > 0;
          const slimeSpeed = hopping ? 26 : 6;
          desiredVx = Math.cos(ang) * slimeSpeed;
          desiredVy = Math.sin(ang) * slimeSpeed;
        }
      }

      // Light repulsion applies ONLY to Bats (Slimes are NOT scared of lights or torch!)
      if (m.kind === 'bat') {
        for (const st of this.structures.values()) {
          if (st.kind === 'lamppost' || st.kind === 'campfire' || st.kind === 'house') {
            const sx = st.tx * TILE_SIZE + 8;
            const sy = st.ty * TILE_SIZE + 8;
            const d = Math.hypot(m.x - sx, m.y - sy);
            const radius = st.kind === 'house' ? 76 : 60;
            if (d < radius && d > 1) {
              desiredVx += ((m.x - sx) / d) * 72;
              desiredVy += ((m.y - sy) / d) * 72;
            }
          }
        }
        if (playerHasLight && distToPlayer < 42 && distToPlayer > 1) {
          desiredVx += ((m.x - this.px) / distToPlayer) * 48;
          desiredVy += ((m.y - this.py) / distToPlayer) * 48;
        }
      }

      m.vx = Phaser.Math.Linear(m.vx, desiredVx, dt * 4.5);
      m.vy = Phaser.Math.Linear(m.vy, desiredVy, dt * 4.5);

      const nx = Phaser.Math.Clamp(m.x + m.vx * dt, 16, this.mapW * TILE_SIZE - 16);
      const ny = Phaser.Math.Clamp(m.y + m.vy * dt, 16, this.mapH * TILE_SIZE - 16);

      if (m.kind === 'slime') {
        // Ground mob (Slime): full bounding-box collision against water, cliffs, buildings, trees, rocks & placed objects
        let blockedAny = false;
        if (!this.isGroundMobBlockedAt(nx, m.y, 6, 5)) {
          m.x = nx;
        } else {
          blockedAny = true;
          m.vx *= -0.5;
        }
        if (!this.isGroundMobBlockedAt(m.x, ny, 6, 5)) {
          m.y = ny;
        } else {
          blockedAny = true;
          m.vy *= -0.5;
        }
        if (blockedAny && !m.hostile) {
          m.wanderAngle += Math.PI * 0.75 + Phaser.Math.FloatBetween(-0.35, 0.35);
        }
      } else {
        // Flying Bats can pass freely over water, cliffs, trees, rocks, and buildings, but NOT Chest Island or Chests!
        const ntx = Math.floor(nx / TILE_SIZE);
        const nty = Math.floor(ny / TILE_SIZE);
        const chestSt = this.structures.get(this.tileKey(ntx, nty));
        const hitsChest =
          chestSt &&
          (chestSt.kind === 'chest' || chestSt.kind === 'bigger_chest' || chestSt.kind === 'bigger_chest_part');
        if (!this.isOnChestIslandArea(ntx, nty) && !hitsChest) {
          m.x = nx;
          m.y = ny;
        } else {
          m.vx *= -0.5;
          m.vy *= -0.5;
        }
      }

      m.facing = this.vectorToDirection(m.vx, m.vy, m.facing);

      // Update animation (if not currently in hurt or attack anim)
      if (m.hitFlashTimer <= 0 && m.attackAnimTimer <= 0) {
        if (m.kind === 'bat') {
          m.sprite.play(`bat_fly_${m.facing}`, true);
        } else {
          const movingFast = Math.hypot(m.vx, m.vy) > 9;
          m.sprite.play(movingFast ? `slime_move_${m.facing}` : `slime_idle_${m.facing}`, true);
        }
      }

      const bob = m.kind === 'bat' ? Math.sin(m.animTimer * 1.5) * 2.5 : 0;
      const depth = m.kind === 'bat' ? Math.max(m.y, m.y + 80) : m.y;
      m.sprite.setPosition(m.x, m.y + bob).setDepth(depth);
      if (m.shadow) {
        m.shadow
          .setPosition(m.x, m.kind === 'bat' ? m.y + 2 : m.y - 2.5)
          .setScale(m.kind === 'bat' ? 0.85 : 1)
          .setAlpha(m.kind === 'bat' ? 0.25 : 0.32)
          .setDepth(m.y - 1);
      }
      m.glow?.setPosition(m.x, m.y - 4 + bob).setDepth(depth - 0.5);

      // Contact damage to player (only hostile monsters attack — neutral Slimes never hit unless provoked!)
      if (
        m.hostile &&
        !this.isIgnoredByMonstersActive() &&
        !this.isGodModeActive() &&
        Math.hypot(m.x - this.px, m.y - this.py) < 14 &&
        this.hurtCooldown <= 0
      ) {
        this.hurtCooldown = 1.05;
        if (m.kind === 'bat') {
          m.attackAnimTimer = 0.36;
          m.sprite.play(`bat_attack_${m.facing}`, false);
        }
        const baseDmg = m.kind === 'bat' ? 14 : 10;
        let dmgMult = this.equipment.body ? 0.65 : 1.0;
        if (m.kind === 'bat' && this.hasEmblem('sunlit_ward')) dmgMult *= 0.75;
        if (this.hasEmblem('keen_angler')) dmgMult *= 1.15;
        if (this.hasEmblem('golden_fortune')) dmgMult *= 1.3;
        const dmg = Math.max(4, Math.round(baseDmg * dmgMult));
        this.hp = Math.max(0, this.hp - dmg);
        sound.play('hurt');
        this.playPlayerAction('hurt', 0.32);
        this.flashSpriteWithWhiteOutline(this.player, false);
        this.spawnFloatingText(this.px, this.py - 16, `-${dmg} HP!`, '#ff7a7a');
        this.cameras.main.shake(120, 0.005);
      }
    }
  }

  private findNearestGravestoneTile(originTx: number, originTy: number): { tx: number; ty: number } {
    for (let r = 0; r <= 6; r++) {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          const tx = Phaser.Math.Clamp(originTx + dx, 2, this.mapW - 3);
          const ty = Phaser.Math.Clamp(originTy + dy, 2, this.mapH - 3);
          const k = this.tileKey(tx, ty);
          const g = this.ground[ty]?.[tx];
          if (
            g !== 'water' &&
            g !== 'highground' &&
            g !== 'cliff' &&
            !this.structures.has(k) &&
            (!this.props.has(k) || !this.props.get(k)!.solid)
          ) {
            return { tx, ty };
          }
        }
      }
    }
    return {
      tx: Phaser.Math.Clamp(originTx, 2, this.mapW - 3),
      ty: Phaser.Math.Clamp(originTy, 2, this.mapH - 3),
    };
  }

  private dropItemsIntoGravestone(): void {
    const dropped: InventorySlot[] = [];
    let keptWand: InventorySlot | null = null;

    const processSlot = (s: InventorySlot | null) => {
      if (!s) return;
      if (s.itemId === 'magic_wand' && !keptWand) {
        keptWand = {
          itemId: 'magic_wand',
          count: 1,
          durability: s.durability ?? MAGIC_WAND_MAX_DURABILITY,
          maxDurability: s.maxDurability ?? MAGIC_WAND_MAX_DURABILITY,
        };
        return;
      }
      dropped.push({ ...s });
    };

    for (let i = 0; i < this.hotbar.length; i++) {
      processSlot(this.hotbar[i]);
      this.hotbar[i] = null;
    }
    for (let i = 0; i < this.inventory.length; i++) {
      processSlot(this.inventory[i]);
      this.inventory[i] = null;
    }
    const equipKeys: EquipSlot[] = ['head', 'body', 'bottom', 'shoes', 'extra'];
    for (const ek of equipKeys) {
      processSlot(this.equipment[ek]);
      this.equipment[ek] = null;
    }

    // Player keeps only their Magic Wand (preserving its durability) after death
    this.hotbar[0] = keptWand ?? {
      itemId: 'magic_wand',
      count: 1,
      durability: MAGIC_WAND_MAX_DURABILITY,
      maxDurability: MAGIC_WAND_MAX_DURABILITY,
    };
    this.selectedIndex = 0;
    this.syncBackpackCapacity();

    if (dropped.length > 0) {
      const curTx = Math.floor(this.px / TILE_SIZE);
      const curTy = Math.floor(this.py / TILE_SIZE);
      const spot = this.findNearestGravestoneTile(curTx, curTy);
      this.spawnStructureEntity('gravestone', spot.tx, spot.ty, false, dropped);
      this.devLog(`Created Gravestone at (${spot.tx}, ${spot.ty}) with ${dropped.length} item stacks`);
    }
  }

  private triggerGameOver(): void {
    sound.setAmbienceLevels(0, 0);
    this.screenState = 'gameover';
    this.isDefeated = true;
    this.hideTutorialVisuals();
    this.player.play(`rabbit_defeat_${this.facing}`, false);
    this.dropItemsIntoGravestone();
    this.saveGameNow(true);
    setTouchControls(null);
    this.saveBestRecordIfImproved();
    const reason =
      this.thirst <= 0
        ? 'Dehydration from the summer heatwave claimed you.'
        : this.hunger <= 0
          ? 'Starvation overcame you in the deep wilds.'
          : 'Wild monsters overwhelmed you in the wilderness.';
    this.ui.showGameOver(reason, this.day, this.score);
    this.syncHudAndHandle();
  }

  private saveBestRecordIfImproved(): void {
    if (this.day > this.bestRecord.bestDay || this.score > this.bestRecord.bestScore) {
      this.bestRecord = {
        bestDay: Math.max(this.bestRecord.bestDay, this.day),
        bestScore: Math.max(this.bestRecord.bestScore, this.score),
      };
      this.ui.setBestRecord(this.bestRecord.bestDay, this.bestRecord.bestScore);
      writeBestRecord(this.bestRecord);
    }
  }

  private drawRoundedPixelPlacementBorder(tx: number, ty: number, itemDef: (typeof ITEMS)[ItemId]): void {
    const gfx = this.placementPreviewGfx;
    if (!gfx) return;
    gfx.clear();

    const inBounds = tx >= 1 && ty >= 1 && tx < this.mapW - 1 && ty < this.mapH - 1;
    const g = this.ground[ty]?.[tx];
    const k = this.tileKey(tx, ty);
    const hasProp = this.props.has(k);
    const hasSt = this.structures.has(k);
    const isWater = this.isWaterTile(g);
    let canPlace = inBounds && !hasProp && !hasSt && g !== 'highground' && g !== 'cliff';
    if (canPlace && itemDef.placeWaterOnly && !isWater) canPlace = false;
    if (canPlace && itemDef.placeLandOnly && isWater) canPlace = false;
    if (canPlace && itemDef.id === 'bed') {
      if (!this.isBedSideTileClear(tx - 1, ty) || !this.isBedSideTileClear(tx + 1, ty)) {
        canPlace = false;
      }
    }

    const x = tx * TILE_SIZE;
    const y = ty * TILE_SIZE;
    const s = TILE_SIZE;

    if (this.placementGhostSprite) {
      if (itemDef.id === 'fence') {
        const texKey = this.fenceOrientation === 'v' ? 'fence_v_single' : 'fence_h_single';
        this.placementGhostSprite
          .setTexture(texKey)
          .setOrigin(0.5, 0.5)
          .setPosition(x + 8, y + 8)
          .setTint(canPlace ? 0xd8ffdc : 0xff9e9e)
          .setAlpha(0.72)
          .setVisible(true);
      } else if (itemDef.id === 'fence_gate') {
        const texKey = this.fenceOrientation === 'v' ? 'fence_gate_v_closed' : 'fence_gate_h_closed';
        this.placementGhostSprite
          .setTexture(texKey)
          .setOrigin(0.5, 0.5)
          .setPosition(x + 8, y + 8)
          .setTint(canPlace ? 0xd8ffdc : 0xff9e9e)
          .setAlpha(0.72)
          .setVisible(true);
      } else {
        this.placementGhostSprite.setVisible(false);
      }
    }

    const fillColor = canPlace ? 0x7ef58a : 0xff6b6b;
    const borderColor = canPlace ? 0xfff08a : 0xff7b7b;
    const darkOutline = 0x241812;

    // Subtle interior fill clipped inside rounded-pixelated corners
    gfx.fillStyle(fillColor, 0.16);
    gfx.fillRect(x + 2, y + 1, s - 4, s - 2);
    gfx.fillRect(x + 1, y + 2, s - 2, s - 4);

    // Outer dark pixel-art shadow frame for crisp contrast against grass/sand/water
    gfx.fillStyle(darkOutline, 0.72);
    gfx.fillRect(x + 2, y - 1, s - 4, 1);
    gfx.fillRect(x + 2, y + s, s - 4, 1);
    gfx.fillRect(x - 1, y + 2, 1, s - 4);
    gfx.fillRect(x + s, y + 2, 1, s - 4);

    // Crisp 1px rounded-pixelated border (2px stepped corners, zero anti-aliasing)
    gfx.fillStyle(borderColor, 0.96);
    // Top & Bottom horizontal edges (inset by 2px on each end)
    gfx.fillRect(x + 2, y, s - 4, 1);
    gfx.fillRect(x + 2, y + s - 1, s - 4, 1);
    // Left & Right vertical edges (inset by 2px on each end)
    gfx.fillRect(x, y + 2, 1, s - 4);
    gfx.fillRect(x + s - 1, y + 2, 1, s - 4);
    // 4 stepped rounded corner pixels
    gfx.fillRect(x + 1, y + 1, 1, 1);
    gfx.fillRect(x + s - 2, y + 1, 1, 1);
    gfx.fillRect(x + 1, y + s - 2, 1, 1);
    gfx.fillRect(x + s - 2, y + s - 2, 1, 1);
  }

  private hideSignBubble(): void {
    const el = document.getElementById('sign-bubble');
    if (el && el.classList.contains('visible')) {
      el.classList.remove('visible');
    }
    this.signTooltip?.setVisible(false);
    this.signTooltipLastKey = '';
    this.signBubbleLastPos = '';
  }

  private updateNearbySignTooltip(): void {
    const el = document.getElementById('sign-bubble');
    const contentEl = document.getElementById('sign-bubble-content');
    const tail = document.getElementById('sign-bubble-tail');
    const tailBorder = document.getElementById('sign-tail-border');
    const tailFill = document.getElementById('sign-tail-fill');
    if (!el || !contentEl) return;

    this.signTooltip?.setVisible(false);

    if (this.screenState !== 'playing' || this.isModalOpen() || this.isLoadingZone) {
      this.hideSignBubble();
      return;
    }

    const curTx = Math.floor(this.px / TILE_SIZE);
    const curTy = Math.floor(this.py / TILE_SIZE);

    let bestSign: {
      tx: number;
      ty: number;
      text: string;
      isArrow: boolean;
      dirs?: SignDirections;
    } | null = null;
    let bestDist = Infinity;

    // Fast O(9) 3x3 tile lookup around player instead of scanning entire map every frame!
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const tx = curTx + dx;
        const ty = curTy + dy;
        const k = this.tileKey(tx, ty);
        const st = this.structures.get(k);
        if (st && (st.kind === 'sign' || st.kind === 'furn_signpost' || st.kind === 'furn_hanging_sign')) {
          const d = Math.hypot(st.tx * TILE_SIZE + 8 - this.px, st.ty * TILE_SIZE + 8 - this.py);
          if (d < bestDist) {
            bestDist = d;
            if (st.kind === 'furn_signpost') {
              bestSign = {
                tx: st.tx,
                ty: st.ty,
                text: 'Empty Arrow Sign (USE to set directions)',
                isArrow: true,
                dirs: st.signDirections,
              };
            } else {
              bestSign = {
                tx: st.tx,
                ty: st.ty,
                text: st.signText?.trim() || 'Empty Sign (USE to write)',
                isArrow: false,
              };
            }
          }
        }
        const p = this.props.get(k);
        if (p && p.kind === 'signpost') {
          const d = Math.hypot(p.tx * TILE_SIZE + 8 - this.px, p.ty * TILE_SIZE + 8 - this.py);
          if (d < bestDist) {
            bestDist = d;
            bestSign = {
              tx: p.tx,
              ty: p.ty,
              text:
                p.variant === 1
                  ? 'Whispering Cave — Coming Soon!'
                  : 'East River Ford -> Whispering Cave',
              isArrow: false,
            };
          }
        }
      }
    }

    if (!bestSign) {
      this.hideSignBubble();
      return;
    }

    const dirs = bestSign.dirs;
    const hasArrowEntries = Boolean(
      bestSign.isArrow && dirs && (dirs.up || dirs.right || dirs.left || dirs.down),
    );
    const cacheKey = hasArrowEntries
      ? `A:${bestSign.tx},${bestSign.ty}:${dirs?.up ?? ''}|${dirs?.right ?? ''}|${dirs?.left ?? ''}|${dirs?.down ?? ''}`
      : `S:${bestSign.tx},${bestSign.ty}:${bestSign.text}`;

    if (cacheKey !== this.signTooltipLastKey) {
      this.signTooltipLastKey = cacheKey;
      el.classList.toggle('arrow-sign-mode', hasArrowEntries);
      if (tailBorder && tailFill) {
        tailBorder.setAttribute('fill', hasArrowEntries ? '#5c3317' : '#d4a259');
        tailFill.setAttribute('fill', hasArrowEntries ? '#f5d8a8' : '#2b1a10');
      }

      contentEl.innerHTML = '';
      if (hasArrowEntries && dirs) {
        const list = document.createElement('div');
        list.className = 'arrow-sign-list';
        const rows: Array<[string, string | undefined]> = [
          ['↑', dirs.up],
          ['→', dirs.right],
          ['←', dirs.left],
          ['↓', dirs.down],
        ];
        for (const [arrow, label] of rows) {
          if (!label) continue;
          const row = document.createElement('div');
          row.className = 'arrow-sign-row';
          const badge = document.createElement('span');
          badge.className = 'arrow-sign-dir';
          badge.textContent = arrow;
          const txt = document.createElement('span');
          txt.textContent = label;
          row.appendChild(badge);
          row.appendChild(txt);
          list.appendChild(row);
        }
        contentEl.appendChild(list);
      } else {
        contentEl.textContent = bestSign.text;
      }
    }

    if (!el.classList.contains('visible')) {
      el.classList.add('visible');
    }

    const cam = this.cameras.main;
    if (!cam) return;
    const canvasRect = this.game.canvas?.getBoundingClientRect();
    const offsetX = canvasRect ? canvasRect.left : 0;
    const offsetY = canvasRect ? canvasRect.top : 0;
    const worldX = bestSign.tx * TILE_SIZE + 8;
    const worldY = bestSign.ty * TILE_SIZE - 2;
    const screenX = offsetX + (worldX - cam.worldView.x) * cam.zoom;
    const screenY = offsetY + (worldY - cam.worldView.y) * cam.zoom;

    const bw = el.offsetWidth;
    const bh = el.offsetHeight;
    const margin = 8;
    const left = Math.round(Math.max(margin, Math.min(window.innerWidth - bw - margin, screenX - bw / 2)));
    const top = Math.round(Math.max(margin, screenY - bh - 12));
    const tailOffset = Math.round(Math.max(12, Math.min(bw - 12, screenX - left)));
    const posSig = `${left},${top},${tailOffset}`;
    if (posSig !== this.signBubbleLastPos) {
      this.signBubbleLastPos = posSig;
      el.style.left = `${left}px`;
      el.style.top = `${top}px`;
      if (tail) {
        tail.style.left = `${tailOffset}px`;
      }
    }
  }

  private buildContextHint(): string {
    if (this.fishingState === 'biting') return 'FISH BITE! Press ATTACK (Space) now to hook it!';
    if (this.fishingState === 'waiting' || this.fishingState === 'casting') {
      return 'Fishing... Wait for a bite, then press ATTACK (move or Space to cancel)';
    }
    if (this.fishingState === 'minigame') {
      return 'Click LEFT or RIGHT (or A/D) to keep the dot inside the green bar!';
    }
    if (this.inBoat) return 'Sailing Boat Raft — Press EXIT / F next to a bank to disembark';
    if (this.isNearHouseDoor()) return 'Cozy House Door — Press ENTER / F to enter inside!';
    if (this.isAtHouseInteriorExit()) {
      return this.currentZone === 'fishing_hut'
        ? 'Fishing Hut Exit — Press EXIT / F to return to Cascading Falls'
        : 'House Exit Door — Press EXIT / F to go back outside';
    }
    if (this.isNearFishingShopCounter()) {
      return this.getRobuScheduleMode() === 'inside'
        ? 'Robu\'s Display Table — Press USE / F to Sell Fish or Upgrade Fishing Rod!'
        : 'Robu is out by the fishing harbor right now! Go talk to him outside to sell fish.';
    }
    if (this.isNearOutdoorRobu()) {
      return this.outdoorRobu?.activity === 'fishing'
        ? 'Robu the Fisherman (Fishing) — Press TRADE / F to Sell Fish or Upgrade Rod!'
        : 'Robu the Fisherman — Press TRADE / F to Sell Fish or Upgrade Rod!';
    }
    if (this.isNearCampTent()) {
      return this.isNightTime()
        ? 'Highland Tent — Press USE / F to Sleep until Morning'
        : 'Highland Tent — You can only sleep at night!';
    }
    if (this.isNearFishingHutDoor()) {
      return this.isNightTime()
        ? "Fishing Hut Door (Closed) — Press ENTER / F to check the door"
        : "Fishing Hut Door — Press ENTER / F to enter Robu's Fishing Shop!";
    }
    if (this.isNearCaveEntrance()) {
      return 'Whispering Cave (Grid 9) — Press ENTER / F to inspect (Coming Soon!)';
    }
    if (this.isNearTraveler()) {
      return 'Kai the Traveler — Press TRADE / F to trade items or exchange Emblems!';
    }
    const tgt = this.getTargetTile();
    const curTx = Math.floor(this.px / TILE_SIZE);
    const curTy = Math.floor(this.py / TILE_SIZE);

    const candidates = [this.tileKey(tgt.tx, tgt.ty), this.tileKey(curTx, curTy)];
    for (const k of candidates) {
      const st = this.structures.get(k);
      if (!st) continue;
      if (this.isBrokenBridgeKind(st.kind)) {
        const woodHave = this.getItemCounts().wood ?? 0;
        return `Broken Bridge — Press USE / F to repair (${woodHave}/${BRIDGE_REPAIR_WOOD_COST} Wood)`;
      }
      if (st.kind === 'gravestone') return 'Gravestone — Press USE / F to open & recover your items!';
      if (st.kind === 'chest') return 'Press USE / F to open Storage Chest';
      if (st.kind === 'bigger_chest' || st.kind === 'bigger_chest_part') {
        return 'Press USE / F to open Bigger Chest (48 slots)';
      }
      if (st.kind === 'furn_bulletin') return 'Bulletin Board — Press USE / F to view Daily Quests!';
      if (st.kind === 'bench') return 'Press USE / F to craft wooden items at Carpenter Bench';
      if (st.kind === 'workbench') return 'Press USE / F to craft at Workbench';
      if (st.kind === 'campfire') return 'Press USE / F to Cook at Campfire (requires Pan)';
      if (st.kind === 'bed') {
        return this.isNightTime()
          ? 'Press USE / F to Sleep in Cozy Bed until Morning'
          : 'Cozy Bed — You can only sleep at night!';
      }
      if (st.kind === 'sign' || st.kind === 'furn_signpost' || st.kind === 'furn_hanging_sign') {
        return st.signText
          ? `Sign: "${st.signText}" — Press USE / F to edit`
          : 'Wooden Sign — Press USE / F to write custom text';
      }
      if (st.kind === 'boat') return 'Press USE / F to board Boat Raft';
      if (st.kind === 'well') return 'Press USE / F to drink cool water';
    }

    const tKey = this.tileKey(tgt.tx, tgt.ty);
    const prop = this.props.get(tKey);
    if (prop?.kind === 'camp_tent') {
      return this.isNightTime()
        ? 'Highland Tent — Press USE / F to Sleep until Morning'
        : 'Highland Tent — You can only sleep at night!';
    }
    if (prop?.kind === 'well' || prop?.kind === 'pond') return 'Press USE / F to drink cool water (+45 H2O)';
    if (prop?.kind === 'signpost') return 'Press USE / F to read Signpost';
    if (this.isWaterTile(this.ground[tgt.ty]?.[tgt.tx])) {
      const heldId = this.hotbar[this.selectedIndex]?.itemId;
      const isSea = this.ground[tgt.ty]?.[tgt.tx] === 'sea';
      if (heldId === 'magic_wand' && this.getRiverTileDirectlyInFront()) {
        return isSea
          ? 'Open Sea — Press ATTACK (Space) with Magic Wand to Fish, or place a Boat Raft to sail!'
          : 'River — Press ATTACK (Space) with Magic Wand to Fish, or USE (F) to drink';
      }
      return isSea
        ? 'Open Sea — Place a Boat Raft or Wooden Planks to sail to Palm Cay Islet!'
        : 'Deep River — Press USE (F) to drink, or hold Magic Wand & press ATTACK to Fish';
    }
    if (this.currentZone === 'house') {
      return 'Inside Cozy House — Place Furniture, Chests, Benches & Beds! Exit at doormat (USE / F)';
    }
    if (this.currentZone === 'fishing_hut') {
      return 'Fishing Hut — Walk up to the Glass Display Table & press USE / F to Sell Fish or Upgrade Rod!';
    }
    return 'WASD Move | Space Attack/Tool | F Eat/Use | I Bag | E Craft | B Book | Q Lamp';
  }

  private startTutorial(): void {
    this.tutorialStep = 'move';
    this.tutorialSpawnX = this.px;
    this.tutorialSpawnY = this.py;
    this.tutorialWandUsed = false;
    this.tutorialFishCaught = false;
    this.tutorialFishCooked = false;
    this.tutorialTimer = 0;
    this.syncTutorialUi();
  }

  private hideTutorialVisuals(): void {
    this.tutorialBeacon?.setVisible(false);
    this.tutorialWorldRing?.setVisible(false);
    this.hideLightFairy(false);
    this.ui?.updateTutorial({ active: false, label: '', icons: [] });
  }

  private completeTutorial(skipped: boolean): void {
    this.tutorialStep = null;
    writeTutorialCompleted(true);
    this.hideTutorialVisuals();
    if (!skipped) {
      sound.play('craft', 1.15);
      this.spawnParticles(this.px, this.py - 8, 0xffe478, 12);
      this.ui.showToast('I\'ve got the hang of this! Time to fix that bridge!', 3000);
    }
    this.syncHudAndHandle();
  }

  private findNearestPropOfKinds(kinds: PropKind[]): PropEntity | null {
    let best: PropEntity | null = null;
    let bestDist = Infinity;
    for (const p of this.props.values()) {
      if (!kinds.includes(p.kind)) continue;
      const d = Math.hypot(p.tx * TILE_SIZE + 8 - this.px, p.ty * TILE_SIZE + 8 - this.py);
      if (d < bestDist) {
        bestDist = d;
        best = p;
      }
    }
    return best;
  }

  private findHotbarSlotIndex(itemId: ItemId): number {
    return this.hotbar.findIndex((s) => s?.itemId === itemId);
  }

  private evaluateTutorialProgress(): void {
    if (!this.tutorialStep) return;
    const counts = this.getItemCounts();
    const wood = counts.wood ?? 0;
    const stone = counts.stone ?? 0;
    const slimeBall = counts.slime_ball ?? 0;
    const hasBenchItem = (counts.bench ?? 0) > 0;
    const hasWorkbenchItem = (counts.workbench ?? 0) > 0;
    const hasWbMats = wood >= 12 && stone >= 8 && slimeBall >= 6;
    const hasPan = this.hasPan();

    // Once Workbench is placed, transition from crafting intro into the Fishing & Cooking guide!
    const isPreFishingStep =
      this.tutorialStep !== 'go_sea_fish' &&
      this.tutorialStep !== 'craft_pan' &&
      this.tutorialStep !== 'go_camp_cook';
    if (isPreFishingStep && this.workbenchUnlocked) {
      this.tutorialStep = this.tutorialFishCaught
        ? hasPan
          ? 'go_camp_cook'
          : 'craft_pan'
        : 'go_sea_fish';
      sound.play('ui', 1.15, 0.35);
      return;
    }

    switch (this.tutorialStep) {
      case 'move':
        if (Math.hypot(this.px - this.tutorialSpawnX, this.py - this.tutorialSpawnY) >= 22) {
          this.tutorialStep = 'wand_use';
          sound.play('ui', 1.15, 0.35);
        }
        break;
      case 'wand_use':
        if (this.tutorialWandUsed || wood >= 4) {
          this.tutorialStep = this.benchUnlocked
            ? 'gather_workbench_mats'
            : hasBenchItem
              ? 'place_bench'
              : wood >= 4
                ? 'craft_bench'
                : 'gather_wood_bench';
          sound.play('ui', 1.15, 0.35);
        }
        break;
      case 'gather_wood_bench':
        if (this.benchUnlocked) {
          this.tutorialStep = 'gather_workbench_mats';
        } else if (hasBenchItem) {
          this.tutorialStep = 'place_bench';
        } else if (wood >= 4) {
          this.tutorialStep = 'craft_bench';
          sound.play('ui', 1.15, 0.35);
        }
        break;
      case 'craft_bench':
        if (this.benchUnlocked) {
          this.tutorialStep = 'gather_workbench_mats';
        } else if (hasBenchItem) {
          this.tutorialStep = 'place_bench';
          sound.play('ui', 1.15, 0.35);
        } else if (wood < 4) {
          this.tutorialStep = 'gather_wood_bench';
        }
        break;
      case 'place_bench':
        if (this.benchUnlocked) {
          this.tutorialStep = hasWorkbenchItem
            ? 'place_workbench'
            : hasWbMats
              ? 'craft_workbench'
              : 'gather_workbench_mats';
          sound.play('ui', 1.15, 0.35);
        } else if (!hasBenchItem) {
          this.tutorialStep = wood >= 4 ? 'craft_bench' : 'gather_wood_bench';
        }
        break;
      case 'gather_workbench_mats':
        if (hasWorkbenchItem) {
          this.tutorialStep = 'place_workbench';
        } else if (hasWbMats) {
          this.tutorialStep = 'craft_workbench';
          sound.play('ui', 1.15, 0.35);
        }
        break;
      case 'craft_workbench':
        if (hasWorkbenchItem) {
          this.tutorialStep = 'place_workbench';
          sound.play('ui', 1.15, 0.35);
        } else if (!hasWbMats) {
          this.tutorialStep = 'gather_workbench_mats';
        }
        break;
      case 'place_workbench':
        if (!hasWorkbenchItem && !this.workbenchUnlocked) {
          this.tutorialStep = hasWbMats ? 'craft_workbench' : 'gather_workbench_mats';
        }
        break;
      case 'go_sea_fish':
        if (this.tutorialFishCaught) {
          this.tutorialStep = hasPan ? 'go_camp_cook' : 'craft_pan';
          sound.play('ui', 1.15, 0.35);
        }
        break;
      case 'craft_pan':
        if (hasPan) {
          this.tutorialStep = 'go_camp_cook';
          sound.play('ui', 1.15, 0.35);
        }
        break;
      case 'go_camp_cook':
        if (this.tutorialFishCooked) {
          this.completeTutorial(false);
        }
        break;
    }
  }

  private updateTutorial(dt: number): void {
    if (!this.tutorialStep || this.screenState !== 'playing') {
      this.hideTutorialVisuals();
      return;
    }

    this.tutorialTimer += dt;
    this.evaluateTutorialProgress();
    if (!this.tutorialStep) return;

    // Position in-world bouncing arrow beacon & ring for resource/placement steps
    let beaconX: number | null = null;
    let beaconY: number | null = null;
    const counts = this.getItemCounts();
    const wood = counts.wood ?? 0;
    const stone = counts.stone ?? 0;

    if (this.tutorialStep === 'wand_use' || this.tutorialStep === 'gather_wood_bench') {
      const tree = this.findNearestPropOfKinds(['tree_oak', 'tree_pine', 'twig', 'stump_big', 'stump_small']);
      if (tree) {
        beaconX = tree.tx * TILE_SIZE + 8;
        beaconY = tree.ty * TILE_SIZE + 8;
      }
    } else if (this.tutorialStep === 'gather_workbench_mats') {
      if (wood < 12) {
        const tree = this.findNearestPropOfKinds(['tree_oak', 'tree_pine', 'twig', 'stump_big', 'stump_small']);
        if (tree) {
          beaconX = tree.tx * TILE_SIZE + 8;
          beaconY = tree.ty * TILE_SIZE + 8;
        }
      } else if (stone < 8) {
        const rock = this.findNearestPropOfKinds(['boulder', 'rock']);
        if (rock) {
          beaconX = rock.tx * TILE_SIZE + 8;
          beaconY = rock.ty * TILE_SIZE + 8;
        }
      } else {
        const slime = this.monsters.find((m) => !m.dying && m.kind === 'slime');
        if (slime) {
          beaconX = slime.x;
          beaconY = slime.y;
        }
      }
    } else if (this.tutorialStep === 'craft_workbench') {
      let nearestBench: StructureEntity | null = null;
      let bestDist = Infinity;
      for (const st of this.structures.values()) {
        if (st.kind !== 'bench') continue;
        const d = Math.hypot(st.tx * TILE_SIZE + 8 - this.px, st.ty * TILE_SIZE + 8 - this.py);
        if (d < bestDist) {
          bestDist = d;
          nearestBench = st;
        }
      }
      if (nearestBench) {
        beaconX = nearestBench.tx * TILE_SIZE + 8;
        beaconY = nearestBench.ty * TILE_SIZE + 8;
      }
    } else if (this.tutorialStep === 'place_bench' || this.tutorialStep === 'place_workbench') {
      const targetItem: ItemId = this.tutorialStep === 'place_bench' ? 'bench' : 'workbench';
      if (this.hotbar[this.selectedIndex]?.itemId === targetItem) {
        const tgt = this.getTargetTile();
        beaconX = tgt.tx * TILE_SIZE + 8;
        beaconY = tgt.ty * TILE_SIZE + 8;
      }
    } else if (this.tutorialStep === 'go_sea_fish') {
      if (this.currentZone === 'south') {
        // Point to the sunny sea shoreline at center beach
        beaconX = 24 * TILE_SIZE + 8;
        beaconY = 12 * TILE_SIZE + 8;
      } else if (this.currentZone === 'main') {
        // Point to southern border leading to the Sea
        beaconX = 24 * TILE_SIZE + 8;
        beaconY = (MAP_H - 2) * TILE_SIZE + 8;
      }
    } else if (this.tutorialStep === 'craft_pan') {
      if (wood < 3) {
        const tree = this.findNearestPropOfKinds(['tree_oak', 'tree_pine', 'tree_palm', 'twig', 'stump_big', 'stump_small']);
        if (tree) {
          beaconX = tree.tx * TILE_SIZE + 8;
          beaconY = tree.ty * TILE_SIZE + 8;
        }
      } else {
        let nearestStation: StructureEntity | null = null;
        let bestDist = Infinity;
        for (const st of this.structures.values()) {
          if (st.kind !== 'bench' && st.kind !== 'workbench') continue;
          const d = Math.hypot(st.tx * TILE_SIZE + 8 - this.px, st.ty * TILE_SIZE + 8 - this.py);
          if (d < bestDist) {
            bestDist = d;
            nearestStation = st;
          }
        }
        if (nearestStation) {
          beaconX = nearestStation.tx * TILE_SIZE + 8;
          beaconY = nearestStation.ty * TILE_SIZE + 8;
        }
      }
    } else if (this.tutorialStep === 'go_camp_cook') {
      if (this.currentZone === 'north') {
        // Point directly to the Highland Camp Campfire at (9, 9) or nearest campfire
        let campFire: StructureEntity | null = null;
        for (const st of this.structures.values()) {
          if (st.kind === 'campfire') {
            campFire = st;
            break;
          }
        }
        beaconX = (campFire ? campFire.tx : 9) * TILE_SIZE + 8;
        beaconY = (campFire ? campFire.ty : 9) * TILE_SIZE + 8;
      } else if (this.currentZone === 'main' || this.currentZone === 'south' || this.currentZone === 'glitter') {
        // Point north toward the Highland Camp at the top side of Grids Lands
        beaconX = Math.min(this.mapW - 3, Math.max(2, Math.floor(this.px / TILE_SIZE))) * TILE_SIZE + 8;
        beaconY = 2 * TILE_SIZE + 8;
      }
    }

    if (beaconX !== null && beaconY !== null && !this.isModalOpen()) {
      const bob = Math.sin(this.tutorialTimer * 7) * 3;
      const pulse = 0.85 + Math.sin(this.tutorialTimer * 6) * 0.15;
      this.tutorialWorldRing.setPosition(beaconX, beaconY).setScale(pulse).setVisible(true);
      this.tutorialBeacon.setPosition(beaconX, beaconY - 18 + bob).setVisible(true);
    } else {
      this.tutorialWorldRing.setVisible(false);
      this.tutorialBeacon.setVisible(false);
    }

    this.updateLightFairy(dt);
    this.syncTutorialUi();
  }

  private hideLightFairy(sparkle = false): void {
    if (this.lightFairyActive && sparkle) {
      this.spawnParticles(this.lightFairyX, this.lightFairyY, 0xffe878, 12);
    }
    this.lightFairyActive = false;
    this.lightFairySprite?.setVisible(false);
    this.lightFairyGlow?.setVisible(false);
    if (this.npcDialogActive && this.npcDialogSpeaker === 'fairy') {
      this.clearNpcDialogBubble();
    }
  }

  private updateLightFairy(dt: number): void {
    if (
      !this.lightFairySprite ||
      !this.lightFairyGlow ||
      this.screenState !== 'playing' ||
      this.isInteriorZone()
    ) {
      this.hideLightFairy(false);
      return;
    }

    const isSeaStep = this.tutorialStep === 'go_sea_fish';
    const isCampStep = this.tutorialStep === 'go_camp_cook';
    if (!isSeaStep && !isCampStep) {
      this.lightFairyDialogKey = '';
      this.hideLightFairy(false);
      return;
    }

    // Determine target waypoint & arrival condition
    let targetX = this.px;
    let targetY = this.py;
    let arrived = false;
    let guideMessage = '';

    if (isSeaStep) {
      guideMessage = "Follow me! I'll guide you to the Sea!";
      if (this.currentZone === 'south') {
        targetX = 24 * TILE_SIZE + 8;
        targetY = 12 * TILE_SIZE + 8;
        // Disappear once player reaches the sunny sea beach/shoreline
        if (this.py >= 10.5 * TILE_SIZE || this.getRiverTileDirectlyInFront() !== null) {
          arrived = true;
        }
      } else if (this.currentZone === 'main') {
        targetX = 24 * TILE_SIZE + 8;
        targetY = (MAP_H - 1.5) * TILE_SIZE;
      } else if (this.currentZone === 'north') {
        targetX = Math.min(this.mapW - 3, Math.max(2, Math.floor(this.px / TILE_SIZE))) * TILE_SIZE + 8;
        targetY = (this.mapH - 1.5) * TILE_SIZE;
      } else if (this.currentZone === 'east') {
        targetX = 1.5 * TILE_SIZE;
        targetY = 21 * TILE_SIZE + 8;
      } else {
        targetX = 26 * TILE_SIZE + 8;
        targetY = 1.5 * TILE_SIZE;
      }
    } else if (isCampStep) {
      guideMessage = "Follow me! I'll guide you to the Camp!";
      if (this.currentZone === 'north') {
        let campX = 9 * TILE_SIZE + 8;
        let campY = 9 * TILE_SIZE + 8;
        for (const st of this.structures.values()) {
          if (st.kind === 'campfire') {
            campX = st.tx * TILE_SIZE + 8;
            campY = st.ty * TILE_SIZE + 8;
            break;
          }
        }
        targetX = campX;
        targetY = campY;
        // Disappear once player reaches the Highland Camp
        if (Math.hypot(this.px - campX, this.py - campY) <= 44) {
          arrived = true;
        }
      } else if (this.currentZone === 'main' || this.currentZone === 'south' || this.currentZone === 'glitter') {
        targetX = Math.min(this.mapW - 3, Math.max(2, Math.floor(this.px / TILE_SIZE))) * TILE_SIZE + 8;
        targetY = 1.5 * TILE_SIZE;
      } else if (this.currentZone === 'east') {
        targetX = 1.5 * TILE_SIZE;
        targetY = 21 * TILE_SIZE + 8;
      }
    }

    if (arrived) {
      this.hideLightFairy(true);
      return;
    }

    const stepZoneKey = `${this.tutorialStep}_${this.currentZone}`;
    if (!this.lightFairyActive) {
      this.lightFairyActive = true;
      this.lightFairyX = this.px + 14;
      this.lightFairyY = this.py - 14;
      this.lightFairyAnimTimer = 0;
      this.lightFairySparkleTimer = 0.15;
    }

    if (this.lightFairyDialogKey !== stepZoneKey && !this.isModalOpen()) {
      this.lightFairyDialogKey = stepZoneKey;
      this.showNpcDialogBubble(this.lightFairyX, this.lightFairyY - 12, guideMessage, 5.2, 'fairy');
    }

    // Fly smoothly toward a lead point ~44px ahead of the player toward the destination
    const dxToTarget = targetX - this.px;
    const dyToTarget = targetY - this.py;
    const distToTarget = Math.hypot(dxToTarget, dyToTarget);
    const leadDist = Math.min(distToTarget, 44);
    const goalX = distToTarget > 4 ? this.px + (dxToTarget / distToTarget) * leadDist : targetX;
    const goalY = (distToTarget > 4 ? this.py + (dyToTarget / distToTarget) * leadDist : targetY) - 10;

    const lerpFactor = Math.min(1, dt * 4.5);
    this.lightFairyX += (goalX - this.lightFairyX) * lerpFactor;
    this.lightFairyY += (goalY - this.lightFairyY) * lerpFactor;

    this.lightFairyAnimTimer += dt;
    const bob = Math.sin(this.lightFairyAnimTimer * 6.5) * 3.0;
    const wingFrame = Math.floor(this.lightFairyAnimTimer * 10) % 2 === 0 ? 'light_fairy_0' : 'light_fairy_1';
    const fx = Math.round(this.lightFairyX);
    const fy = Math.round(this.lightFairyY + bob);

    this.lightFairySprite.setTexture(wingFrame).setPosition(fx, fy).setVisible(true);
    this.lightFairyGlow
      .setPosition(fx, fy)
      .setScale(0.72 + Math.sin(this.lightFairyAnimTimer * 5.2) * 0.1)
      .setAlpha(0.68 + Math.sin(this.lightFairyAnimTimer * 7) * 0.12)
      .setVisible(true);

    this.lightFairySparkleTimer -= dt;
    if (this.lightFairySparkleTimer <= 0) {
      this.lightFairySparkleTimer = 0.28;
      this.spawnParticles(fx, fy + 2, 0xfff08a, 1);
    }
  }

  private updateNightLightMask(
    nightAlpha: number,
    lanternLit: boolean,
    hasTorch: boolean,
    flyOffset: number,
  ): void {
    if (!this.nightLightCanvasTex || !this.nightLightImage) {
      this.nightOverlay.setVisible(nightAlpha > 0.005).setAlpha(nightAlpha);
      return;
    }

    if (nightAlpha <= 0.005) {
      this.nightLightImage.setVisible(false);
      this.nightOverlay.setVisible(false).setAlpha(0);
      return;
    }

    const cam = this.cameras.main;
    const tex = this.nightLightCanvasTex;
    const cw = tex.width;
    const ch = tex.height;
    const ctx = tex.getContext();
    const wv = cam.worldView;
    if (wv.width <= 0 || wv.height <= 0) return;

    this.nightOverlay.setVisible(false).setAlpha(0);
    this.nightLightImage.setVisible(true);

    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, cw, ch);
    ctx.fillStyle = `rgba(3, 6, 16, ${nightAlpha.toFixed(3)})`;
    ctx.fillRect(0, 0, cw, ch);

    // Punch warm clear visibility holes through the 75% night darkness
    ctx.globalCompositeOperation = 'destination-out';
    const scaleX = cw / wv.width;
    const scaleY = ch / wv.height;
    const punchLight = (wx: number, wy: number, worldRadius: number, strength = 0.96) => {
      const sx = (wx - wv.x) * scaleX;
      const sy = (wy - wv.y) * scaleY;
      const r = worldRadius * ((scaleX + scaleY) * 0.5);
      if (sx + r < 0 || sy + r < 0 || sx - r > cw || sy - r > ch) return;
      const grad = ctx.createRadialGradient(sx, sy, r * 0.14, sx, sy, r);
      grad.addColorStop(0, `rgba(0, 0, 0, ${strength})`);
      grad.addColorStop(0.55, `rgba(0, 0, 0, ${(strength * 0.55).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    };

    const flicker = Math.sin(this.boatBobTimer * 3.4) * 2.5;
    if (lanternLit && hasTorch) {
      punchLight(this.px, this.py - 6 + flyOffset, 88 + flicker, 0.98);
    } else if (lanternLit) {
      punchLight(this.px, this.py - 6 + flyOffset, 74 + flicker * 0.6, 0.96);
    } else if (hasTorch) {
      punchLight(this.px, this.py - 6 + flyOffset, 58 + flicker, 0.9);
    }

    // Campfires & Lampposts also illuminate the night
    for (const st of this.structures.values()) {
      if (st.kind === 'campfire') {
        punchLight(st.tx * TILE_SIZE + 8, st.ty * TILE_SIZE + 4, 64 + flicker, 0.95);
      } else if (st.kind === 'lamppost') {
        punchLight(st.tx * TILE_SIZE + 8, st.ty * TILE_SIZE - 4, 58, 0.92);
      }
    }

    // Active Light Fairy casts a warm golden halo in the night
    if (this.lightFairyActive) {
      punchLight(this.lightFairyX, this.lightFairyY, 40 + flicker * 0.5, 0.92);
    }

    ctx.globalCompositeOperation = 'source-over';
    tex.refresh();
  }

  private updateBrokenBridgeProximity(dt: number): void {
    if (this.brokenBridgeDialogCooldown > 0) {
      this.brokenBridgeDialogCooldown -= dt;
    }
    if (this.screenState !== 'playing' || this.isInteriorZone() || this.isModalOpen()) {
      this.wasNearBrokenBridge = false;
      return;
    }

    const curTx = Math.floor(this.px / TILE_SIZE);
    const curTy = Math.floor(this.py / TILE_SIZE);
    let nearBroken = false;
    for (let dy = -1; dy <= 1 && !nearBroken; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const st = this.structures.get(this.tileKey(curTx + dx, curTy + dy));
        if (st && this.isBrokenBridgeKind(st.kind)) {
          nearBroken = true;
          break;
        }
      }
    }

    if (nearBroken && !this.wasNearBrokenBridge && this.brokenBridgeDialogCooldown <= 0) {
      this.brokenBridgeDialogCooldown = 6.0;
      this.showPlayerBubble(`I think I need ${BRIDGE_REPAIR_WOOD_COST} Wood Logs to fix this`, 4.2);
    }
    this.wasNearBrokenBridge = nearBroken;
  }

  private syncTutorialUi(): void {
    if (!this.tutorialStep || this.screenState !== 'playing') {
      this.ui.updateTutorial({ active: false, label: '', icons: [] });
      return;
    }

    const counts = this.getItemCounts();
    const wood = counts.wood ?? 0;
    const stone = counts.stone ?? 0;
    const slimeBall = counts.slime_ball ?? 0;
    const craftOpen = this.ui.isCraftOpen();

    let payload: TutorialUiPayload;

    switch (this.tutorialStep) {
      case 'move':
        payload = {
          active: true,
          label: 'MOVE AROUND',
          icons: [{ itemId: 'leaf_boots' }],
          showMovePad: true,
        };
        break;
      case 'wand_use':
        payload = {
          active: true,
          label: 'MAGIC WAND: CHOP • MINE • FIGHT',
          icons: [{ itemId: 'magic_wand' }, { itemId: 'wood' }],
          highlightSelector: '#hotbar .item-slot[data-slot="0"]',
          highlightSelector2: '#btn-rpg-use',
          handSelector: '#btn-rpg-use',
        };
        break;
      case 'gather_wood_bench':
        payload = {
          active: true,
          label: 'CHOP WOOD',
          countText: `${Math.min(wood, 4)}/4`,
          icons: [{ itemId: 'magic_wand' }, { itemId: 'wood' }],
          highlightSelector: '#btn-rpg-use',
          handSelector: '#btn-rpg-use',
        };
        break;
      case 'craft_bench': {
        const benchSelected = this.ui.getSelectedCraftRecipeId() === 'craft_bench';
        const sel = craftOpen
          ? benchSelected
            ? '#btn-craft-selected'
            : '.craft-grid-slot[data-recipe-id="craft_bench"]'
          : '#btn-rpg-craft';
        payload = {
          active: true,
          label: craftOpen ? (benchSelected ? 'TAP CRAFT' : 'SELECT BENCH') : 'CRAFT BENCH',
          icons: [{ itemId: 'wood' }, { itemId: 'bench' }],
          highlightSelector: sel,
          handSelector: sel,
        };
        break;
      }
      case 'place_bench': {
        const idx = this.findHotbarSlotIndex('bench');
        const selected = idx !== -1 && this.selectedIndex === idx;
        if (craftOpen) {
          payload = {
            active: true,
            label: 'CLOSE & PLACE',
            icons: [{ itemId: 'bench' }],
            highlightSelector: '#btn-close-craft',
            handSelector: '#btn-close-craft',
          };
        } else if (!selected && idx !== -1) {
          payload = {
            active: true,
            label: 'SELECT BENCH',
            icons: [{ itemId: 'bench' }],
            highlightSelector: `#hotbar .item-slot[data-slot="${idx}"]`,
            handSelector: `#hotbar .item-slot[data-slot="${idx}"]`,
          };
        } else {
          payload = {
            active: true,
            label: 'PLACE BENCH',
            icons: [{ itemId: 'bench' }],
            highlightSelector: '#btn-rpg-act',
            handSelector: '#btn-rpg-act',
          };
        }
        break;
      }
      case 'gather_workbench_mats': {
        const needItem: ItemId = wood < 12 ? 'wood' : stone < 8 ? 'stone' : 'slime_ball';
        const needLabel = wood < 12 ? 'CHOP WOOD' : stone < 8 ? 'MINE STONE' : 'HUNT SLIMES';
        payload = {
          active: true,
          label: needLabel,
          countText: `W ${Math.min(wood, 12)}/12 • S ${Math.min(stone, 8)}/8 • SL ${Math.min(slimeBall, 6)}/6`,
          icons: [{ itemId: needItem }, { itemId: 'workbench' }],
          highlightSelector: '#btn-rpg-use',
          handSelector: '#btn-rpg-use',
        };
        break;
      }
      case 'craft_workbench': {
        const wbSelected = this.ui.getSelectedCraftRecipeId() === 'craft_workbench';
        const atCarpenter = craftOpen && this.activeCraftStation === 'carpenter';
        const tgt = this.getTargetTile();
        const curTx = Math.floor(this.px / TILE_SIZE);
        const curTy = Math.floor(this.py / TILE_SIZE);
        const facingBench =
          this.structures.get(this.tileKey(tgt.tx, tgt.ty))?.kind === 'bench' ||
          this.structures.get(this.tileKey(curTx, curTy))?.kind === 'bench';

        if (atCarpenter) {
          const sel = wbSelected
            ? '#btn-craft-selected'
            : '.craft-grid-slot[data-recipe-id="craft_workbench"]';
          payload = {
            active: true,
            label: wbSelected ? 'TAP CRAFT' : 'SELECT WORKBENCH',
            icons: [{ itemId: 'bench' }, { itemId: 'workbench' }],
            highlightSelector: sel,
            handSelector: sel,
          };
        } else if (craftOpen) {
          payload = {
            active: true,
            label: 'USE CARPENTER BENCH',
            icons: [{ itemId: 'bench' }, { itemId: 'workbench' }],
            highlightSelector: '#btn-close-craft',
            handSelector: '#btn-close-craft',
          };
        } else if (facingBench) {
          payload = {
            active: true,
            label: 'OPEN CARPENTER BENCH',
            icons: [{ itemId: 'bench' }, { itemId: 'workbench' }],
            highlightSelector: '#btn-rpg-act',
            handSelector: '#btn-rpg-act',
          };
        } else {
          payload = {
            active: true,
            label: 'USE CARPENTER BENCH',
            icons: [{ itemId: 'bench' }, { itemId: 'workbench' }],
          };
        }
        break;
      }
      case 'place_workbench': {
        const idx = this.findHotbarSlotIndex('workbench');
        const selected = idx !== -1 && this.selectedIndex === idx;
        if (craftOpen) {
          payload = {
            active: true,
            label: 'CLOSE & PLACE',
            icons: [{ itemId: 'workbench' }],
            highlightSelector: '#btn-close-craft',
            handSelector: '#btn-close-craft',
          };
        } else if (!selected && idx !== -1) {
          payload = {
            active: true,
            label: 'SELECT WORKBENCH',
            icons: [{ itemId: 'workbench' }],
            highlightSelector: `#hotbar .item-slot[data-slot="${idx}"]`,
            handSelector: `#hotbar .item-slot[data-slot="${idx}"]`,
          };
        } else {
          payload = {
            active: true,
            label: 'PLACE WORKBENCH',
            icons: [{ itemId: 'workbench' }],
            highlightSelector: '#btn-rpg-act',
            handSelector: '#btn-rpg-act',
          };
        }
        break;
      }
      case 'go_sea_fish': {
        const facingWater = this.getRiverTileDirectlyInFront() !== null;
        if (this.currentZone !== 'south') {
          payload = {
            active: true,
            label: 'GO SOUTH TO THE SEA & CATCH A FISH',
            icons: [{ itemId: 'magic_wand' }, { itemId: 'fish_bluefin' }],
          };
        } else if (facingWater) {
          payload = {
            active: true,
            label: this.fishingState === 'idle' ? 'TAP FISH TO CAST!' : 'CATCH THE FISH!',
            icons: [{ itemId: 'magic_wand' }, { itemId: 'fish_bluefin' }],
            highlightSelector: this.fishingState === 'idle' || this.fishingState === 'biting' ? '#btn-rpg-use' : null,
            handSelector: this.fishingState === 'idle' || this.fishingState === 'biting' ? '#btn-rpg-use' : null,
          };
        } else {
          payload = {
            active: true,
            label: 'WALK TO SEA EDGE & FISH',
            icons: [{ itemId: 'magic_wand' }, { itemId: 'fish_bluefin' }],
          };
        }
        break;
      }
      case 'craft_pan': {
        const panSelected = this.ui.getSelectedCraftRecipeId() === 'craft_pan';
        const atBenchOrWb =
          craftOpen && (this.activeCraftStation === 'carpenter' || this.activeCraftStation === 'workbench');
        if (wood < 3) {
          payload = {
            active: true,
            label: 'CHOP WOOD FOR WOODEN PAN',
            countText: `${Math.min(wood, 3)}/3`,
            icons: [{ itemId: 'wood' }, { itemId: 'pan' }],
          };
        } else if (atBenchOrWb) {
          const sel = panSelected
            ? '#btn-craft-selected'
            : '.craft-grid-slot[data-recipe-id="craft_pan"]';
          payload = {
            active: true,
            label: panSelected ? 'TAP CRAFT' : 'SELECT WOODEN PAN',
            icons: [{ itemId: 'wood' }, { itemId: 'pan' }],
            highlightSelector: sel,
            handSelector: sel,
          };
        } else if (craftOpen) {
          payload = {
            active: true,
            label: 'USE BENCH TO CRAFT WOODEN PAN',
            icons: [{ itemId: 'bench' }, { itemId: 'pan' }],
            highlightSelector: '#btn-close-craft',
            handSelector: '#btn-close-craft',
          };
        } else {
          payload = {
            active: true,
            label: 'CRAFT WOODEN PAN AT BENCH',
            icons: [{ itemId: 'bench' }, { itemId: 'pan' }],
          };
        }
        break;
      }
      case 'go_camp_cook': {
        const cookOpen = this.ui.isCookOpen();
        const tgt = this.getTargetTile();
        const curTx = Math.floor(this.px / TILE_SIZE);
        const curTy = Math.floor(this.py / TILE_SIZE);
        const facingCampfire =
          this.structures.get(this.tileKey(tgt.tx, tgt.ty))?.kind === 'campfire' ||
          this.structures.get(this.tileKey(curTx, curTy))?.kind === 'campfire';
        if (cookOpen) {
          payload = {
            active: true,
            label: 'COOK YOUR CAUGHT FISH!',
            icons: [{ itemId: 'pan' }, { itemId: 'grilled_bluefin' }],
          };
        } else if (this.currentZone === 'north' && facingCampfire) {
          payload = {
            active: true,
            label: 'USE CAMPFIRE TO COOK FISH',
            icons: [{ itemId: 'campfire' }, { itemId: 'pan' }],
            highlightSelector: '#btn-rpg-act',
            handSelector: '#btn-rpg-act',
          };
        } else if (this.currentZone === 'north') {
          payload = {
            active: true,
            label: 'GO TO HIGHLAND CAMP CAMPFIRE & COOK FISH',
            icons: [{ itemId: 'campfire' }, { itemId: 'pan' }],
          };
        } else {
          payload = {
            active: true,
            label: 'GO NORTH TO TOP CAMP & COOK FISH',
            icons: [{ itemId: 'campfire' }, { itemId: 'pan' }],
          };
        }
        break;
      }
    }

    this.ui.updateTutorial(payload);
  }

  private clearFallWindsParticles(): void {
    for (const lf of this.fallLeaves) {
      lf.sprite.destroy();
    }
    this.fallLeaves = [];
    for (const wg of this.windGusts) {
      wg.sprite.destroy();
    }
    this.windGusts = [];
  }

  private spawnFallLeaf(randomAcrossViewport = false): void {
    const cam = this.cameras.main;
    if (!cam) return;
    const view = cam.worldView;
    const x = randomAcrossViewport
      ? Phaser.Math.FloatBetween(view.left - 16, view.right + 16)
      : view.left - Phaser.Math.FloatBetween(12, 34);
    const y = Phaser.Math.FloatBetween(view.top - 24, view.bottom - 10);
    const sp = this.add
      .sprite(x, y, 'fall_leaf', Phaser.Math.Between(0, 21))
      .setScale(Phaser.Math.FloatBetween(0.28, 0.42))
      .setAlpha(0.95)
      .setDepth(9025);
    sp.play({ key: 'fall_leaf_spin', startFrame: Phaser.Math.Between(0, 21) });
    this.fallLeaves.push({
      sprite: sp,
      vx: Phaser.Math.FloatBetween(64, 112),
      vy: Phaser.Math.FloatBetween(14, 34),
      swayPhase: Phaser.Math.FloatBetween(0, Math.PI * 2),
      swayAmp: Phaser.Math.FloatBetween(10, 22),
    });
  }

  private spawnWindGust(randomAcrossViewport = false): void {
    const cam = this.cameras.main;
    if (!cam) return;
    const view = cam.worldView;
    const x = randomAcrossViewport
      ? Phaser.Math.FloatBetween(view.left, view.right - 20)
      : view.left - Phaser.Math.FloatBetween(24, 52);
    const y = Phaser.Math.FloatBetween(view.top + 8, view.bottom - 8);
    const key = Math.random() < 0.55 ? 'wind_gust_0' : 'wind_gust_1';
    const sp = this.add
      .image(x, y, key)
      .setScale(Phaser.Math.FloatBetween(0.85, 1.3))
      .setAlpha(0)
      .setDepth(9020);
    const maxLife = Phaser.Math.FloatBetween(1.1, 1.8);
    this.windGusts.push({
      sprite: sp,
      vx: Phaser.Math.FloatBetween(135, 205),
      vy: Phaser.Math.FloatBetween(8, 22),
      life: randomAcrossViewport ? Phaser.Math.FloatBetween(0.2, maxLife * 0.7) : 0,
      maxLife,
    });
  }

  private spawnInitialFallWindsBurst(): void {
    if (this.isInteriorZone()) return;
    for (let i = this.fallLeaves.length; i < 5; i++) {
      this.spawnFallLeaf(true);
    }
    for (let i = this.windGusts.length; i < 2; i++) {
      this.spawnWindGust(true);
    }
  }

  private updateFallWinds(dt: number): void {
    const cam = this.cameras.main;
    if (!cam) return;
    const view = cam.worldView;
    const active = this.fallWinds && !this.heatwave && !this.isInteriorZone();

    if (active) {
      this.fallLeafSpawnTimer -= dt;
      if (this.fallLeafSpawnTimer <= 0 && this.fallLeaves.length < 7) {
        this.fallLeafSpawnTimer = Phaser.Math.FloatBetween(0.55, 1.05);
        this.spawnFallLeaf(false);
      }
      this.windGustSpawnTimer -= dt;
      if (this.windGustSpawnTimer <= 0 && this.windGusts.length < 3) {
        this.windGustSpawnTimer = Phaser.Math.FloatBetween(0.75, 1.4);
        this.spawnWindGust(false);
      }
    }

    for (let i = this.fallLeaves.length - 1; i >= 0; i--) {
      const lf = this.fallLeaves[i];
      lf.swayPhase += dt * 4.5;
      lf.sprite.x += lf.vx * dt;
      lf.sprite.y += (lf.vy + Math.sin(lf.swayPhase) * lf.swayAmp) * dt;
      if (!active) {
        lf.sprite.setAlpha(Math.max(0, lf.sprite.alpha - dt * 1.4));
      }
      if (
        lf.sprite.x > view.right + 44 ||
        lf.sprite.y > view.bottom + 36 ||
        lf.sprite.alpha <= 0.02
      ) {
        lf.sprite.destroy();
        this.fallLeaves.splice(i, 1);
      }
    }

    for (let i = this.windGusts.length - 1; i >= 0; i--) {
      const wg = this.windGusts[i];
      wg.life += dt;
      wg.sprite.x += wg.vx * dt;
      wg.sprite.y += wg.vy * dt;
      const t = wg.life / wg.maxLife;
      const alpha = t < 0.2 ? t / 0.2 : t > 0.7 ? Math.max(0, (1 - t) / 0.3) : 1;
      wg.sprite.setAlpha(alpha * (active ? 0.72 : 0.3));
      if (wg.life >= wg.maxLife || wg.sprite.x > view.right + 64) {
        wg.sprite.destroy();
        this.windGusts.splice(i, 1);
      }
    }
  }

  private syncHudAndHandle(): void {
    const curTx = Math.floor(this.px / TILE_SIZE);
    const curTy = Math.floor(this.py / TILE_SIZE);
    const reg =
      this.currentZone === 'house'
        ? { index: 0, col: 0, row: 0, name: 'Cozy House Interior' }
        : this.currentZone === 'fishing_hut'
          ? { index: 0, col: 0, row: 0, name: 'Fishing Hut Interior' }
          : this.currentZone === 'north'
            ? getNorthRegionAt(curTx, curTy)
            : this.currentZone === 'south'
              ? getSouthRegionAt(curTx, curTy)
              : this.currentZone === 'glitter'
                ? getGlitterRegionAt(curTx, curTy)
                : this.currentZone === 'east'
                  ? getEastRegionAt(curTx, curTy)
                  : getRegionAt(curTx, curTy);
    const torchAttached = this.hasAttachedTorch();
    const devActive =
      this.devFlags.unlocked &&
      (this.devFlags.godMode ||
        this.devFlags.ignoredByMonsters ||
        this.devFlags.fly ||
        this.devFlags.freeCrafting ||
        this.devFlags.infiniteFadeCoins ||
        this.devFlags.timeSpeed ||
        this.devFlags.alwaysDay);

    // Dynamic Attack / Strike / Plow / Plant / Harvest / Water / Fish button strictly following target/fishing state
    let primaryActionMode: 'attack' | 'plow' | 'plant' | 'harvest' | 'water' | 'fish' | 'strike' = 'attack';
    const heldItem = this.hotbar[this.selectedIndex];
    const holdingSeed = Boolean(heldItem && ITEMS[heldItem.itemId].category === 'seed');
    if (this.fishingState === 'biting') {
      primaryActionMode = 'strike';
    } else if (this.fishingState !== 'idle') {
      primaryActionMode = 'fish';
    } else if (!this.inBoat && !this.isInteriorZone()) {
      const autoTgt = this.getAutoTarget();
      if (autoTgt.lockedKind !== 'monster' && autoTgt.lockedKind !== 'animal') {
        const tKey = this.tileKey(autoTgt.tx, autoTgt.ty);
        const plot = this.farms.get(tKey);
        if (plot && plot.crop && plot.stage >= 3 && !plot.withered) {
          primaryActionMode = 'harvest';
        } else if (plot && !plot.crop && holdingSeed) {
          primaryActionMode = 'plant';
        } else if (plot) {
          primaryActionMode = 'water';
        } else if (
          !holdingSeed &&
          this.currentZone === 'main' &&
          isFarmableTile(autoTgt.tx, autoTgt.ty) &&
          this.ground[autoTgt.ty]?.[autoTgt.tx] !== 'water' &&
          !this.props.has(tKey) &&
          !this.structures.has(tKey)
        ) {
          primaryActionMode = 'plow';
        } else if (this.getRiverTileDirectlyInFront()) {
          primaryActionMode = 'fish';
        }
      }
    }

    const nearbyGate = this.getNearbyFenceGate();
    const secondaryActionMode: 'eat' | 'use' | 'enter' | 'exit' | 'trade' | 'open' | 'close' =
      this.inBoat || this.isAtHouseInteriorExit()
        ? 'exit'
        : this.isNearOutdoorRobu()
          ? 'trade'
          : this.canEnterNearbyBuilding()
            ? 'enter'
            : this.isNearTraveler()
              ? 'trade'
              : nearbyGate
                ? nearbyGate.open
                  ? 'close'
                  : 'open'
                : this.isNearChest()
                  ? 'open'
                  : this.canUseNearbyObject()
                    ? 'use'
                    : 'eat';
    const wandSlot = this.findMagicWandSlot();
    const expNext = this.getExpForNextLevel(this.level);

    this.ui.updateHud({
      hp: this.hp,
      maxHp: this.maxHp,
      hunger: this.hunger,
      thirst: this.thirst,
      lantern: this.lantern,
      level: this.level,
      exp: this.exp,
      expNext,
      day: this.day,
      phase: this.getPhaseLabel(),
      score: this.score,
      coins: this.coins,
      heatwave: this.heatwave && !this.tutorialStep,
      fallWinds: this.fallWinds && !this.tutorialStep,
      isNight: this.isNightTime() && !this.tutorialStep,
      coolingSec: this.coolingSec,
      regenSec: this.regenSec,
      stormWarmthSec: this.stormWarmthSec,
      inBoat: this.inBoat,
      benchUnlocked: this.benchUnlocked,
      workbenchUnlocked: this.workbenchUnlocked,
      zone: this.currentZone,
      regionIndex: reg.index,
      regionName: reg.name,
      torchAttached,
      hasLampOnHotbar: this.hasLampOnHotbar(),
      holdingFence:
        this.hotbar[this.selectedIndex]?.itemId === 'fence' ||
        this.hotbar[this.selectedIndex]?.itemId === 'fence_gate',
      fenceOrientation: this.fenceOrientation,
      devActive,
      timeSpeedEnabled: this.isTimeSpeedEnabled(),
      timeSpeedActive: this.isTimeSpeed3xActive(),
      hasRegisterableItems: this.hasAnyRegisterableItem(),
      primaryActionMode,
      secondaryActionMode,
      hotbar: this.hotbar,
      selectedIndex: this.selectedIndex,
      contextHint: this.buildContextHint(),
    });

    if (window.game) {
      const alive = this.monsters.filter((m) => !m.dying);
      const bats = alive.filter((m) => m.kind === 'bat').length;
      const slimes = alive.filter((m) => m.kind === 'slime').length;
      const chickens = this.animals.filter((a) => a.kind === 'chicken').length;
      const cows = this.animals.filter((a) => a.kind === 'cow').length;
      let gravestones = 0;
      for (const st of this.structures.values()) {
        if (st.kind === 'gravestone') gravestones++;
      }

      window.game.state = {
        screen: this.screenState,
        score: this.score,
        coins: this.coins,
        rodLevel: this.rodLevel,
        registeredCount: this.registeredItems.size,
        totalCollectibles: Object.keys(ITEMS).length,
        lives: this.hp > 0 ? 1 : 0,
        day: this.day,
        phase: this.getPhaseLabel(),
        heatwave: this.heatwave,
        fallWinds: this.fallWinds,
        benchUnlocked: this.benchUnlocked,
        workbenchUnlocked: this.workbenchUnlocked,
        bridgeRepaired: this.bridgeRepaired,
        houseBuilt: this.houseBuilt,
        zone: this.currentZone,
        tutorialStep: this.tutorialStep,
        fishingState: this.fishingState,
        wandDurability: wandSlot?.durability ?? 0,
        level: this.level,
        exp: this.exp,
        expNext,
        inBoat: this.inBoat,
        regionIndex: reg.index,
        regionName: reg.name,
        inventoryCapacity: this.inventory.length,
        torchAttached,
        devFlags: { ...this.devFlags },
        monsters: { total: alive.length, bats, slimes },
        animals: { total: this.animals.length, chickens, cows },
        traveler: this.traveler
          ? {
              active: true,
              x: Math.round(this.traveler.x),
              y: Math.round(this.traveler.y),
              state: this.traveler.state,
              lifeTimer: Math.round(this.traveler.lifeTimer),
            }
          : null,
        gravestones,
        player: {
          x: Math.round(this.px),
          y: Math.round(this.py),
          hp: Math.round(this.hp),
          maxHp: Math.round(this.maxHp),
          hunger: Math.round(this.hunger),
          thirst: Math.round(this.thirst),
          lantern: Math.round(this.lantern),
        },
      };
    }
  }
}
