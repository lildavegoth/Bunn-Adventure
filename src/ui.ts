import {
  COOKING_RECIPES,
  EMBLEMS,
  EMBLEM_LIST,
  EMBLEM_RARITY_META,
  FISH_SPECIES,
  FISHING_ROD_TIERS,
  ITEMS,
  MAX_EQUIPPED_EMBLEMS,
  RARITY_LABELS,
  RECIPES,
  TRAVELER_EMBLEM_EXCHANGE_COST,
  TRAVELER_TRADES,
  type AnalogPosition,
  type CraftStation,
  type DailyQuest,
  type DevFlags,
  type EmblemId,
  type EquipSlot,
  type EquipmentState,
  type GraphicsSettings,
  type InventorySlot,
  type ItemId,
  type SignDirections,
  type TravelerTradeOffer,
  type ZoneId,
} from './types';
import { sound } from './audio';
import { loadAnalogPosition, writeAnalogPosition } from './storage';

export type SlotContainer = 'hotbar' | 'inventory' | 'chest' | 'equip' | 'gravestone';

export interface SlotRef {
  container: SlotContainer;
  index: number | EquipSlot;
}

export interface HudState {
  hp: number;
  maxHp: number;
  hunger: number;
  thirst: number;
  lantern: number;
  level: number;
  exp: number;
  expNext: number;
  day: number;
  phase: string;
  score: number;
  coins: number;
  heatwave: boolean;
  fallWinds: boolean;
  isNight: boolean;
  coolingSec: number;
  regenSec?: number;
  stormWarmthSec?: number;
  inBoat: boolean;
  benchUnlocked: boolean;
  workbenchUnlocked: boolean;
  zone: ZoneId;
  regionIndex: number;
  regionName: string;
  torchAttached: boolean;
  hasLampOnHotbar: boolean;
  holdingFence: boolean;
  fenceOrientation: 'h' | 'v';
  devActive: boolean;
  timeSpeedEnabled: boolean;
  timeSpeedActive: boolean;
  hasRegisterableItems: boolean;
  primaryActionMode: 'attack' | 'plow' | 'plant' | 'harvest' | 'water' | 'fish' | 'strike';
  secondaryActionMode: 'eat' | 'use' | 'enter' | 'exit' | 'trade' | 'open' | 'close';
  hotbar: Array<InventorySlot | null>;
  selectedIndex: number;
  contextHint: string;
}

export interface TutorialUiPayload {
  active: boolean;
  label: string;
  countText?: string;
  icons: Array<{ itemId?: ItemId; rawUrl?: string }>;
  showMovePad?: boolean;
  highlightSelector?: string | null;
  highlightSelector2?: string | null;
  handSelector?: string | null;
}

export interface UiCallbacks {
  onStartNewGame: () => void;
  onContinueGame: () => void;
  onReturnToMenu: () => void;
  onRetryGame: () => void;
  onResetAllData: () => void;
  onSelectSlot: (idx: number) => void;
  onCraftRecipe: (recipeId: string) => void;
  onCookRecipe: (recipeId: string) => void;
  onToggleCraft: (open: boolean, station?: CraftStation) => void;
  onCloseCook: () => void;
  onToggleInventory: (open: boolean) => void;
  onSortInventory: () => void;
  onSortChest: () => void;
  onOpenEmblems: () => void;
  onCloseEmblems: () => void;
  onEquipEmblem: (id: EmblemId) => void;
  onDestroyEquippedEmblem: (slotIndex: number) => void;
  onDismissGachaReveal: () => void;
  onCloseChest: () => void;
  onCloseBulletin: () => void;
  onClaimQuest: (questId: string) => void;
  onCloseGravestone: () => void;
  onCollectAllGravestone: () => void;
  onCloseCave: () => void;
  onSaveSignText: (text: string) => void;
  onCloseSign: () => void;
  onSaveArrowSignDirections: (dirs: SignDirections) => void;
  onCloseArrowSign: () => void;
  onToggleBook: () => void;
  onCloseFishShop: () => void;
  onSellFish: (fishId: ItemId, sellAllOfSpecies: boolean) => void;
  onSellAllFish: () => void;
  onUpgradeRod: () => void;
  onCloseTravelerTrade: () => void;
  onTravelerTrade: (tradeId: string) => void;
  onTravelerConvertEmblems: () => void;
  onActionPrimary: () => void;
  onActionSecondary: () => void;
  onActionLamp: () => void;
  onActionRotate: () => void;
  onAnalogMove: (dx: number, dy: number) => void;
  onMoveItem: (from: SlotRef, to: SlotRef, amount?: number) => void;
  onQuickTransfer: (from: SlotRef, amount?: number) => void;
  onToggleMusic: (enabled: boolean) => void;
  onToggleSfx: (enabled: boolean) => void;
  onToggleGraphicsQuality: () => void;
  onToggleNoCharacterShadow: () => void;
  onToggleOutlineIndicator: () => void;
  onDevMasterToggle: () => void;
  onDevToggle: (
    flag:
      | 'godMode'
      | 'ignoredByMonsters'
      | 'fly'
      | 'freeCrafting'
      | 'infiniteFadeCoins'
      | 'timeSpeed'
      | 'alwaysDay'
      | 'loggingEnabled',
  ) => void;
  onToggleTimeSpeed: () => void;
  onDevSpawnTraveler: () => void;
  onSkipTutorial: () => void;
  onFishingSteer: (dir: -1 | 1) => void;
  onSaveBackup: () => void;
  onRestoreBackup: (rawJson: string) => void;
}

export class GameUI {
  private callbacks: UiCallbacks;
  private iconUrls: Partial<Record<ItemId, string>> = {};
  private emblemIconUrls: Partial<Record<EmblemId, string>> = {};
  private coinIconUrl = '';
  private brokenWandUrl = '';
  private handIconUrl = '';
  private primaryActionIcons: Record<'attack' | 'plow' | 'plant' | 'harvest' | 'water' | 'fish' | 'strike', string> = {
    attack: '',
    plow: '',
    plant: '',
    harvest: '',
    water: '',
    fish: '',
    strike: '',
  };
  private lastPrimaryMode: 'attack' | 'plow' | 'plant' | 'harvest' | 'water' | 'fish' | 'strike' = 'attack';
  private lastSecondaryMode: 'eat' | 'use' | 'enter' | 'exit' | 'trade' | 'open' | 'close' = 'eat';
  private slotNameTimer: number | null = null;
  private gachaDismissTimer: number | null = null;
  private settingsOpenedFromTitle = false;
  private creditsOpenedFromSettings = false;
  private adjustOpenedFromSettings = false;
  private emblemsOpenedFromInventory = false;
  private lastHotbarSig = '';
  private hudCache: Record<string, string | boolean> = {};
  private charIdleFrames: string[] = [];
  private charPreviewAnimTimer: number | null = null;
  private charPreviewFrameIdx = 0;
  private charDeathFrames: string[] = [];
  private charDeathAnimTimer: number | null = null;
  private lowGraphicsMode = false;

  // Cached latest state for modal refreshes & interactions
  private curHotbar: Array<InventorySlot | null> = [];
  private curInventory: Array<InventorySlot | null> = [];
  private curChest: Array<InventorySlot | null> = [];
  private curGravestone: Array<InventorySlot | null> = [];
  private curEquip: EquipmentState = { head: null, body: null, bottom: null, shoes: null, extra: null };

  // Drag / Double-tap / Long-press state
  private dragSource: SlotRef | null = null;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragging = false;
  private longPressTimer: number | null = null;
  private longPressTriggered = false;
  private lastTapTime = 0;
  private lastTapKey = '';

  // Pixelated Analog Stick state
  private analogPointerId: number | null = null;
  private customAnalogPos: AnalogPosition | null = loadAnalogPosition();
  private draftAnalogPos: AnalogPosition | null = null;
  private adjustDragPointerId: number | null = null;
  private adjustGrabOffsetX = 0;
  private adjustGrabOffsetY = 0;

  // Quantity transfer popover state
  private qtySource: SlotRef | null = null;
  private qtyMax = 1;
  private qtyCurrent = 1;

  // DOM elements
  private overlayLandscape = document.getElementById('overlay-landscape')!;
  private uiRoot = document.getElementById('ui-root')!;
  private hudBottomBar = document.getElementById('hud-bottom-bar')!;
  private pixelAnalog = document.getElementById('pixel-analog')!;
  private pixelAnalogKnob = document.getElementById('pixel-analog-knob')!;
  private overlayTitle = document.getElementById('overlay-title')!;
  private menuTipToast = document.getElementById('menu-tip-toast');
  private overlaySettings = document.getElementById('overlay-settings')!;
  private overlayCredits = document.getElementById('overlay-credits')!;
  private overlayAdjustControls = document.getElementById('overlay-adjust-controls')!;
  private adjustAnalogHandle = document.getElementById('adjust-analog-handle')!;
  private adjustControlsStatus = document.getElementById('adjust-controls-status')!;
  private overlayInventory = document.getElementById('overlay-inventory')!;
  private overlayEmblems = document.getElementById('overlay-emblems')!;
  private btnOpenEmblems = document.getElementById('btn-open-emblems')!;
  private emblemEquippedCount = document.getElementById('emblem-equipped-count')!;
  private emblemOwnedCount = document.getElementById('emblem-owned-count')!;
  private emblemEquippedGrid = document.getElementById('emblem-equipped-grid')!;
  private emblemOwnedList = document.getElementById('emblem-owned-list')!;
  private overlayGachaReveal = document.getElementById('overlay-gacha-reveal')!;
  private gachaRarityBanner = document.getElementById('gacha-rarity-banner')!;
  private gachaRevealIcon = document.getElementById('gacha-reveal-icon') as HTMLImageElement;
  private gachaRevealName = document.getElementById('gacha-reveal-name')!;
  private gachaRevealGood = document.getElementById('gacha-reveal-good')!;
  private gachaRevealBad = document.getElementById('gacha-reveal-bad')!;
  private overlayCraft = document.getElementById('overlay-craft')!;
  private overlayCook = document.getElementById('overlay-cook')!;
  private overlayChest = document.getElementById('overlay-chest')!;
  private overlayBulletin = document.getElementById('overlay-bulletin')!;
  private bulletinTitle = document.getElementById('bulletin-title')!;
  private bulletinQuestList = document.getElementById('bulletin-quest-list')!;
  private overlayGravestone = document.getElementById('overlay-gravestone')!;
  private overlayCave = document.getElementById('overlay-cave')!;
  private overlaySign = document.getElementById('overlay-sign')!;
  private overlayArrowSign = document.getElementById('overlay-arrow-sign')!;
  private arrowSignUp = document.getElementById('arrow-sign-up') as HTMLInputElement;
  private arrowSignRight = document.getElementById('arrow-sign-right') as HTMLInputElement;
  private arrowSignLeft = document.getElementById('arrow-sign-left') as HTMLInputElement;
  private arrowSignDown = document.getElementById('arrow-sign-down') as HTMLInputElement;
  private overlayFishShop = document.getElementById('overlay-fish-shop')!;
  private fishShopCoins = document.getElementById('fish-shop-coins')!;
  private fishShopList = document.getElementById('fish-shop-list')!;
  private fishShopRodBox = document.getElementById('fish-shop-rod-box')!;
  private btnSellAllFish = document.getElementById('btn-sell-all-fish') as HTMLButtonElement;
  private overlayTravelerTrade = document.getElementById('overlay-traveler-trade')!;
  private travelerCoinsBadge = document.getElementById('traveler-coins-badge')!;
  private travelerEmblemCount = document.getElementById('traveler-emblem-count')!;
  private travelerFadeIcon = document.getElementById('traveler-fade-icon') as HTMLImageElement;
  private travelerEmblemHint = document.getElementById('traveler-emblem-hint')!;
  private btnTravelerConvertEmblems = document.getElementById('btn-traveler-convert-emblems') as HTMLButtonElement;
  private travelerOffersBadge = document.getElementById('traveler-offers-badge')!;
  private travelerTimerBadge = document.getElementById('traveler-timer-badge')!;
  private travelerTradeList = document.getElementById('traveler-trade-list')!;
  private signTextInput = document.getElementById('sign-text-input') as HTMLInputElement;
  private overlayFishing = document.getElementById('overlay-fishing')!;
  private fishingGreenZone = document.getElementById('fishing-green-zone')!;
  private fishingDot = document.getElementById('fishing-dot')!;
  private fishingProgressFill = document.getElementById('fishing-progress-fill')!;
  private fishingProgressVal = document.getElementById('fishing-progress-val');
  private btnFishLeft = document.getElementById('btn-fish-left')!;
  private btnFishRight = document.getElementById('btn-fish-right')!;
  private overlayLoading = document.getElementById('overlay-loading')!;
  private loadingTitle = document.getElementById('loading-title')!;
  private loadingSub = document.getElementById('loading-sub')!;
  private loadingBarFill = document.getElementById('loading-bar-fill')!;
  private overlaySleeping = document.getElementById('overlay-sleeping')!;
  private sleepingCharImg = document.getElementById('sleeping-char-img') as HTMLImageElement | null;
  private backupStatusMsg = document.getElementById('backup-status-msg');
  private backupStatusTimer: number | null = null;
  private overlayGameOver = document.getElementById('overlay-gameover')!;
  private gameOverCharImg = document.getElementById('gameover-char-img') as HTMLImageElement | null;

  private barHp = document.getElementById('bar-hp')!;
  private valHp = document.getElementById('val-hp')!;
  private barHunger = document.getElementById('bar-hunger')!;
  private valHunger = document.getElementById('val-hunger')!;
  private barThirst = document.getElementById('bar-thirst')!;
  private valThirst = document.getElementById('val-thirst')!;
  private barLantern = document.getElementById('bar-lantern')!;
  private valLantern = document.getElementById('val-lantern')!;
  private labelLevel = document.getElementById('label-level')!;
  private barExp = document.getElementById('bar-exp')!;
  private valExp = document.getElementById('val-exp')!;
  private hudRegion = document.getElementById('hud-region')!;
  private badgeTorch = document.getElementById('badge-torch')!;
  private badgeDev = document.getElementById('badge-dev')!;

  private bannerHeatwave = document.getElementById('banner-heatwave')!;
  private bannerFallWinds = document.getElementById('banner-fall-winds')!;
  private bannerNight = document.getElementById('banner-night')!;

  private hudDayCard = document.getElementById('hud-day-card')!;
  private hudTimeSpeedBadge = document.getElementById('hud-time-speed-badge')!;
  private hudDay = document.getElementById('hud-day')!;
  private hudPhase = document.getElementById('hud-phase')!;
  private hudScore = document.getElementById('hud-score')!;
  private hudCoins = document.getElementById('hud-coins')!;
  private hudBookDot = document.getElementById('hud-book-dot')!;

  private btnRpgRotate = document.getElementById('btn-rpg-rotate') as HTMLButtonElement;
  private btnRpgLamp = document.getElementById('btn-rpg-lamp') as HTMLButtonElement;
  private btnRpgAct = document.getElementById('btn-rpg-act')!;
  private imgRpgAct = document.getElementById('img-rpg-act') as HTMLImageElement;
  private labelRpgAct = document.getElementById('label-rpg-act')!;
  private btnRpgUse = document.getElementById('btn-rpg-use')!;
  private imgRpgUse = document.getElementById('img-rpg-use') as HTMLImageElement;
  private labelRpgUse = document.getElementById('label-rpg-use')!;

  private hotbarEl = document.getElementById('hotbar')!;
  private btnExpandHotbar = document.getElementById('btn-expand-hotbar')!;
  private hotbarHidden = false;
  private slotNameTag = document.getElementById('slot-name-tag')!;
  private contextHint = document.getElementById('context-hint')!;

  private craftModalTitle = document.getElementById('craft-modal-title')!;
  private recipeListEl = document.getElementById('recipe-list')!;
  private craftSlotsPanel = document.querySelector<HTMLElement>('#overlay-craft .craft-slots-panel');
  private craftHandCursor = document.getElementById('craft-hand-cursor');
  private craftBenchStatus = document.getElementById('craft-bench-status')!;
  private craftDetailIcon = document.getElementById('craft-detail-icon') as HTMLImageElement;
  private craftDetailName = document.getElementById('craft-detail-name')!;
  private craftDetailDesc = document.getElementById('craft-detail-desc')!;
  private craftDetailCosts = document.getElementById('craft-detail-costs')!;
  private btnCraftSelected = document.getElementById('btn-craft-selected') as HTMLButtonElement;
  private selectedCraftRecipeId: string | null = null;
  private lastCraftStation: CraftStation | null = null;
  private lastCraftCounts: Partial<Record<ItemId, number>> = {};
  private lastCraftFree = false;
  private lastCraftHouseBuilt = false;

  private cookPanStatus = document.getElementById('cook-pan-status')!;
  private cookRecipeListEl = document.getElementById('cook-recipe-list')!;

  private invGridEl = document.getElementById('inv-grid')!;
  private invCapBadge = document.getElementById('inv-cap-badge')!;
  private invTorchPill = document.getElementById('inv-torch-pill')!;
  private invPaginationBar = document.getElementById('inv-pagination-bar')!;
  private btnInvPrev = document.getElementById('btn-inv-prev') as HTMLButtonElement;
  private btnInvNext = document.getElementById('btn-inv-next') as HTMLButtonElement;
  private invPageLabel = document.getElementById('inv-page-label')!;
  private invPage = 0;
  private modalOpenedAt = new WeakMap<HTMLElement, number>();
  private lastInvTorchAttached = false;
  private lastInvLevel = 1;
  private lastInvExp = 0;
  private lastInvExpNext = 20;
  private charPreviewImg = document.getElementById('char-preview-img') as HTMLImageElement;
  private charLevelBadge = document.getElementById('char-level-badge')!;
  private charBonusList = document.getElementById('char-bonus-list')!;
  private menuMascotImg = document.getElementById('menu-mascot-img') as HTMLImageElement;

  private chestInvGridEl = document.getElementById('chest-inv-grid')!;
  private chestInvCap = document.getElementById('chest-inv-cap')!;
  private chestInvPaginationBar = document.getElementById('chest-inv-pagination-bar')!;
  private btnChestInvPrev = document.getElementById('btn-chest-inv-prev') as HTMLButtonElement;
  private btnChestInvNext = document.getElementById('btn-chest-inv-next') as HTMLButtonElement;
  private chestInvPageLabel = document.getElementById('chest-inv-page-label')!;
  private chestInvPage = 0;
  private chestTitleEl = document.getElementById('chest-title')!;
  private chestCapBadge = document.getElementById('chest-cap-badge')!;
  private chestGridEl = document.getElementById('chest-grid')!;
  private chestPaginationBar = document.getElementById('chest-pagination-bar')!;
  private btnChestPrev = document.getElementById('btn-chest-prev') as HTMLButtonElement;
  private btnChestNext = document.getElementById('btn-chest-next') as HTMLButtonElement;
  private chestPageLabel = document.getElementById('chest-page-label')!;
  private chestPage = 0;

  private graveGridEl = document.getElementById('grave-grid')!;
  private graveCountBadge = document.getElementById('grave-count-badge')!;

  private btnContinue = document.getElementById('btn-continue')!;
  private btnBackMenu = document.getElementById('btn-back-menu')!;
  private titleBestEl = document.getElementById('title-best')!;
  private gameOverReason = document.getElementById('gameover-reason')!;
  private gameOverStats = document.getElementById('gameover-stats')!;

  // Settings elements
  private btnToggleMusic = document.getElementById('btn-toggle-music')!;
  private btnToggleSfx = document.getElementById('btn-toggle-sfx')!;
  private btnGraphicsQuality = document.getElementById('btn-graphics-quality')!;
  private btnGraphicsNoShadow = document.getElementById('btn-graphics-no-shadow')!;
  private btnGraphicsOutlineIndicator = document.getElementById('btn-graphics-outline-indicator')!;
  private btnResetData = document.getElementById('btn-reset-data')!;
  private btnResetConfirm = document.getElementById('btn-reset-confirm')!;
  private btnResetCancel = document.getElementById('btn-reset-cancel')!;
  private menuMascotFrame = document.getElementById('menu-mascot-frame')!;
  private devModeSection = document.getElementById('dev-mode-section')!;
  private devControlsBox = document.getElementById('dev-controls-box')!;
  private devToast = document.getElementById('dev-toast')!;
  private devSecretClicks = 0;
  private devSecretTimer: number | null = null;
  private devToastTimer: number | null = null;
  private toastHandler: ((msg: string, durationMs: number) => void) | null = null;
  private rpgActionCluster = document.getElementById('rpg-action-cluster')!;
  private invItemTooltip = document.getElementById('inv-item-tooltip')!;
  private invItemTooltipTimer: number | null = null;
  private btnDevGod = document.getElementById('btn-dev-god')!;
  private btnDevIgnore = document.getElementById('btn-dev-ignore')!;
  private btnDevFly = document.getElementById('btn-dev-fly')!;
  private btnDevFreeCraft = document.getElementById('btn-dev-free-craft')!;
  private btnDevInfiniteFadeCoins = document.getElementById('btn-dev-infinite-fade-coins')!;
  private btnDevTimeSpeed = document.getElementById('btn-dev-time-speed')!;
  private btnDevAlwaysDay = document.getElementById('btn-dev-always-day')!;
  private btnDevLogging = document.getElementById('btn-dev-logging')!;

  // Quantity popover & drag ghost
  private qtyPopover = document.getElementById('qty-popover')!;
  private qtyTitle = document.getElementById('qty-title')!;
  private qtyIcon = document.getElementById('qty-icon') as HTMLImageElement;
  private qtyVal = document.getElementById('qty-val')!;
  private dragGhost = document.getElementById('drag-ghost')!;
  private dragGhostImg = document.getElementById('drag-ghost-img') as HTMLImageElement;
  private dragGhostCount = document.getElementById('drag-ghost-count')!;

  // Tutorial layer elements
  private tutorialLayer = document.getElementById('tutorial-layer')!;
  private tutorialIcons = document.getElementById('tutorial-icons')!;
  private tutorialLabel = document.getElementById('tutorial-label')!;
  private tutorialCount = document.getElementById('tutorial-count')!;
  private tutorialMovePad = document.getElementById('tutorial-move-pad')!;
  private tutorialWasdHint = document.getElementById('tutorial-wasd-hint')!;
  private tutorialRing = document.getElementById('tutorial-ring')!;
  private tutorialRing2 = document.getElementById('tutorial-ring-2')!;
  private tutorialHand = document.getElementById('tutorial-hand')!;
  private lastTutorialSig = '';

  private orientationListener: () => void;

  constructor(callbacks: UiCallbacks) {
    this.callbacks = callbacks;
    this.bindEvents();
    this.bindGlobalPointerDrag();
    this.bindPixelAnalog();
    this.bindAdjustControls();

    this.orientationListener = () => {
      this.checkLandscapePrompt();
      this.applyAnalogPosition();
      this.syncCraftHandCursor();
    };
    window.addEventListener('resize', this.orientationListener);
    window.addEventListener('orientationchange', this.orientationListener);
    this.craftSlotsPanel?.addEventListener('scroll', () => this.syncCraftHandCursor(), { passive: true });
    this.checkLandscapePrompt();
    this.applyAnalogPosition();
  }

  destroy(): void {
    window.removeEventListener('resize', this.orientationListener);
    window.removeEventListener('orientationchange', this.orientationListener);
    this.stopCharPreviewAnim();
    this.stopDeathAnim();
    if (this.slotNameTimer !== null) {
      window.clearTimeout(this.slotNameTimer);
      this.slotNameTimer = null;
    }
    if (this.gachaDismissTimer !== null) {
      window.clearTimeout(this.gachaDismissTimer);
      this.gachaDismissTimer = null;
    }
    if (this.devSecretTimer !== null) {
      window.clearTimeout(this.devSecretTimer);
      this.devSecretTimer = null;
    }
    if (this.devToastTimer !== null) {
      window.clearTimeout(this.devToastTimer);
      this.devToastTimer = null;
    }
  }

  private checkLandscapePrompt(): void {
    const isPortrait = window.innerHeight > window.innerWidth;
    this.overlayLandscape.classList.toggle('visible', isPortrait);
  }

  private bindEvents(): void {
    document.getElementById('btn-play')?.addEventListener('click', () => {
      sound.play('ui');
      this.callbacks.onStartNewGame();
    });

    this.btnContinue.addEventListener('click', () => {
      sound.play('ui');
      this.callbacks.onContinueGame();
    });

    document.getElementById('btn-dismiss-menu-tip')?.addEventListener('click', (e) => {
      e.stopPropagation();
      sound.play('ui');
      this.menuTipToast?.classList.add('hidden');
    });

    document.getElementById('btn-tutorial-skip')?.addEventListener('click', (e) => {
      e.stopPropagation();
      sound.play('ui');
      this.callbacks.onSkipTutorial();
    });

    document.getElementById('btn-menu-settings')?.addEventListener('click', () => {
      sound.play('ui');
      this.setSettingsOpen(true, false);
    });

    document.getElementById('btn-hud-book')?.addEventListener('click', () => {
      sound.play('ui');
      this.callbacks.onToggleBook();
    });

    document.getElementById('btn-hud-settings')?.addEventListener('click', () => {
      sound.play('ui');
      this.setSettingsOpen(true, true);
    });

    document.getElementById('btn-close-fish-shop')?.addEventListener('click', () => {
      sound.play('ui');
      this.callbacks.onCloseFishShop();
    });

    this.btnSellAllFish.addEventListener('click', () => {
      this.callbacks.onSellAllFish();
    });

    // Universal safe backdrop close helper: prevents synthetic click-through auto-closing modals opened via pointerdown
    const bindSafeBackdropClose = (overlay: HTMLElement, onClose: () => void, allowInside = false) => {
      let backdropDown = false;
      overlay.addEventListener('pointerdown', (e) => {
        backdropDown = allowInside || e.target === overlay;
      });
      overlay.addEventListener('click', (e) => {
        const openedAt = this.modalOpenedAt.get(overlay) ?? 0;
        const elapsed = performance.now() - openedAt;
        const validTarget = allowInside || e.target === overlay;
        const shouldClose = validTarget && backdropDown && elapsed > 300;
        backdropDown = false;
        if (shouldClose) {
          sound.play('ui');
          onClose();
        }
      });
    };

    document.getElementById('btn-close-traveler-trade')?.addEventListener('click', () => {
      sound.play('ui');
      this.callbacks.onCloseTravelerTrade();
    });
    bindSafeBackdropClose(this.overlayTravelerTrade, () => this.callbacks.onCloseTravelerTrade());
    this.btnTravelerConvertEmblems.addEventListener('click', () => {
      this.callbacks.onTravelerConvertEmblems();
    });

    document.getElementById('btn-close-settings')?.addEventListener('click', () => {
      sound.play('ui');
      this.setSettingsOpen(false, false);
    });

    document.getElementById('btn-save-backup')?.addEventListener('click', () => {
      sound.play('ui', 1.08, 0.5);
      this.callbacks.onSaveBackup();
    });

    const restoreInput = document.getElementById('input-restore-backup') as HTMLInputElement | null;
    document.getElementById('btn-restore-backup')?.addEventListener('click', () => {
      sound.play('ui', 1.02, 0.5);
      if (restoreInput) {
        restoreInput.value = '';
        restoreInput.click();
      }
    });
    restoreInput?.addEventListener('change', () => {
      const file = restoreInput.files?.[0];
      if (!file) return;
      file
        .text()
        .then((raw) => {
          this.callbacks.onRestoreBackup(raw);
        })
        .catch(() => {
          this.showBackupStatus('Failed to read backup file!', true);
        });
    });

    this.btnBackMenu.addEventListener('click', () => {
      sound.play('ui');
      this.setSettingsOpen(false, false);
      this.callbacks.onReturnToMenu();
    });

    document.getElementById('btn-retry')?.addEventListener('click', () => {
      sound.play('ui');
      this.callbacks.onRetryGame();
    });

    // RPG Action Buttons: use pointerdown so multi-touch taps work smoothly while holding the Analog Stick
    const bindRpgActionBtn = (id: string, handler: () => void) => {
      const el = document.getElementById(id);
      if (!el) return;
      let lastTriggerMs = 0;
      const fire = () => {
        const now = performance.now();
        if (now - lastTriggerMs < 60) return;
        lastTriggerMs = now;
        el.classList.add('rpg-pressed');
        window.setTimeout(() => el.classList.remove('rpg-pressed'), 100);
        handler();
      };
      el.addEventListener('pointerdown', (e: PointerEvent) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        e.preventDefault();
        e.stopPropagation();
        fire();
      });
      // Keep click fallback for keyboard/accessibility activation (Enter/Space on focused button)
      el.addEventListener('click', (e: MouseEvent) => {
        if (e.detail === 0) {
          fire();
        }
      });
    };

    bindRpgActionBtn('btn-rpg-use', () => {
      this.callbacks.onActionPrimary();
    });
    bindRpgActionBtn('btn-rpg-act', () => {
      this.callbacks.onActionSecondary();
    });
    bindRpgActionBtn('btn-rpg-lamp', () => {
      if (this.btnRpgLamp.disabled) return;
      this.callbacks.onActionLamp();
    });
    bindRpgActionBtn('btn-rpg-rotate', () => {
      this.callbacks.onActionRotate();
    });
    bindRpgActionBtn('btn-rpg-craft', () => {
      sound.play('ui');
      this.callbacks.onToggleCraft(!this.isCraftOpen(), 'hand');
    });
    bindRpgActionBtn('btn-rpg-bag', () => {
      sound.play('ui');
      this.callbacks.onToggleInventory(!this.isInventoryOpen());
    });
    this.btnExpandHotbar.addEventListener('click', (e) => {
      e.stopPropagation();
      sound.play('ui', 1.12, 0.45);
      this.setHotbarHidden(false);
    });

    document.getElementById('btn-close-craft')?.addEventListener('click', () => {
      sound.play('ui');
      this.callbacks.onToggleCraft(false);
    });
    document.getElementById('btn-close-cook')?.addEventListener('click', () => {
      sound.play('ui');
      this.callbacks.onCloseCook();
    });
    document.getElementById('btn-close-inventory')?.addEventListener('click', () => {
      sound.play('ui');
      this.callbacks.onToggleInventory(false);
    });
    bindSafeBackdropClose(this.overlayInventory, () => this.callbacks.onToggleInventory(false));
    document.getElementById('btn-sort-inv')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.callbacks.onSortInventory();
    });
    document.getElementById('btn-sort-chest-inv')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.callbacks.onSortInventory();
    });
    document.getElementById('btn-sort-chest')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.callbacks.onSortChest();
    });
    this.btnInvPrev.addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.invPage > 0) {
        this.invPage--;
        sound.play('ui', 0.96, 0.45);
        this.renderInventoryAndEquip(
          this.curInventory,
          this.curEquip,
          this.lastInvTorchAttached,
          this.lastInvLevel,
          this.lastInvExp,
          this.lastInvExpNext,
        );
      }
    });
    this.btnInvNext.addEventListener('click', (e) => {
      e.stopPropagation();
      const totalPages = Math.max(1, Math.ceil(this.curInventory.length / 24));
      if (this.invPage < totalPages - 1) {
        this.invPage++;
        sound.play('ui', 1.08, 0.45);
        this.renderInventoryAndEquip(
          this.curInventory,
          this.curEquip,
          this.lastInvTorchAttached,
          this.lastInvLevel,
          this.lastInvExp,
          this.lastInvExpNext,
        );
      }
    });
    this.btnOpenEmblems.addEventListener('click', (e) => {
      e.stopPropagation();
      this.btnOpenEmblems.classList.add('pressed');
      window.setTimeout(() => this.btnOpenEmblems.classList.remove('pressed'), 120);
      sound.play('ui', 1.12, 0.5);
      this.callbacks.onOpenEmblems();
    });
    document.getElementById('btn-close-emblems')?.addEventListener('click', () => {
      sound.play('ui');
      this.callbacks.onCloseEmblems();
    });
    bindSafeBackdropClose(this.overlayEmblems, () => this.callbacks.onCloseEmblems());
    bindSafeBackdropClose(
      this.overlayGachaReveal,
      () => {
        if (this.isGachaRevealOpen()) {
          this.callbacks.onDismissGachaReveal();
        }
      },
      true,
    );
    document.getElementById('btn-close-chest')?.addEventListener('click', () => {
      sound.play('ui');
      this.callbacks.onCloseChest();
    });
    bindSafeBackdropClose(this.overlayChest, () => this.callbacks.onCloseChest());
    this.btnChestInvPrev.addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.chestInvPage > 0) {
        this.chestInvPage--;
        sound.play('ui', 0.96, 0.45);
        this.renderChestAndInventory(this.curInventory, this.curChest);
      }
    });
    this.btnChestInvNext.addEventListener('click', (e) => {
      e.stopPropagation();
      const totalPages = Math.max(1, Math.ceil(this.curInventory.length / 24));
      if (this.chestInvPage < totalPages - 1) {
        this.chestInvPage++;
        sound.play('ui', 1.08, 0.45);
        this.renderChestAndInventory(this.curInventory, this.curChest);
      }
    });
    this.btnChestPrev.addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.chestPage > 0) {
        this.chestPage--;
        sound.play('ui', 1.05, 0.45);
        this.renderChestAndInventory(this.curInventory, this.curChest);
      }
    });
    this.btnChestNext.addEventListener('click', (e) => {
      e.stopPropagation();
      const pageSize = this.curChest.length > 18 ? 24 : 18;
      const totalPages = Math.max(1, Math.ceil(this.curChest.length / pageSize));
      if (this.chestPage < totalPages - 1) {
        this.chestPage++;
        sound.play('ui', 1.08, 0.45);
        this.renderChestAndInventory(this.curInventory, this.curChest);
      }
    });
    document.getElementById('btn-close-bulletin')?.addEventListener('click', () => {
      sound.play('ui');
      this.callbacks.onCloseBulletin();
    });
    bindSafeBackdropClose(this.overlayBulletin, () => this.callbacks.onCloseBulletin());
    document.getElementById('btn-close-gravestone')?.addEventListener('click', () => {
      sound.play('ui');
      this.callbacks.onCloseGravestone();
    });
    document.getElementById('btn-grave-collect-all')?.addEventListener('click', () => {
      sound.play('craft');
      this.callbacks.onCollectAllGravestone();
    });
    document.getElementById('btn-close-cave')?.addEventListener('click', () => {
      sound.play('ui');
      this.callbacks.onCloseCave();
    });
    document.getElementById('btn-close-cave-x')?.addEventListener('click', () => {
      sound.play('ui');
      this.callbacks.onCloseCave();
    });

    // Credits modal inside Settings (open external links in a new tab without redirecting current tab)
    document.getElementById('btn-open-credits')?.addEventListener('click', () => {
      sound.play('ui');
      this.setCreditsOpen(true);
    });
    document.getElementById('btn-close-credits')?.addEventListener('click', () => {
      sound.play('ui');
      this.setCreditsOpen(false);
    });

    // Adjust Controls overlay inside Settings (left-side Analog repositioning)
    document.getElementById('btn-adjust-controls')?.addEventListener('click', () => {
      sound.play('ui');
      this.setAdjustControlsOpen(true);
    });
    document.getElementById('btn-close-adjust-controls')?.addEventListener('click', () => {
      sound.play('ui');
      this.setAdjustControlsOpen(false);
    });
    document.getElementById('btn-save-adjust-controls')?.addEventListener('click', () => {
      sound.play('craft', 1.1);
      this.customAnalogPos = this.draftAnalogPos ? { ...this.draftAnalogPos } : null;
      writeAnalogPosition(this.customAnalogPos);
      this.applyAnalogPosition();
      this.setAdjustControlsOpen(false);
      this.showToast(
        this.customAnalogPos ? 'Analog position saved!' : 'Analog position set to default!',
        1800,
      );
    });
    document.getElementById('btn-reset-adjust-controls')?.addEventListener('click', () => {
      sound.play('ui');
      this.draftAnalogPos = null;
      this.customAnalogPos = null;
      writeAnalogPosition(null);
      this.applyAnalogPosition();
      this.updateAdjustControlsPreview();
    });
    document.getElementById('btn-credit-creator')?.addEventListener('click', () => {
      sound.play('ui');
      window.open(
        'https://kakoi-kiraku-home.vercel.app/pages/my-socials-stuff.html',
        '_blank',
        'noopener,noreferrer',
      );
    });
    document.getElementById('btn-credit-assets')?.addEventListener('click', () => {
      sound.play('ui');
      window.open(
        'https://starmixu.itch.io/little-dreamyland-asset-pack',
        '_blank',
        'noopener,noreferrer',
      );
    });
    document.getElementById('btn-credit-pillowfort')?.addEventListener('click', (e) => {
      e.stopPropagation();
      sound.play('ui');
    });

    // Sign Editor modal
    document.getElementById('btn-close-sign')?.addEventListener('click', () => {
      sound.play('ui');
      this.callbacks.onCloseSign();
    });
    document.getElementById('btn-save-sign')?.addEventListener('click', () => {
      sound.play('craft', 1.1);
      this.callbacks.onSaveSignText(this.signTextInput.value.trim());
    });
    this.signTextInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        sound.play('craft', 1.1);
        this.callbacks.onSaveSignText(this.signTextInput.value.trim());
      }
    });

    // Arrow Signpost 4-Direction Editor modal
    const saveArrowDirs = () => {
      sound.play('craft', 1.1);
      this.callbacks.onSaveArrowSignDirections({
        up: this.arrowSignUp.value.trim(),
        right: this.arrowSignRight.value.trim(),
        left: this.arrowSignLeft.value.trim(),
        down: this.arrowSignDown.value.trim(),
      });
    };
    document.getElementById('btn-close-arrow-sign')?.addEventListener('click', () => {
      sound.play('ui');
      this.callbacks.onCloseArrowSign();
    });
    document.getElementById('btn-save-arrow-sign')?.addEventListener('click', saveArrowDirs);
    for (const inp of [this.arrowSignUp, this.arrowSignRight, this.arrowSignLeft, this.arrowSignDown]) {
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          saveArrowDirs();
        }
      });
    }

    // Audio toggles
    this.btnToggleMusic.addEventListener('click', () => {
      const next = !sound.isMusicEnabled();
      this.callbacks.onToggleMusic(next);
      this.syncAudioButtons();
      sound.play('ui');
    });
    this.btnToggleSfx.addEventListener('click', () => {
      const next = !sound.isSfxEnabled();
      this.callbacks.onToggleSfx(next);
      this.syncAudioButtons();
      if (next) sound.play('ui');
    });

    // Graphics Settings toggles
    this.btnGraphicsQuality.addEventListener('click', () => {
      sound.play('ui');
      this.callbacks.onToggleGraphicsQuality();
    });
    this.btnGraphicsNoShadow.addEventListener('click', () => {
      sound.play('ui');
      this.callbacks.onToggleNoCharacterShadow();
    });
    this.btnGraphicsOutlineIndicator.addEventListener('click', () => {
      sound.play('ui');
      this.callbacks.onToggleOutlineIndicator();
    });

    // Clickable Main Menu Top-Right Watermark Logo -> Creator GitHub
    const menuCornerLogo = document.getElementById('menu-corner-logo');
    if (menuCornerLogo) {
      const openCreatorGithub = () => {
        sound.play('ui');
        window.open('https://github.com/lildavegoth/lildavegoth', '_blank', 'noopener,noreferrer');
      };
      menuCornerLogo.addEventListener('click', openCreatorGithub);
      menuCornerLogo.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openCreatorGithub();
        }
      });
    }

    // Reset data with confirmation
    this.btnResetData.addEventListener('click', () => {
      sound.play('ui');
      this.btnResetData.classList.add('hidden');
      this.btnResetConfirm.classList.remove('hidden');
      this.btnResetCancel.classList.remove('hidden');
    });
    this.btnResetCancel.addEventListener('click', () => {
      sound.play('ui');
      this.resetConfirmUi();
    });
    this.btnResetConfirm.addEventListener('click', () => {
      sound.play('ui');
      this.resetConfirmUi();
      this.setSettingsOpen(false, false);
      this.callbacks.onResetAllData();
    });

    // Hidden Developer Settings secret trigger: 6 silent clicks on the Main Menu rabbit portrait (no feedback animation or click SFX)
    this.menuMascotFrame.addEventListener('click', () => {
      this.devSecretClicks += 1;
      if (this.devSecretTimer !== null) {
        window.clearTimeout(this.devSecretTimer);
      }
      if (this.devSecretClicks >= 6) {
        this.devSecretClicks = 0;
        this.devSecretTimer = null;
        this.callbacks.onDevMasterToggle();
        return;
      }
      this.devSecretTimer = window.setTimeout(() => {
        this.devSecretClicks = 0;
        this.devSecretTimer = null;
      }, 4000);
    });
    this.btnDevGod.addEventListener('click', () => {
      sound.play('ui');
      this.callbacks.onDevToggle('godMode');
    });
    this.btnDevIgnore.addEventListener('click', () => {
      sound.play('ui');
      this.callbacks.onDevToggle('ignoredByMonsters');
    });
    this.btnDevFly.addEventListener('click', () => {
      sound.play('ui');
      this.callbacks.onDevToggle('fly');
    });
    this.btnDevFreeCraft.addEventListener('click', () => {
      sound.play('ui');
      this.callbacks.onDevToggle('freeCrafting');
    });
    this.btnDevInfiniteFadeCoins.addEventListener('click', () => {
      sound.play('ui');
      this.callbacks.onDevToggle('infiniteFadeCoins');
    });
    this.btnDevTimeSpeed.addEventListener('click', () => {
      sound.play('ui');
      this.callbacks.onDevToggle('timeSpeed');
    });
    this.btnDevAlwaysDay.addEventListener('click', () => {
      sound.play('ui');
      this.callbacks.onDevToggle('alwaysDay');
    });
    this.hudDayCard.addEventListener('click', () => {
      this.callbacks.onToggleTimeSpeed();
    });
    document.getElementById('btn-dev-spawn-traveler')?.addEventListener('click', () => {
      sound.play('ui');
      this.callbacks.onDevSpawnTraveler();
    });
    this.btnDevLogging.addEventListener('click', () => {
      sound.play('ui');
      this.callbacks.onDevToggle('loggingEnabled');
    });

    // Quantity Popover buttons
    document.getElementById('btn-qty-minus')?.addEventListener('click', () => {
      this.qtyCurrent = Math.max(1, this.qtyCurrent - 1);
      this.qtyVal.textContent = `${this.qtyCurrent}`;
      sound.play('ui', 0.95, 0.3);
    });
    document.getElementById('btn-qty-plus')?.addEventListener('click', () => {
      this.qtyCurrent = Math.min(this.qtyMax, this.qtyCurrent + 1);
      this.qtyVal.textContent = `${this.qtyCurrent}`;
      sound.play('ui', 1.08, 0.3);
    });
    document.getElementById('btn-qty-cancel')?.addEventListener('click', () => {
      this.closeQtyPopover();
    });
    document.getElementById('btn-qty-cancel-x')?.addEventListener('click', () => {
      this.closeQtyPopover();
    });
    document.getElementById('btn-qty-confirm')?.addEventListener('click', () => {
      if (this.qtySource) {
        this.callbacks.onQuickTransfer(this.qtySource, this.qtyCurrent);
      }
      this.closeQtyPopover();
    });

    // Fishing Minigame Left & Right Rounded-Rectangle Buttons with Pushed Animation
    const bindFishBtn = (btn: HTMLElement, dir: -1 | 1) => {
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.flashFishingButton(dir);
        sound.play('ui', dir < 0 ? 0.96 : 1.08, 0.25);
        this.callbacks.onFishingSteer(dir);
      });
    };
    bindFishBtn(this.btnFishLeft, -1);
    bindFishBtn(this.btnFishRight, 1);
  }

  private bindPixelAnalog(): void {
    const updateFromClient = (clientX: number, clientY: number) => {
      const rect = this.pixelAnalog.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const maxR = Math.max(24, rect.width * 0.32);
      const rawDx = clientX - cx;
      const rawDy = clientY - cy;
      const dist = Math.hypot(rawDx, rawDy);
      const clampedDist = Math.min(dist, maxR);
      const angle = Math.atan2(rawDy, rawDx);
      const kx = Math.round(Math.cos(angle) * clampedDist);
      const ky = Math.round(Math.sin(angle) * clampedDist);
      this.pixelAnalogKnob.style.transform = `translate(calc(-50% + ${kx}px), calc(-50% + ${ky}px))`;

      const deadzone = 6;
      if (dist < deadzone) {
        this.callbacks.onAnalogMove(0, 0);
      } else {
        this.callbacks.onAnalogMove((Math.cos(angle) * clampedDist) / maxR, (Math.sin(angle) * clampedDist) / maxR);
      }
    };

    this.pixelAnalog.addEventListener('pointerdown', (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.preventDefault();
      e.stopPropagation();
      this.analogPointerId = e.pointerId;
      try {
        this.pixelAnalog.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      updateFromClient(e.clientX, e.clientY);
    });

    this.pixelAnalog.addEventListener('pointermove', (e: PointerEvent) => {
      if (this.analogPointerId !== e.pointerId) return;
      e.preventDefault();
      updateFromClient(e.clientX, e.clientY);
    });

    const releaseAnalog = (e: PointerEvent) => {
      if (this.analogPointerId !== e.pointerId) return;
      this.resetAnalog();
    };
    this.pixelAnalog.addEventListener('pointerup', releaseAnalog);
    this.pixelAnalog.addEventListener('pointercancel', releaseAnalog);
    this.pixelAnalog.addEventListener('lostpointercapture', releaseAnalog);
  }

  resetAnalog(): void {
    this.analogPointerId = null;
    this.pixelAnalogKnob.style.transform = 'translate(-50%, -50%)';
    this.callbacks.onAnalogMove(0, 0);
  }

  private getAnalogDimensions(): { w: number; h: number } {
    const isCompact = window.innerHeight <= 450;
    const size = isCompact ? 92 : 108;
    return { w: size, h: size };
  }

  private clampAnalogCenter(cx: number, cy: number): { cx: number; cy: number } {
    const { w, h } = this.getAnalogDimensions();
    const vw = Math.max(320, window.innerWidth);
    const vh = Math.max(240, window.innerHeight);
    const pad = 12;
    const minX = pad + w / 2;
    const maxX = Math.max(minX, Math.floor(vw / 2) - 8 - w / 2);
    const minY = pad + h / 2;
    const maxY = Math.max(minY, vh - pad - h / 2);
    return {
      cx: Math.max(minX, Math.min(maxX, cx)),
      cy: Math.max(minY, Math.min(maxY, cy)),
    };
  }

  private getDefaultAnalogCenter(): { cx: number; cy: number } {
    const { w, h } = this.getAnalogDimensions();
    const vw = Math.max(320, window.innerWidth);
    const vh = Math.max(240, window.innerHeight);
    const isCompact = vh <= 450;
    const left = isCompact
      ? Math.max(78, Math.min(vw * 0.11, 116))
      : Math.max(84, Math.min(vw * 0.115, 136));
    const bottom = isCompact ? 76 : 92;
    return this.clampAnalogCenter(left + w / 2, vh - bottom - h / 2);
  }

  private syncTutorialMovePadPosition(): void {
    const rect = this.pixelAnalog.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      const pad = 4;
      this.tutorialMovePad.style.left = `${Math.round(rect.left - pad)}px`;
      this.tutorialMovePad.style.top = `${Math.round(rect.top - pad)}px`;
      this.tutorialMovePad.style.bottom = 'auto';
      this.tutorialMovePad.style.width = `${Math.round(rect.width + pad * 2)}px`;
      this.tutorialMovePad.style.height = `${Math.round(rect.height + pad * 2)}px`;
    }
  }

  private applyAnalogPosition(): void {
    const { w, h } = this.getAnalogDimensions();
    if (!this.customAnalogPos) {
      this.pixelAnalog.style.left = '';
      this.pixelAnalog.style.top = '';
      this.pixelAnalog.style.bottom = '';
    } else {
      const vw = Math.max(320, window.innerWidth);
      const vh = Math.max(240, window.innerHeight);
      const { cx, cy } = this.clampAnalogCenter(
        this.customAnalogPos.xRatio * vw,
        this.customAnalogPos.yRatio * vh,
      );
      this.pixelAnalog.style.left = `${Math.round(cx - w / 2)}px`;
      this.pixelAnalog.style.top = `${Math.round(cy - h / 2)}px`;
      this.pixelAnalog.style.bottom = 'auto';
    }
    this.syncTutorialMovePadPosition();
    if (this.isAdjustControlsOpen()) {
      this.updateAdjustControlsPreview();
    }
  }

  private updateAdjustControlsPreview(): void {
    const { w, h } = this.getAnalogDimensions();
    const vw = Math.max(320, window.innerWidth);
    const vh = Math.max(240, window.innerHeight);
    const center = this.draftAnalogPos
      ? this.clampAnalogCenter(this.draftAnalogPos.xRatio * vw, this.draftAnalogPos.yRatio * vh)
      : this.getDefaultAnalogCenter();
    this.adjustAnalogHandle.style.left = `${Math.round(center.cx - w / 2)}px`;
    this.adjustAnalogHandle.style.top = `${Math.round(center.cy - h / 2)}px`;
    this.adjustControlsStatus.textContent = this.draftAnalogPos
      ? 'POSITION: CUSTOM (LEFT SIDE)'
      : 'POSITION: DEFAULT';
  }

  private bindAdjustControls(): void {
    this.adjustAnalogHandle.addEventListener('pointerdown', (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.preventDefault();
      e.stopPropagation();
      const rect = this.adjustAnalogHandle.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      this.adjustDragPointerId = e.pointerId;
      this.adjustGrabOffsetX = e.clientX - cx;
      this.adjustGrabOffsetY = e.clientY - cy;
      this.adjustAnalogHandle.classList.add('dragging');
      try {
        this.adjustAnalogHandle.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    });

    this.adjustAnalogHandle.addEventListener('pointermove', (e: PointerEvent) => {
      if (this.adjustDragPointerId !== e.pointerId) return;
      e.preventDefault();
      const vw = Math.max(320, window.innerWidth);
      const vh = Math.max(240, window.innerHeight);
      const { cx, cy } = this.clampAnalogCenter(
        e.clientX - this.adjustGrabOffsetX,
        e.clientY - this.adjustGrabOffsetY,
      );
      this.draftAnalogPos = {
        xRatio: cx / vw,
        yRatio: cy / vh,
      };
      this.updateAdjustControlsPreview();
    });

    const endAdjustDrag = (e: PointerEvent) => {
      if (this.adjustDragPointerId !== e.pointerId) return;
      this.adjustDragPointerId = null;
      this.adjustAnalogHandle.classList.remove('dragging');
    };
    this.adjustAnalogHandle.addEventListener('pointerup', endAdjustDrag);
    this.adjustAnalogHandle.addEventListener('pointercancel', endAdjustDrag);
    this.adjustAnalogHandle.addEventListener('lostpointercapture', endAdjustDrag);
  }

  private resetConfirmUi(): void {
    this.btnResetData.classList.remove('hidden');
    this.btnResetConfirm.classList.add('hidden');
    this.btnResetCancel.classList.add('hidden');
  }

  setAssets(
    itemIcons: Partial<Record<ItemId, string>>,
    uiIcons: {
      mascot: string;
      attack: string;
      plow: string;
      harvest: string;
      water: string;
      fish: string;
      hand: string;
      lamp: string;
      craft: string;
      bag: string;
      settings: string;
      book: string;
      coin: string;
      brokenWand: string;
    },
  ): void {
    this.iconUrls = itemIcons;
    this.coinIconUrl = uiIcons.coin;
    this.brokenWandUrl = uiIcons.brokenWand;
    this.handIconUrl = uiIcons.hand;
    this.primaryActionIcons = {
      attack: uiIcons.attack,
      plow: uiIcons.plow,
      plant: itemIcons.seed_carrot || uiIcons.harvest,
      harvest: uiIcons.harvest,
      water: uiIcons.water,
      fish: uiIcons.fish,
      strike: uiIcons.fish,
    };
    this.lastPrimaryMode = 'attack';
    this.lastHotbarSig = '';
    this.menuMascotImg.src = uiIcons.mascot;
    this.charPreviewImg.src = uiIcons.mascot;
    this.imgRpgUse.src = uiIcons.attack;
    this.imgRpgAct.src = uiIcons.hand;
    (document.getElementById('img-rpg-lamp') as HTMLImageElement).src = uiIcons.lamp;
    (document.getElementById('img-rpg-craft') as HTMLImageElement).src = uiIcons.craft;
    (document.getElementById('img-rpg-bag') as HTMLImageElement).src = uiIcons.bag;
    (document.getElementById('img-hud-settings') as HTMLImageElement).src = uiIcons.settings;
    (document.getElementById('img-hud-book') as HTMLImageElement).src = uiIcons.book;
    (document.getElementById('img-hud-coin') as HTMLImageElement).src = uiIcons.coin;
  }

  setEmblemIcons(icons: Partial<Record<EmblemId, string>>): void {
    this.emblemIconUrls = icons;
  }

  setHasSave(hasSave: boolean): void {
    this.btnContinue.classList.toggle('hidden', !hasSave);
  }

  setBestRecord(bestDay: number, bestScore: number): void {
    this.titleBestEl.textContent = `BEST: DAY ${bestDay} | SCORE ${bestScore}`;
  }

  syncAudioButtons(): void {
    const m = sound.isMusicEnabled();
    const s = sound.isSfxEnabled();
    this.btnToggleMusic.textContent = m ? 'ON' : 'OFF';
    this.btnToggleMusic.className = `px-btn ${m ? 'toggle-on' : 'toggle-off'}`;
    this.btnToggleSfx.textContent = s ? 'ON' : 'OFF';
    this.btnToggleSfx.className = `px-btn ${s ? 'toggle-on' : 'toggle-off'}`;
  }

  syncGraphicsControls(settings: GraphicsSettings): void {
    const isHigh = settings.quality === 'high';
    this.btnGraphicsQuality.textContent = isHigh ? 'HIGH' : 'LOW';
    this.btnGraphicsQuality.className = `px-btn ${isHigh ? 'toggle-on' : 'toggle-off'}`;
    this.btnGraphicsNoShadow.textContent = settings.noCharacterShadow ? 'ON' : 'OFF';
    this.btnGraphicsNoShadow.className = `px-btn ${settings.noCharacterShadow ? 'toggle-on' : 'toggle-off'}`;
    this.btnGraphicsOutlineIndicator.textContent = settings.outlineIndicator ? 'ON' : 'OFF';
    this.btnGraphicsOutlineIndicator.className = `px-btn ${settings.outlineIndicator ? 'toggle-on' : 'toggle-off'}`;
    this.setLowGraphicsMode(!isHigh);
  }

  setCharIdleFrames(frames: string[]): void {
    this.charIdleFrames = frames;
    if (frames.length > 0) {
      this.charPreviewImg.src = frames[0];
      if (this.sleepingCharImg) {
        this.sleepingCharImg.src = frames[0];
      }
    }
    if (this.isInventoryOpen()) {
      this.syncCharPreviewAnimState();
    }
  }

  setCharDeathFrames(frames: string[]): void {
    this.charDeathFrames = frames;
    if (frames.length > 0 && this.gameOverCharImg) {
      this.gameOverCharImg.src = frames[0];
    }
  }

  private startDeathAnim(): void {
    this.stopDeathAnim();
    if (!this.gameOverCharImg || this.charDeathFrames.length === 0) return;
    let idx = 0;
    this.gameOverCharImg.src = this.charDeathFrames[0];
    if (this.charDeathFrames.length <= 1) return;
    this.charDeathAnimTimer = window.setInterval(() => {
      idx += 1;
      if (idx >= this.charDeathFrames.length) {
        if (this.charDeathAnimTimer !== null) {
          window.clearInterval(this.charDeathAnimTimer);
          this.charDeathAnimTimer = null;
        }
        return;
      }
      if (this.gameOverCharImg) {
        this.gameOverCharImg.src = this.charDeathFrames[idx];
      }
    }, 125);
  }

  private stopDeathAnim(): void {
    if (this.charDeathAnimTimer !== null) {
      window.clearInterval(this.charDeathAnimTimer);
      this.charDeathAnimTimer = null;
    }
  }

  setLowGraphicsMode(low: boolean): void {
    this.lowGraphicsMode = low;
    this.syncCharPreviewAnimState();
  }

  private syncCharPreviewAnimState(): void {
    if (this.isInventoryOpen() && !this.lowGraphicsMode && this.charIdleFrames.length > 1) {
      if (this.charPreviewAnimTimer === null) {
        this.charPreviewFrameIdx = 0;
        this.charPreviewImg.src = this.charIdleFrames[0];
        this.charPreviewAnimTimer = window.setInterval(() => {
          if (!this.isInventoryOpen() || this.lowGraphicsMode || this.charIdleFrames.length <= 1) {
            this.stopCharPreviewAnim();
            return;
          }
          this.charPreviewFrameIdx = (this.charPreviewFrameIdx + 1) % this.charIdleFrames.length;
          this.charPreviewImg.src = this.charIdleFrames[this.charPreviewFrameIdx];
        }, 167);
      }
    } else {
      this.stopCharPreviewAnim();
    }
  }

  private stopCharPreviewAnim(): void {
    if (this.charPreviewAnimTimer !== null) {
      window.clearInterval(this.charPreviewAnimTimer);
      this.charPreviewAnimTimer = null;
    }
    this.charPreviewFrameIdx = 0;
    if (this.charIdleFrames.length > 0) {
      this.charPreviewImg.src = this.charIdleFrames[0];
    }
  }

  syncDevControls(flags: DevFlags): void {
    this.devModeSection.classList.toggle('hidden', !flags.unlocked);
    this.devControlsBox.classList.toggle('hidden', !flags.unlocked);
    if (flags.unlocked) {
      this.btnDevGod.textContent = flags.godMode ? 'ON' : 'OFF';
      this.btnDevGod.className = `px-btn ${flags.godMode ? 'toggle-on' : 'toggle-off'}`;
      this.btnDevIgnore.textContent = flags.ignoredByMonsters ? 'ON' : 'OFF';
      this.btnDevIgnore.className = `px-btn ${flags.ignoredByMonsters ? 'toggle-on' : 'toggle-off'}`;
      this.btnDevFly.textContent = flags.fly ? 'ON' : 'OFF';
      this.btnDevFly.className = `px-btn ${flags.fly ? 'toggle-on' : 'toggle-off'}`;
      this.btnDevFreeCraft.textContent = flags.freeCrafting ? 'ON' : 'OFF';
      this.btnDevFreeCraft.className = `px-btn ${flags.freeCrafting ? 'toggle-on' : 'toggle-off'}`;
      this.btnDevInfiniteFadeCoins.textContent = flags.infiniteFadeCoins ? 'ON' : 'OFF';
      this.btnDevInfiniteFadeCoins.className = `px-btn ${flags.infiniteFadeCoins ? 'toggle-on' : 'toggle-off'}`;
      this.btnDevTimeSpeed.textContent = flags.timeSpeed ? 'ON' : 'OFF';
      this.btnDevTimeSpeed.className = `px-btn ${flags.timeSpeed ? 'toggle-on' : 'toggle-off'}`;
      this.btnDevAlwaysDay.textContent = flags.alwaysDay ? 'ON' : 'OFF';
      this.btnDevAlwaysDay.className = `px-btn ${flags.alwaysDay ? 'toggle-on' : 'toggle-off'}`;
      this.btnDevLogging.textContent = flags.loggingEnabled ? 'ON' : 'OFF';
      this.btnDevLogging.className = `px-btn ${flags.loggingEnabled ? 'toggle-on' : 'toggle-off'}`;
    }
  }

  showTitle(hasSave: boolean): void {
    this.setHasSave(hasSave);
    this.resetAnalog();
    this.stopCharPreviewAnim();
    this.stopDeathAnim();
    this.settingsOpenedFromTitle = false;
    this.creditsOpenedFromSettings = false;
    this.adjustOpenedFromSettings = false;
    this.emblemsOpenedFromInventory = false;
    this.hideGachaReveal();
    this.uiRoot.classList.add('hidden');
    this.hudBottomBar.classList.add('hidden');
    this.overlayTitle.classList.add('visible');
    this.overlayCraft.classList.remove('visible');
    this.overlayCook.classList.remove('visible');
    this.overlayInventory.classList.remove('visible');
    this.overlayEmblems.classList.remove('visible');
    this.overlayChest.classList.remove('visible');
    this.overlayBulletin.classList.remove('visible');
    this.overlayGravestone.classList.remove('visible');
    this.overlaySettings.classList.remove('visible');
    this.overlayCredits.classList.remove('visible');
    this.overlayAdjustControls.classList.remove('visible');
    this.overlayCave.classList.remove('visible');
    this.overlaySign.classList.remove('visible');
    this.overlayArrowSign.classList.remove('visible');
    this.overlayFishShop.classList.remove('visible');
    this.overlayTravelerTrade.classList.remove('visible');
    this.overlayFishing.classList.remove('visible');
    this.overlayLoading.classList.remove('visible');
    this.overlaySleeping.classList.remove('visible');
    this.overlayGameOver.classList.remove('visible');
    this.closeQtyPopover();
  }

  showGameplay(): void {
    this.stopDeathAnim();
    this.settingsOpenedFromTitle = false;
    this.overlayTitle.classList.remove('visible');
    this.overlayGameOver.classList.remove('visible');
    this.uiRoot.classList.remove('hidden');
    this.hudBottomBar.classList.remove('hidden');
    this.flashSlotNameTag(3000);
  }

  flashSlotNameTag(durationMs = 3000): void {
    this.slotNameTag.classList.add('visible');
    if (this.slotNameTimer !== null) {
      window.clearTimeout(this.slotNameTimer);
    }
    this.slotNameTimer = window.setTimeout(() => {
      this.slotNameTag.classList.remove('visible');
      this.slotNameTimer = null;
    }, durationMs);
  }

  showGameOver(reason: string, day: number, score: number): void {
    this.resetAnalog();
    this.stopCharPreviewAnim();
    this.emblemsOpenedFromInventory = false;
    this.hideGachaReveal();
    this.overlayCraft.classList.remove('visible');
    this.overlayCook.classList.remove('visible');
    this.overlayInventory.classList.remove('visible');
    this.overlayEmblems.classList.remove('visible');
    this.overlayChest.classList.remove('visible');
    this.overlayBulletin.classList.remove('visible');
    this.overlayGravestone.classList.remove('visible');
    this.overlayCave.classList.remove('visible');
    this.overlaySign.classList.remove('visible');
    this.overlayArrowSign.classList.remove('visible');
    this.overlayFishShop.classList.remove('visible');
    this.overlayTravelerTrade.classList.remove('visible');
    this.overlayFishing.classList.remove('visible');
    this.closeQtyPopover();
    this.gameOverReason.textContent = reason;
    if (this.gameOverStats) {
      this.gameOverStats.textContent = `SURVIVED ${day} ${day === 1 ? 'DAY' : 'DAYS'} | SCORE ${score}`;
    }
    this.overlayGameOver.classList.add('visible');
    this.startDeathAnim();
  }

  setSettingsOpen(open: boolean, inGame: boolean): void {
    if (open) {
      this.resetAnalog();
      this.syncAudioButtons();
      this.resetConfirmUi();
      this.btnBackMenu.classList.toggle('hidden', !inGame);
      if (!inGame && this.overlayTitle.classList.contains('visible')) {
        this.settingsOpenedFromTitle = true;
        this.overlayTitle.classList.remove('visible');
      }
      this.overlaySettings.classList.add('visible');
    } else {
      this.devSecretClicks = 0;
      if (this.devSecretTimer !== null) {
        window.clearTimeout(this.devSecretTimer);
        this.devSecretTimer = null;
      }
      this.creditsOpenedFromSettings = false;
      this.adjustOpenedFromSettings = false;
      this.overlayCredits.classList.remove('visible');
      this.adjustDragPointerId = null;
      this.adjustAnalogHandle.classList.remove('dragging');
      this.overlayAdjustControls.classList.remove('visible');
      this.pixelAnalog.style.visibility = '';
      this.overlaySettings.style.visibility = '';
      this.overlaySettings.classList.remove('visible');
      if (this.settingsOpenedFromTitle) {
        this.settingsOpenedFromTitle = false;
        this.overlayTitle.classList.add('visible');
      }
    }
  }

  isSettingsOpen(): boolean {
    return this.overlaySettings.classList.contains('visible');
  }

  setCreditsOpen(open: boolean): void {
    if (open) {
      if (this.overlaySettings.classList.contains('visible')) {
        this.creditsOpenedFromSettings = true;
        this.overlaySettings.classList.remove('visible');
      }
      this.overlayCredits.classList.add('visible');
    } else {
      this.overlayCredits.classList.remove('visible');
      if (this.creditsOpenedFromSettings) {
        this.creditsOpenedFromSettings = false;
        this.overlaySettings.classList.add('visible');
      }
    }
  }

  isCreditsOpen(): boolean {
    return this.overlayCredits.classList.contains('visible');
  }

  setAdjustControlsOpen(open: boolean): void {
    if (open) {
      this.resetAnalog();
      this.draftAnalogPos = this.customAnalogPos ? { ...this.customAnalogPos } : null;
      if (this.overlaySettings.classList.contains('visible')) {
        this.adjustOpenedFromSettings = true;
        this.overlaySettings.classList.remove('visible');
      }
      this.pixelAnalog.style.visibility = 'hidden';
      this.overlayAdjustControls.classList.add('visible');
      this.updateAdjustControlsPreview();
    } else {
      this.adjustDragPointerId = null;
      this.adjustAnalogHandle.classList.remove('dragging');
      this.overlayAdjustControls.classList.remove('visible');
      this.pixelAnalog.style.visibility = '';
      this.overlaySettings.style.visibility = '';
      if (this.adjustOpenedFromSettings) {
        this.adjustOpenedFromSettings = false;
        this.overlaySettings.classList.add('visible');
      }
    }
  }

  isAdjustControlsOpen(): boolean {
    return this.overlayAdjustControls.classList.contains('visible');
  }

  setCraftOpen(open: boolean): void {
    this.overlayCraft.classList.toggle('visible', open);
    if (open) {
      this.resetAnalog();
      this.stopCharPreviewAnim();
      this.emblemsOpenedFromInventory = false;
      this.overlayCook.classList.remove('visible');
      this.overlayChest.classList.remove('visible');
      this.overlayBulletin.classList.remove('visible');
      this.overlayInventory.classList.remove('visible');
      this.overlayEmblems.classList.remove('visible');
      this.overlayGravestone.classList.remove('visible');
      this.overlaySign.classList.remove('visible');
      this.overlayArrowSign.classList.remove('visible');
      this.overlayFishShop.classList.remove('visible');
      requestAnimationFrame(() => this.syncCraftHandCursor());
    } else {
      this.craftHandCursor?.classList.remove('visible');
    }
  }

  isCraftOpen(): boolean {
    return this.overlayCraft.classList.contains('visible');
  }

  setCookOpen(open: boolean): void {
    this.overlayCook.classList.toggle('visible', open);
    if (open) {
      this.resetAnalog();
      this.stopCharPreviewAnim();
      this.emblemsOpenedFromInventory = false;
      this.overlayCraft.classList.remove('visible');
      this.overlayChest.classList.remove('visible');
      this.overlayBulletin.classList.remove('visible');
      this.overlayInventory.classList.remove('visible');
      this.overlayEmblems.classList.remove('visible');
      this.overlayGravestone.classList.remove('visible');
      this.overlaySign.classList.remove('visible');
      this.overlayArrowSign.classList.remove('visible');
      this.overlayFishShop.classList.remove('visible');
    }
  }

  isCookOpen(): boolean {
    return this.overlayCook.classList.contains('visible');
  }

  setInventoryOpen(open: boolean): void {
    this.overlayInventory.classList.toggle('visible', open);
    if (open) {
      this.modalOpenedAt.set(this.overlayInventory, performance.now());
      this.resetAnalog();
      this.emblemsOpenedFromInventory = false;
      this.overlayEmblems.classList.remove('visible');
      this.overlayCraft.classList.remove('visible');
      this.overlayCook.classList.remove('visible');
      this.overlayChest.classList.remove('visible');
      this.overlayBulletin.classList.remove('visible');
      this.overlayGravestone.classList.remove('visible');
      this.overlaySign.classList.remove('visible');
      this.overlayArrowSign.classList.remove('visible');
      this.overlayFishShop.classList.remove('visible');
    } else {
      this.closeQtyPopover();
      this.hideInventoryItemTooltip();
    }
    this.syncCharPreviewAnimState();
  }

  isInventoryOpen(): boolean {
    return this.overlayInventory.classList.contains('visible');
  }

  setEmblemsOpen(open: boolean): void {
    if (open) {
      this.modalOpenedAt.set(this.overlayEmblems, performance.now());
      this.resetAnalog();
      this.closeQtyPopover();
      this.hideInventoryItemTooltip();
      this.stopCharPreviewAnim();
      if (this.overlayInventory.classList.contains('visible')) {
        this.emblemsOpenedFromInventory = true;
        this.overlayInventory.classList.remove('visible');
      }
      this.overlayEmblems.classList.add('visible');
    } else {
      this.overlayEmblems.classList.remove('visible');
      if (this.emblemsOpenedFromInventory) {
        this.emblemsOpenedFromInventory = false;
        this.modalOpenedAt.set(this.overlayInventory, performance.now());
        this.overlayInventory.classList.add('visible');
        this.syncCharPreviewAnimState();
      }
    }
  }

  isEmblemsOpen(): boolean {
    return this.overlayEmblems.classList.contains('visible');
  }

  renderEmblems(
    owned: Partial<Record<EmblemId, number>>,
    equipped: Array<EmblemId | null>,
    ownedOrder?: EmblemId[],
  ): void {
    const equippedCount = equipped.filter((e) => e !== null).length;
    this.emblemEquippedCount.textContent = `${equippedCount}/${MAX_EQUIPPED_EMBLEMS} EQUIPPED`;

    let totalOwned = 0;
    for (const def of EMBLEM_LIST) {
      totalOwned += owned[def.id] ?? 0;
    }
    this.emblemOwnedCount.textContent = `${totalOwned} IN BAG`;

    // Render 3 Equipped Slots
    this.emblemEquippedGrid.innerHTML = '';
    for (let i = 0; i < MAX_EQUIPPED_EMBLEMS; i++) {
      const embId = equipped[i] ?? null;
      const slotEl = document.createElement('div');
      if (!embId) {
        slotEl.className = 'emblem-equip-slot empty';
        slotEl.innerHTML = `
          <div class="emblem-slot-name" style="color:#7a451c;">SLOT ${i + 1}</div>
          <div style="font-size:8px;color:#7a451c;">EMPTY SLOT</div>
        `;
      } else {
        const def = EMBLEMS[embId];
        const meta = EMBLEM_RARITY_META[def.rarity];
        const iconUrl = this.emblemIconUrls[embId] ?? '';
        slotEl.className = 'emblem-equip-slot';
        slotEl.innerHTML = `
          <div class="emblem-equip-info">
            ${iconUrl ? `<img class="emblem-slot-icon" src="${iconUrl}" alt="${def.name}" />` : ''}
            <div class="emblem-equip-meta">
              <div class="emblem-slot-name">${def.name}</div>
              <span class="emblem-rarity-tag" style="color:${meta.color};">${meta.label.toUpperCase()}</span>
              <div class="emblem-good" style="font-size:7.5px;">+ ${def.goodText}</div>
            </div>
          </div>
        `;
        const destroyBtn = document.createElement('button');
        destroyBtn.type = 'button';
        destroyBtn.className = 'px-btn danger';
        destroyBtn.style.minHeight = '24px';
        destroyBtn.style.padding = '2px 7px';
        destroyBtn.style.fontSize = '7.5px';
        destroyBtn.style.borderWidth = '4px';
        destroyBtn.style.flexShrink = '0';
        destroyBtn.textContent = 'DESTROY';
        destroyBtn.title = 'Destroy this equipped Emblem to free the slot';
        destroyBtn.addEventListener('click', () => {
          sound.play('ui', 0.85, 0.5);
          this.callbacks.onDestroyEquippedEmblem(i);
        });
        slotEl.appendChild(destroyBtn);
      }
      this.emblemEquippedGrid.appendChild(slotEl);
    }

    // Render Owned (Unequipped) Emblems List — always newest first!
    this.emblemOwnedList.innerHTML = '';
    const orderedIds: EmblemId[] = [];
    if (ownedOrder && ownedOrder.length > 0) {
      for (const id of ownedOrder) {
        if ((owned[id] ?? 0) > 0 && !orderedIds.includes(id)) {
          orderedIds.push(id);
        }
      }
    }
    for (const def of EMBLEM_LIST) {
      if ((owned[def.id] ?? 0) > 0 && !orderedIds.includes(def.id)) {
        orderedIds.push(def.id);
      }
    }
    const ownedDefs = orderedIds.map((id) => EMBLEMS[id]);
    if (ownedDefs.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'emblem-empty-msg';
      empty.textContent =
        'No Emblems in bag yet! Sail south to Glitter Pond and toss a Fade Coin (USE) to earn skill Emblems.';
      this.emblemOwnedList.appendChild(empty);
      return;
    }

    const slotsFull = equippedCount >= MAX_EQUIPPED_EMBLEMS;
    for (const def of ownedDefs) {
      const qty = owned[def.id] ?? 0;
      const meta = EMBLEM_RARITY_META[def.rarity];
      const iconUrl = this.emblemIconUrls[def.id] ?? '';
      const alreadyEquipped = equipped.includes(def.id);

      const card = document.createElement('div');
      card.className = 'emblem-card';

      const left = document.createElement('div');
      left.className = 'emblem-card-left';
      left.innerHTML = `
        ${iconUrl ? `<img class="emblem-slot-icon" src="${iconUrl}" alt="${def.name}" />` : ''}
        <div class="emblem-card-info">
          <div class="emblem-card-head">
            <span>${def.name}</span>
            <span class="emblem-rarity-tag" style="color:${meta.color};">${meta.label.toUpperCase()}</span>
            <span style="color:#7a451c;font-size:9px;">x${qty}</span>
          </div>
          <div class="emblem-good">+ GOOD: ${def.goodText}</div>
          <div class="emblem-bad">- BAD: ${def.badText}</div>
        </div>
      `;

      const eqBtn = document.createElement('button');
      eqBtn.type = 'button';
      eqBtn.className = `px-btn${!alreadyEquipped && !slotsFull ? ' continue-btn' : ''}`;
      eqBtn.style.minHeight = '30px';
      eqBtn.style.padding = '4px 9px';
      eqBtn.style.fontSize = '8.5px';
      eqBtn.style.flexShrink = '0';
      if (alreadyEquipped) {
        eqBtn.textContent = 'EQUIPPED';
        eqBtn.disabled = true;
        eqBtn.style.opacity = '0.55';
      } else if (slotsFull) {
        eqBtn.textContent = 'FULL (3/3)';
        eqBtn.disabled = true;
        eqBtn.style.opacity = '0.55';
        eqBtn.title = 'Destroy an equipped Emblem above first';
      } else {
        eqBtn.textContent = 'EQUIP';
        eqBtn.addEventListener('click', () => {
          sound.play('craft', 1.15);
          this.callbacks.onEquipEmblem(def.id);
        });
      }

      card.appendChild(left);
      card.appendChild(eqBtn);
      this.emblemOwnedList.appendChild(card);
    }
  }

  showGachaReveal(emblemId: EmblemId, autoDismissMs = 3600): void {
    const def = EMBLEMS[emblemId];
    const meta = EMBLEM_RARITY_META[def.rarity];
    this.gachaRarityBanner.textContent = meta.label.toUpperCase();
    this.gachaRarityBanner.style.color = meta.color;
    this.gachaRevealIcon.src = this.emblemIconUrls[emblemId] ?? '';
    this.gachaRevealName.textContent = `${def.name} x1`;
    this.gachaRevealGood.textContent = `+ GOOD: ${def.goodText}`;
    this.gachaRevealBad.textContent = `- BAD: ${def.badText}`;
    this.modalOpenedAt.set(this.overlayGachaReveal, performance.now());
    this.overlayGachaReveal.classList.add('visible');

    if (this.gachaDismissTimer !== null) {
      window.clearTimeout(this.gachaDismissTimer);
    }
    this.gachaDismissTimer = window.setTimeout(() => {
      this.gachaDismissTimer = null;
      this.callbacks.onDismissGachaReveal();
    }, autoDismissMs);
  }

  hideGachaReveal(): void {
    if (this.gachaDismissTimer !== null) {
      window.clearTimeout(this.gachaDismissTimer);
      this.gachaDismissTimer = null;
    }
    this.overlayGachaReveal.classList.remove('visible');
  }

  isGachaRevealOpen(): boolean {
    return this.overlayGachaReveal.classList.contains('visible');
  }

  setChestOpen(open: boolean): void {
    this.overlayChest.classList.toggle('visible', open);
    if (open) {
      this.modalOpenedAt.set(this.overlayChest, performance.now());
      this.resetAnalog();
      this.stopCharPreviewAnim();
      this.overlayCraft.classList.remove('visible');
      this.overlayCook.classList.remove('visible');
      this.overlayInventory.classList.remove('visible');
      this.overlayBulletin.classList.remove('visible');
      this.overlayGravestone.classList.remove('visible');
      this.overlaySign.classList.remove('visible');
      this.overlayArrowSign.classList.remove('visible');
      this.overlayFishShop.classList.remove('visible');
    } else {
      this.closeQtyPopover();
    }
  }

  isChestOpen(): boolean {
    return this.overlayChest.classList.contains('visible');
  }

  setBulletinOpen(open: boolean): void {
    this.overlayBulletin.classList.toggle('visible', open);
    if (open) {
      this.modalOpenedAt.set(this.overlayBulletin, performance.now());
      this.resetAnalog();
      this.stopCharPreviewAnim();
      this.overlayCraft.classList.remove('visible');
      this.overlayCook.classList.remove('visible');
      this.overlayInventory.classList.remove('visible');
      this.overlayChest.classList.remove('visible');
      this.overlayGravestone.classList.remove('visible');
      this.overlaySign.classList.remove('visible');
      this.overlayArrowSign.classList.remove('visible');
      this.overlayFishShop.classList.remove('visible');
    }
  }

  isBulletinOpen(): boolean {
    return this.overlayBulletin.classList.contains('visible');
  }

  renderBulletinQuests(_day: number, quests: DailyQuest[]): void {
    this.bulletinTitle.textContent = 'DAILY QUESTS';
    this.bulletinQuestList.innerHTML = '';

    for (const q of quests) {
      const done = q.progress >= q.target;
      const pct = q.target > 0 ? Math.min(100, Math.round((q.progress / q.target) * 100)) : 100;
      const iconUrl = this.iconUrls[q.iconItemId] ?? '';

      const card = document.createElement('div');
      card.className = `quest-card${q.claimed ? ' claimed' : done ? ' done' : ''}`;

      card.innerHTML = `
        <div class="quest-left">
          <div class="quest-icon-box">
            ${iconUrl ? `<img src="${iconUrl}" alt="" />` : ''}
          </div>
          <div class="quest-info">
            <div class="quest-title">${q.title}</div>
            <div class="quest-desc">${q.desc}</div>
            <div class="quest-progress-row">
              <div class="quest-progress-bar"><div class="quest-progress-fill" style="width:${pct}%;"></div></div>
              <span class="quest-progress-text">${Math.min(q.progress, q.target)}/${q.target}</span>
            </div>
          </div>
        </div>
      `;

      const right = document.createElement('div');
      right.className = 'quest-right';

      const rewards = document.createElement('div');
      rewards.className = 'quest-rewards';
      rewards.textContent = `+${q.rewardCoins} G • +${q.rewardExp} EXP`;
      right.appendChild(rewards);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `px-btn${done && !q.claimed ? ' continue-btn' : ''}`;
      btn.style.minHeight = '30px';
      btn.style.padding = '4px 10px';
      btn.style.fontSize = '9px';
      btn.textContent = q.claimed ? 'CLAIMED' : done ? 'CLAIM' : 'IN PROGRESS';
      btn.disabled = q.claimed || !done;
      btn.style.opacity = q.claimed || !done ? '0.55' : '1';
      btn.addEventListener('click', () => {
        if (done && !q.claimed) {
          this.callbacks.onClaimQuest(q.id);
        }
      });
      right.appendChild(btn);

      card.appendChild(right);
      this.bulletinQuestList.appendChild(card);
    }
  }

  setGravestoneOpen(open: boolean): void {
    this.overlayGravestone.classList.toggle('visible', open);
    if (open) {
      this.resetAnalog();
      this.overlayCraft.classList.remove('visible');
      this.overlayCook.classList.remove('visible');
      this.overlayInventory.classList.remove('visible');
      this.overlayChest.classList.remove('visible');
      this.overlayBulletin.classList.remove('visible');
      this.overlaySign.classList.remove('visible');
      this.overlayFishShop.classList.remove('visible');
    } else {
      this.closeQtyPopover();
    }
  }

  isGravestoneOpen(): boolean {
    return this.overlayGravestone.classList.contains('visible');
  }

  setCaveOpen(open: boolean): void {
    if (open) this.resetAnalog();
    this.overlayCave.classList.toggle('visible', open);
  }

  isCaveOpen(): boolean {
    return this.overlayCave.classList.contains('visible');
  }

  setSignOpen(open: boolean, currentText = ''): void {
    this.overlaySign.classList.toggle('visible', open);
    if (open) {
      this.resetAnalog();
      this.overlayArrowSign.classList.remove('visible');
      this.signTextInput.value = currentText;
      window.setTimeout(() => {
        this.signTextInput.focus();
        this.signTextInput.select();
      }, 20);
    } else {
      this.signTextInput.blur();
    }
  }

  isSignOpen(): boolean {
    return this.overlaySign.classList.contains('visible');
  }

  setArrowSignOpen(open: boolean, dirs?: SignDirections): void {
    this.overlayArrowSign.classList.toggle('visible', open);
    if (open) {
      this.resetAnalog();
      this.overlaySign.classList.remove('visible');
      this.arrowSignUp.value = dirs?.up ?? '';
      this.arrowSignRight.value = dirs?.right ?? '';
      this.arrowSignLeft.value = dirs?.left ?? '';
      this.arrowSignDown.value = dirs?.down ?? '';
      window.setTimeout(() => {
        this.arrowSignUp.focus();
      }, 20);
    } else {
      this.arrowSignUp.blur();
      this.arrowSignRight.blur();
      this.arrowSignLeft.blur();
      this.arrowSignDown.blur();
    }
  }

  isArrowSignOpen(): boolean {
    return this.overlayArrowSign.classList.contains('visible');
  }

  setFishShopOpen(open: boolean): void {
    this.overlayFishShop.classList.toggle('visible', open);
    if (open) {
      this.resetAnalog();
      this.stopCharPreviewAnim();
      this.overlayCraft.classList.remove('visible');
      this.overlayCook.classList.remove('visible');
      this.overlayInventory.classList.remove('visible');
      this.overlayChest.classList.remove('visible');
      this.overlayBulletin.classList.remove('visible');
      this.overlayGravestone.classList.remove('visible');
      this.overlaySign.classList.remove('visible');
      this.overlayArrowSign.classList.remove('visible');
    }
  }

  isFishShopOpen(): boolean {
    return this.overlayFishShop.classList.contains('visible');
  }

  setTravelerTradeOpen(open: boolean): void {
    this.overlayTravelerTrade.classList.toggle('visible', open);
    if (open) {
      this.modalOpenedAt.set(this.overlayTravelerTrade, performance.now());
      this.resetAnalog();
      this.stopCharPreviewAnim();
      this.overlayCraft.classList.remove('visible');
      this.overlayCook.classList.remove('visible');
      this.overlayInventory.classList.remove('visible');
      this.overlayEmblems.classList.remove('visible');
      this.overlayChest.classList.remove('visible');
      this.overlayBulletin.classList.remove('visible');
      this.overlayGravestone.classList.remove('visible');
      this.overlaySign.classList.remove('visible');
      this.overlayArrowSign.classList.remove('visible');
      this.overlayFishShop.classList.remove('visible');
    }
  }

  isTravelerTradeOpen(): boolean {
    return this.overlayTravelerTrade.classList.contains('visible');
  }

  updateTravelerTimer(lifeTimerSec: number, leaving: boolean): void {
    if (leaving || lifeTimerSec <= 0) {
      this.travelerTimerBadge.textContent = 'LEAVING SOON';
      this.travelerTimerBadge.classList.add('urgent');
      return;
    }
    const mins = Math.ceil(lifeTimerSec / 60);
    if (lifeTimerSec < 60) {
      this.travelerTimerBadge.textContent = `LEAVES IN <1M`;
      this.travelerTimerBadge.classList.add('urgent');
    } else {
      this.travelerTimerBadge.textContent = `LEAVES IN ${mins}M`;
      this.travelerTimerBadge.classList.toggle('urgent', mins <= 2);
    }
  }

  renderTravelerTrade(
    counts: Partial<Record<ItemId, number>>,
    coins: number,
    ownedEmblems: Partial<Record<EmblemId, number>>,
    offers: TravelerTradeOffer[],
    lifeTimerSec = 600,
    leaving = false,
  ): void {
    const fadeCoins = counts.fade_coin ?? 0;
    this.travelerCoinsBadge.textContent = `${coins} G • ${fadeCoins} FADE`;
    this.updateTravelerTimer(lifeTimerSec, leaving);

    let totalUnequipped = 0;
    for (const def of EMBLEM_LIST) {
      totalUnequipped += ownedEmblems[def.id] ?? 0;
    }
    this.travelerEmblemCount.textContent = `${totalUnequipped} SPARE`;
    this.travelerFadeIcon.src = this.iconUrls.fade_coin ?? '';

    const canConvert = totalUnequipped >= TRAVELER_EMBLEM_EXCHANGE_COST;
    this.btnTravelerConvertEmblems.disabled = !canConvert;
    this.btnTravelerConvertEmblems.style.opacity = canConvert ? '1' : '0.5';
    this.travelerEmblemHint.textContent = canConvert
      ? `Ready! Converts ${TRAVELER_EMBLEM_EXCHANGE_COST} spare Emblems into 1 rare Fade Coin.`
      : `Need ${TRAVELER_EMBLEM_EXCHANGE_COST - totalUnequipped} more spare Emblem${TRAVELER_EMBLEM_EXCHANGE_COST - totalUnequipped === 1 ? '' : 's'}.`;

    const activeCount = offers.filter((o) => o.remaining > 0).length;
    this.travelerOffersBadge.textContent = `${activeCount}/${offers.length} IN STOCK`;

    this.travelerTradeList.innerHTML = '';
    const coinUrl = this.coinIconUrl || this.iconUrls.fade_coin || '';
    for (const offer of offers) {
      const tr = TRAVELER_TRADES.find((t) => t.id === offer.tradeId);
      if (!tr) continue;

      const soldOut = offer.remaining <= 0;
      const hasEnough =
        !soldOut &&
        (tr.giveCoins === undefined || coins >= tr.giveCoins) &&
        (tr.giveItem === undefined || (counts[tr.giveItem] ?? 0) >= (tr.giveCount ?? 1));

      const card = document.createElement('div');
      card.className = `traveler-trade-card${soldOut ? ' sold-out' : ''}`;

      // Top bar: Stock limit badge (+ Rare tag if Fade Coin trade)
      const top = document.createElement('div');
      top.className = 'traveler-trade-card-top';
      const stockClass = soldOut ? ' empty' : offer.remaining === 1 ? ' low' : '';
      const stockText = soldOut ? `0/${offer.max} SOLD` : `${offer.remaining}/${offer.max} LEFT`;
      top.innerHTML = `
        <span class="traveler-stock-badge${stockClass}">${stockText}</span>
        ${tr.rare ? '<span class="traveler-rare-tag">RARE</span>' : ''}
      `;

      // Visual exchange: Give Icon xN -> Receive Icon xM
      const giveIconUrl = tr.giveItem ? (this.iconUrls[tr.giveItem] ?? '') : coinUrl;
      const giveQtyText = tr.giveCoins !== undefined ? `${tr.giveCoins}G` : `x${tr.giveCount ?? 1}`;
      const recvIconUrl = tr.receiveItem ? (this.iconUrls[tr.receiveItem] ?? '') : coinUrl;
      const recvQtyText = tr.receiveCoins !== undefined ? `${tr.receiveCoins}G` : `x${tr.receiveCount ?? 1}`;

      const visual = document.createElement('div');
      visual.className = 'traveler-exchange-visual';
      visual.innerHTML = `
        <div class="traveler-exchange-side">
          ${giveIconUrl ? `<img class="traveler-trade-icon" src="${giveIconUrl}" alt="" />` : ''}
          <span>${giveQtyText}</span>
        </div>
        <span class="traveler-exchange-arrow">&rarr;</span>
        <div class="traveler-exchange-side">
          ${recvIconUrl ? `<img class="traveler-trade-icon" src="${recvIconUrl}" alt="" />` : ''}
          <span>${recvQtyText}</span>
        </div>
      `;

      // Title & Have/Cost line
      let costStr = '';
      if (tr.giveCoins !== undefined) {
        costStr = `Have ${coins} G`;
      } else if (tr.giveItem) {
        const have = counts[tr.giveItem] ?? 0;
        costStr = `${ITEMS[tr.giveItem].name} (${have}/${tr.giveCount ?? 1})`;
      }

      const meta = document.createElement('div');
      meta.className = 'traveler-trade-meta';
      meta.innerHTML = `
        <div class="traveler-trade-title">${tr.label}</div>
        <div class="traveler-trade-cost">${costStr}</div>
      `;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `px-btn${hasEnough ? ' continue-btn' : ''}`;
      btn.style.width = '100%';
      btn.textContent = soldOut ? 'SOLD OUT' : 'TRADE';
      btn.disabled = !hasEnough;
      btn.style.opacity = hasEnough ? '1' : '0.5';
      btn.addEventListener('click', () => {
        if (!hasEnough) return;
        this.callbacks.onTravelerTrade(tr.id);
      });

      card.appendChild(top);
      card.appendChild(visual);
      card.appendChild(meta);
      card.appendChild(btn);
      this.travelerTradeList.appendChild(card);
    }
  }

  renderFishShop(
    counts: Partial<Record<ItemId, number>>,
    coins: number,
    rodLevel: number,
  ): void {
    this.fishShopCoins.textContent = `${coins} G`;
    this.fishShopList.innerHTML = '';

    let totalFishValue = 0;
    for (const fish of FISH_SPECIES) {
      const owned = counts[fish.itemId] ?? 0;
      totalFishValue += owned * fish.sellPrice;

      const card = document.createElement('div');
      card.className = 'recipe-item';
      card.style.padding = '6px 8px';
      const iconUrl = this.iconUrls[fish.itemId];

      card.innerHTML = `
        <div class="recipe-head">
          <span style="display:flex;align-items:center;gap:6px;">
            ${iconUrl ? `<img class="slot-icon" style="width:18px;height:18px;" src="${iconUrl}" alt="" />` : ''}
            ${fish.name}
          </span>
          <span style="color:#8c4814;font-size:10px;">${fish.sellPrice} G</span>
        </div>
        <div class="recipe-cost">Owned: ${owned}</div>
      `;

      const row = document.createElement('div');
      row.style.display = 'flex';
      row.style.gap = '6px';

      const btnOne = document.createElement('button');
      btnOne.type = 'button';
      btnOne.className = 'px-btn';
      btnOne.style.flex = '1';
      btnOne.style.minHeight = '28px';
      btnOne.style.fontSize = '9px';
      btnOne.textContent = 'SELL 1';
      btnOne.disabled = owned <= 0;
      btnOne.style.opacity = owned > 0 ? '1' : '0.45';
      btnOne.addEventListener('click', () => {
        if (owned > 0) this.callbacks.onSellFish(fish.itemId, false);
      });

      const btnAll = document.createElement('button');
      btnAll.type = 'button';
      btnAll.className = 'px-btn continue-btn';
      btnAll.style.flex = '1';
      btnAll.style.minHeight = '28px';
      btnAll.style.fontSize = '9px';
      btnAll.textContent = owned > 0 ? `ALL (+${owned * fish.sellPrice}G)` : 'ALL';
      btnAll.disabled = owned <= 0;
      btnAll.style.opacity = owned > 0 ? '1' : '0.45';
      btnAll.addEventListener('click', () => {
        if (owned > 0) this.callbacks.onSellFish(fish.itemId, true);
      });

      row.appendChild(btnOne);
      row.appendChild(btnAll);
      card.appendChild(row);
      this.fishShopList.appendChild(card);
    }

    this.btnSellAllFish.disabled = totalFishValue <= 0;
    this.btnSellAllFish.style.opacity = totalFishValue > 0 ? '1' : '0.45';
    this.btnSellAllFish.textContent = totalFishValue > 0 ? `SELL ALL (+${totalFishValue} G)` : 'NO FISH';

    // Scrollable Rod Upgrade panel showing all rod tiers
    this.fishShopRodBox.innerHTML = '';

    if (rodLevel >= FISHING_ROD_TIERS[FISHING_ROD_TIERS.length - 1].level) {
      const maxCard = document.createElement('div');
      maxCard.className = 'recipe-item';
      maxCard.style.borderColor = '#c97a26';
      maxCard.innerHTML = `
        <div style="font-size:10px;color:#8c4814;font-weight:700;text-align:center;">MAX LEVEL REACHED!</div>
        <div class="recipe-desc" style="text-align:center;">You own Robu's finest Master Fishing Rod!</div>
      `;
      this.fishShopRodBox.appendChild(maxCard);
    }

    for (const tier of FISHING_ROD_TIERS) {
      const isCurrent = tier.level === rodLevel;
      const isOwned = tier.level < rodLevel;
      const isNext = tier.level === rodLevel + 1;
      const isLocked = tier.level > rodLevel + 1;

      const card = document.createElement('div');
      card.className = `recipe-item${isLocked ? ' locked' : ''}`;
      if (isCurrent) {
        card.style.borderColor = '#468c44';
      } else if (isNext) {
        card.style.borderColor = '#c97a26';
      }

      const statusHtml = isCurrent
        ? `<span style="color:#2b6b28;">CURRENT: LV ${tier.level}</span>`
        : isOwned
          ? `<span style="color:#467344;">OWNED: LV ${tier.level}</span>`
          : isNext
            ? `<span style="color:#8c4814;">NEXT: LV ${tier.level}</span><span style="color:#8c4814;">${tier.cost} G</span>`
            : `<span style="color:#7a451c;">LV ${tier.level} (LOCKED)</span><span style="color:#7a451c;">${tier.cost} G</span>`;

      card.innerHTML = `
        <div class="recipe-head">${statusHtml}</div>
        <div style="font-size:11px;color:#4a2610;font-weight:700;">${tier.name}</div>
        <div class="recipe-desc">${tier.desc}</div>
      `;

      if (isNext) {
        const canBuy = coins >= tier.cost;
        const upBtn = document.createElement('button');
        upBtn.type = 'button';
        upBtn.className = 'px-btn primary';
        upBtn.style.width = '100%';
        upBtn.style.minHeight = '34px';
        upBtn.style.fontSize = '10px';
        upBtn.textContent = canBuy ? `UPGRADE (${tier.cost} G)` : `NEED ${tier.cost} G`;
        upBtn.disabled = !canBuy;
        upBtn.style.opacity = canBuy ? '1' : '0.5';
        upBtn.addEventListener('click', () => {
          if (canBuy) this.callbacks.onUpgradeRod();
        });
        card.appendChild(upBtn);
      }

      this.fishShopRodBox.appendChild(card);
    }
  }

  setFishingGreenZoneWidth(halfWidthPct: number): void {
    const left = Math.max(10, 50 - halfWidthPct);
    const width = Math.min(80, halfWidthPct * 2);
    this.fishingGreenZone.style.left = `${left}%`;
    this.fishingGreenZone.style.width = `${width}%`;
  }

  setFishingMinigameOpen(open: boolean): void {
    if (open) this.resetAnalog();
    this.overlayFishing.classList.toggle('visible', open);
    this.pixelAnalog.classList.toggle('fishing-minigame-hidden', open);
    this.rpgActionCluster.classList.toggle('fishing-minigame-hidden', open);
    if (!open) {
      this.btnFishLeft.classList.remove('pushed');
      this.btnFishRight.classList.remove('pushed');
    }
  }

  isFishingMinigameOpen(): boolean {
    return this.overlayFishing.classList.contains('visible');
  }

  flashFishingButton(dir: -1 | 1): void {
    const btn = dir < 0 ? this.btnFishLeft : this.btnFishRight;
    btn.classList.remove('pushed');
    // Force reflow so rapid clicks always replay the pushed animation
    void btn.offsetWidth;
    btn.classList.add('pushed');
    window.setTimeout(() => {
      btn.classList.remove('pushed');
    }, 110);
  }

  updateFishingMinigame(dotPos: number, progress: number, inGreen: boolean): void {
    const clampedDot = Math.max(4, Math.min(96, dotPos));
    const clampedProg = Math.max(0, Math.min(100, Math.round(progress)));
    this.fishingDot.style.left = `${clampedDot}%`;
    this.fishingGreenZone.classList.toggle('in-zone', inGreen);
    this.fishingProgressFill.style.width = `${clampedProg}%`;
    if (this.fishingProgressVal) {
      this.fishingProgressVal.textContent = `${clampedProg}%`;
    }
  }

  setLoadingOverlay(visible: boolean, title = 'LOADING...', sub = 'Preparing area tiles...'): void {
    if (visible) {
      this.resetAnalog();
      this.loadingTitle.textContent = title;
      this.loadingSub.textContent = sub;
      this.loadingBarFill.style.width = '25%';
      this.overlayLoading.classList.add('visible');
      window.requestAnimationFrame(() => {
        this.loadingBarFill.style.width = '92%';
      });
    } else {
      this.loadingBarFill.style.width = '100%';
      this.overlayLoading.classList.remove('visible');
    }
  }

  isAnyModalOpen(): boolean {
    return (
      this.isCraftOpen() ||
      this.isCookOpen() ||
      this.isInventoryOpen() ||
      this.isEmblemsOpen() ||
      this.isChestOpen() ||
      this.isBulletinOpen() ||
      this.isGravestoneOpen() ||
      this.isSettingsOpen() ||
      this.isCreditsOpen() ||
      this.isAdjustControlsOpen() ||
      this.isCaveOpen() ||
      this.isSignOpen() ||
      this.isArrowSignOpen() ||
      this.isFishShopOpen() ||
      this.isTravelerTradeOpen()
    );
  }

  setSleepingOverlay(visible: boolean): void {
    if (visible) {
      this.resetAnalog();
      if (this.sleepingCharImg && this.charIdleFrames.length > 0 && !this.sleepingCharImg.src) {
        this.sleepingCharImg.src = this.charIdleFrames[0];
      }
      this.overlaySleeping.classList.add('visible');
    } else {
      this.overlaySleeping.classList.remove('visible');
    }
  }

  showBackupStatus(msg: string, isError = false): void {
    if (!this.backupStatusMsg) return;
    this.backupStatusMsg.textContent = msg;
    this.backupStatusMsg.classList.toggle('error', isError);
    this.backupStatusMsg.classList.add('visible');
    if (this.backupStatusTimer !== null) {
      window.clearTimeout(this.backupStatusTimer);
    }
    this.backupStatusTimer = window.setTimeout(() => {
      this.backupStatusMsg?.classList.remove('visible');
      this.backupStatusTimer = null;
    }, 4500);
  }

  showBannerNotice(msg: string, durationMs = 2600): void {
    if (!msg) return;
    this.devToast.textContent = msg;
    this.devToast.classList.add('visible');
    if (this.devToastTimer !== null) {
      window.clearTimeout(this.devToastTimer);
    }
    this.devToastTimer = window.setTimeout(() => {
      this.devToast.classList.remove('visible');
      this.devToastTimer = null;
    }, durationMs);
  }

  setToastHandler(handler: (msg: string, durationMs: number) => void): void {
    this.toastHandler = handler;
  }

  showToast(msg: string, durationMs = 2800): void {
    if (!msg) return;
    if (this.toastHandler) {
      this.toastHandler(msg, durationMs);
    }
  }

  showDevToast(msg: string, durationMs = 2600): void {
    if (!msg) return;
    this.showBannerNotice(msg, durationMs);
  }

  updateHud(state: HudState): void {
    this.curHotbar = state.hotbar;
    const setText = (el: HTMLElement, key: string, text: string) => {
      if (this.hudCache[key] !== text) {
        this.hudCache[key] = text;
        el.textContent = text;
      }
    };
    const setClass = (el: HTMLElement, key: string, cls: string, active: boolean) => {
      if (this.hudCache[key] !== active) {
        this.hudCache[key] = active;
        el.classList.toggle(cls, active);
      }
    };
    const setBar = (bar: HTMLElement, val: HTMLElement, key: string, v: number, max = 100) => {
      const clamped = Math.max(0, Math.min(max, Math.round(v)));
      const pct = max > 0 ? Math.max(0, Math.min(100, Math.round((clamped / max) * 100))) : 0;
      const wStr = `${pct}%`;
      if (this.hudCache[`${key}_w`] !== wStr) {
        this.hudCache[`${key}_w`] = wStr;
        bar.style.width = wStr;
      }
      const vStr = max > 100 ? `${clamped}/${max}` : `${clamped}`;
      setText(val, `${key}_v`, vStr);
    };

    setBar(this.barHp, this.valHp, 'hp', state.hp, state.maxHp || 100);
    setBar(this.barHunger, this.valHunger, 'hunger', state.hunger, 100);
    setBar(this.barThirst, this.valThirst, 'thirst', state.thirst, 100);
    setBar(this.barLantern, this.valLantern, 'lantern', state.lantern, 100);

    setText(this.labelLevel, 'level', `LV ${state.level}`);
    const expPct = state.expNext > 0 ? Math.max(0, Math.min(100, Math.round((state.exp / state.expNext) * 100))) : 0;
    const expW = `${expPct}%`;
    if (this.hudCache.exp_w !== expW) {
      this.hudCache.exp_w = expW;
      this.barExp.style.width = expW;
    }
    setText(this.valExp, 'exp_v', `${state.exp}/${state.expNext}`);

    setText(this.hudDay, 'day', `DAY ${state.day}`);
    setClass(this.hudDayCard, 'day_card_clickable', 'dev-time-clickable', state.timeSpeedEnabled);
    setClass(this.hudTimeSpeedBadge, 'time_speed_badge', 'active', state.timeSpeedEnabled && state.timeSpeedActive);
    const dayCardTitle = state.timeSpeedEnabled ? 'Click to toggle 3x Time Speed' : '';
    if (this.hudCache.day_card_title !== dayCardTitle) {
      this.hudCache.day_card_title = dayCardTitle;
      if (dayCardTitle) {
        this.hudDayCard.title = dayCardTitle;
      } else {
        this.hudDayCard.removeAttribute('title');
      }
    }
    const buffTags: string[] = [];
    if (state.coolingSec > 0) buffTags.push(`COOL ${Math.ceil(state.coolingSec)}s`);
    if (state.regenSec && state.regenSec > 0) buffTags.push(`REGEN ${Math.ceil(state.regenSec)}s`);
    if (state.stormWarmthSec && state.stormWarmthSec > 0) buffTags.push(`WARM ${Math.ceil(state.stormWarmthSec)}s`);
    setText(this.hudPhase, 'phase', buffTags.length > 0 ? `${state.phase} (${buffTags.join(' • ')})` : state.phase);
    setText(this.hudScore, 'score', `SCORE ${state.score}`);
    setText(this.hudCoins, 'coins', `${state.coins} G`);
    setClass(this.hudBookDot, 'book_dot', 'active', state.hasRegisterableItems);

    const isInterior = state.zone === 'house' || state.zone === 'fishing_hut';
    const regionStr =
      state.zone === 'house'
        ? 'COZY HOUSE: INTERIOR'
        : state.zone === 'fishing_hut'
          ? 'FISHING HUT: ANGLER SHOP'
          : `GRID ${state.regionIndex}/36: ${state.regionName.toUpperCase()}`;
    setText(this.hudRegion, 'region', regionStr);

    setClass(this.badgeTorch, 'badge_torch', 'active', state.torchAttached);
    setClass(this.badgeDev, 'badge_dev', 'active', state.devActive);
    if (this.hudCache.lamp_en !== state.hasLampOnHotbar) {
      this.hudCache.lamp_en = state.hasLampOnHotbar;
      this.btnRpgLamp.disabled = !state.hasLampOnHotbar;
      this.btnRpgLamp.classList.toggle('rpg-disabled', !state.hasLampOnHotbar);
      this.btnRpgLamp.title = state.hasLampOnHotbar
        ? 'Lantern Pulse (Q)'
        : 'Place Spirit Lantern on your Hotbar to use Lamp';
    }
    const rotateSig = `${state.holdingFence ? 1 : 0}:${state.fenceOrientation}`;
    if (this.hudCache.rotate_sig !== rotateSig) {
      this.hudCache.rotate_sig = rotateSig;
      this.btnRpgRotate.classList.toggle('hidden', !state.holdingFence);
      this.btnRpgRotate.classList.toggle('fence-vertical', state.fenceOrientation === 'v');
      this.btnRpgRotate.title =
        state.fenceOrientation === 'v'
          ? 'Rotate Fence: Vertical → Horizontal (R)'
          : 'Rotate Fence: Horizontal → Vertical (R)';
    }
    setClass(this.bannerHeatwave, 'b_heat', 'active', state.heatwave && !isInterior);
    setClass(this.bannerFallWinds, 'b_fall', 'active', state.fallWinds && !state.heatwave && !isInterior);
    setClass(this.bannerNight, 'b_night', 'active', state.isNight && !isInterior);
    setText(this.contextHint, 'ctx_hint', state.contextHint);

    // Dynamic Primary Attack / Strike / Plow / Plant / Harvest / Water / Fish button
    if (state.primaryActionMode !== this.lastPrimaryMode) {
      this.lastPrimaryMode = state.primaryActionMode;
      const mode = state.primaryActionMode;
      this.labelRpgUse.textContent =
        mode === 'strike'
          ? 'STRIKE'
          : mode === 'plow'
            ? 'PLOW'
            : mode === 'plant'
              ? 'PLANT'
              : mode === 'harvest'
                ? 'HARVEST'
                : mode === 'water'
                  ? 'WATER'
                  : mode === 'fish'
                    ? 'FISH'
                    : 'ATTACK';
      this.btnRpgUse.classList.toggle('rpg-strike-mode', mode === 'strike');
      const icon =
        mode === 'strike'
          ? this.primaryActionIcons.fish || this.primaryActionIcons.attack
          : this.primaryActionIcons[mode] || this.primaryActionIcons.attack;
      if (icon) {
        this.imgRpgUse.src = icon;
      }
      this.btnRpgUse.title =
        mode === 'strike'
          ? 'Strike the hooked fish! (Space)'
          : mode === 'plow'
            ? 'Plow Farm Soil (Space)'
            : mode === 'plant'
              ? 'Plant Seed (Space)'
              : mode === 'harvest'
                ? 'Harvest Mature Crop (Space)'
                : mode === 'water'
                  ? 'Water Farm Plot (Space)'
                  : mode === 'fish'
                    ? 'Cast / Reel Fishing Rod (Space)'
                    : 'Attack / Use Tool (Space)';
    }

    // Dynamic Eat / Use / Open / Close / Trade / Enter / Exit secondary button (uses pixel-art Hand icon for all modes!)
    if (state.secondaryActionMode !== this.lastSecondaryMode) {
      this.lastSecondaryMode = state.secondaryActionMode;
      const isExit = state.secondaryActionMode === 'exit';
      const isEnter = state.secondaryActionMode === 'enter';
      const isTrade = state.secondaryActionMode === 'trade';
      const isOpen = state.secondaryActionMode === 'open';
      const isClose = state.secondaryActionMode === 'close';
      const isUse = state.secondaryActionMode === 'use';
      const isInteract = isExit || isEnter || isTrade || isOpen || isClose || isUse;
      this.labelRpgAct.textContent = isExit
        ? 'EXIT'
        : isEnter
          ? 'ENTER'
          : isTrade
            ? 'TRADE'
            : isOpen
              ? 'OPEN'
              : isClose
                ? 'CLOSE'
                : isUse
                  ? 'USE'
                  : 'EAT';
      this.btnRpgAct.classList.toggle('rpg-use-mode', isInteract);
      if (this.handIconUrl) {
        this.imgRpgAct.src = this.handIconUrl;
      }
      this.btnRpgAct.title = isExit
        ? 'Exit Boat / Building (F)'
        : isEnter
          ? 'Enter Building (F)'
          : isTrade
            ? 'Trade with Kai (F)'
            : isOpen
              ? 'Open Chest / Fence Gate (F)'
              : isClose
                ? 'Close Fence Gate (F)'
                : isUse
                  ? 'Use / Place / Interact (F)'
                  : 'Eat / Drink Held Food (F)';
    }

    const sel = state.hotbar[state.selectedIndex];
    let slotTagStr = 'Empty Slot';
    if (sel) {
      const def = ITEMS[sel.itemId];
      const raritySuffix =
        def.rarity === 'rare' || def.rarity === 'super_rare' || def.rarity === 'ultra_rare'
          ? ` [${RARITY_LABELS[def.rarity].toUpperCase()}]`
          : '';
      if (sel.itemId === 'magic_wand' && sel.maxDurability) {
        const dur = Math.max(0, Math.round(sel.durability ?? 0));
        slotTagStr =
          dur <= 0
            ? `${def.name} (BROKEN) — Craft a Magic Wand Repair Box on a Workbench!`
            : `${def.name} (${dur}/${sel.maxDurability}) — ${def.description}`;
      } else {
        slotTagStr = `${def.name}${raritySuffix}${sel.count > 1 ? ` x${sel.count}` : ''} — ${def.description}`;
      }
    }
    setText(this.slotNameTag, 'slot_tag', slotTagStr);

    const sig =
      `${state.selectedIndex}|` +
      state.hotbar
        .map((s) => (s ? `${s.itemId}:${s.count}:${s.durability ?? ''}` : '_'))
        .join(',');
    if (sig !== this.lastHotbarSig) {
      this.lastHotbarSig = sig;
      this.renderHotbar(state.hotbar, state.selectedIndex);
    }
  }

  setHotbarHidden(hidden: boolean): void {
    this.hotbarHidden = hidden;
    this.hudBottomBar.classList.toggle('hotbar-hidden', hidden);
    this.btnExpandHotbar.classList.toggle('hidden', !hidden);
  }

  isHotbarHidden(): boolean {
    return this.hotbarHidden;
  }

  toggleHotbarHidden(): void {
    this.setHotbarHidden(!this.hotbarHidden);
  }

  private renderHotbar(hotbar: Array<InventorySlot | null>, selectedIndex: number): void {
    this.hotbarEl.innerHTML = '';
    for (let i = 0; i < hotbar.length; i++) {
      const slot = hotbar[i];
      const div = this.createSlotElement('hotbar', i, slot, {
        selected: i === selectedIndex,
        keyHint: `${i + 1}`,
      });
      this.hotbarEl.appendChild(div);
    }

    // 9th slot: Hide Hotbar toggle button
    const hideBtn = document.createElement('button');
    hideBtn.type = 'button';
    hideBtn.id = 'btn-hide-hotbar';
    hideBtn.className = 'item-slot hotbar-hide-btn';
    hideBtn.title = 'Hide Hotbar (9)';
    hideBtn.setAttribute('aria-label', 'Hide Hotbar');
    hideBtn.innerHTML = `
      <span class="slot-key">9</span>
      <svg viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">
        <path d="M2 4h2v1h1v1h2V5h1V4h2v2H9v1H8v1H7v1H5V8H4V7H3V6H2V4z" fill="#4a2610"/>
        <path d="M3 5h1v1h1v1h2V6h1V5h1v1H8v1H7v1H5V7H4V6H3V5z" fill="#8c4814"/>
      </svg>
      <span class="hotbar-hide-label">HIDE</span>
    `;
    hideBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      sound.play('ui', 0.92, 0.45);
      this.setHotbarHidden(true);
    });
    this.hotbarEl.appendChild(hideBtn);
  }

  renderInventoryAndEquip(
    inventory: Array<InventorySlot | null>,
    equipment: EquipmentState,
    torchAttached: boolean,
    level = 1,
    exp = 0,
    expNext = 20,
  ): void {
    this.curInventory = inventory;
    this.curEquip = equipment;
    this.lastInvTorchAttached = torchAttached;
    this.lastInvLevel = level;
    this.lastInvExp = exp;
    this.lastInvExpNext = expNext;

    const hasPack = equipment.extra?.itemId === 'backpack';
    this.invCapBadge.textContent = hasPack
      ? `${inventory.length} SLOTS (BACKPACK)`
      : `${inventory.length} SLOTS`;
    this.invTorchPill.textContent = torchAttached ? 'TORCH ATTACHED' : 'NO TORCH';
    this.invTorchPill.classList.toggle('lit', torchAttached);
    this.charLevelBadge.textContent = `LV ${level} • EXP ${exp}/${expNext}`;

    const pageSize = 24;
    const totalPages = Math.max(1, Math.ceil(inventory.length / pageSize));
    if (this.invPage >= totalPages) this.invPage = totalPages - 1;
    if (this.invPage < 0) this.invPage = 0;

    const startIdx = this.invPage * pageSize;
    const endIdx = Math.min(inventory.length, startIdx + pageSize);

    this.invGridEl.innerHTML = '';
    for (let i = startIdx; i < endIdx; i++) {
      this.invGridEl.appendChild(this.createSlotElement('inventory', i, inventory[i]));
    }

    const showPager = totalPages > 1;
    this.invPaginationBar.classList.toggle('visible', showPager);
    if (showPager) {
      this.invPageLabel.textContent = `PAGE ${this.invPage + 1}/${totalPages}`;
      this.btnInvPrev.disabled = this.invPage <= 0;
      this.btnInvNext.disabled = this.invPage >= totalPages - 1;
    }

    const equipKeys: EquipSlot[] = ['head', 'body', 'bottom', 'shoes', 'extra'];
    for (const ek of equipKeys) {
      const el = document.getElementById(`equip-slot-${ek}`);
      if (!el) continue;
      el.innerHTML = '';
      this.populateSlotContent(el, equipment[ek]);
      this.attachSlotPointerHandlers(el, { container: 'equip', index: ek }, equipment[ek]);
    }

    const bonuses: string[] = [];
    if (equipment.head) bonuses.push('Heat Shield');
    if (equipment.body) bonuses.push('-35% Spirit Dmg');
    if (equipment.bottom) bonuses.push('+8% Speed');
    if (equipment.shoes) bonuses.push('+12% Speed');
    if (hasPack) bonuses.push('48 Bag Slots');
    if (torchAttached) bonuses.push('Auto Torchlight');
    this.charBonusList.textContent = bonuses.length > 0 ? bonuses.join(' • ') : 'NO EQUIPPED GEAR';
  }

  renderChestAndInventory(
    inventory: Array<InventorySlot | null>,
    chestSlots: Array<InventorySlot | null>,
    resetPage = false,
  ): void {
    this.curInventory = inventory;
    this.curChest = chestSlots;
    this.chestInvCap.textContent = `${inventory.length} SLOTS`;

    const isBigger = chestSlots.length > 18;
    this.chestTitleEl.textContent = isBigger ? 'BIGGER CHEST' : 'CHEST';
    this.chestCapBadge.textContent = `${chestSlots.length} SLOTS`;

    const invPageSize = 24;
    const invTotalPages = Math.max(1, Math.ceil(inventory.length / invPageSize));
    if (resetPage) this.chestInvPage = 0;
    if (this.chestInvPage >= invTotalPages) this.chestInvPage = invTotalPages - 1;
    if (this.chestInvPage < 0) this.chestInvPage = 0;

    const invStartIdx = this.chestInvPage * invPageSize;
    const invEndIdx = Math.min(inventory.length, invStartIdx + invPageSize);

    this.chestInvGridEl.innerHTML = '';
    for (let i = invStartIdx; i < invEndIdx; i++) {
      this.chestInvGridEl.appendChild(this.createSlotElement('inventory', i, inventory[i]));
    }

    const showInvPager = invTotalPages > 1;
    this.chestInvPaginationBar.classList.toggle('visible', showInvPager);
    if (showInvPager) {
      this.chestInvPageLabel.textContent = `PAGE ${this.chestInvPage + 1}/${invTotalPages}`;
      this.btnChestInvPrev.disabled = this.chestInvPage <= 0;
      this.btnChestInvNext.disabled = this.chestInvPage >= invTotalPages - 1;
    }

    const pageSize = isBigger ? 24 : 18;
    const totalPages = Math.max(1, Math.ceil(chestSlots.length / pageSize));
    if (resetPage) this.chestPage = 0;
    if (this.chestPage >= totalPages) this.chestPage = totalPages - 1;
    if (this.chestPage < 0) this.chestPage = 0;

    const startIdx = this.chestPage * pageSize;
    const endIdx = Math.min(chestSlots.length, startIdx + pageSize);

    this.chestGridEl.innerHTML = '';
    for (let i = startIdx; i < endIdx; i++) {
      this.chestGridEl.appendChild(this.createSlotElement('chest', i, chestSlots[i]));
    }

    const showPager = totalPages > 1;
    this.chestPaginationBar.classList.toggle('visible', showPager);
    if (showPager) {
      this.chestPageLabel.textContent = `PAGE ${this.chestPage + 1}/${totalPages}`;
      this.btnChestPrev.disabled = this.chestPage <= 0;
      this.btnChestNext.disabled = this.chestPage >= totalPages - 1;
    }
  }

  renderGravestone(graveSlots: Array<InventorySlot | null>): void {
    this.curGravestone = graveSlots;
    const itemCount = graveSlots.filter((s) => s !== null).length;
    this.graveCountBadge.textContent = `${itemCount} ${itemCount === 1 ? 'ITEM' : 'ITEMS'}`;

    this.graveGridEl.innerHTML = '';
    for (let i = 0; i < graveSlots.length; i++) {
      this.graveGridEl.appendChild(this.createSlotElement('gravestone', i, graveSlots[i]));
    }
  }

  private createSlotElement(
    container: SlotContainer,
    index: number,
    slot: InventorySlot | null,
    opts?: { selected?: boolean; keyHint?: string },
  ): HTMLDivElement {
    const div = document.createElement('div');
    div.className = `item-slot${opts?.selected ? ' selected' : ''}`;
    div.dataset.container = container;
    div.dataset.slot = `${index}`;

    if (opts?.keyHint) {
      const keySpan = document.createElement('span');
      keySpan.className = 'slot-key';
      keySpan.textContent = opts.keyHint;
      div.appendChild(keySpan);
    }

    this.populateSlotContent(div, slot);
    this.attachSlotPointerHandlers(div, { container, index }, slot);
    return div;
  }

  private populateSlotContent(el: HTMLElement, slot: InventorySlot | null): void {
    if (!slot) return;
    const def = ITEMS[slot.itemId];
    const isBrokenWand =
      slot.itemId === 'magic_wand' &&
      slot.maxDurability !== undefined &&
      (slot.durability ?? 0) <= 0;
    el.classList.toggle('slot-broken', isBrokenWand);

    const iconUrl = isBrokenWand && this.brokenWandUrl ? this.brokenWandUrl : this.iconUrls[slot.itemId];
    if (iconUrl) {
      const img = document.createElement('img');
      img.className = 'slot-icon';
      img.src = iconUrl;
      img.alt = def.name;
      el.appendChild(img);
    }
    if (slot.itemId === 'magic_wand' && slot.maxDurability) {
      const dur = Math.max(0, slot.durability ?? 0);
      const pct = Math.max(0, Math.min(100, (dur / slot.maxDurability) * 100));
      if (isBrokenWand) {
        const tag = document.createElement('span');
        tag.className = 'slot-broken-tag';
        tag.textContent = 'BRK';
        el.appendChild(tag);
      } else {
        const bar = document.createElement('div');
        bar.className = 'slot-durability-bar';
        const fill = document.createElement('div');
        fill.className = 'slot-durability-fill';
        fill.style.width = `${pct}%`;
        fill.style.background = pct > 50 ? '#6bc46d' : pct > 20 ? '#f5c352' : '#e05b5b';
        bar.appendChild(fill);
        el.appendChild(bar);
      }
      el.title = isBrokenWand
        ? `${def.name} (BROKEN) — Repair with Magic Wand Repair Box`
        : `${def.name} (${dur}/${slot.maxDurability}) — ${def.description}`;
      return;
    }
    if (slot.itemId === 'backpack' && slot.torchAttached) {
      const badge = document.createElement('span');
      badge.className = 'slot-torch-badge';
      const tUrl = this.iconUrls.torch;
      if (tUrl) {
        const tImg = document.createElement('img');
        tImg.src = tUrl;
        tImg.alt = 'Torch';
        badge.appendChild(tImg);
      }
      el.appendChild(badge);
    }
    if (def.category !== 'tool' && def.category !== 'equipment') {
      const cnt = document.createElement('span');
      cnt.className = 'slot-count';
      cnt.textContent = `${slot.count}`;
      el.appendChild(cnt);
    }
    const rarityTag = def.rarity === 'rare' || def.rarity === 'super_rare' || def.rarity === 'ultra_rare'
      ? ` [${RARITY_LABELS[def.rarity]}]`
      : '';
    const torchTag = slot.itemId === 'backpack' && slot.torchAttached ? ' (Torch Attached)' : '';
    el.title = `${def.name}${torchTag}${rarityTag}${slot.count > 1 ? ` x${slot.count}` : ''} — ${def.description}`;
  }

  private getSlotData(ref: SlotRef): InventorySlot | null {
    if (ref.container === 'hotbar') return this.curHotbar[ref.index as number] ?? null;
    if (ref.container === 'inventory') return this.curInventory[ref.index as number] ?? null;
    if (ref.container === 'chest') return this.curChest[ref.index as number] ?? null;
    if (ref.container === 'gravestone') return this.curGravestone[ref.index as number] ?? null;
    if (ref.container === 'equip') return this.curEquip[ref.index as EquipSlot] ?? null;
    return null;
  }

  private showInventoryItemTooltip(el: HTMLElement, slot: InventorySlot | null): void {
    if (!slot) {
      this.hideInventoryItemTooltip();
      return;
    }
    const def = ITEMS[slot.itemId];
    if (!def) return;
    const torchSuffix = slot.itemId === 'backpack' && slot.torchAttached ? ' (Torch)' : '';
    this.invItemTooltip.textContent = `${def.name}${torchSuffix}`;
    this.invItemTooltip.classList.add('visible');

    const rect = el.getBoundingClientRect();
    const tw = this.invItemTooltip.offsetWidth;
    const th = this.invItemTooltip.offsetHeight;
    const margin = 6;
    const left = Math.round(
      Math.max(margin, Math.min(window.innerWidth - tw - margin, rect.left + rect.width / 2 - tw / 2)),
    );
    const top = Math.round(Math.max(margin, rect.top - th - 6));
    this.invItemTooltip.style.left = `${left}px`;
    this.invItemTooltip.style.top = `${top}px`;

    if (this.invItemTooltipTimer !== null) {
      window.clearTimeout(this.invItemTooltipTimer);
    }
    this.invItemTooltipTimer = window.setTimeout(() => {
      this.hideInventoryItemTooltip();
    }, 5000);
  }

  hideInventoryItemTooltip(): void {
    if (this.invItemTooltipTimer !== null) {
      window.clearTimeout(this.invItemTooltipTimer);
      this.invItemTooltipTimer = null;
    }
    this.invItemTooltip.classList.remove('visible');
  }

  private attachSlotPointerHandlers(
    el: HTMLElement,
    ref: SlotRef,
    slot: InventorySlot | null,
  ): void {
    const isBagModalSlot =
      ref.container === 'inventory' ||
      ref.container === 'equip' ||
      ref.container === 'chest' ||
      ref.container === 'gravestone';

    if (isBagModalSlot) {
      el.onpointerenter = (e: PointerEvent) => {
        if (e.pointerType === 'mouse' && slot && !this.dragging) {
          this.showInventoryItemTooltip(el, slot);
        }
      };
    }

    el.onpointerdown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;

      // In gameplay without Inventory/Chest/Gravestone open, tapping hotbar selects that slot immediately
      if (
        ref.container === 'hotbar' &&
        !this.isInventoryOpen() &&
        !this.isChestOpen() &&
        !this.isGravestoneOpen()
      ) {
        sound.play('ui', 1.05, 0.35);
        this.callbacks.onSelectSlot(ref.index as number);
        return;
      }

      if (isBagModalSlot && slot) {
        this.showInventoryItemTooltip(el, slot);
      } else if (isBagModalSlot) {
        this.hideInventoryItemTooltip();
      }

      if (!slot) return;
      e.preventDefault();

      this.dragSource = ref;
      this.dragStartX = e.clientX;
      this.dragStartY = e.clientY;
      this.dragging = false;
      this.longPressTriggered = false;

      // Long-press (~450ms) opens - / + quantity picker if item count > 1 (or in Chest/Inventory)
      this.clearLongPress();
      if (this.isChestOpen() || this.isInventoryOpen()) {
        this.longPressTimer = window.setTimeout(() => {
          if (!this.dragging && this.dragSource) {
            this.longPressTriggered = true;
            this.dragSource = null;
            this.hideInventoryItemTooltip();
            this.openQtyPopover(ref, slot);
          }
        }, 450);
      }
    };
  }

  private clearLongPress(): void {
    if (this.longPressTimer !== null) {
      window.clearTimeout(this.longPressTimer);
      this.longPressTimer = null;
    }
  }

  private bindGlobalPointerDrag(): void {
    window.addEventListener('pointermove', (e: PointerEvent) => {
      if (!this.dragSource) return;
      const dist = Math.hypot(e.clientX - this.dragStartX, e.clientY - this.dragStartY);
      if (!this.dragging && dist > 8) {
        this.dragging = true;
        this.clearLongPress();
        this.hideInventoryItemTooltip();
        const data = this.getSlotData(this.dragSource);
        if (data) {
          this.dragGhostImg.src = this.iconUrls[data.itemId] ?? '';
          this.dragGhostCount.textContent = data.count > 1 ? `${data.count}` : '';
          this.dragGhost.style.display = 'flex';
        }
      }
      if (this.dragging) {
        this.dragGhost.style.left = `${e.clientX}px`;
        this.dragGhost.style.top = `${e.clientY}px`;
        this.highlightDropTarget(e.clientX, e.clientY);
      }
    });

    window.addEventListener('pointerup', (e: PointerEvent) => {
      this.clearLongPress();
      if (!this.dragSource) return;
      const src = this.dragSource;
      this.dragSource = null;

      if (this.dragging) {
        this.dragging = false;
        this.dragGhost.style.display = 'none';
        this.clearDropHighlights();
        const target = this.findSlotAtPoint(e.clientX, e.clientY);
        if (target && !(target.container === src.container && target.index === src.index)) {
          this.callbacks.onMoveItem(src, target);
        }
        return;
      }

      if (this.longPressTriggered) {
        this.longPressTriggered = false;
        return;
      }

      // Single tap selects hotbar slot; Double-tap quick-transfers!
      if (src.container === 'hotbar') {
        this.callbacks.onSelectSlot(src.index as number);
      }
      const now = performance.now();
      const tapKey = `${src.container}:${src.index}`;
      if (tapKey === this.lastTapKey && now - this.lastTapTime < 360) {
        this.lastTapKey = '';
        this.lastTapTime = 0;
        this.callbacks.onQuickTransfer(src);
      } else {
        this.lastTapKey = tapKey;
        this.lastTapTime = now;
      }
    });
  }

  private findSlotAtPoint(x: number, y: number): SlotRef | null {
    const el = document.elementFromPoint(x, y)?.closest<HTMLElement>('.item-slot');
    if (!el || !el.dataset.container || el.dataset.slot === undefined) return null;
    const container = el.dataset.container as SlotContainer;
    const rawSlot = el.dataset.slot;
    const index: number | EquipSlot =
      container === 'equip' ? (rawSlot as EquipSlot) : Number(rawSlot);
    return { container, index };
  }

  private clearDropHighlights(): void {
    document.querySelectorAll('.item-slot.drag-over').forEach((n) => n.classList.remove('drag-over'));
  }

  private highlightDropTarget(x: number, y: number): void {
    this.clearDropHighlights();
    const el = document.elementFromPoint(x, y)?.closest<HTMLElement>('.item-slot');
    if (el) el.classList.add('drag-over');
  }

  private openQtyPopover(ref: SlotRef, slot: InventorySlot): void {
    this.qtySource = ref;
    this.qtyMax = slot.count;
    this.qtyCurrent = Math.max(1, Math.ceil(slot.count / 2));
    const destLabel = ref.container === 'chest' ? 'TO INVENTORY' : this.isChestOpen() ? 'TO CHEST' : 'MOVE';
    this.qtyTitle.textContent = `${ITEMS[slot.itemId].name} (${destLabel})`;
    this.qtyIcon.src = this.iconUrls[slot.itemId] ?? '';
    this.qtyVal.textContent = `${this.qtyCurrent}`;
    this.qtyPopover.classList.add('visible');
    sound.play('ui', 1.1, 0.4);
  }

  private closeQtyPopover(): void {
    this.qtySource = null;
    this.qtyPopover.classList.remove('visible');
  }

  getSelectedCraftRecipeId(): string | null {
    return this.selectedCraftRecipeId;
  }

  renderCrafting(
    counts: Partial<Record<ItemId, number>>,
    station: CraftStation,
    freeCrafting = false,
    houseBuilt = false,
  ): void {
    const stationChanged = this.lastCraftStation !== station;
    this.lastCraftStation = station;
    this.lastCraftCounts = { ...counts };
    this.lastCraftFree = freeCrafting;
    this.lastCraftHouseBuilt = houseBuilt;

    if (station === 'workbench') {
      this.craftModalTitle.textContent = 'WORKBENCH';
      this.craftBenchStatus.textContent = freeCrafting
        ? 'FREE CRAFTING (DEV) — Tap an item to craft!'
        : 'Select an item from the grid to craft.';
    } else if (station === 'carpenter') {
      this.craftModalTitle.textContent = 'CARPENTER BENCH';
      this.craftBenchStatus.textContent = freeCrafting
        ? 'FREE CRAFTING (DEV) — Tap an item to craft!'
        : 'Select a wooden recipe from the grid.';
    } else {
      this.craftModalTitle.textContent = 'HAND CRAFTING';
      this.craftBenchStatus.textContent = freeCrafting
        ? 'FREE CRAFTING (DEV) — Tap an item to craft!'
        : 'Select a starter item or seed to craft.';
    }

    const filteredRecipes = RECIPES.filter((rec) => {
      if (station === 'hand') return rec.station === 'hand';
      if (station === 'carpenter') return rec.station === 'carpenter';
      return rec.station === 'carpenter' || rec.station === 'workbench';
    });

    if (
      stationChanged ||
      !this.selectedCraftRecipeId ||
      !filteredRecipes.some((r) => r.id === this.selectedCraftRecipeId)
    ) {
      this.selectedCraftRecipeId = filteredRecipes[0]?.id ?? null;
    }

    this.recipeListEl.innerHTML = '';
    for (const rec of filteredRecipes) {
      const isAlreadyBuiltHouse = rec.result === 'house' && houseBuilt;
      const hasMats = Object.entries(rec.cost).every(
        ([k, req]) => (counts[k as ItemId] ?? 0) >= (req ?? 0),
      );
      const canAfford = !isAlreadyBuiltHouse && (freeCrafting || hasMats);
      const isSelected = rec.id === this.selectedCraftRecipeId;

      const slotBtn = document.createElement('button');
      slotBtn.type = 'button';
      slotBtn.className = `craft-grid-slot${isSelected ? ' selected' : ''}${
        isAlreadyBuiltHouse ? ' done' : canAfford ? ' craftable' : ' unavailable'
      }`;
      slotBtn.dataset.recipeId = rec.id;
      slotBtn.title = ITEMS[rec.result].name;

      const iconUrl = this.iconUrls[rec.result];
      if (iconUrl) {
        const img = document.createElement('img');
        img.src = iconUrl;
        img.alt = ITEMS[rec.result].name;
        slotBtn.appendChild(img);
      }
      if (rec.amount > 1) {
        const qty = document.createElement('span');
        qty.className = 'craft-slot-qty';
        qty.textContent = `x${rec.amount}`;
        slotBtn.appendChild(qty);
      }

      slotBtn.addEventListener('click', () => {
        sound.play('ui', 1.05, 0.3);
        this.selectedCraftRecipeId = rec.id;
        this.renderCrafting(
          this.lastCraftCounts,
          station,
          this.lastCraftFree,
          this.lastCraftHouseBuilt,
        );
      });
      this.recipeListEl.appendChild(slotBtn);
    }

    const activeRec =
      filteredRecipes.find((r) => r.id === this.selectedCraftRecipeId) ?? filteredRecipes[0];
    if (!activeRec) return;

    const item = ITEMS[activeRec.result];
    const isAlreadyBuiltHouse = activeRec.result === 'house' && houseBuilt;
    const hasMats = Object.entries(activeRec.cost).every(
      ([k, req]) => (counts[k as ItemId] ?? 0) >= (req ?? 0),
    );
    const canAfford = !isAlreadyBuiltHouse && (freeCrafting || hasMats);

    this.craftDetailIcon.src = this.iconUrls[activeRec.result] ?? '';
    this.craftDetailName.textContent = `${item.name}${activeRec.amount > 1 ? ` x${activeRec.amount}` : ''}`;
    this.craftDetailDesc.textContent = activeRec.desc;

    this.craftDetailCosts.innerHTML = '';
    if (isAlreadyBuiltHouse) {
      const chip = document.createElement('span');
      chip.className = 'craft-cost-chip';
      chip.textContent = 'REPAIRED WEST OF FARM';
      this.craftDetailCosts.appendChild(chip);
    } else if (freeCrafting) {
      const chip = document.createElement('span');
      chip.className = 'craft-cost-chip';
      chip.textContent = 'FREE (DEV MODE)';
      this.craftDetailCosts.appendChild(chip);
    } else {
      for (const [k, req] of Object.entries(activeRec.cost)) {
        const matId = k as ItemId;
        const need = req ?? 0;
        const have = counts[matId] ?? 0;
        const chip = document.createElement('span');
        chip.className = `craft-cost-chip${have < need ? ' missing' : ''}`;
        const matIcon = this.iconUrls[matId];
        if (matIcon) {
          const img = document.createElement('img');
          img.src = matIcon;
          img.alt = ITEMS[matId].name;
          chip.appendChild(img);
        }
        const txt = document.createElement('span');
        txt.textContent = `${have}/${need}`;
        chip.title = `${ITEMS[matId].name} (${have}/${need})`;
        chip.appendChild(txt);
        this.craftDetailCosts.appendChild(chip);
      }
    }

    this.btnCraftSelected.textContent = isAlreadyBuiltHouse
      ? 'REPAIRED'
      : freeCrafting
        ? activeRec.result === 'house'
          ? 'FREE REPAIR'
          : 'FREE CRAFT'
        : canAfford
          ? activeRec.result === 'house'
            ? 'REPAIR HOUSE'
            : 'CRAFT'
          : 'NEED MATS';
    this.btnCraftSelected.disabled = !canAfford;
    this.btnCraftSelected.style.opacity = canAfford ? '1' : '0.5';
    this.btnCraftSelected.onclick = () => {
      if (canAfford) {
        this.callbacks.onCraftRecipe(activeRec.id);
      }
    };
    requestAnimationFrame(() => this.syncCraftHandCursor());
  }

  private syncCraftHandCursor(): void {
    const hand = this.craftHandCursor;
    if (!hand) return;
    if (!this.overlayCraft.classList.contains('visible')) {
      hand.classList.remove('visible');
      return;
    }
    const sel = this.recipeListEl.querySelector<HTMLElement>('.craft-grid-slot.selected');
    const panel = this.craftSlotsPanel;
    if (!sel || !panel) {
      hand.classList.remove('visible');
      return;
    }
    const sr = sel.getBoundingClientRect();
    const pr = panel.getBoundingClientRect();
    if (sr.width <= 0 || sr.height <= 0 || sr.bottom <= pr.top + 8 || sr.top >= pr.bottom - 8) {
      hand.classList.remove('visible');
      return;
    }
    hand.style.left = `${Math.round(sr.left + sr.width * 0.5)}px`;
    hand.style.top = `${Math.round(sr.bottom - 11)}px`;
    hand.classList.add('visible');
  }

  renderCooking(
    counts: Partial<Record<ItemId, number>>,
    hasPan: boolean,
    freeCrafting = false,
  ): void {
    const panReady = hasPan || freeCrafting;
    if (freeCrafting) {
      this.cookPanStatus.textContent =
        'FREE CRAFTING (DEV MODE) — Cook any meal for free!';
      this.cookPanStatus.style.color = '#5b2875';
    } else if (hasPan) {
      this.cookPanStatus.textContent =
        'Wooden Pan ready! Cook hearty meals over the Campfire for bonus Food & HP.';
      this.cookPanStatus.style.color = '#2b6b28';
    } else {
      this.cookPanStatus.textContent =
        'You need a Wooden Pan to cook! Craft a Pan (3 Wood) at a Carpenter Bench.';
      this.cookPanStatus.style.color = '#b84232';
    }

    this.cookRecipeListEl.innerHTML = '';
    for (const rec of COOKING_RECIPES) {
      const hasMats = Object.entries(rec.cost).every(
        ([k, req]) => (counts[k as ItemId] ?? 0) >= (req ?? 0),
      );
      const canCook = freeCrafting || (panReady && hasMats);

      const card = document.createElement('div');
      card.className = `recipe-item${!panReady ? ' locked' : ''}${!canCook ? ' unavailable' : ''}`;
      card.dataset.cookRecipeId = rec.id;

      const item = ITEMS[rec.result];
      const iconUrl = this.iconUrls[rec.result];
      const costText = freeCrafting
        ? 'FREE (DEV MODE)'
        : Object.entries(rec.cost)
            .map(([k, req]) => {
              const have = counts[k as ItemId] ?? 0;
              return `${ITEMS[k as ItemId].name} ${have}/${req}`;
            })
            .join(' • ');

      card.innerHTML = `
        <div class="recipe-head">
          <span style="display:flex;align-items:center;gap:6px;">
            ${iconUrl ? `<img class="slot-icon" style="width:20px;height:20px;" src="${iconUrl}" alt="" />` : ''}
            ${item.name}${rec.amount > 1 ? ` x${rec.amount}` : ''}
          </span>
          ${!panReady ? '<span style="color:#b84232;font-size:8px;">NEED PAN</span>' : ''}
        </div>
        <div class="recipe-desc">${rec.desc}</div>
        <div class="recipe-cost">${costText}</div>
      `;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'px-btn';
      btn.textContent = freeCrafting ? 'FREE COOK' : !panReady ? 'NEED PAN' : hasMats ? 'COOK' : 'NEED MATS';
      btn.disabled = !canCook;
      btn.style.opacity = canCook ? '1' : '0.5';
      btn.addEventListener('click', () => {
        if (canCook) {
          this.callbacks.onCookRecipe(rec.id);
        }
      });
      card.appendChild(btn);
      this.cookRecipeListEl.appendChild(card);
    }
  }

  updateTutorial(payload: TutorialUiPayload): void {
    if (!payload.active) {
      this.tutorialLayer.classList.remove('active');
      this.tutorialMovePad.classList.remove('visible');
      this.tutorialRing.classList.remove('visible');
      this.tutorialRing2.classList.remove('visible');
      this.tutorialHand.classList.remove('visible');
      this.lastTutorialSig = '';
      return;
    }

    this.tutorialLayer.classList.add('active');
    this.tutorialMovePad.classList.toggle('visible', Boolean(payload.showMovePad));
    if (payload.showMovePad) {
      this.syncTutorialMovePadPosition();
      const isTouch = window.matchMedia?.('(pointer: coarse)')?.matches;
      this.tutorialWasdHint.textContent = isTouch ? 'DRAG PAD' : 'WASD / ARROWS';
    }

    const iconSig = payload.icons.map((ic) => ic.itemId ?? ic.rawUrl ?? '').join(',');
    const stripSig = `${payload.label}|${payload.countText ?? ''}|${iconSig}`;
    if (stripSig !== this.lastTutorialSig) {
      this.lastTutorialSig = stripSig;
      this.tutorialLabel.textContent = payload.label;
      if (payload.countText) {
        this.tutorialCount.textContent = payload.countText;
        this.tutorialCount.classList.remove('hidden');
      } else {
        this.tutorialCount.classList.add('hidden');
      }
      this.tutorialIcons.innerHTML = '';
      payload.icons.forEach((ic, idx) => {
        if (idx > 0) {
          const sep = document.createElement('span');
          sep.className = 'tut-arrow-sep';
          sep.textContent = '→';
          this.tutorialIcons.appendChild(sep);
        }
        const url = ic.itemId ? this.iconUrls[ic.itemId] : ic.rawUrl;
        if (url) {
          const box = document.createElement('div');
          box.className = 'tut-icon-box';
          const img = document.createElement('img');
          img.src = url;
          img.alt = ic.itemId ? ITEMS[ic.itemId].name : '';
          box.appendChild(img);
          this.tutorialIcons.appendChild(box);
        }
      });
    }

    const placeRing = (ringEl: HTMLElement, selector?: string | null): DOMRect | null => {
      if (!selector) {
        ringEl.classList.remove('visible');
        return null;
      }
      const target = document.querySelector<HTMLElement>(selector);
      if (!target) {
        ringEl.classList.remove('visible');
        return null;
      }
      const rect = target.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) {
        ringEl.classList.remove('visible');
        return null;
      }
      const pad = 4;
      ringEl.style.left = `${rect.left - pad}px`;
      ringEl.style.top = `${rect.top - pad}px`;
      ringEl.style.width = `${rect.width + pad * 2}px`;
      ringEl.style.height = `${rect.height + pad * 2}px`;
      ringEl.classList.add('visible');
      return rect;
    };

    placeRing(this.tutorialRing, payload.highlightSelector);
    placeRing(this.tutorialRing2, payload.highlightSelector2);

    const handTarget = payload.handSelector
      ? document.querySelector<HTMLElement>(payload.handSelector)
      : null;
    if (handTarget) {
      const rect = handTarget.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const handX = Math.max(8, Math.min(window.innerWidth - 36, rect.left + rect.width * 0.5 - 15));
        const handY = Math.max(8, Math.min(window.innerHeight - 36, rect.top + rect.height * 0.68));
        this.tutorialHand.style.left = `${Math.round(handX)}px`;
        this.tutorialHand.style.top = `${Math.round(handY)}px`;
        this.tutorialHand.classList.add('visible');
      } else {
        this.tutorialHand.classList.remove('visible');
      }
    } else {
      this.tutorialHand.classList.remove('visible');
    }
  }
}
