import {
  CAVE_GEM_ORDER,
  EMPTY_INVENTORY,
  ENEMY_CONFIGS,
  GEMS,
  LEVELS_PER_REGION,
  MAX_CAVE_DEPTH,
  MAX_GEM_LEVEL,
  ORES,
  ORE_ORDER,
  SPACE_EXCLUSIVE_ORES,
  STARTER_ARMOR,
  STARTER_PICKAXE,
  STARTER_WEAPON,
  SURFACE_HEIGHT,
  SURFACE_WIDTH,
  TILE_SIZE,
  getBiomeForDepth,
  getBossKindForDepth,
  getLevelInRegion,
} from './data';
import {
  COTTAGE_DOOR_POS,
  COTTAGE_RETURN_POS,
  DEFAULT_STATION_POSITIONS,
  HOUSE_BED_RECT,
  HOUSE_BLUEPRINT_RECT,
  HOUSE_CHAIR_LEFT,
  HOUSE_CHAIR_RIGHT,
  HOUSE_EXIT_TILES,
  HOUSE_HEIGHT,
  HOUSE_SPAWN_TILE,
  HOUSE_TABLE_RECT,
  HOUSE_WIDTH,
  buildFurniture as buildFurnitureRule,
  canPlaceFurnitureAt,
  computeBossStatueBonuses,
  createSwingState,
  findNearestValidFurnitureTile,
  getBossKindsFromDepths,
  getEffectiveFurnitureSize,
  getFurnitureDef,
  getPoolConnections,
  getPoolContainingPoint,
  getPoolWaterRect,
  isFurnitureAllowedInZone,
  normalizeHouseState,
  placeFurniture as placeFurnitureRule,
  pumpSwing,
  removePlacedFurniture,
  stepSwingPhysics,
  unlockBlueprint as unlockBlueprintRule,
  type FurnitureId,
  type FurnitureRotation,
  type FurnitureZone,
  type PlacedFurniture,
  type StationKind,
  type StationPositions,
  type SwingState,
} from './houseLogic';
import {
  drawActiveSwingRider,
  drawGardenFurniture,
  drawPoolRipplesClipped,
  renderHouseInterior,
  type CampfireRoasterVisual,
  type PoolRipple,
} from './houseRender';
import {
  WAR_DEFEAT_BASE_QP_PENALTY,
  WAR_VICTORY_BASE_QP,
  advanceMissionProgress,
  applyWarOutcome,
  claimMissionReward,
  claimPassLevel,
  createGemFromPassReward,
  createInitialTribeState,
  ensureTribeMissionsFresh,
  getMatchingWeaponsForMission,
  getUnclaimedPassLevels,
  joinTribe,
  normalizeTribeState,
  type TribeId,
  type TribeMissionKind,
  type TribeState,
  type TribalPassReward,
  type WarResultSummary,
} from './tribeLogic';
import {
  getWarExitPortal,
  getWarSpawnPoint,
  isWarPointBlocked,
  renderWarMap,
  renderWarNpc,
  spawnWarBattle,
  type WarNpc,
} from './tribeWar';
import {
  addOwnedSkin,
  buyFuelFromShop,
  createDefaultFuelInventory,
  createInitialSkinsState,
  drawMajorSkinVfx,
  drawPlayerBackSkin,
  drawPlayerFrontSkins,
  equipSkinOnState,
  formatSeasonCountdown,
  getActiveSeason,
  getActiveVfxList,
  getFuelTierDef,
  getSkinDef,
  normalizeFuelInventory,
  normalizeSkinsState,
  redeemGachaCoins,
  rollSkinGachaOnce,
  unequipSkinSlotOnState,
  weaponTypeToSkinSlot,
  type FuelInventory,
  type FuelTier,
  type GachaExchangeMethod,
  type GachaPullResult,
  type SkinSlot,
  type SkinsState,
} from './seasonsAndSkins';
import { drawCustomToolSkin } from './skinArt';
import {
  MAX_EQUIPPED_RACES,
  RACE_ROLL_COST,
  RACES,
  computeRaceBonuses,
  getDuplicateRaceRefund,
  getEffectiveForgeUpgrades,
  normalizeRaceState,
  rollRace,
  toggleEquipRace,
  unlockAllRaces,
  type RaceDef,
  type RaceId,
} from './races';
import {
  CHAR_UPGRADES,
  computeCharUpgradeBonuses,
  createDefaultCharUpgrades,
  getCharUpgradeCost,
  getGemSellReward,
  normalizeCharUpgrades,
  type CharUpgradeLevels,
  type CharUpgradeStat,
} from './upgrades';
import {
  AMETHYST_ORB_MAX_HITS,
  AMETHYST_RING_RADIUS,
  CHIMNEY_PORTAL_RADIUS,
  CHIMNEY_WORLD_POS,
  SPACESHIP_ROOM_COLS,
  SPACESHIP_ROOM_ROWS,
  SPACESHIP_TOTAL_WAVES,
  SPACE_CHUNK_SIZE,
  SPACE_BOSS_POOL,
  SPACE_ENEMY_POOL,
  addAmethystOrbs,
  computeEquippedPowerLevel,
  canOpenSpacePortal,
  generateSpaceChunk,
  getAmethystMaxOrbs,
  getAmethystOrbWorldPos,
  getSpaceChunkKey,
  getSpaceDifficultyMult,
  hitAmethystOrb,
  isCosmicOrCelestial,
  isDuckBossDefeated,
  makeCelestialGear,
  rollCelestialOrbitDrop,
  rollSpaceGemLevel,
  rollSpaceGemType,
  stepOxygenDrain,
  type AmethystOrb,
  type AmethystShrapnel,
  type SpaceShipSpec,
} from './spaceLogic';
import {
  DEFAULT_FORGE_UPGRADES,
  FORTUNE_COOLDOWN,
  FORTUNE_DURATION,
  FURNACE_UNLOCK_DEPTH,
  GEM_SYSTEM_UNLOCK_DEPTH,
  MAX_SAVE_SLOTS,
  MAX_STATION_UPGRADE_LEVEL,
  NEIGHBOR_SPAWN_CHANCE_ON_RETURN,
  ONYX_PULL_DURATION,
  ONYX_PULL_RADIUS,
  ROLL_COOLDOWN,
  ROLL_DURATION,
  ROLL_IFRAMES,
  ROLL_SPEED,
  TOPAZ_CHAIN_MAX_TARGETS,
  WEAPON_ABILITY_COOLDOWN,
  WEAPON_TYPE_STATS,
  ZETA_ONYX_IMPLOSION_RADIUS,
  ZETA_ONYX_PULL_RADIUS,
  getAbilityCooldownForItem,
  applyCaveDefeat,
  applyCaveTreasureDefeat,
  applyEnemyDamageReduction,
  applyPlayerArmorReduction,
  applyUnderTieredMiningDropPenalty,
  bankSatchelToStash,
  canDescendCaveFloor,
  computeGravityClusterPoint,
  computeMiningHit,
  computeWeaponHit,
  consumeGearDurability,
  countLivingEnemies,
  deductCrucibleIngredients,
  deleteSaveSlot,
  doesAlloyMatchNeighborRequest,
  doesItemMatchNeighborRequest,
  equipWeaponPreservingGem,
  evolveGem,
  evolveWeaponInfusedGem,
  formatNeighborReward,
  fuseGemToWeapon,
  generateCaveFloor,
  generateNeighborRequest,
  getBossGemDropChance,
  getEnemyAbilityTimings,
  getEnemyDepthScaling,
  getGearDurability,
  getGearMaxDurability,
  getGemDisplayName,
  getGemElementalDamage,
  getMaxForgeSlots,
  getMonsterEssenceDrop,
  getWeaponType,
  canRedeemCodesForName,
  isFurnaceUnlocked,
  isGemSystemUnlocked,
  makeCosmicGear,
  redeemSecretCode,
  renameSaveSlot,
  rollOrbitMeteorDrop,
  rollPickaxeOreDropAmount,
  selectLightningChainTargets,
  sellGearFromBackpack,
  sellOreFromStash,
  smeltAlloy,
  upgradeGem,
  upgradeStation,
  upgradeWeaponInfusedGem,
  upsertSaveSlot,
  type RedeemCodeResult,
  type StoredSaveSlot,
} from './logic';
import { GAMEPLAY_CHEAT_CODES, lerpPvpValue } from './pvpLogic';
import {
  applyTradeDelta,
  canEnterSpaceInCoop,
  getAverageTeamLuck,
  getCoopMonsterHpMult,
  type CoopForgeEvent,
  type CoopForgeEventKind,
  type CoopLootPool,
  type CoopLootShare,
  type CoopMemberSummary,
  type CoopPoseSnapshot,
  type CoopRoastingPeer,
  type CoopSwingRiderState,
  type CoopVoteKind,
  type TradeInventorySnapshot,
  type TradeOffer,
} from './coopLogic';
import { sound } from './audio';
import {
  getAnvilSprite,
  getEnemySprite,
  getExitLadderSprite,
  getFlowerSprite,
  getFurnaceSprite,
  getMysteryOreRockSprite,
  getOrePickupSprite,
  getPlayerSprite,
  getStairsDownSprite,
} from './sprites';
import type {
  CaveTileGrid,
  CrucibleIngredient,
  Enemy,
  EnemyKind,
  ForgeUpgrades,
  ForgedAlloy,
  ForgedGearItem,
  GamePhase,
  GameSettings,
  GemType,
  HudSnapshot,
  InteractionPrompt,
  NeighborRequest,
  OreId,
  OreInventory,
  OreNode,
  Pickup,
  Projectile,
  RunStats,
  SaveSlotSummary,
  SocketGem,
  ToolSlot,
  WeaponType,
  ZoneKind,
} from './types';

interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  gravity: number;
}

interface FloatingText {
  active: boolean;
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

interface ElementalHazard {
  id: number;
  kind: 'lava' | 'ice_pillar' | 'toxic_cloud' | 'thunder_cloud' | 'gravity_pulse' | 'onyx_implosion';
  x: number;
  y: number;
  radius: number;
  life: number;
  maxLife: number;
  tickAccum: number;
  dps: number;
}

export interface LandedCosmicPickup {
  id: number;
  x: number;
  y: number;
  item: ForgedGearItem;
}

export interface CoopEngineCallbacks {
  onDistributeLoot?: (pool: CoopLootPool, sourceLabel: string) => void;
  onRequestVote?: (kind: CoopVoteKind, targetDepth: number, seed: number) => void;
  onGardenChanged?: (placed: PlacedFurniture[], stations: StationPositions) => void;
  onSwingRequest?: (instanceId: string) => void;
  onSwingLeave?: (instanceId: string) => void;
  onSwingState?: (rider: CoopSwingRiderState | null) => void;
  onRoastState?: (state: CoopRoastingPeer | null) => void;
}

interface RemotePeerRenderState {
  id: string;
  name: string;
  zone: ZoneKind;
  depth: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  facing: 1 | -1;
  walkDist: number;
  hp: number;
  maxHp: number;
  isForging: boolean;
  activeTool: 'weapon' | 'pickaxe';
  weaponType: WeaponType;
  pickaxeColor: string;
  pickaxeAccent: string;
  isPickaxeCosmic: boolean;
  isPickaxeCelestial: boolean;
  swingActive: boolean;
  swingAngle: number;
  rollActive: boolean;
  armorColor: string;
  armorAccent: string;
  weaponColor: string;
  weaponAccent: string;
  isCosmic: boolean;
  isCelestial: boolean;
  lastSeenMs: number;
}

interface RemoteForgePopup {
  id: number;
  x: number;
  y: number;
  text: string;
  kind: CoopForgeEventKind;
  isGodHit: boolean;
  color: string;
  life: number;
  maxLife: number;
}

export interface SaveData {
  stash: OreInventory;
  alloys?: ForgedAlloy[];
  essences?: number;
  gems?: SocketGem[];
  gold?: number;
  backpackGear?: ForgedGearItem[];
  orbitGear?: ForgedGearItem[];
  landedCosmicPickups?: LandedCosmicPickup[];
  upgrades?: ForgeUpgrades;
  defeatedBossDepths?: number[];
  defeatedBossKinds?: string[];
  activeNeighbor?: NeighborRequest | null;
  cheatCodesUsed?: string[];
  spaceUnlocked?: boolean;
  tutorialSeen?: boolean;
  ownedRaces?: RaceId[];
  equippedRaces?: RaceId[];
  gemFragments?: number;
  charUpgrades?: CharUpgradeLevels;
  unlockedBlueprints?: FurnitureId[];
  ownedFurniture?: Partial<Record<FurnitureId, number>>;
  placedFurniture?: PlacedFurniture[];
  stationPositions?: StationPositions;
  tribeState?: TribeState;
  fuelInventory?: FuelInventory;
  skinsState?: SkinsState;
  weapon: ForgedGearItem;
  pickaxe: ForgedGearItem;
  armor: ForgedGearItem;
  stats: RunStats;
  entryDepth: number;
}

const SAVE_KEY = 'hearth_hollow_save_v2';
const SAVE_SLOTS_KEY = 'hearth_hollow_save_slots_v1';
const SETTINGS_KEY = 'hearth_hollow_settings_v1';

const PARTICLE_POOL_SIZE = 240;
const FLOAT_TEXT_POOL_SIZE = 32;

// Surface landmarks in tile coordinates (stations are moveable and saved in stationPositions!)
const SIGNPOST_TILE = { x: 24, y: 10 };
const CAVE_MOUTH_TILE = { x: 27, y: 12 };
const NEIGHBOR_FENCE_SPOTS = [
  { x: 17 * TILE_SIZE + 16, y: 7 * TILE_SIZE + 12 },
  { x: 19 * TILE_SIZE + 16, y: 7 * TILE_SIZE + 12 },
];

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private lightCanvas: HTMLCanvasElement;
  private lightCtx: CanvasRenderingContext2D;
  private mapCacheCanvas: HTMLCanvasElement;
  private mapCacheCtx: CanvasRenderingContext2D;
  private mapCacheDirty = true;
  private onHudUpdate: (snapshot: HudSnapshot) => void;

  private rafId: number | null = null;
  private lastTime = 0;
  private resizeObserver: ResizeObserver | null = null;
  private viewW = 1280;
  private viewH = 720;
  private zoom = 2;

  // Game state
  private phase: GamePhase = 'title';
  private zone: ZoneKind = 'surface';
  private depth = 1;
  private entryDepth = 1;
  private forgeOpen = false;
  private furnaceOpen = false;
  private gemModalOpen = false;
  private backpackOpen = false;
  private neighborModalOpen = false;
  private activeNeighbor: NeighborRequest | null = null;
  private neighborSpawnTimer = 7;
  private cheatCodesUsed: string[] = [];
  private settingsOpen = false;

  // Space dimension, Oxygen, Alien Spaceship dungeon & Amethyst orbiting ring
  private spaceUnlocked = false;
  private lastDeathWasSpace = false;
  private spaceWorldSeed = 7731;
  private oxygen = 0;
  private maxOxygen = 0;
  private spaceChunkIds = new Set<string>();
  private spaceMinedAsteroidIds = new Set<string>();
  private spaceKilledEnemyIds = new Set<string>();
  private spaceClearedShipKeys = new Set<string>();
  private spaceCollectedRelicKeys = new Set<string>();
  private spaceShips: SpaceShipSpec[] = [];
  private spaceRelics: Array<{ key: string; x: number; y: number; item: ForgedGearItem }> = [];
  private spaceReturnPos = { x: 0, y: 0 };
  private activeShipKey: string | null = null;
  private spaceshipWave = 0;
  private spaceshipCleared = false;
  // Secret Cave Dungeon (multi-wave treasure room behind glowing cave doors)
  private dungeonReturnState: {
    grid: CaveTileGrid;
    ores: OreNode[];
    enemies: Enemy[];
    depth: number;
    x: number;
    y: number;
  } | null = null;
  private dungeonWave = 0;
  private dungeonCleared = false;
  private clearedSecretDoorDepths = new Set<number>();
  private tutorialSeen = false;
  private raceModalOpen = false;
  private ownedRaces: RaceId[] = ['human'];
  private equippedRaces: RaceId[] = ['human'];
  // Cottage interior & garden blueprint furniture
  private blueprintModalOpen = false;
  private marshmallowModalOpen = false;
  private pedestalModalInstanceId: string | null = null;
  private unlockedBlueprints: FurnitureId[] = [];
  private ownedFurniture: Partial<Record<FurnitureId, number>> = {};
  private placedFurniture: PlacedFurniture[] = [];
  private stationPositions: StationPositions = {
    anvil: { ...DEFAULT_STATION_POSITIONS.anvil },
    furnace: { ...DEFAULT_STATION_POSITIONS.furnace },
    raceAltar: { ...DEFAULT_STATION_POSITIONS.raceAltar },
  };
  private defeatedBossKinds: string[] = [];
  private placingFurnitureId: FurnitureId | null = null;
  private placingRotation: FurnitureRotation = 0;
  private movingFurnitureId: string | null = null;
  private movingFurnitureBackup: PlacedFurniture | null = null;
  private movingStationKind: StationKind | null = null;
  private editFurnitureMode = false;
  private furnitureSidebarOpen = false;
  private placementPointerActive = false;
  private houseSleepTimer = 0;
  private seatState: { instanceId: string; x: number; y: number } | null = null;
  private activeFurnitureInstanceId: string | null = null;
  private activeFurnitureTimer = 0;
  private activeCampfireInstanceId: string | null = null;
  private swingState: SwingState | null = null;
  private coopGardenOverride: {
    placedFurniture: PlacedFurniture[];
    stationPositions: StationPositions;
  } | null = null;
  private coopSwingRider: CoopSwingRiderState | null = null;
  private coopRoastingPeers = new Map<string, CoopRoastingPeer>();
  private localRoastState: {
    distance: number;
    roast: number;
    finished: boolean;
    instanceId: string | null;
  } | null = null;
  private poolRipples: PoolRipple[] = [];
  private poolRippleSpawnTimer = 0;
  private swingSyncAccum = 0;
  private nextFurnitureSeq = 1;
  // Two Tribes (Red / Blue), 100-Lv Pass, Daily/Weekly Missions & Tribe War Map
  private tribeModalOpen = false;
  private coalShopOpen = false;
  private skinsModalOpen = false;
  private fuelInventory: FuelInventory = createDefaultFuelInventory();
  private skinsState: SkinsState = createInitialSkinsState();
  private tribeState: TribeState = createInitialTribeState();
  private warNpcs: WarNpc[] = [];
  private warProjectiles: Array<{
    id: number;
    x: number;
    y: number;
    vx: number;
    vy: number;
    damage: number;
    tribe: TribeId;
    life: number;
    color: string;
  }> = [];
  private warResult: WarResultSummary | null = null;
  private warEnemiesDefeated = 0;
  private spaceStarSeeds: Array<{ x: number; y: number; s: number; c: string; p: number }> = [];
  private amethystOrbs: AmethystOrb[] = [];
  private amethystShrapnels: AmethystShrapnel[] = [];
  private pendingAmethystOrbSpawns: Array<{ evolved: boolean; framesLeft: number }> = [];
  private spaceAsteroidMeta = new Map<
    number,
    { seed: number; radius: number; oreId: OreId; variant: boolean; exclusive: boolean; spaceId: string }
  >();
  private spaceEnemyIdMap = new Map<number, string>();
  private settings: GameSettings = {
    screenShake: true,
    soundEnabled: true,
    autoGodHit: false,
    autoWhiteHot: false,
    autoBullseyeQuench: false,
    unbreakableGear: false,
    guaranteedOrbitReturn: false,
    santaTheme: false,
  };

  // Team Co-op (max 4 players)
  private coopTeamSize = 1;
  private coopLocalId = 'local';
  private coopMembers: CoopMemberSummary[] = [];
  private remotePeers = new Map<string, RemotePeerRenderState>();
  private forgePopups: RemoteForgePopup[] = [];
  private coopCallbacks: CoopEngineCallbacks | null = null;
  private nextForgePopupId = 1;
  private coopCaveVoteCooldown = 0;
  private playerName = (() => {
    try {
      return typeof localStorage !== 'undefined'
        ? localStorage.getItem('hearth_hollow_pvp_name') || 'Blacksmith'
        : 'Blacksmith';
    } catch {
      return 'Blacksmith';
    }
  })();

  // Player
  private px = 12 * TILE_SIZE;
  private py = 13 * TILE_SIZE;
  private pvx = 0;
  private pvy = 0;
  private pRadius = 10;
  private pFacing = 1;
  private walkDist = 0;
  private hp = 100;
  private maxHp = 100;
  private invulnTimer = 0;
  private hurtFlashTimer = 0;
  private activeTool: ToolSlot = 'pickaxe';
  private swingTimer = 0;
  private swingDuration = 0.28;
  private swingCooldown = 0;
  private swingRecoveryTotal = 0.1;
  private swingAngle = 0;
  private swingHitIds = new Set<number>();
  private swingTool: ToolSlot = 'pickaxe';

  // Roll & Weapon Abilities
  private rollTimer = 0;
  private rollCooldown = 0;
  private rollDirX = 1;
  private rollDirY = 0;
  private abilityCooldown = 0;
  private fortuneTimer = 0;
  private fortuneCooldown = 0;
  private dashTimer = 0;
  private dashDirX = 1;
  private dashDirY = 0;
  private dashHitIds = new Set<number>();
  private spinTimer = 0;
  private spinTickAccum = 0;
  private boomerangDaggers: Array<{
    id: number;
    x: number;
    y: number;
    vx: number;
    vy: number;
    phase: 'out' | 'back';
    age: number;
    rotation: number;
    damage: number;
    color: string;
    accentColor: string;
    isCosmic: boolean;
    outHitIds: Set<number>;
    backHitIds: Set<number>;
  }> = [];
  private blinkSlashFx: Array<{
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    color: string;
    life: number;
    maxLife: number;
  }> = [];
  private snowFlakes: Array<{ x: number; y: number; r: number; spd: number; drift: number }> =
    Array.from({ length: 68 }, (_, i) => ({
      x: (i * 97) % 1000 / 1000,
      y: (i * 53) % 1000 / 1000,
      r: i % 3 === 0 ? 3 : 2,
      spd: 0.08 + ((i * 19) % 10) * 0.012,
      drift: 0.02 + ((i * 13) % 7) * 0.008,
    }));

  // Progression & Loot
  private weapon: ForgedGearItem = { ...STARTER_WEAPON };
  private pickaxe: ForgedGearItem = { ...STARTER_PICKAXE };
  private armor: ForgedGearItem = { ...STARTER_ARMOR };
  private stash: OreInventory = EMPTY_INVENTORY();
  private satchel: OreInventory = EMPTY_INVENTORY();
  private alloys: ForgedAlloy[] = [];
  private essences = 0;
  private satchelEssences = 0;
  private gemFragments = 0;
  private charUpgrades: CharUpgradeLevels = createDefaultCharUpgrades();
  private gems: SocketGem[] = [];
  private satchelGems: SocketGem[] = [];
  private gold = 0;
  private backpackGear: ForgedGearItem[] = [];
  private orbitGear: ForgedGearItem[] = [];
  private landedCosmicPickups: LandedCosmicPickup[] = [];
  private upgrades: ForgeUpgrades = DEFAULT_FORGE_UPGRADES();
  private defeatedBossDepths: number[] = [];
  private saveSlots: StoredSaveSlot<SaveData>[] = [];
  private lightningArcs: Array<{
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    life: number;
    maxLife: number;
  }> = [];
  private hazards: ElementalHazard[] = [];
  private discoveredSparkleOreIds = new Set<number>();
  private stats: RunStats = {
    maxDepthReached: 1,
    oresMined: 0,
    monstersDefeated: 0,
    itemsForged: 0,
    alloysSmelted: 0,
    essencesCollected: 0,
    gemsFound: 0,
  };
  private lastDeathLostOres = 0;

  // World
  private surfaceTiles: Uint8Array;
  private surfaceFlowers: Array<{ x: number; y: number; v: number }> = [];
  private surfaceTrees: Array<{ x: number; y: number }> = [];
  private caveGrid: CaveTileGrid | null = null;
  private ores: OreNode[] = [];
  private enemies: Enemy[] = [];
  private pickups: Pickup[] = [];
  private projectiles: Projectile[] = [];
  private nextEntityId = 100;
  private runSeed = 1337;

  // Juice & Camera
  private camX = 18 * TILE_SIZE;
  private camY = 13 * TILE_SIZE;
  private trauma = 0;
  private hitstopTimer = 0;
  private elapsed = 0;
  private particles: Particle[] = [];
  private particleCursor = 0;
  private floatTexts: FloatingText[] = [];
  private floatCursor = 0;
  private toastText: string | null = null;
  private toastTimer = 0;
  private hintedPickaxe = false;
  private hintedWeapon = false;

  // Input
  private keysHeld = new Set<string>();
  private pointerScreenX = 0;
  private pointerScreenY = 0;
  private hasPointerMoved = false;
  private mouseDown = false;
  private attackBufferedTimer = 0;
  private touchMoveX = 0;
  private touchMoveY = 0;
  private touchAttackHeld = false;
  private lastMoveDirX = 1;
  private lastMoveDirY = 0;

  private lastHudPush = 0;
  private hudDirty = true;

  constructor(canvas: HTMLCanvasElement, onHudUpdate: (snapshot: HudSnapshot) => void) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.lightCanvas = document.createElement('canvas');
    this.lightCtx = this.lightCanvas.getContext('2d')!;
    this.mapCacheCanvas = document.createElement('canvas');
    this.mapCacheCtx = this.mapCacheCanvas.getContext('2d')!;
    this.onHudUpdate = onHudUpdate;

    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        size: 2,
        color: '#fff',
        life: 0,
        maxLife: 1,
        gravity: 0,
      });
    }
    for (let i = 0; i < FLOAT_TEXT_POOL_SIZE; i++) {
      this.floatTexts.push({
        active: false,
        x: 0,
        y: 0,
        vy: -20,
        text: '',
        color: '#fff',
        life: 0,
        maxLife: 1,
      });
    }

    this.surfaceTiles = this.buildSurfaceMap();
    this.loadFromStorage();
    this.syncBodyState();
    this.bindEvents();
    this.handleResize();
    this.pushHud(true);
  }

  private buildSurfaceMap(): Uint8Array {
    // 0 = grass, 1 = stone cobble courtyard, 2 = dirt path, 3 = fence/hedge boundary, 4 = cottage footprint, 5 = garden plot
    const t = new Uint8Array(SURFACE_WIDTH * SURFACE_HEIGHT);
    t.fill(0);

    // Boundary rock/trees
    for (let y = 0; y < SURFACE_HEIGHT; y++) {
      for (let x = 0; x < SURFACE_WIDTH; x++) {
        if (x <= 1 || x >= SURFACE_WIDTH - 2 || y <= 2 || y >= SURFACE_HEIGHT - 3) {
          t[y * SURFACE_WIDTH + x] = 3;
        }
      }
    }

    // Smithy cobblestone courtyard
    for (let y = 8; y <= 16; y++) {
      for (let x = 4; x <= 13; x++) {
        t[y * SURFACE_WIDTH + x] = 1;
      }
    }

    // Cottage building back wall footprint (tx 5..12, ty 5..9)
    for (let y = 5; y <= 9; y++) {
      for (let x = 5; x <= 12; x++) {
        t[y * SURFACE_WIDTH + x] = 4;
      }
    }

    // Winding path from smithy through back garden to cave mouth
    for (let x = 13; x <= 27; x++) {
      t[12 * SURFACE_WIDTH + x] = 2;
      if (x >= 24) {
        t[11 * SURFACE_WIDTH + x] = 2;
        t[13 * SURFACE_WIDTH + x] = 2;
      }
    }

    // Raised garden beds
    for (let x = 16; x <= 20; x++) {
      t[8 * SURFACE_WIDTH + x] = 5;
      t[9 * SURFACE_WIDTH + x] = 5;
      t[15 * SURFACE_WIDTH + x] = 5;
      t[16 * SURFACE_WIDTH + x] = 5;
    }

    // Decorative flowers and apple trees
    this.surfaceFlowers = [
      { x: 14.5, y: 10.2, v: 0 },
      { x: 15.2, y: 14.2, v: 1 },
      { x: 21.6, y: 9.5, v: 2 },
      { x: 22.0, y: 15.2, v: 0 },
      { x: 24.8, y: 15.0, v: 1 },
      { x: 25.4, y: 8.6, v: 2 },
    ];
    this.surfaceTrees = [
      { x: 14, y: 5 },
      { x: 22, y: 5 },
      { x: 29, y: 8 },
      { x: 29, y: 15 },
      { x: 22, y: 18 },
      { x: 12, y: 18 },
    ];

    return t;
  }

  public startLoop(): void {
    if (this.rafId !== null) return;
    this.lastTime = performance.now();
    const tick = (now: number) => {
      const rawDt = (now - this.lastTime) / 1000;
      this.lastTime = now;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);
      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public destroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.unbindEvents();
    this.resizeObserver?.disconnect();
  }

  private bindEvents(): void {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    document.addEventListener('visibilitychange', this.onVisibilityChange);
    this.canvas.addEventListener('pointermove', this.onPointerMove);
    this.canvas.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointerup', this.onPointerUp);
    this.canvas.addEventListener('wheel', this.onWheel, { passive: true });
    this.canvas.addEventListener('contextmenu', this.onContextMenu);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    if (this.canvas.parentElement) {
      this.resizeObserver.observe(this.canvas.parentElement);
    }
  }

  private unbindEvents(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    this.canvas.removeEventListener('pointermove', this.onPointerMove);
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointerup', this.onPointerUp);
    this.canvas.removeEventListener('wheel', this.onWheel);
    this.canvas.removeEventListener('contextmenu', this.onContextMenu);
  }

  private handleResize(): void {
    const parent = this.canvas.parentElement;
    const w = parent ? parent.clientWidth : window.innerWidth;
    const h = parent ? parent.clientHeight : window.innerHeight;
    this.viewW = Math.max(320, w);
    this.viewH = Math.max(240, h);
    this.canvas.width = this.viewW;
    this.canvas.height = this.viewH;
    this.lightCanvas.width = this.viewW;
    this.lightCanvas.height = this.viewH;
    this.zoom = this.viewW < 640 ? 1.55 : 2.1;
    this.ctx.imageSmoothingEnabled = false;
  }

  private onContextMenu = (e: MouseEvent) => {
    e.preventDefault();
  };

  private onBlur = () => {
    this.keysHeld.clear();
    this.mouseDown = false;
    this.touchMoveX = 0;
    this.touchMoveY = 0;
    this.touchAttackHeld = false;
  };

  private onVisibilityChange = () => {
    if (document.hidden) {
      this.keysHeld.clear();
      this.mouseDown = false;
      this.touchMoveX = 0;
      this.touchMoveY = 0;
      this.touchAttackHeld = false;
    }
  };

  private onPointerMove = (e: PointerEvent) => {
    if (this.isPlacingOrMovingActive()) {
      this.pointerScreenX = e.clientX;
      this.pointerScreenY = e.clientY;
      this.hasPointerMoved = true;
      this.placementPointerActive = true;
    }
    if (e.pointerType === 'touch') return;
    this.pointerScreenX = e.clientX;
    this.pointerScreenY = e.clientY;
    this.hasPointerMoved = true;
  };

  private onPointerDown = (e: PointerEvent) => {
    if (
      this.phase !== 'playing' ||
      this.forgeOpen ||
      this.furnaceOpen ||
      this.gemModalOpen ||
      this.backpackOpen ||
      this.raceModalOpen ||
      this.blueprintModalOpen ||
      this.pedestalModalInstanceId ||
      this.marshmallowModalOpen ||
      this.neighborModalOpen ||
      this.settingsOpen
    ) {
      return;
    }
    if (this.swingState) {
      if (e.button === 0 || e.pointerType === 'touch') {
        this.pumpCurrentSwing();
      }
      return;
    }
    if (this.isPlacingOrMovingActive()) {
      this.pointerScreenX = e.clientX;
      this.pointerScreenY = e.clientY;
      this.hasPointerMoved = true;
      this.placementPointerActive = true;
      if (e.button === 2) {
        this.cancelPlacingFurniture();
        return;
      }
      if (e.button === 0 || e.pointerType === 'touch' || e.button === -1) {
        const w = this.screenToWorld(e.clientX, e.clientY);
        if (this.movingStationKind) {
          this.tryMoveStationAt(Math.floor(w.x / TILE_SIZE), Math.floor(w.y / TILE_SIZE));
          return;
        }
        if (this.placingFurnitureId) {
          const eff = getEffectiveFurnitureSize(this.placingFurnitureId, this.placingRotation);
          const tx = Math.floor(w.x / TILE_SIZE - (eff.tileW - 1) * 0.5);
          const ty = Math.floor(w.y / TILE_SIZE - (eff.tileH - 1) * 0.5);
          this.tryPlaceFurnitureAt(tx, ty);
        }
        return;
      }
    }
    if (e.pointerType === 'touch') return;
    this.pointerScreenX = e.clientX;
    this.pointerScreenY = e.clientY;
    this.hasPointerMoved = true;

    if (e.button === 2) {
      // Right-click fires the equipped weapon's special ability
      this.triggerWeaponAbility();
      return;
    }

    if (e.button === 0) {
      this.mouseDown = true;
      this.attackBufferedTimer = 0.12;
    }
  };

  private onPointerUp = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    if (e.button === 0) {
      this.mouseDown = false;
    }
  };

  private onWheel = (e: WheelEvent) => {
    if (
      this.phase !== 'playing' ||
      this.forgeOpen ||
      this.furnaceOpen ||
      this.gemModalOpen ||
      this.backpackOpen ||
      this.neighborModalOpen ||
      this.settingsOpen
    ) {
      return;
    }
    if (Math.abs(e.deltaY) > 2) {
      this.setActiveTool(this.activeTool === 'weapon' ? 'pickaxe' : 'weapon');
    }
  };

  private onKeyDown = (e: KeyboardEvent) => {
    const target = e.target;
    if (
      target instanceof HTMLInputElement ||
      target instanceof HTMLTextAreaElement ||
      (target instanceof HTMLElement && target.isContentEditable)
    ) {
      return;
    }

    const code = e.code;

    if (this.settingsOpen) {
      if (code === 'Escape') {
        e.preventDefault();
        this.setSettingsOpen(false);
      }
      return;
    }

    if (this.phase === 'title') {
      if (code === 'Enter' || code === 'Space') {
        e.preventDefault();
        this.startGame(false);
      }
      return;
    }

    if (code === 'Escape' || code === 'KeyP') {
      e.preventDefault();
      if (this.forgeOpen) {
        this.setForgeOpen(false);
        return;
      }
      if (this.furnaceOpen) {
        this.setFurnaceOpen(false);
        return;
      }
      if (this.gemModalOpen) {
        this.setGemModalOpen(false);
        return;
      }
      if (this.backpackOpen) {
        this.setBackpackOpen(false);
        return;
      }
      if (this.neighborModalOpen) {
        this.setNeighborModalOpen(false);
        return;
      }
      if (this.blueprintModalOpen) {
        this.setBlueprintModalOpen(false);
        return;
      }
      if (this.pedestalModalInstanceId) {
        this.setPedestalModalInstanceId(null);
        return;
      }
      if (this.marshmallowModalOpen) {
        this.setMarshmallowModalOpen(false);
        return;
      }
      if (this.seatState) {
        this.standUpFromSeat();
        return;
      }
      if (this.swingState) {
        this.stopSwinging();
        return;
      }
      if (this.isPlacingOrMovingActive()) {
        this.cancelPlacingFurniture();
        return;
      }
      if (this.editFurnitureMode) {
        this.setEditFurnitureMode(false);
        return;
      }
      if (this.phase === 'playing') {
        this.setPaused(true);
      } else if (this.phase === 'paused') {
        this.setPaused(false);
      }
      return;
    }

    if (this.phase !== 'playing') return;

    if (this.seatState) {
      if (
        code === 'KeyE' ||
        code === 'KeyW' ||
        code === 'KeyA' ||
        code === 'KeyS' ||
        code === 'KeyD' ||
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'ArrowLeft' ||
        code === 'ArrowRight' ||
        code === 'Space'
      ) {
        e.preventDefault();
        this.standUpFromSeat();
        return;
      }
      return;
    }

    if (this.swingState) {
      if (code === 'Space' || code === 'KeyW' || code === 'ArrowUp' || code === 'KeyJ') {
        e.preventDefault();
        this.pumpCurrentSwing();
        return;
      }
      if (code === 'KeyE' || code === 'KeyS' || code === 'ArrowDown') {
        e.preventDefault();
        this.stopSwinging();
        return;
      }
      return;
    }

    if (
      this.forgeOpen ||
      this.furnaceOpen ||
      this.gemModalOpen ||
      this.backpackOpen ||
      this.raceModalOpen ||
      this.blueprintModalOpen ||
      this.pedestalModalInstanceId ||
      this.marshmallowModalOpen ||
      this.neighborModalOpen
    ) {
      if (code === 'KeyE') {
        e.preventDefault();
        if (this.forgeOpen) this.setForgeOpen(false);
        if (this.furnaceOpen) this.setFurnaceOpen(false);
        if (this.gemModalOpen) this.setGemModalOpen(false);
        if (this.backpackOpen) this.setBackpackOpen(false);
        if (this.raceModalOpen) this.setRaceModalOpen(false);
        if (this.blueprintModalOpen) this.setBlueprintModalOpen(false);
        if (this.pedestalModalInstanceId) this.setPedestalModalInstanceId(null);
        if (this.neighborModalOpen) this.setNeighborModalOpen(false);
      } else if (code === 'KeyB' && this.backpackOpen) {
        e.preventDefault();
        this.setBackpackOpen(false);
      }
      return;
    }

    this.keysHeld.add(code);

    if (code === 'Digit1') {
      this.setActiveTool('weapon');
    } else if (code === 'Digit2') {
      this.setActiveTool('pickaxe');
    } else if (code === 'Tab') {
      e.preventDefault();
      this.setActiveTool(this.activeTool === 'weapon' ? 'pickaxe' : 'weapon');
    } else if (code === 'KeyB') {
      e.preventDefault();
      this.setBackpackOpen(true);
    } else if (code === 'Space' || code === 'KeyJ') {
      e.preventDefault();
      if (this.isPlacingOrMovingActive()) {
        this.confirmPlaceFurniture();
        return;
      }
      this.attackBufferedTimer = 0.12;
    } else if (code === 'Enter' && this.isPlacingOrMovingActive()) {
      e.preventDefault();
      this.confirmPlaceFurniture();
      return;
    } else if (code === 'KeyR' && this.isPlacingOrMovingActive()) {
      e.preventDefault();
      this.rotatePlacingFurniture();
      return;
    } else if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyR') {
      e.preventDefault();
      this.triggerRoll();
    } else if (code === 'KeyF') {
      e.preventDefault();
      if (this.editFurnitureMode && (this.zone === 'surface' || this.zone === 'house')) {
        const near = this.findNearestPlacedFurnitureInZone(this.zone);
        if (near && !this.isCoopGuest()) {
          this.pickUpPlacedFurniture(near.instanceId);
          return;
        }
      }
      this.triggerWeaponAbility();
    } else if (code === 'KeyE') {
      e.preventDefault();
      if (this.isPlacingOrMovingActive()) {
        this.confirmPlaceFurniture();
        return;
      }
      this.interact();
    } else if (code === 'KeyQ') {
      e.preventDefault();
      if (this.zone === 'cave' || this.zone === 'space') {
        this.returnHomeSafely();
      } else if (this.zone === 'spaceship') {
        this.exitSpaceship();
      } else if (this.zone === 'dungeon') {
        this.exitSecretDungeon();
      }
    } else if (code === 'KeyM') {
      this.toggleMute();
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keysHeld.delete(e.code);
  };

  // Public API for React UI
  public hasSavedProgress(): boolean {
    return (
      this.stats.itemsForged > 0 ||
      this.stats.alloysSmelted > 0 ||
      this.stats.oresMined > 0 ||
      this.stats.essencesCollected > 0 ||
      this.stats.gemsFound > 0 ||
      this.alloys.length > 0 ||
      this.essences > 0 ||
      this.gems.length > 0 ||
      this.gold > 0 ||
      this.backpackGear.length > 0 ||
      this.orbitGear.length > 0 ||
      this.landedCosmicPickups.length > 0 ||
      this.upgrades.anvilLevel > 1 ||
      this.upgrades.hammerLevel > 1 ||
      this.upgrades.bellowsLevel > 1 ||
      this.unlockedBlueprints.length > 0 ||
      this.placedFurniture.length > 0 ||
      Object.values(this.ownedFurniture).some((n) => (n ?? 0) > 0) ||
      ORE_ORDER.some((id) => (this.stash[id] ?? 0) > 0)
    );
  }

  public startGame(freshReset: boolean): void {
    if (freshReset) {
      this.resetProgress();
    }
    this.phase = 'playing';
    this.forgeOpen = false;
    this.furnaceOpen = false;
    this.gemModalOpen = false;
    this.backpackOpen = false;
    this.keysHeld.clear();
    this.mouseDown = false;
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    this.canvas.focus();
    this.enterSurface(true);
    this.syncBodyState();
    this.pushHud(true);
  }

  public getSaveSlotSummaries(): SaveSlotSummary[] {
    return this.saveSlots.map(({ data: _data, ...summary }) => summary);
  }

  public saveCurrentToSlot(name: string, replaceSlotId?: string): SaveSlotSummary | null {
    const data = this.buildSaveData();
    const fallbackName = `Depth ${Math.max(1, this.stats.maxDepthReached)} Smithy`;
    const slot: StoredSaveSlot<SaveData> = {
      id: `slot_${Date.now()}_${Math.floor(Math.random() * 100000)}`,
      name: name.trim() || fallbackName,
      savedAt: Date.now(),
      maxDepthReached: this.stats.maxDepthReached,
      gold: this.gold,
      itemsForged: this.stats.itemsForged,
      weaponName: this.weapon.name,
      data,
    };
    this.saveSlots = upsertSaveSlot(this.saveSlots, slot, replaceSlotId);
    this.persistSaveSlots();
    this.showToast(`Saved "${slot.name}" to Save Slot`);
    this.hudDirty = true;
    this.pushHud(true);
    const { data: _ignored, ...summary } = slot;
    return summary;
  }

  public archiveAndStartNewGame(saveName: string, replaceSlotId?: string): void {
    if (this.hasSavedProgress()) {
      this.saveCurrentToSlot(saveName, replaceSlotId);
    }
    this.startGame(true);
  }

  public loadSaveSlot(slotId: string): boolean {
    const target = this.saveSlots.find((s) => s.id === slotId);
    if (!target) return false;
    this.resetProgress(false);
    this.applySaveData(target.data);
    this.saveToStorage();
    this.phase = 'playing';
    this.forgeOpen = false;
    this.furnaceOpen = false;
    this.gemModalOpen = false;
    this.backpackOpen = false;
    this.settingsOpen = false;
    this.keysHeld.clear();
    this.mouseDown = false;
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    this.canvas.focus();
    this.enterSurface(true);
    this.showToast(`Loaded "${target.name}"!`);
    this.syncBodyState();
    this.pushHud(true);
    return true;
  }

  public renameSaveSlotById(slotId: string, newName: string): void {
    this.saveSlots = renameSaveSlot(this.saveSlots, slotId, newName);
    this.persistSaveSlots();
    this.hudDirty = true;
    this.pushHud(true);
  }

  public deleteSaveSlotById(slotId: string): void {
    this.saveSlots = deleteSaveSlot(this.saveSlots, slotId);
    this.persistSaveSlots();
    this.hudDirty = true;
    this.pushHud(true);
  }

  public wakeAtHearth(): void {
    this.phase = 'playing';
    this.forgeOpen = false;
    this.furnaceOpen = false;
    this.gemModalOpen = false;
    this.backpackOpen = false;
    this.keysHeld.clear();
    this.mouseDown = false;
    this.enterSurface(true);
    this.showToast('Woke up safely at your hearth');
    this.syncBodyState();
    this.pushHud(true);
  }

  public setPaused(paused: boolean): void {
    if (this.phase !== 'playing' && this.phase !== 'paused') return;
    this.phase = paused ? 'paused' : 'playing';
    this.keysHeld.clear();
    this.mouseDown = false;
    this.syncBodyState();
    this.pushHud(true);
  }

  public returnToTitle(): void {
    this.phase = 'title';
    this.forgeOpen = false;
    this.furnaceOpen = false;
    this.gemModalOpen = false;
    this.backpackOpen = false;
    this.keysHeld.clear();
    this.mouseDown = false;
    this.enterSurface(true);
    this.syncBodyState();
    this.pushHud(true);
  }

  public setActiveTool(tool: ToolSlot): void {
    this.activeTool = tool;
    this.hudDirty = true;
    this.pushHud(true);
  }

  public setForgeOpen(open: boolean): void {
    if (this.zone !== 'surface') return;
    this.forgeOpen = open;
    if (open) {
      this.furnaceOpen = false;
      this.gemModalOpen = false;
      this.backpackOpen = false;
      this.coalShopOpen = false;
      this.skinsModalOpen = false;
      this.tribeModalOpen = false;
    }
    this.keysHeld.clear();
    this.mouseDown = false;
    this.touchMoveX = 0;
    this.touchMoveY = 0;
    this.touchAttackHeld = false;
    this.syncBodyState();
    this.hudDirty = true;
    this.pushHud(true);
  }

  public setCoopCallbacks(cb: CoopEngineCallbacks | null): void {
    this.coopCallbacks = cb;
  }

  public setCoopTeamState(
    teamSize: number,
    localId: string,
    members: CoopMemberSummary[],
  ): void {
    this.coopTeamSize = Math.max(1, teamSize);
    this.coopLocalId = localId || 'local';
    this.coopMembers = members;
    const validIds = new Set(members.map((m) => m.id));
    for (const [id, peer] of this.remotePeers.entries()) {
      if (!validIds.has(id)) {
        this.remotePeers.delete(id);
      } else {
        const match = members.find((m) => m.id === id);
        if (match) {
          peer.name = match.name;
          peer.isForging = match.isForging;
          peer.hp = match.hp;
          peer.maxHp = match.maxHp;
        }
      }
    }
    this.hudDirty = true;
  }

  public upsertRemotePeerPose(pose: CoopPoseSnapshot, displayName?: string): void {
    if (!pose || pose.id === this.coopLocalId) return;
    const existing = this.remotePeers.get(pose.id);
    if (existing) {
      const zoneChanged = existing.zone !== pose.zone || existing.depth !== pose.depth;
      existing.zone = pose.zone;
      existing.depth = pose.depth;
      existing.targetX = pose.x;
      existing.targetY = pose.y;
      if (zoneChanged || Math.hypot(pose.x - existing.x, pose.y - existing.y) > 220) {
        existing.x = pose.x;
        existing.y = pose.y;
      }
      existing.facing = pose.facing;
      existing.walkDist = pose.walkDist;
      existing.hp = pose.hp;
      existing.maxHp = pose.maxHp;
      existing.isForging = pose.isForging;
      existing.activeTool = pose.activeTool ?? existing.activeTool ?? 'weapon';
      existing.weaponType = pose.weaponType ?? existing.weaponType ?? 'sword';
      existing.pickaxeColor = pose.pickaxeColor ?? existing.pickaxeColor ?? '#94a3b8';
      existing.pickaxeAccent = pose.pickaxeAccent ?? existing.pickaxeAccent ?? '#e2e8f0';
      existing.isPickaxeCosmic = Boolean(pose.isPickaxeCosmic);
      existing.isPickaxeCelestial = Boolean(pose.isPickaxeCelestial);
      existing.swingActive = pose.swingActive;
      existing.swingAngle = pose.swingAngle;
      existing.rollActive = pose.rollActive;
      existing.armorColor = pose.armorColor;
      existing.armorAccent = pose.armorAccent;
      existing.weaponColor = pose.weaponColor;
      existing.weaponAccent = pose.weaponAccent;
      existing.isCosmic = pose.isCosmic;
      existing.isCelestial = pose.isCelestial;
      existing.lastSeenMs = performance.now();
      if (displayName) existing.name = displayName;
    } else {
      const summary = this.coopMembers.find((m) => m.id === pose.id);
      this.remotePeers.set(pose.id, {
        id: pose.id,
        name: displayName ?? summary?.name ?? 'Ally',
        zone: pose.zone,
        depth: pose.depth,
        x: pose.x,
        y: pose.y,
        targetX: pose.x,
        targetY: pose.y,
        facing: pose.facing,
        walkDist: pose.walkDist,
        hp: pose.hp,
        maxHp: pose.maxHp,
        isForging: pose.isForging,
        activeTool: pose.activeTool ?? summary?.activeTool ?? 'weapon',
        weaponType: pose.weaponType ?? summary?.weaponType ?? 'sword',
        pickaxeColor: pose.pickaxeColor ?? summary?.pickaxeColor ?? '#94a3b8',
        pickaxeAccent: pose.pickaxeAccent ?? summary?.pickaxeAccent ?? '#e2e8f0',
        isPickaxeCosmic: Boolean(pose.isPickaxeCosmic),
        isPickaxeCelestial: Boolean(pose.isPickaxeCelestial),
        swingActive: pose.swingActive,
        swingAngle: pose.swingAngle,
        rollActive: pose.rollActive,
        armorColor: pose.armorColor,
        armorAccent: pose.armorAccent,
        weaponColor: pose.weaponColor,
        weaponAccent: pose.weaponAccent,
        isCosmic: pose.isCosmic,
        isCelestial: pose.isCelestial,
        lastSeenMs: performance.now(),
      });
    }
  }

  public removeRemotePeer(peerId: string): void {
    this.remotePeers.delete(peerId);
  }

  public setPlayerName(name: string): void {
    this.playerName = name.trim().slice(0, 18) || 'Blacksmith';
  }

  public getEffectiveLuckBonus(): number {
    const localLuck = this.getRaceBonuses().luckBonus;
    if (this.coopTeamSize <= 1 || this.coopMembers.length <= 1) {
      return localLuck;
    }
    const lucks = this.coopMembers.map((m) =>
      m.id === this.coopLocalId ? localLuck : (m.luckBonus ?? 0),
    );
    return getAverageTeamLuck(lucks, localLuck);
  }

  public getCurrentCaveSeed(): number {
    return this.zone === 'cave' ? this.runSeed : 0;
  }

  public getCurrentCaveDepth(): number {
    return this.zone === 'cave' ? this.depth : 0;
  }

  public getCurrentSpaceSeed(): number {
    return this.zone === 'space' ? this.spaceWorldSeed : 0;
  }

  public getLocalCoopPoseSnapshot(playerId: string): CoopPoseSnapshot {
    return {
      id: playerId,
      zone: this.zone,
      depth: this.depth,
      caveSeed: this.zone === 'cave' ? this.runSeed : undefined,
      spaceSeed: this.zone === 'space' ? this.spaceWorldSeed : undefined,
      x: Math.round(this.px * 10) / 10,
      y: Math.round(this.py * 10) / 10,
      facing: this.pFacing >= 0 ? 1 : -1,
      walkDist: Math.round(this.walkDist),
      hp: Math.round(this.hp),
      maxHp: Math.round(this.maxHp),
      isForging: this.forgeOpen || this.furnaceOpen,
      luckBonus: Math.round(this.getRaceBonuses().luckBonus * 1000) / 1000,
      activeTool: this.activeTool,
      weaponType: getWeaponType(this.weapon),
      pickaxeColor: this.pickaxe.color,
      pickaxeAccent: this.pickaxe.accentColor,
      isPickaxeCosmic: Boolean(this.pickaxe.isCosmic),
      isPickaxeCelestial: Boolean(this.pickaxe.isCelestial),
      swingActive: this.swingTimer > 0,
      swingAngle: Math.round(this.swingAngle * 100) / 100,
      rollActive: this.rollTimer > 0,
      armorColor: this.armor.color,
      armorAccent: this.armor.accentColor,
      weaponColor: this.weapon.color,
      weaponAccent: this.weapon.accentColor,
      isCosmic: Boolean(this.weapon.isCosmic || this.armor.isCosmic),
      isCelestial: Boolean(this.weapon.isCelestial || this.armor.isCelestial),
      maxDepthReached: Math.max(1, this.stats.maxDepthReached),
      spacePortalUnlocked: canOpenSpacePortal(this.weapon, this.defeatedBossDepths),
    };
  }

  public getLocalCoopMemberSummary(
    playerId: string,
    playerName: string,
    isHost: boolean,
  ): CoopMemberSummary {
    return {
      id: playerId,
      name: playerName.trim().slice(0, 18) || 'Blacksmith',
      zone: this.zone,
      depth: this.depth,
      hp: Math.round(this.hp),
      maxHp: Math.round(this.maxHp),
      isHost,
      isForging: this.forgeOpen || this.furnaceOpen,
      luckBonus: Math.round(this.getRaceBonuses().luckBonus * 1000) / 1000,
      activeTool: this.activeTool,
      armorColor: this.armor.color,
      armorAccent: this.armor.accentColor,
      weaponColor: this.weapon.color,
      weaponAccent: this.weapon.accentColor,
      weaponName: this.weapon.name,
      weaponType: getWeaponType(this.weapon),
      pickaxeColor: this.pickaxe.color,
      pickaxeAccent: this.pickaxe.accentColor,
      isCosmic: Boolean(this.weapon.isCosmic || this.armor.isCosmic),
      isCelestial: Boolean(this.weapon.isCelestial || this.armor.isCelestial),
      maxDepthReached: Math.max(1, this.stats.maxDepthReached),
      spacePortalUnlocked: canOpenSpacePortal(this.weapon, this.defeatedBossDepths),
    };
  }

  public pushRemoteForgePopup(evt: CoopForgeEvent): void {
    const isGodHit = evt.label.toLowerCase().includes('god hit');
    const peer = this.remotePeers.get(evt.peerId);
    const anvil = this.getActiveStationPositions().anvil;
    const fx = peer ? peer.x : evt.x || anvil.tx * TILE_SIZE + 16;
    const fy = peer ? peer.y : evt.y || anvil.ty * TILE_SIZE + 16;
    const maxLife = isGodHit ? 2.1 : evt.kind === 'complete' || evt.kind === 'orbit_lost' ? 2.2 : 1.45;
    this.forgePopups.push({
      id: this.nextForgePopupId++,
      x: fx,
      y: fy,
      text: evt.label,
      kind: evt.kind,
      isGodHit,
      color: evt.color || (isGodHit ? '#fde047' : '#ffffff'),
      life: maxLife,
      maxLife,
    });
    if (isGodHit) {
      sound.playCosmicChime();
      this.spawnBurst(fx, fy - 12, 16, '#fef08a', '#f59e0b');
    } else if (evt.kind === 'orbit_lost') {
      this.spawnBurst(fx, fy - 10, 18, '#f97316', '#ef4444');
    } else if (evt.kind === 'complete') {
      this.spawnBurst(fx, fy - 8, 12, '#38bdf8', '#fef08a');
    }
    this.showToast(`${evt.peerName}: ${evt.label}`);
  }

  public enterCaveCoop(depth: number, seed: number): void {
    if (this.phase === 'title') {
      this.phase = 'playing';
    }
    this.enterCave(depth, seed);
  }

  public enterDungeonCoop(seed: number): void {
    if (this.zone === 'cave' && this.caveGrid) {
      this.enterSecretDungeon();
    } else {
      this.enterCave(this.depth || 1, seed);
      this.enterSecretDungeon();
    }
  }

  public enterSpaceCoop(seed: number): void {
    if (this.phase === 'title') {
      this.phase = 'playing';
    }
    this.enterSpace(undefined, seed);
  }

  public grantCoopLoot(share: CoopLootShare, sourceLabel: string): void {
    const bits: string[] = [];
    for (const entry of share.ores) {
      if (entry.amount <= 0) continue;
      if (this.isCombatZone()) {
        this.satchel[entry.oreId] = (this.satchel[entry.oreId] ?? 0) + entry.amount;
      } else {
        this.stash[entry.oreId] = (this.stash[entry.oreId] ?? 0) + entry.amount;
      }
      const def = ORES[entry.oreId];
      bits.push(`+${entry.amount} ${def?.shortName ?? entry.oreId}`);
    }
    if (share.essences > 0) {
      if (this.isCombatZone()) this.satchelEssences += share.essences;
      else this.essences += share.essences;
      bits.push(`+${share.essences} Ess`);
    }
    if (share.gold > 0) {
      this.gold += share.gold;
      bits.push(`+${share.gold}g`);
    }
    if (share.gemFragments > 0) {
      this.gemFragments += share.gemFragments;
      bits.push(`+${share.gemFragments} Frag`);
    }
    for (const gem of share.gems) {
      const normalized = { ...gem, id: `coop-${this.nextEntityId++}-${Date.now()}` };
      if (this.isCombatZone()) this.satchelGems = [...this.satchelGems, normalized];
      else this.gems = [...this.gems, normalized];
      const gDef = GEMS[gem.type];
      bits.push(`+Lv.${gem.level} ${gDef?.name ?? gem.type}`);
    }
    if (bits.length > 0) {
      this.spawnFloatingText(this.px, this.py - 26, bits.slice(0, 2).join(' '), '#fde047');
      this.showToast(`Team Share (${sourceLabel}): ${bits.join(', ')}`);
      this.saveToStorage();
      this.hudDirty = true;
      this.pushHud(true);
    }
  }

  public getTradeInventorySnapshot(): TradeInventorySnapshot {
    return {
      backpackGear: this.backpackGear.map((g) => ({ ...g })),
      ores: { ...this.stash },
      gems: this.gems.map((g) => ({ ...g })),
      gold: Math.round(this.gold),
      essences: Math.round(this.essences),
      gemFragments: Math.round(this.gemFragments),
    };
  }

  public applyCoopTrade(give: TradeOffer, receive: TradeOffer): void {
    const next = applyTradeDelta(this.getTradeInventorySnapshot(), give, receive);
    this.backpackGear = next.backpackGear.map((g) => this.normalizeGearItem(g));
    this.stash = next.ores;
    this.gems = next.gems;
    this.gold = next.gold;
    this.essences = next.essences;
    this.gemFragments = next.gemFragments;
    sound.playHeal();
    this.spawnBurst(this.px, this.py - 8, 16, '#38bdf8', '#fde047');
    this.showToast('Trade completed!');
    this.saveToStorage();
    this.hudDirty = true;
    this.pushHud(true);
  }

  public setFurnaceOpen(open: boolean): void {
    if (this.zone !== 'surface') return;
    if (open && !isFurnaceUnlocked(this.stats.maxDepthReached)) {
      sound.playMineHit(false);
      this.showToast(`Alloy Furnace unlocks at Depth ${FURNACE_UNLOCK_DEPTH}!`);
      return;
    }
    this.furnaceOpen = open;
    if (open) {
      this.forgeOpen = false;
      this.gemModalOpen = false;
      this.backpackOpen = false;
      this.coalShopOpen = false;
      this.skinsModalOpen = false;
      this.tribeModalOpen = false;
    }
    this.keysHeld.clear();
    this.mouseDown = false;
    this.touchMoveX = 0;
    this.touchMoveY = 0;
    this.touchAttackHeld = false;
    this.syncBodyState();
    this.hudDirty = true;
    this.pushHud(true);
  }

  public setGemModalOpen(open: boolean): void {
    if (this.zone !== 'surface') return;
    this.gemModalOpen = open;
    if (open) {
      this.forgeOpen = false;
      this.furnaceOpen = false;
      this.backpackOpen = false;
      this.coalShopOpen = false;
      this.skinsModalOpen = false;
      this.tribeModalOpen = false;
    }
    this.keysHeld.clear();
    this.mouseDown = false;
    this.touchMoveX = 0;
    this.touchMoveY = 0;
    this.touchAttackHeld = false;
    this.syncBodyState();
    this.hudDirty = true;
    this.pushHud(true);
  }

  public setBackpackOpen(open: boolean): void {
    if (this.phase !== 'playing') return;
    this.backpackOpen = open;
    if (open) {
      this.forgeOpen = false;
      this.furnaceOpen = false;
      this.gemModalOpen = false;
      this.neighborModalOpen = false;
      this.coalShopOpen = false;
      this.skinsModalOpen = false;
      this.tribeModalOpen = false;
    }
    this.keysHeld.clear();
    this.mouseDown = false;
    this.touchMoveX = 0;
    this.touchMoveY = 0;
    this.touchAttackHeld = false;
    this.syncBodyState();
    this.hudDirty = true;
    this.pushHud(true);
  }

  public setNeighborModalOpen(open: boolean): void {
    if (this.phase !== 'playing') return;
    if (open && !this.activeNeighbor) return;
    this.neighborModalOpen = open;
    if (open) {
      this.forgeOpen = false;
      this.furnaceOpen = false;
      this.gemModalOpen = false;
      this.backpackOpen = false;
    }
    this.keysHeld.clear();
    this.mouseDown = false;
    this.touchMoveX = 0;
    this.touchMoveY = 0;
    this.touchAttackHeld = false;
    this.syncBodyState();
    this.hudDirty = true;
    this.pushHud(true);
  }

  public dismissNeighborRequest(): void {
    if (!this.activeNeighbor) return;
    const name = this.activeNeighbor.neighborName;
    this.activeNeighbor = null;
    this.neighborModalOpen = false;
    this.neighborSpawnTimer = 8;
    this.showToast(`${name} waved goodbye over the fence.`);
    this.saveToStorage();
    this.hudDirty = true;
    this.pushHud(true);
  }

  public fulfillNeighborRequest(
    source: 'backpack' | 'weapon' | 'pickaxe' | 'armor' | 'alloy',
    index?: number,
  ): { ok: boolean; message: string } {
    if (!this.activeNeighbor) {
      return { ok: false, message: 'No neighbor is waiting at the fence.' };
    }
    const req = this.activeNeighbor;
    let givenItemName = '';

    if (source === 'alloy') {
      if (index === undefined || index < 0 || index >= this.alloys.length) {
        return { ok: false, message: 'Alloy not found in inventory.' };
      }
      const targetAlloy = this.alloys[index];
      if (!doesAlloyMatchNeighborRequest(targetAlloy, req.requirement)) {
        return { ok: false, message: `That alloy doesn't match "${req.requirement.label}".` };
      }
      givenItemName = targetAlloy.name;
      this.alloys = this.alloys.filter((_, i) => i !== index);
    } else {
      let targetItem: ForgedGearItem | null = null;
      if (source === 'backpack') {
        if (index === undefined || index < 0 || index >= this.backpackGear.length) {
          return { ok: false, message: 'Item not found in backpack.' };
        }
        targetItem = this.backpackGear[index];
      } else if (source === 'weapon') {
        targetItem = this.weapon;
      } else if (source === 'pickaxe') {
        targetItem = this.pickaxe;
      } else {
        targetItem = this.armor;
      }

      if (!doesItemMatchNeighborRequest(targetItem, req.requirement)) {
        return { ok: false, message: `That item doesn't match "${req.requirement.label}".` };
      }
      givenItemName = targetItem.name;

      // Remove item (and return any infused gem to the chest if trading equipped weapon)
      if (source === 'backpack' && index !== undefined) {
        this.backpackGear = this.backpackGear.filter((_, i) => i !== index);
      } else if (source === 'weapon') {
        const swap = equipWeaponPreservingGem(
          this.weapon,
          { ...STARTER_WEAPON },
          this.gems,
          `gem_nbr_${this.nextEntityId++}`,
        );
        this.weapon = this.normalizeGearItem(swap.nextWeapon);
        this.gems = swap.nextGems;
      } else if (source === 'pickaxe') {
        this.pickaxe = { ...STARTER_PICKAXE };
      } else if (source === 'armor') {
        this.armor = { ...STARTER_ARMOR };
        this.maxHp = this.armor.maxHp || 85;
        this.hp = Math.min(this.hp, this.maxHp);
      }
    }

    // Grant reward!
    const reward = req.reward;
    if (reward.kind === 'gold') {
      this.gold += reward.amount;
    } else if (reward.kind === 'gem') {
      this.gems = [
        ...this.gems,
        {
          id: `gem_nbr_${Date.now()}_${this.nextEntityId++}`,
          type: reward.gemType,
          level: reward.level,
        },
      ];
    } else if (reward.kind === 'ore') {
      this.stash = {
        ...this.stash,
        [reward.oreId]: (this.stash[reward.oreId] ?? 0) + reward.amount,
      };
    }

    const spot = this.getNeighborSpot();
    sound.playCosmicChime();
    this.spawnBurst(spot.x, spot.y + 8, 22, '#fde047', '#4ade80');
    const rewardLabel = formatNeighborReward(reward);
    const message = `${req.neighborName} traded ${rewardLabel} for your ${givenItemName}!`;
    this.activeNeighbor = null;
    this.neighborModalOpen = false;
    this.neighborSpawnTimer = 8;
    this.showToast(message);
    this.saveToStorage();
    this.hudDirty = true;
    this.pushHud(true);
    return { ok: true, message };
  }

  public getNeighborSpot(): { x: number; y: number } {
    const idx = this.activeNeighbor?.fenceSpotIndex ?? 0;
    return NEIGHBOR_FENCE_SPOTS[Math.abs(idx) % NEIGHBOR_FENCE_SPOTS.length];
  }

  public setTouchMove(x: number, y: number): void {
    const len = Math.hypot(x, y);
    if (len > 1) {
      this.touchMoveX = x / len;
      this.touchMoveY = y / len;
    } else {
      this.touchMoveX = x;
      this.touchMoveY = y;
    }
    if (len > 0.15) {
      this.hasPointerMoved = false;
    }
  }

  public setTouchAttackHeld(held: boolean): void {
    this.touchAttackHeld = held;
    if (held) {
      this.hasPointerMoved = false;
      this.attackBufferedTimer = 0.12;
    }
  }

  public setSettingsOpen(open: boolean): void {
    this.settingsOpen = open;
    this.keysHeld.clear();
    this.mouseDown = false;
    this.touchMoveX = 0;
    this.touchMoveY = 0;
    this.touchAttackHeld = false;
    this.hudDirty = true;
    this.pushHud(true);
  }

  public setRaceModalOpen(open: boolean): void {
    this.raceModalOpen = open;
    if (open) {
      this.forgeOpen = false;
      this.furnaceOpen = false;
      this.gemModalOpen = false;
      this.backpackOpen = false;
      this.blueprintModalOpen = false;
      this.neighborModalOpen = false;
      this.settingsOpen = false;
      this.coalShopOpen = false;
      this.skinsModalOpen = false;
      this.tribeModalOpen = false;
    }
    this.keysHeld.clear();
    this.mouseDown = false;
    this.touchMoveX = 0;
    this.touchMoveY = 0;
    this.touchAttackHeld = false;
    this.hudDirty = true;
    this.pushHud(true);
  }

  public setBlueprintModalOpen(open: boolean): void {
    this.blueprintModalOpen = open;
    if (open) {
      this.forgeOpen = false;
      this.furnaceOpen = false;
      this.gemModalOpen = false;
      this.backpackOpen = false;
      this.raceModalOpen = false;
      this.neighborModalOpen = false;
      this.settingsOpen = false;
      this.placingFurnitureId = null;
    }
    this.keysHeld.clear();
    this.mouseDown = false;
    this.touchMoveX = 0;
    this.touchMoveY = 0;
    this.touchAttackHeld = false;
    this.hudDirty = true;
    this.pushHud(true);
  }

  private isCoopGuest(): boolean {
    return this.coopGardenOverride !== null;
  }

  private getActivePlacedFurniture(): PlacedFurniture[] {
    return this.coopGardenOverride ? this.coopGardenOverride.placedFurniture : this.placedFurniture;
  }

  private getActiveStationPositions(): StationPositions {
    return this.coopGardenOverride ? this.coopGardenOverride.stationPositions : this.stationPositions;
  }

  private getAllDefeatedBossKinds(): string[] {
    return Array.from(
      new Set([...getBossKindsFromDepths(this.defeatedBossDepths), ...this.defeatedBossKinds]),
    );
  }

  private isPlacingOrMovingActive(): boolean {
    return Boolean(this.placingFurnitureId || this.movingStationKind);
  }

  private notifyGardenChanged(): void {
    if (!this.isCoopGuest()) {
      this.coopCallbacks?.onGardenChanged?.(this.placedFurniture, this.stationPositions);
    }
  }

  public applyCoopGardenSync(
    placedFurniture: PlacedFurniture[],
    stationPositions: StationPositions,
    swingRider: CoopSwingRiderState | null,
  ): void {
    this.coopGardenOverride = {
      placedFurniture: placedFurniture.map((p) => ({ ...p })),
      stationPositions: {
        anvil: { ...stationPositions.anvil },
        furnace: { ...stationPositions.furnace },
        raceAltar: { ...stationPositions.raceAltar },
      },
    };
    this.coopSwingRider = swingRider ? { ...swingRider } : null;
    this.hudDirty = true;
    this.pushHud(true);
  }

  public clearCoopGardenSync(): void {
    this.coopGardenOverride = null;
    this.coopSwingRider = null;
    this.coopRoastingPeers.clear();
    this.hudDirty = true;
    this.pushHud(true);
  }

  public applyCoopSwingState(rider: CoopSwingRiderState | null): void {
    this.coopSwingRider = rider ? { ...rider } : null;
    if (rider && rider.peerId === this.coopLocalId) {
      if (!this.swingState || this.swingState.instanceId !== rider.instanceId) {
        this.swingState = createSwingState(rider.instanceId);
        this.pvx = 0;
        this.pvy = 0;
        this.keysHeld.clear();
        this.mouseDown = false;
        sound.playPickup();
        this.showToast('Spam Pump [Space] to fly higher — spin really fast for a full loop!');
      }
    } else if (this.swingState && (!rider || rider.peerId !== this.coopLocalId)) {
      // Another player took or host cleared swing lock
      this.swingState = null;
    }
    this.hudDirty = true;
    this.pushHud(true);
  }

  public handleCoopSwingDenied(occupiedBy: string): void {
    sound.playMineHit(false);
    this.showToast(`${occupiedBy} is already riding this swing!`);
    this.hudDirty = true;
    this.pushHud(true);
  }

  public getCurrentSwingRider(): CoopSwingRiderState | null {
    return this.coopSwingRider;
  }

  public applyCoopRoastState(peerId: string, state: CoopRoastingPeer | null): void {
    if (!peerId || peerId === this.coopLocalId) return;
    if (!state) {
      this.coopRoastingPeers.delete(peerId);
    } else {
      this.coopRoastingPeers.set(peerId, { ...state });
    }
    this.hudDirty = true;
  }

  public updateLocalRoastState(
    state: { distance: number; roast: number; finished: boolean } | null,
  ): void {
    if (!state) {
      this.localRoastState = null;
      this.coopCallbacks?.onRoastState?.(null);
      return;
    }
    const next = { ...state, instanceId: this.activeCampfireInstanceId };
    this.localRoastState = next;
    const localName =
      this.coopMembers.find((m) => m.id === this.coopLocalId)?.name || 'You';
    this.coopCallbacks?.onRoastState?.({
      peerId: this.coopLocalId,
      peerName: localName,
      instanceId: next.instanceId,
      distance: next.distance,
      roast: next.roast,
      finished: next.finished,
    });
  }

  private getCampfireRoasterVisuals(instanceId: string): CampfireRoasterVisual[] {
    const out: CampfireRoasterVisual[] = [];
    if (this.marshmallowModalOpen && this.localRoastState && this.localRoastState.instanceId === instanceId) {
      out.push({
        peerName: 'You',
        distance: this.localRoastState.distance,
        roast: this.localRoastState.roast,
        finished: this.localRoastState.finished,
      });
    }
    for (const r of this.coopRoastingPeers.values()) {
      if (!r.instanceId || r.instanceId === instanceId) {
        out.push({
          peerName: r.peerName,
          distance: r.distance,
          roast: r.roast,
          finished: r.finished,
        });
      }
    }
    return out;
  }

  public setMarshmallowModalOpen(open: boolean, campfireInstanceId?: string | null): void {
    this.marshmallowModalOpen = open;
    if (open) {
      this.activeCampfireInstanceId = campfireInstanceId ?? this.activeCampfireInstanceId;
      this.forgeOpen = false;
      this.furnaceOpen = false;
      this.gemModalOpen = false;
      this.backpackOpen = false;
      this.raceModalOpen = false;
      this.blueprintModalOpen = false;
      this.pedestalModalInstanceId = null;
      this.neighborModalOpen = false;
      this.settingsOpen = false;
      this.swingState = null;
      this.seatState = null;
    } else {
      this.activeCampfireInstanceId = null;
      this.updateLocalRoastState(null);
    }
    this.keysHeld.clear();
    this.mouseDown = false;
    this.hudDirty = true;
    this.pushHud(true);
  }

  public completeMarshmallowRoast(tierLabel: string, perfect: boolean): void {
    if (perfect) {
      sound.playCosmicChime();
      this.spawnBurst(this.px, this.py - 10, 18, '#fbbf24', '#fef08a');
      this.showToast(`PERFECT! Roasted a ${tierLabel} marshmallow!`);
    } else if (tierLabel === 'Burnt') {
      sound.playMineHit(false);
      this.showToast('Oops! Your marshmallow is Burnt!');
    } else {
      sound.playPickup();
      this.showToast(`Marshmallow result: ${tierLabel}.`);
    }
    this.hudDirty = true;
    this.pushHud(true);
  }

  public startSwinging(instanceId: string): void {
    const activePlaced = this.getActivePlacedFurniture();
    const pf = activePlaced.find((p) => p.instanceId === instanceId && p.id === 'garden_swing');
    if (!pf) return;
    // Enforce 1 person per swing in co-op!
    if (this.coopSwingRider && this.coopSwingRider.instanceId === instanceId && this.coopSwingRider.peerId !== this.coopLocalId) {
      sound.playMineHit(false);
      this.showToast(`${this.coopSwingRider.peerName} is already riding this swing!`);
      this.hudDirty = true;
      this.pushHud(true);
      return;
    }
    if (this.isCoopGuest() && this.coopCallbacks?.onSwingRequest) {
      this.coopCallbacks.onSwingRequest(instanceId);
      return;
    }
    this.swingState = createSwingState(instanceId);
    this.seatState = null;
    this.pvx = 0;
    this.pvy = 0;
    this.keysHeld.clear();
    this.mouseDown = false;
    const localName = this.coopMembers.find((m) => m.id === this.coopLocalId)?.name || 'Host';
    if (this.coopTeamSize > 1) {
      const rider: CoopSwingRiderState = {
        instanceId,
        peerId: this.coopLocalId,
        peerName: localName,
        angle: this.swingState.angle,
        omega: this.swingState.omega,
        fullLoops: 0,
      };
      this.coopSwingRider = rider;
      this.coopCallbacks?.onSwingState?.(rider);
    }
    sound.playPickup();
    this.showToast('Spam Pump [Space] to fly higher — spin really fast for a full loop!');
    this.hudDirty = true;
    this.pushHud(true);
  }

  public pumpCurrentSwing(): void {
    if (!this.swingState) return;
    this.swingState = pumpSwing(this.swingState);
    const pf = this.getActivePlacedFurniture().find((p) => p.instanceId === this.swingState?.instanceId);
    if (pf) {
      const eff = getEffectiveFurnitureSize('garden_swing', pf.rotation ?? 0);
      const cx = (pf.tx + eff.tileW * 0.5) * TILE_SIZE;
      const cy = (pf.ty + eff.tileH * 0.5) * TILE_SIZE;
      this.spawnBurst(cx, cy, 3, '#fde68a', '#fef9c3');
    }
    if (this.coopTeamSize > 1) {
      const localName = this.coopMembers.find((m) => m.id === this.coopLocalId)?.name || 'Player';
      this.coopCallbacks?.onSwingState?.({
        instanceId: this.swingState.instanceId,
        peerId: this.coopLocalId,
        peerName: localName,
        angle: this.swingState.angle,
        omega: this.swingState.omega,
        fullLoops: this.swingState.fullLoops,
      });
    }
    sound.playSwing(false);
    this.hudDirty = true;
    this.pushHud(true);
  }

  public stopSwinging(): void {
    if (!this.swingState) return;
    const prevInstanceId = this.swingState.instanceId;
    const pf = this.getActivePlacedFurniture().find((p) => p.instanceId === prevInstanceId);
    const loops = this.swingState.fullLoops;
    this.swingState = null;
    if (this.coopSwingRider?.peerId === this.coopLocalId) {
      this.coopSwingRider = null;
    }
    if (this.isCoopGuest()) {
      this.coopCallbacks?.onSwingLeave?.(prevInstanceId);
    } else if (this.coopTeamSize > 1) {
      this.coopCallbacks?.onSwingState?.(null);
    }
    if (pf) {
      const eff = getEffectiveFurnitureSize('garden_swing', pf.rotation ?? 0);
      this.px = (pf.tx + eff.tileW * 0.5) * TILE_SIZE;
      this.py = (pf.ty + eff.tileH) * TILE_SIZE + 8;
    }
    sound.playPickup();
    this.showToast(
      loops > 0
        ? `Hopped off! You pulled off ${loops} full 360° loop${loops === 1 ? '' : 's'}!`
        : 'Hopped off the garden swing.',
    );
    this.hudDirty = true;
    this.pushHud(true);
  }

  public sitOnSeat(pf: PlacedFurniture): void {
    const eff = getEffectiveFurnitureSize(pf.id, pf.rotation ?? 0);
    const sx = (pf.tx + eff.tileW * 0.5) * TILE_SIZE;
    const sy = (pf.ty + eff.tileH * 0.5) * TILE_SIZE - 4;
    this.seatState = { instanceId: pf.instanceId, x: sx, y: sy };
    this.px = sx;
    this.py = sy;
    this.pvx = 0;
    this.pvy = 0;
    this.keysHeld.clear();
    sound.playPickup();
    this.showToast(`Relaxing on the ${getFurnitureDef(pf.id).name}. Move or press E to stand up.`);
    this.hudDirty = true;
    this.pushHud(true);
  }

  public standUpFromSeat(): void {
    if (!this.seatState) return;
    const pf = this.getActivePlacedFurniture().find((p) => p.instanceId === this.seatState?.instanceId);
    this.seatState = null;
    if (pf) {
      const eff = getEffectiveFurnitureSize(pf.id, pf.rotation ?? 0);
      const candidates = [
        { tx: pf.tx, ty: pf.ty + eff.tileH },
        { tx: pf.tx - 1, ty: pf.ty },
        { tx: pf.tx + eff.tileW, ty: pf.ty },
        { tx: pf.tx, ty: pf.ty - 1 },
      ];
      for (const c of candidates) {
        if (!this.isTileBlocked(c.tx, c.ty)) {
          this.px = c.tx * TILE_SIZE + TILE_SIZE * 0.5;
          this.py = c.ty * TILE_SIZE + TILE_SIZE * 0.5;
          break;
        }
      }
    }
    sound.playPickup();
    this.hudDirty = true;
    this.pushHud(true);
  }

  public enterHouse(): void {
    this.zone = 'house';
    this.px = HOUSE_SPAWN_TILE.x * TILE_SIZE;
    this.py = HOUSE_SPAWN_TILE.y * TILE_SIZE;
    this.pvx = 0;
    this.pvy = 0;
    this.camX = (HOUSE_WIDTH * TILE_SIZE) / 2;
    this.camY = (HOUSE_HEIGHT * TILE_SIZE) / 2;
    this.houseSleepTimer = 0;
    this.swingState = null;
    this.seatState = null;
    this.marshmallowModalOpen = false;
    this.pedestalModalInstanceId = null;
    this.movingStationKind = null;
    sound.playPickup();
    this.hudDirty = true;
    this.pushHud(true);
  }

  public exitHouse(): void {
    this.zone = 'surface';
    this.px = COTTAGE_RETURN_POS.x;
    this.py = COTTAGE_RETURN_POS.y;
    this.pvx = 0;
    this.pvy = 0;
    this.houseSleepTimer = 0;
    this.seatState = null;
    this.blueprintModalOpen = false;
    this.pedestalModalInstanceId = null;
    this.camX = this.px;
    this.camY = this.py;
    this.clampCameraToWorld();
    sound.playPickup();
    this.hudDirty = true;
    this.pushHud(true);
  }

  public setEditFurnitureMode(enabled: boolean): void {
    if (this.isCoopGuest() && enabled) {
      this.showToast("Only the team host can edit the host's garden & cottage!");
      return;
    }
    this.editFurnitureMode = enabled;
    if (enabled) {
      this.blueprintModalOpen = false;
      this.furnitureSidebarOpen = true;
      if (this.zone !== 'surface' && this.zone !== 'house') {
        this.exitHouse();
      }
      this.showToast('Edit Mode ON — approach items to Move [E] or Pick Up [F], or use the side panel!');
    } else {
      this.cancelPlacingFurniture();
    }
    this.hudDirty = true;
    this.pushHud(true);
  }

  public setFurnitureSidebarOpen(open: boolean): void {
    this.furnitureSidebarOpen = open;
    this.hudDirty = true;
    this.pushHud(true);
  }

  public setPedestalModalInstanceId(instanceId: string | null): void {
    this.pedestalModalInstanceId = instanceId;
    if (instanceId) {
      this.forgeOpen = false;
      this.furnaceOpen = false;
      this.gemModalOpen = false;
      this.backpackOpen = false;
      this.raceModalOpen = false;
      this.blueprintModalOpen = false;
      this.marshmallowModalOpen = false;
      this.neighborModalOpen = false;
      this.settingsOpen = false;
    }
    this.keysHeld.clear();
    this.mouseDown = false;
    this.hudDirty = true;
    this.pushHud(true);
  }

  public setPedestalGear(instanceId: string, gearId: string | null): void {
    if (this.isCoopGuest()) {
      this.showToast('Only the host can change gear on their pedestals.');
      return;
    }
    const idx = this.placedFurniture.findIndex(
      (p) => p.instanceId === instanceId && p.id === 'gear_pedestal',
    );
    if (idx < 0) return;
    const target = this.placedFurniture[idx];
    const currentGear = target.displayGear;
    if (!gearId) {
      if (!currentGear) return;
      this.backpackGear = [this.normalizeGearItem(currentGear), ...this.backpackGear];
      this.placedFurniture = this.placedFurniture.map((p, i) =>
        i === idx ? { ...p, displayGear: undefined } : p,
      );
      sound.playPickup();
      this.showToast(`Retrieved ${currentGear.name} back to your Backpack.`);
    } else {
      const bIdx = this.backpackGear.findIndex((g) => g.id === gearId);
      if (bIdx < 0) return;
      const chosen = this.backpackGear[bIdx];
      const nextBag = this.backpackGear.filter((_, i) => i !== bIdx);
      if (currentGear) {
        nextBag.unshift(this.normalizeGearItem(currentGear));
      }
      this.backpackGear = nextBag;
      this.placedFurniture = this.placedFurniture.map((p, i) =>
        i === idx ? { ...p, displayGear: { ...chosen } } : p,
      );
      sound.playCosmicChime();
      this.showToast(`Placed ${chosen.name} on the Display Pedestal!`);
    }
    this.saveToStorage();
    this.notifyGardenChanged();
    this.hudDirty = true;
    this.pushHud(true);
  }

  public unlockBlueprint(id: FurnitureId): void {
    const res = unlockBlueprintRule(
      id,
      this.unlockedBlueprints,
      this.gold,
      this.stash,
      this.getAllDefeatedBossKinds(),
    );
    this.showToast(res.message);
    if (!res.ok) {
      sound.playMineHit(false);
      this.hudDirty = true;
      this.pushHud(true);
      return;
    }
    this.unlockedBlueprints = res.nextUnlocked;
    this.gold = res.nextGold;
    this.stash = res.nextStash;
    sound.playCosmicChime();
    this.saveToStorage();
    this.hudDirty = true;
    this.pushHud(true);
  }

  public buildFurniture(id: FurnitureId): void {
    const res = buildFurnitureRule(
      id,
      this.unlockedBlueprints,
      this.ownedFurniture,
      this.gold,
      this.placedFurniture,
    );
    this.showToast(res.message);
    if (!res.ok) {
      sound.playMineHit(false);
      this.hudDirty = true;
      this.pushHud(true);
      return;
    }
    this.ownedFurniture = res.nextOwned;
    this.gold = res.nextGold;
    sound.playPickup();
    this.saveToStorage();
    this.hudDirty = true;
    this.pushHud(true);
  }

  public startPlacingFurniture(id: FurnitureId): void {
    if (this.isCoopGuest()) {
      this.showToast("Only the team host can edit the host's garden & cottage!");
      return;
    }
    if ((this.ownedFurniture[id] ?? 0) <= 0) {
      this.showToast('Build one first before placing it!');
      return;
    }
    this.blueprintModalOpen = false;
    this.movingFurnitureId = null;
    this.movingFurnitureBackup = null;
    this.movingStationKind = null;
    this.placingRotation = 0;
    const def = getFurnitureDef(id);
    if (this.zone === 'house' && !isFurnitureAllowedInZone(id, 'house')) {
      this.exitHouse();
    }
    if (this.zone !== 'surface' && this.zone !== 'house') {
      this.showToast('Head back to your Garden Smithy or Cottage to place furniture!');
      this.hudDirty = true;
      this.pushHud(true);
      return;
    }
    this.placingFurnitureId = id;
    this.placementPointerActive = false;
    this.showToast(`Click/tap to place ${def.name} · [R] Rotate · [Esc] Cancel`);
    this.hudDirty = true;
    this.pushHud(true);
  }

  public startMovingPlacedFurniture(instanceId: string): void {
    if (this.isCoopGuest()) {
      this.showToast("Only the team host can move furniture!");
      return;
    }
    const target = this.placedFurniture.find((p) => p.instanceId === instanceId);
    if (!target) return;
    const targetZone: FurnitureZone = target.zone ?? 'surface';
    if (this.zone !== targetZone) {
      if (targetZone === 'house') this.enterHouse();
      else this.exitHouse();
    }
    this.blueprintModalOpen = false;
    this.movingStationKind = null;
    this.movingFurnitureId = target.instanceId;
    this.movingFurnitureBackup = { ...target };
    this.placingFurnitureId = target.id;
    this.placingRotation = target.rotation ?? 0;
    this.placementPointerActive = false;
    this.showToast(`Moving ${getFurnitureDef(target.id).name} · [R] Rotate · [Esc] Cancel`);
    this.hudDirty = true;
    this.pushHud(true);
  }

  public rotatePlacedFurnitureInPlace(instanceId: string): void {
    if (this.isCoopGuest()) return;
    const idx = this.placedFurniture.findIndex((p) => p.instanceId === instanceId);
    if (idx < 0) return;
    const pf = this.placedFurniture[idx];
    const nextRot = (((pf.rotation ?? 0) + 1) % 4) as FurnitureRotation;
    const zone: FurnitureZone = pf.zone ?? 'surface';
    const isBlocked =
      zone === 'house'
        ? (x: number, y: number) => this.isHouseTileBlockedForFurniture(x, y)
        : (x: number, y: number) => this.isSurfaceTileBlockedForFurniture(x, y);
    if (
      !canPlaceFurnitureAt(pf.id, pf.tx, pf.ty, this.placedFurniture, isBlocked, {
        zone,
        rotation: nextRot,
        ignoreInstanceId: pf.instanceId,
      })
    ) {
      sound.playMineHit(false);
      this.showToast('Not enough room to rotate here!');
      return;
    }
    this.placedFurniture = this.placedFurniture.map((p, i) =>
      i === idx ? { ...p, rotation: nextRot } : p,
    );
    sound.playPickup();
    this.saveToStorage();
    this.notifyGardenChanged();
    this.hudDirty = true;
    this.pushHud(true);
  }

  public startMovingStation(kind: StationKind): void {
    if (this.isCoopGuest()) {
      this.showToast('Only the team host can move forging stations!');
      return;
    }
    if (this.zone === 'house') {
      this.exitHouse();
    }
    if (this.zone !== 'surface') {
      this.showToast('Return to your Garden Smithy to move stations!');
      return;
    }
    this.blueprintModalOpen = false;
    this.placingFurnitureId = null;
    this.movingFurnitureId = null;
    this.movingFurnitureBackup = null;
    this.movingStationKind = kind;
    this.placementPointerActive = false;
    const label = kind === 'anvil' ? 'Anvil' : kind === 'furnace' ? 'Furnace' : 'Race Table';
    this.showToast(`Click/tap an open garden tile to move your ${label} (Esc to cancel)`);
    this.hudDirty = true;
    this.pushHud(true);
  }

  public rotatePlacingFurniture(): void {
    if (!this.placingFurnitureId) return;
    this.placingRotation = ((this.placingRotation + 1) % 4) as FurnitureRotation;
    sound.playPickup();
    this.hudDirty = true;
    this.pushHud(true);
  }

  public cancelPlacingFurniture(): void {
    if (!this.placingFurnitureId && !this.movingStationKind) return;
    this.placingFurnitureId = null;
    this.movingFurnitureId = null;
    this.movingFurnitureBackup = null;
    this.movingStationKind = null;
    this.placingRotation = 0;
    this.placementPointerActive = false;
    this.showToast('Placement cancelled.');
    this.hudDirty = true;
    this.pushHud(true);
  }

  public confirmPlaceFurniture(): void {
    if (this.movingStationKind && this.zone === 'surface') {
      const target = this.getCurrentStationPlacementTile();
      if (target) this.tryMoveStationAt(target.tx, target.ty);
      return;
    }
    if (!this.placingFurnitureId || (this.zone !== 'surface' && this.zone !== 'house')) return;
    const target = this.getCurrentPlacementTile(this.placingFurnitureId);
    if (!target) {
      this.showToast('Cannot find an open spot nearby!');
      return;
    }
    this.tryPlaceFurnitureAt(target.tx, target.ty);
  }

  private getCurrentStationPlacementTile(): { tx: number; ty: number } {
    if (this.placementPointerActive && this.hasPointerMoved) {
      const w = this.screenToWorld(this.pointerScreenX, this.pointerScreenY);
      return { tx: Math.floor(w.x / TILE_SIZE), ty: Math.floor(w.y / TILE_SIZE) };
    }
    return {
      tx: Math.floor(this.px / TILE_SIZE) + 1,
      ty: Math.floor(this.py / TILE_SIZE),
    };
  }

  private canMoveStationTo(kind: StationKind, tx: number, ty: number): boolean {
    if (tx < 1 || ty < 3 || tx >= SURFACE_WIDTH - 1 || ty >= SURFACE_HEIGHT - 1) return false;
    const t = this.surfaceTiles[ty * SURFACE_WIDTH + tx];
    if (t === 3 || t === 4 || t === 5) return false;
    if (tx >= 8 && tx <= 9 && ty >= 9 && ty <= 10) return false; // doorway
    if (tx >= 26 && tx <= 28 && ty >= 11 && ty <= 13) return false; // cave mouth
    if (tx === SIGNPOST_TILE.x && ty === SIGNPOST_TILE.y) return false;
    const pos = this.stationPositions;
    if (kind !== 'anvil' && tx === pos.anvil.tx && ty === pos.anvil.ty) return false;
    if (kind !== 'furnace' && tx === pos.furnace.tx && ty === pos.furnace.ty) return false;
    if (kind !== 'raceAltar' && tx === pos.raceAltar.tx && ty === pos.raceAltar.ty) return false;
    for (const pf of this.placedFurniture) {
      if ((pf.zone ?? 'surface') !== 'surface') continue;
      const eff = getEffectiveFurnitureSize(pf.id, pf.rotation ?? 0);
      if (tx >= pf.tx && tx < pf.tx + eff.tileW && ty >= pf.ty && ty < pf.ty + eff.tileH) {
        return false;
      }
    }
    return true;
  }

  private tryMoveStationAt(tx: number, ty: number): void {
    const kind = this.movingStationKind;
    if (!kind) return;
    if (!this.canMoveStationTo(kind, tx, ty)) {
      sound.playMineHit(false);
      this.showToast('Pick an open grass/path tile for that station!');
      this.hudDirty = true;
      this.pushHud(true);
      return;
    }
    this.stationPositions = {
      ...this.stationPositions,
      [kind]: { tx, ty },
    };
    this.movingStationKind = null;
    this.placementPointerActive = false;
    sound.playOreBreak();
    const label = kind === 'anvil' ? 'Anvil' : kind === 'furnace' ? 'Furnace' : 'Race Table';
    this.spawnBurst(tx * TILE_SIZE + 16, ty * TILE_SIZE + 16, 14, '#fde68a', '#38bdf8');
    this.showToast(`Moved ${label}!`);
    this.saveToStorage();
    this.notifyGardenChanged();
    this.hudDirty = true;
    this.pushHud(true);
  }

  private isHouseTileBlockedForFurniture(tx: number, ty: number): boolean {
    if (tx < 1 || tx >= HOUSE_WIDTH - 1 || ty < 2 || ty >= HOUSE_HEIGHT - 1) return true;
    if (
      tx >= HOUSE_BED_RECT.x &&
      tx < HOUSE_BED_RECT.x + HOUSE_BED_RECT.w &&
      ty >= HOUSE_BED_RECT.y &&
      ty < HOUSE_BED_RECT.y + HOUSE_BED_RECT.h
    ) return true;
    if (
      tx >= HOUSE_BLUEPRINT_RECT.x &&
      tx < HOUSE_BLUEPRINT_RECT.x + HOUSE_BLUEPRINT_RECT.w &&
      ty >= HOUSE_BLUEPRINT_RECT.y &&
      ty < HOUSE_BLUEPRINT_RECT.y + HOUSE_BLUEPRINT_RECT.h
    ) return true;
    if (
      tx >= HOUSE_TABLE_RECT.x &&
      tx < HOUSE_TABLE_RECT.x + HOUSE_TABLE_RECT.w &&
      ty >= HOUSE_TABLE_RECT.y &&
      ty < HOUSE_TABLE_RECT.y + HOUSE_TABLE_RECT.h
    ) return true;
    if (tx === HOUSE_CHAIR_LEFT.x && ty === HOUSE_CHAIR_LEFT.y) return true;
    if (tx === HOUSE_CHAIR_RIGHT.x && ty === HOUSE_CHAIR_RIGHT.y) return true;
    return false;
  }

  private getCurrentPlacementTile(id: FurnitureId): { tx: number; ty: number } | null {
    const eff = getEffectiveFurnitureSize(id, this.placingRotation);
    const zone: FurnitureZone = this.zone === 'house' ? 'house' : 'surface';
    const isBlocked =
      zone === 'house'
        ? (x: number, y: number) => this.isHouseTileBlockedForFurniture(x, y)
        : (x: number, y: number) => this.isSurfaceTileBlockedForFurniture(x, y);
    if (this.placementPointerActive && this.hasPointerMoved) {
      const w = this.screenToWorld(this.pointerScreenX, this.pointerScreenY);
      return {
        tx: Math.floor(w.x / TILE_SIZE - (eff.tileW - 1) * 0.5),
        ty: Math.floor(w.y / TILE_SIZE - (eff.tileH - 1) * 0.5),
      };
    }
    const originTx = Math.floor(this.px / TILE_SIZE);
    const originTy = Math.floor(this.py / TILE_SIZE);
    const near = findNearestValidFurnitureTile(id, originTx, originTy, this.placedFurniture, isBlocked, 10, {
      zone,
      rotation: this.placingRotation,
      ignoreInstanceId: this.movingFurnitureId ?? undefined,
    });
    return near ?? { tx: originTx + 1, ty: originTy };
  }

  private findNearestPlacedFurnitureInZone(zone: FurnitureZone): PlacedFurniture | null {
    const list = this.getActivePlacedFurniture();
    let best: PlacedFurniture | null = null;
    let bestDist = 72;
    for (const pf of list) {
      if ((pf.zone ?? 'surface') !== zone) continue;
      const eff = getEffectiveFurnitureSize(pf.id, pf.rotation ?? 0);
      const cx = (pf.tx + eff.tileW * 0.5) * TILE_SIZE;
      const cy = (pf.ty + eff.tileH * 0.5) * TILE_SIZE;
      const d = Math.hypot(this.px - cx, this.py - cy);
      if (d < Math.max(eff.tileW, eff.tileH) * 24 + 28 && d < bestDist) {
        bestDist = d;
        best = pf;
      }
    }
    return best;
  }

  public pickUpPlacedFurniture(instanceId: string): void {
    if (this.isCoopGuest()) {
      this.showToast('Only the team host can pick up furniture!');
      return;
    }
    const res = removePlacedFurniture(this.placedFurniture, this.ownedFurniture, instanceId);
    if (!res.ok || !res.removed) return;
    // Safely return any gear displayed on a pedestal back to the player's Backpack!
    if (res.removed.displayGear) {
      this.backpackGear = [this.normalizeGearItem(res.removed.displayGear), ...this.backpackGear];
      this.showToast(
        `Picked up ${getFurnitureDef(res.removed.id).name} (${res.removed.displayGear.name} returned to Bag).`,
      );
    } else {
      this.showToast(`Picked up ${getFurnitureDef(res.removed.id).name}.`);
    }
    this.placedFurniture = res.nextPlaced;
    this.ownedFurniture = res.nextOwned;
    if (this.activeFurnitureInstanceId === instanceId) {
      this.activeFurnitureInstanceId = null;
      this.activeFurnitureTimer = 0;
    }
    if (this.seatState?.instanceId === instanceId) {
      this.seatState = null;
    }
    if (this.swingState?.instanceId === instanceId) {
      this.swingState = null;
    }
    if (this.pedestalModalInstanceId === instanceId) {
      this.pedestalModalInstanceId = null;
    }
    sound.playPickup();
    this.saveToStorage();
    this.notifyGardenChanged();
    this.hudDirty = true;
    this.pushHud(true);
  }

  private tryPlaceFurnitureAt(tx: number, ty: number): void {
    if (!this.placingFurnitureId) return;
    const id = this.placingFurnitureId;
    const zone: FurnitureZone = this.zone === 'house' ? 'house' : 'surface';
    const isBlocked =
      zone === 'house'
        ? (x: number, y: number) => this.isHouseTileBlockedForFurniture(x, y)
        : (x: number, y: number) => this.isSurfaceTileBlockedForFurniture(x, y);
    const eff = getEffectiveFurnitureSize(id, this.placingRotation);
    const def = getFurnitureDef(id);

    // Moving an existing placed item (preserves instanceId & displayGear!)
    if (this.movingFurnitureId && this.movingFurnitureBackup) {
      if (
        !canPlaceFurnitureAt(id, tx, ty, this.placedFurniture, isBlocked, {
          zone,
          rotation: this.placingRotation,
          ignoreInstanceId: this.movingFurnitureId,
        })
      ) {
        sound.playMineHit(false);
        this.showToast('Cannot move there — pick an open spot!');
        this.hudDirty = true;
        this.pushHud(true);
        return;
      }
      this.placedFurniture = this.placedFurniture.map((p) =>
        p.instanceId === this.movingFurnitureId
          ? { ...p, tx, ty, zone, rotation: this.placingRotation }
          : p,
      );
      this.movingFurnitureId = null;
      this.movingFurnitureBackup = null;
      this.placingFurnitureId = null;
      this.placementPointerActive = false;
      sound.playOreBreak();
      this.spawnBurst(
        (tx + eff.tileW * 0.5) * TILE_SIZE,
        (ty + eff.tileH * 0.5) * TILE_SIZE,
        12,
        '#fde68a',
        def.accentColor,
      );
      this.showToast(`Moved ${def.name}!`);
      this.saveToStorage();
      this.notifyGardenChanged();
      this.hudDirty = true;
      this.pushHud(true);
      return;
    }

    const res = placeFurnitureRule(
      id,
      tx,
      ty,
      this.ownedFurniture,
      this.placedFurniture,
      isBlocked,
      `furn_${Date.now()}_${this.nextFurnitureSeq++}`,
      { zone, rotation: this.placingRotation },
    );
    if (!res.ok) {
      sound.playMineHit(false);
      this.showToast(res.message);
      this.hudDirty = true;
      this.pushHud(true);
      return;
    }
    this.ownedFurniture = res.nextOwned;
    this.placedFurniture = res.nextPlaced;
    sound.playOreBreak();
    // Prevent trapping the player inside newly placed solid furniture
    if (!def.walkable) {
      const ptx = Math.floor(this.px / TILE_SIZE);
      const pty = Math.floor(this.py / TILE_SIZE);
      if (ptx >= tx && ptx < tx + eff.tileW && pty >= ty && pty < ty + eff.tileH) {
        const candidates = [
          { x: tx - 1, y: pty },
          { x: tx + eff.tileW, y: pty },
          { x: ptx, y: ty + eff.tileH },
          { x: ptx, y: ty - 1 },
        ];
        for (const c of candidates) {
          if (!this.isTileBlocked(c.x, c.y)) {
            this.px = c.x * TILE_SIZE + TILE_SIZE * 0.5;
            this.py = c.y * TILE_SIZE + TILE_SIZE * 0.5;
            break;
          }
        }
      }
    }
    this.spawnBurst(
      (tx + eff.tileW * 0.5) * TILE_SIZE,
      (ty + eff.tileH * 0.5) * TILE_SIZE,
      14,
      '#fde68a',
      def.accentColor,
    );
    this.showToast(res.message);
    if ((this.ownedFurniture[id] ?? 0) <= 0) {
      this.placingFurnitureId = null;
      this.placementPointerActive = false;
    }
    this.saveToStorage();
    this.notifyGardenChanged();
    this.hudDirty = true;
    this.pushHud(true);
  }

  private getRaceBonuses() {
    const rb = computeRaceBonuses(this.equippedRaces);
    const ub = computeCharUpgradeBonuses(this.charUpgrades);
    const sb = computeBossStatueBonuses(this.getActivePlacedFurniture());
    return {
      damageMult: rb.damageMult + ub.damagePct + sb.damagePct,
      gemDamageMult: rb.gemDamageMult + ub.gemDamagePct + sb.gemDamagePct,
      defenseBonus: Math.min(0.7, rb.defenseBonus + ub.defenseBonus + sb.defensePct),
      maxHpMult: rb.maxHpMult + ub.maxHpPct + sb.hpPct,
      moveSpeedMult: rb.moveSpeedMult + ub.moveSpeedPct + sb.speedPct,
      cooldownMult: Math.max(0.28, rb.cooldownMult - ub.cooldownReducePct - sb.cooldownPct),
      minePowerMult: rb.minePowerMult,
      oreDropMult: rb.oreDropMult + ub.oreDropPct,
      goldMult: rb.goldMult,
      forgeLevelBonus: rb.forgeLevelBonus,
      healOnKillPct: rb.healOnKillPct,
      regenPerSecPct: rb.regenPerSecPct,
      luckBonus: ub.luckBonus + sb.luckPct,
    };
  }

  private syncPlayerMaxHp(preserveRatio = false): void {
    const baseHp = this.armor.maxHp || 85;
    const nextMax = Math.max(20, Math.round(baseHp * this.getRaceBonuses().maxHpMult));
    if (preserveRatio && this.maxHp > 0) {
      const ratio = this.hp / this.maxHp;
      this.maxHp = nextMax;
      this.hp = Math.min(this.maxHp, Math.max(1, Math.round(this.maxHp * ratio)));
    } else {
      this.maxHp = nextMax;
      this.hp = Math.min(this.hp, this.maxHp);
    }
  }

  public rollNewRace(): { race: RaceDef; isNew: boolean; refund: number } | null {
    if (this.essences < RACE_ROLL_COST) {
      this.showToast(`Need ${RACE_ROLL_COST} Monster Essences to roll a race!`);
      return null;
    }
    this.essences -= RACE_ROLL_COST;
    const luck = this.getRaceBonuses().luckBonus;
    const rolled = rollRace(Math.random, luck);
    const isNew = !this.ownedRaces.includes(rolled.id);
    let refund = 0;
    if (isNew) {
      this.ownedRaces = [...this.ownedRaces, rolled.id];
    } else {
      refund = getDuplicateRaceRefund(rolled.rarity);
      this.essences += refund;
    }
    sound.playCosmicChime();
    this.spawnBurst(this.px, this.py, isNew ? 26 : 14, rolled.color, rolled.accent);
    this.showToast(
      isNew
        ? `Unlocked ${rolled.rarity.toUpperCase()} race: ${rolled.name}!`
        : `Duplicate ${rolled.name} (${rolled.rarity.toUpperCase()}) — refunded +${refund} Ess!`,
    );
    this.saveToStorage();
    this.hudDirty = true;
    this.pushHud(true);
    return { race: rolled, isNew, refund };
  }

  public sellGem(gemId: string): { ok: boolean; essences: number; fragments: number } {
    const idx = this.gems.findIndex((g) => g.id === gemId);
    if (idx < 0) return { ok: false, essences: 0, fragments: 0 };
    const gem = this.gems[idx];
    const reward = getGemSellReward(gem);
    this.gems.splice(idx, 1);
    this.essences += reward.essences;
    this.gemFragments += reward.fragments;
    sound.playPickup();
    this.showToast(
      `Sold ${getGemDisplayName(gem)} for +${reward.essences} Ess & +${reward.fragments} Frag!`,
    );
    this.saveToStorage();
    this.hudDirty = true;
    this.pushHud(true);
    return { ok: true, essences: reward.essences, fragments: reward.fragments };
  }

  public upgradeCharStat(stat: CharUpgradeStat): boolean {
    const def = CHAR_UPGRADES[stat];
    const current = this.charUpgrades[stat] ?? 0;
    if (current >= def.maxLevel) {
      this.showToast(`${def.label} is already maxed!`);
      return false;
    }
    const cost = getCharUpgradeCost(stat, current);
    if (this.gemFragments < cost) {
      this.showToast(`Need ${cost} Gem Fragments to upgrade ${def.label}.`);
      return false;
    }
    this.gemFragments -= cost;
    this.charUpgrades = { ...this.charUpgrades, [stat]: current + 1 };
    if (stat === 'hp') {
      this.syncPlayerMaxHp(true);
    }
    sound.playCosmicChime();
    this.showToast(`Upgraded ${def.label} to Lv.${current + 1}!`);
    this.saveToStorage();
    this.hudDirty = true;
    this.pushHud(true);
    return true;
  }

  public toggleEquipRace(raceId: RaceId): { ok: boolean; message: string } {
    const res = toggleEquipRace(this.ownedRaces, this.equippedRaces, raceId);
    if (!res.ok) {
      this.showToast(res.message);
      return res;
    }
    this.equippedRaces = res.equippedRaces;
    this.syncPlayerMaxHp(true);
    sound.playPickup();
    this.showToast(res.message);
    this.saveToStorage();
    this.hudDirty = true;
    this.pushHud(true);
    return res;
  }

  public setScreenShake(enabled: boolean): void {
    this.settings = { ...this.settings, screenShake: enabled };
    if (!enabled) {
      this.trauma = 0;
    }
    this.saveSettings();
    this.hudDirty = true;
    this.pushHud(true);
  }

  public setSoundEnabled(enabled: boolean): void {
    this.settings = { ...this.settings, soundEnabled: enabled };
    sound.muted = !enabled;
    this.saveSettings();
    this.hudDirty = true;
    this.pushHud(true);
  }

  public setAutoGodHit(enabled: boolean): void {
    this.settings = { ...this.settings, autoGodHit: enabled };
    this.saveSettings();
    this.hudDirty = true;
    this.pushHud(true);
  }

  public setAutoWhiteHot(enabled: boolean): void {
    this.settings = { ...this.settings, autoWhiteHot: enabled };
    this.saveSettings();
    this.hudDirty = true;
    this.pushHud(true);
  }

  public setAutoBullseyeQuench(enabled: boolean): void {
    this.settings = { ...this.settings, autoBullseyeQuench: enabled };
    this.saveSettings();
    this.hudDirty = true;
    this.pushHud(true);
  }

  public setUnbreakableGear(enabled: boolean): void {
    this.settings = { ...this.settings, unbreakableGear: enabled };
    this.saveSettings();
    this.hudDirty = true;
    this.pushHud(true);
  }

  public setGuaranteedOrbitReturn(enabled: boolean): void {
    this.settings = { ...this.settings, guaranteedOrbitReturn: enabled };
    this.saveSettings();
    this.hudDirty = true;
    this.pushHud(true);
  }

  public setSantaTheme(enabled: boolean): void {
    this.settings = { ...this.settings, santaTheme: enabled };
    this.mapCacheDirty = true;
    if (enabled) {
      sound.playSantaChime();
    }
    this.saveSettings();
    this.hudDirty = true;
    this.pushHud(true);
  }

  public setEntryDepth(depth: number): void {
    const cap = Math.min(MAX_CAVE_DEPTH, Math.max(1, this.stats.maxDepthReached));
    this.entryDepth = Math.max(1, Math.min(cap, Math.round(depth)));
    sound.playPickup();
    this.showToast(`Cave rope set to Depth ${this.entryDepth}`);
    this.saveToStorage();
    this.hudDirty = true;
    this.pushHud(true);
  }

  public redeemCode(rawCode: string): RedeemCodeResult {
    if (!canRedeemCodesForName(this.playerName)) {
      return {
        ok: false,
        code: rawCode.trim().toUpperCase(),
        nextStash: this.stash,
        nextSettings: this.settings,
        nextGems: this.gems,
        nextEssences: this.essences,
        nextMaxDepthReached: this.stats.maxDepthReached,
        message: 'Codes are locked to the creator.',
      };
    }
    const res = redeemSecretCode(rawCode, this.stash, this.settings, {
      gems: this.gems,
      essences: this.essences,
      maxDepthReached: this.stats.maxDepthReached,
      weapon: this.weapon,
      pickaxe: this.pickaxe,
      armor: this.armor,
      backpackGear: this.backpackGear,
    });
    if (res.ok) {
      this.stash = res.nextStash;
      this.settings = res.nextSettings;
      this.gems = res.nextGems;
      this.essences = res.nextEssences;
      this.stats = {
        ...this.stats,
        maxDepthReached: Math.max(this.stats.maxDepthReached, res.nextMaxDepthReached),
      };
      if (res.nextWeapon) {
        if (res.isMasterGrant && this.weapon && this.weapon.id !== res.nextWeapon.id) {
          this.backpackGear = [this.weapon, ...this.backpackGear];
        }
        this.weapon = this.normalizeGearItem(res.nextWeapon);
        if (res.isMasterGrant) {
          this.activeTool = 'weapon';
          this.abilityCooldown = 0;
          this.rollCooldown = 0;
        }
      }
      if (res.nextPickaxe) {
        if (res.isMasterGrant && this.pickaxe && this.pickaxe.id !== res.nextPickaxe.id) {
          this.backpackGear = [this.pickaxe, ...this.backpackGear];
        }
        this.pickaxe = this.normalizeGearItem(res.nextPickaxe);
        if (res.isMasterGrant) {
          this.activeTool = 'pickaxe';
          this.fortuneCooldown = 0;
        }
      }
      if (res.nextArmor) {
        this.armor = this.normalizeGearItem(res.nextArmor);
        this.syncPlayerMaxHp(false);
        this.hp = this.maxHp;
      }
      if (res.unlockAllRaces) {
        this.ownedRaces = unlockAllRaces();
      }
      if (GAMEPLAY_CHEAT_CODES.has(res.code) && !this.cheatCodesUsed.includes(res.code)) {
        this.cheatCodesUsed = [...this.cheatCodesUsed, res.code];
        this.saveToStorage();
      }
      sound.muted = !this.settings.soundEnabled;

      if (res.code === 'ALLMINE') {
        sound.playOreBreak();
        this.saveToStorage();
        this.showToast('ALLMINE: +99 of all ores & coal!');
      } else if (res.code === 'SMACK') {
        sound.playForgeHammer();
        this.saveSettings();
        this.showToast('SMACK: Auto God Hit enabled!');
      } else if (res.code === 'BURN') {
        sound.playForgeHammer();
        this.saveSettings();
        this.showToast('BURN: Auto White-Hot forging enabled!');
      } else if (res.code === 'SPLASH') {
        sound.playQuenchSplash(30);
        this.saveSettings();
        this.showToast('SPLASH: Auto Quench Bullseye (+30) enabled!');
      } else if (res.code === 'HARD') {
        sound.playForgeHammer();
        this.saveSettings();
        this.showToast('HARD: Unbreakable Gear enabled!');
      } else if (res.code === 'COSMIC') {
        sound.playCosmicChime();
        this.spawnBurst(this.px, this.py, 26, '#c084fc', '#38bdf8');
        this.addTrauma(0.28);
        this.saveToStorage();
        this.showToast('COSMIC: Equipped gear infused (+20% all stats, Unbreakable)!');
      } else if (res.code === 'CELESTIAL') {
        sound.playCosmicChime();
        this.spawnBurst(this.px, this.py, 36, '#67e8f9', '#fef08a');
        this.addTrauma(0.32);
        this.saveToStorage();
        this.showToast('CELESTIAL: All equipped gear ascended (+50% stats, halved ability CD)!');
      } else if (res.code === 'GRAVITY') {
        sound.playCosmicChime();
        this.saveSettings();
        this.showToast('GRAVITY: Orbit gear now returns 100% of the time!');
      } else if (res.code === 'SANTA') {
        this.mapCacheDirty = true;
        sound.playSantaChime();
        this.spawnBurst(this.px, this.py, 24, '#ffffff', '#ef4444');
        this.saveSettings();
        this.showToast('SANTA: Ho ho ho! Snow theme & Santa hats enabled!');
      } else if (res.code === 'DEEP') {
        sound.playTransition();
        this.saveToStorage();
        this.showToast(`DEEP: Depths 1–${MAX_CAVE_DEPTH}, Furnace & Gems unlocked!`);
      } else if (res.code === 'BLING') {
        sound.playOreBreak();
        this.saveToStorage();
        this.showToast('BLING: Added all elemental gems!');
      } else if (res.code === 'GHOSTY') {
        sound.playPickup();
        this.saveToStorage();
        this.showToast('GHOSTY: +999 Monster Essences!');
      } else if (res.code === 'MASTERP' && res.nextPickaxe) {
        sound.playCosmicChime();
        this.spawnBurst(this.px, this.py, 28, '#facc15', '#4ade80');
        this.addTrauma(0.28);
        this.saveToStorage();
        this.showToast(`MASTERP: ${res.nextPickaxe.name} (10× ore drops & ZERO Fortune CD)!`);
      } else if (res.code === 'MASTER' && res.nextWeapon) {
        sound.playCosmicChime();
        this.spawnBurst(this.px, this.py, 32, '#facc15', '#c084fc');
        this.addTrauma(0.32);
        this.saveToStorage();
        this.showToast(`MASTER: ${res.nextWeapon.name} (Axe dmg/range · Dagger speed · Katana blink)!`);
      } else if (res.isMasterGrant && res.nextWeapon) {
        sound.playCosmicChime();
        this.spawnBurst(this.px, this.py, 26, '#facc15', '#fef9c3');
        this.addTrauma(0.28);
        this.saveToStorage();
        this.showToast(`${res.code}: ${res.nextWeapon.name} (ZERO ability & roll cooldown)!`);
      } else if (res.unlockAllRaces) {
        sound.playCosmicChime();
        this.spawnBurst(this.px, this.py, 36, '#fb7185', '#fde047');
        this.addTrauma(0.32);
        this.saveToStorage();
        this.showToast(`RUN: All ${this.ownedRaces.length} races unlocked! Equip up to ${MAX_EQUIPPED_RACES}!`);
      }

      this.hudDirty = true;
      this.pushHud(true);
    }
    return res;
  }

  public toggleMute(): void {
    this.setSoundEnabled(!this.settings.soundEnabled);
  }

  public completeTutorial(): void {
    if (this.tutorialSeen) return;
    this.tutorialSeen = true;
    this.saveToStorage();
    this.hudDirty = true;
    this.pushHud(true);
  }

  public triggerRopeHome(): void {
    if (this.phase === 'playing' && (this.zone === 'cave' || this.zone === 'space')) {
      this.returnHomeSafely();
    } else if (this.phase === 'playing' && this.zone === 'spaceship') {
      this.exitSpaceship();
    } else if (this.phase === 'playing' && this.zone === 'dungeon') {
      this.exitSecretDungeon();
    } else if (this.phase === 'playing' && this.zone === 'war') {
      this.exitTribeWar();
    }
  }

  public setTribeModalOpen(open: boolean): void {
    if (open) {
      this.tribeState = ensureTribeMissionsFresh(this.tribeState);
      this.forgeOpen = false;
      this.furnaceOpen = false;
      this.gemModalOpen = false;
      this.backpackOpen = false;
      this.raceModalOpen = false;
      this.blueprintModalOpen = false;
      this.marshmallowModalOpen = false;
      this.neighborModalOpen = false;
      this.coalShopOpen = false;
      this.skinsModalOpen = false;
      this.settingsOpen = false;
    }
    this.tribeModalOpen = open;
    this.keysHeld.clear();
    this.mouseDown = false;
    this.hudDirty = true;
    this.pushHud(true);
  }

  public setCoalShopOpen(open: boolean): void {
    if (open) {
      this.forgeOpen = false;
      this.furnaceOpen = false;
      this.gemModalOpen = false;
      this.backpackOpen = false;
      this.raceModalOpen = false;
      this.blueprintModalOpen = false;
      this.tribeModalOpen = false;
      this.skinsModalOpen = false;
      this.marshmallowModalOpen = false;
      this.neighborModalOpen = false;
      this.settingsOpen = false;
    }
    this.coalShopOpen = open;
    this.keysHeld.clear();
    this.mouseDown = false;
    this.hudDirty = true;
    this.pushHud(true);
  }

  public buyFuelTier(tier: FuelTier, qty = 1): boolean {
    const res = buyFuelFromShop(this.gold, this.fuelInventory, tier, qty);
    if (!res.ok) {
      this.showToast(res.reason ?? 'Not enough gold!');
      return false;
    }
    this.gold = res.nextGold;
    this.fuelInventory = res.nextFuelInv;
    if (tier === 1) {
      this.stash = { ...this.stash, coal: this.fuelInventory[1] };
    }
    sound.playPickup();
    const def = getFuelTierDef(tier);
    this.showToast(`Bought ${qty}× ${def.name} (-${res.cost}G)`);
    this.saveToStorage();
    this.hudDirty = true;
    this.pushHud(true);
    return true;
  }

  public setSkinsModalOpen(open: boolean): void {
    if (open) {
      this.forgeOpen = false;
      this.furnaceOpen = false;
      this.gemModalOpen = false;
      this.backpackOpen = false;
      this.raceModalOpen = false;
      this.blueprintModalOpen = false;
      this.tribeModalOpen = false;
      this.coalShopOpen = false;
      this.marshmallowModalOpen = false;
      this.neighborModalOpen = false;
      this.settingsOpen = false;
    }
    this.skinsModalOpen = open;
    this.keysHeld.clear();
    this.mouseDown = false;
    this.hudDirty = true;
    this.pushHud(true);
  }

  public equipSkin(skinId: string): void {
    const next = equipSkinOnState(this.skinsState, skinId);
    if (next === this.skinsState) return;
    this.skinsState = next;
    const def = getSkinDef(skinId);
    sound.playPickup();
    if (def) this.showToast(`Equipped ${def.name}!`);
    this.saveToStorage();
    this.hudDirty = true;
    this.pushHud(true);
  }

  public unequipSkinSlot(slot: SkinSlot): void {
    const next = unequipSkinSlotOnState(this.skinsState, slot);
    if (next === this.skinsState) return;
    this.skinsState = next;
    sound.playPickup();
    this.saveToStorage();
    this.hudDirty = true;
    this.pushHud(true);
  }

  public redeemGachaCoin(method: GachaExchangeMethod, qty = 1): boolean {
    const res = redeemGachaCoins(method, qty, {
      gold: this.gold,
      essences: this.essences,
      gemFragments: this.gemFragments,
      gachaCoins: this.skinsState.gachaCoins,
    });
    if (!res.ok) {
      this.showToast(res.reason ?? 'Not enough resources!');
      return false;
    }
    this.gold = res.gold;
    this.essences = res.essences;
    this.gemFragments = res.gemFragments;
    this.skinsState = { ...this.skinsState, gachaCoins: res.gachaCoins };
    sound.playSparklingOreFound();
    this.showToast(`Redeemed ${qty} Gacha Coin${qty > 1 ? 's' : ''}!`);
    this.saveToStorage();
    this.hudDirty = true;
    this.pushHud(true);
    return true;
  }

  public rollSkinGacha(count = 1): GachaPullResult[] {
    const results: GachaPullResult[] = [];
    const activeSeason = getActiveSeason();
    const safeCount = Math.max(1, Math.min(10, Math.floor(count)));
    for (let i = 0; i < safeCount; i++) {
      const res = rollSkinGachaOnce(this.skinsState, activeSeason.id);
      if (!res.ok || !res.result) {
        if (i === 0) this.showToast(res.reason ?? 'Need a Gacha Coin!');
        break;
      }
      this.skinsState = res.nextState;
      const r = res.result;
      if (r.goldAmount) this.gold += r.goldAmount;
      if (r.essenceAmount) {
        this.essences += r.essenceAmount;
        this.stats.essencesCollected += r.essenceAmount;
      }
      if (r.fragmentAmount) this.gemFragments += r.fragmentAmount;
      results.push(r);
    }
    if (results.length > 0) {
      const hasMajor = results.some((r) => r.kind === 'major_skin' && !r.isDuplicate);
      const hasMinor = results.some((r) => r.kind === 'minor_skin' && !r.isDuplicate);
      if (hasMajor) sound.playCosmicChime();
      else if (hasMinor) sound.playSparklingOreFound();
      else sound.playPickup();
      this.saveToStorage();
      this.hudDirty = true;
      this.pushHud(true);
    }
    return results;
  }

  public chooseTribe(tribeId: TribeId): boolean {
    const next = joinTribe(this.tribeState, tribeId);
    if (next === this.tribeState) return false;
    this.tribeState = next;
    sound.playCosmicChime();
    this.showToast(
      tribeId === 'red'
        ? 'Joined Crimson Ember Clan! Daily & Weekly missions unlocked.'
        : 'Joined Sapphire Tide Clan! Daily & Weekly missions unlocked.',
    );
    this.saveToStorage();
    this.hudDirty = true;
    this.pushHud(true);
    return true;
  }

  private advanceTribeMission(kind: TribeMissionKind, amount = 1): void {
    if (!this.tribeState.tribeId || amount <= 0) return;
    const res = advanceMissionProgress(this.tribeState, kind, amount);
    if (res.nextState !== this.tribeState) {
      this.tribeState = res.nextState;
      if (res.completedTitles.length > 0) {
        this.showToast(`Tribe Mission Ready: ${res.completedTitles[0]}!`);
      }
      this.hudDirty = true;
    }
  }

  public claimTribeMission(missionId: string): boolean {
    const res = claimMissionReward(this.tribeState, missionId);
    if (!res.ok) return false;
    this.tribeState = res.nextState;
    if (res.goldGained > 0) this.gold += res.goldGained;
    sound.playSparklingOreFound();
    this.showToast(`Mission complete! +${res.qpGained} QP${res.goldGained > 0 ? ` · +${res.goldGained}G` : ''}`);
    this.saveToStorage();
    this.hudDirty = true;
    this.pushHud(true);
    return true;
  }

  public handoverTribeMission(missionId: string, weaponIndex?: number): boolean {
    const allMissions = [
      ...this.tribeState.dailyMissions,
      ...this.tribeState.weeklyMissions,
    ];
    const mission = allMissions.find((m) => m.id === missionId);
    if (!mission || mission.claimed) return false;

    if (mission.kind === 'handover_ore' && mission.oreId) {
      const need = mission.target;
      const have = this.stash[mission.oreId] ?? 0;
      if (have < need) {
        this.showToast(`Need ${need} ${ORES[mission.oreId].shortName} in stash.`);
        return false;
      }
      this.stash = { ...this.stash, [mission.oreId]: have - need };
    } else if (mission.kind === 'handover_essence') {
      if (this.essences < mission.target) {
        this.showToast(`Need ${mission.target} Essences.`);
        return false;
      }
      this.essences -= mission.target;
    } else if (mission.kind === 'handover_gold') {
      if (this.gold < mission.target) {
        this.showToast(`Need ${mission.target}G.`);
        return false;
      }
      this.gold -= mission.target;
    } else if (mission.kind === 'handover_weapon') {
      const matches = getMatchingWeaponsForMission(mission, this.backpackGear);
      const chosen =
        weaponIndex !== undefined
          ? matches.find((m) => m.index === weaponIndex) ?? matches[0]
          : matches[0];
      if (!chosen) {
        this.showToast(`Forge a spare Tier ${mission.minWeaponTier ?? 1}+ weapon in your Backpack first!`);
        return false;
      }
      this.backpackGear = this.backpackGear.filter((_, i) => i !== chosen.index);
      this.showToast(`Handed over ${chosen.item.name}!`);
    } else {
      return false;
    }

    // Mark mission progress complete and immediately claim its reward
    const markComplete = (m: typeof mission) =>
      m.id === missionId ? { ...m, progress: m.target } : m;
    const preClaimState: TribeState = {
      ...this.tribeState,
      dailyMissions: this.tribeState.dailyMissions.map(markComplete),
      weeklyMissions: this.tribeState.weeklyMissions.map(markComplete),
    };
    const res = claimMissionReward(preClaimState, missionId);
    if (res.ok) {
      this.tribeState = res.nextState;
      if (res.goldGained > 0) this.gold += res.goldGained;
      sound.playSparklingOreFound();
      this.showToast(`Turned in! +${res.qpGained} QP${res.goldGained > 0 ? ` · +${res.goldGained}G` : ''}`);
    }
    this.saveToStorage();
    this.hudDirty = true;
    this.pushHud(true);
    return true;
  }

  private applyPassRewardToInventory(reward: TribalPassReward): void {
    if (reward.kind === 'gold') {
      this.gold += reward.amount;
    } else if (reward.kind === 'essence') {
      this.essences += reward.amount;
      this.stats.essencesCollected += reward.amount;
    } else if (reward.kind === 'gem_fragment') {
      this.gemFragments += reward.amount;
    } else if (reward.kind === 'gacha_coin') {
      this.skinsState = {
        ...this.skinsState,
        gachaCoins: this.skinsState.gachaCoins + reward.amount,
      };
    } else if (reward.kind === 'skin') {
      this.skinsState = addOwnedSkin(this.skinsState, reward.skinId);
    } else if (reward.kind === 'ore') {
      this.stash = {
        ...this.stash,
        [reward.oreId]: (this.stash[reward.oreId] ?? 0) + reward.amount,
      };
    } else if (reward.kind === 'gem') {
      this.gems = [...this.gems, createGemFromPassReward(reward.gemType, reward.level, reward.evolved)];
      this.stats.gemsFound += 1;
    } else if (reward.kind === 'gear') {
      this.backpackGear = [...this.backpackGear, this.normalizeGearItem({ ...reward.item })];
    }
  }

  public claimTribePassLevel(level: number): boolean {
    const res = claimPassLevel(this.tribeState, level);
    if (!res.ok || !res.reward) return false;
    this.tribeState = res.nextState;
    this.applyPassRewardToInventory(res.reward);
    sound.playCosmicChime();
    this.showToast(`Claimed Pass Lv ${level}: ${res.reward.label}!`);
    this.saveToStorage();
    this.hudDirty = true;
    this.pushHud(true);
    return true;
  }

  public claimAllTribePassLevels(): number {
    const unclaimed = getUnclaimedPassLevels(this.tribeState);
    if (unclaimed.length === 0) return 0;
    let count = 0;
    for (const lv of unclaimed) {
      const res = claimPassLevel(this.tribeState, lv);
      if (res.ok && res.reward) {
        this.tribeState = res.nextState;
        this.applyPassRewardToInventory(res.reward);
        count += 1;
      }
    }
    if (count > 0) {
      sound.playCosmicChime();
      this.showToast(`Claimed ${count} Tribal Pass reward${count > 1 ? 's' : ''}!`);
      this.saveToStorage();
      this.hudDirty = true;
      this.pushHud(true);
    }
    return count;
  }

  public enterTribeWar(): boolean {
    if (!this.tribeState.tribeId) {
      this.showToast('Join Red or Blue Tribe first!');
      this.setTribeModalOpen(true);
      return false;
    }
    const playerTribe = this.tribeState.tribeId;
    this.tribeModalOpen = false;
    this.warResult = null;
    this.zone = 'war';
    this.mapCacheDirty = true;
    this.caveGrid = null;
    this.ores = [];
    this.enemies = [];
    this.pickups = [];
    this.projectiles = [];
    this.warProjectiles = [];
    this.hazards = [];
    this.lightningArcs = [];
    this.seatState = null;
    this.swingState = null;

    const power = computeEquippedPowerLevel(this.weapon, this.pickaxe, this.armor);
    this.warNpcs = spawnWarBattle(playerTribe, power, this.nextEntityId);
    this.nextEntityId += this.warNpcs.length + 1;
    this.warEnemiesDefeated = 0;

    const spawn = getWarSpawnPoint(playerTribe);
    this.px = spawn.x;
    this.py = spawn.y;
    this.pvx = 0;
    this.pvy = 0;
    this.pFacing = playerTribe === 'red' ? 1 : -1;
    this.camX = this.px;
    this.camY = this.py;
    this.syncPlayerMaxHp(true);
    this.hp = this.maxHp;
    this.invulnTimer = 0.8;
    this.activeTool = 'weapon';
    sound.playTransition();
    this.showToast(
      playerTribe === 'red'
        ? 'Tribe War! Push east with Crimson Ember allies!'
        : 'Tribe War! Push west with Sapphire Tide allies!',
    );
    this.hudDirty = true;
    this.pushHud(true);
    return true;
  }

  public exitTribeWar(): void {
    this.warNpcs = [];
    this.warProjectiles = [];
    this.warResult = null;
    this.enterSurface(true);
    this.showToast('Returned safely from the Tribe War.');
    this.hudDirty = true;
    this.pushHud(true);
  }

  public dismissWarResult(action: 'garden' | 'rematch'): void {
    this.warResult = null;
    if (action === 'rematch') {
      this.enterTribeWar();
    } else {
      this.exitTribeWar();
    }
  }

  private finishWarBattle(victory: boolean): void {
    if (this.warResult || !this.tribeState.tribeId) return;
    const playerTribe = this.tribeState.tribeId;
    const alliesSurvived = this.warNpcs.filter(
      (n) => n.tribe === playerTribe && n.hp > 0 && n.state !== 'ko',
    ).length;
    const rewardScale = 1 + this.warEnemiesDefeated * 0.08 + alliesSurvived * 0.05;
    const goldReward = victory ? Math.round(95 * rewardScale) : 0;
    const essenceReward = victory ? Math.round(8 + alliesSurvived * 2) : 0;
    const gemFragmentReward = victory ? Math.round(14 + this.warEnemiesDefeated * 3) : 0;
    const bonusOreId: OreId =
      this.stats.maxDepthReached >= 12 ? 'titanium' : this.stats.maxDepthReached >= 6 ? 'gold' : 'iron';
    const bonusOreAmt = victory ? Math.max(3, Math.round(4 + alliesSurvived)) : 0;

    if (victory) {
      this.gold += goldReward;
      this.essences += essenceReward;
      this.stats.essencesCollected += essenceReward;
      this.gemFragments += gemFragmentReward;
      this.stash = {
        ...this.stash,
        [bonusOreId]: (this.stash[bonusOreId] ?? 0) + bonusOreAmt,
      };
      sound.playCosmicChime();
    } else {
      sound.playPlayerHurt();
    }

    const victoryQp = WAR_VICTORY_BASE_QP + alliesSurvived * 8;
    const res = applyWarOutcome(this.tribeState, victory, victoryQp, WAR_DEFEAT_BASE_QP_PENALTY);
    this.tribeState = res.nextState;
    this.warResult = {
      victory,
      tribeId: playerTribe,
      qpDelta: res.qpDelta,
      goldReward,
      essenceReward,
      gemFragmentReward,
      oreReward: victory ? { oreId: bonusOreId, amount: bonusOreAmt } : undefined,
      enemiesDefeated: this.warEnemiesDefeated,
      alliesSurvived,
      newLevel: res.newLevel,
      leveledUp: res.leveledUp,
    };
    this.hp = Math.max(1, this.maxHp);
    this.keysHeld.clear();
    this.mouseDown = false;
    this.saveToStorage();
    this.hudDirty = true;
    this.pushHud(true);
  }

  public smeltAlloyAtFurnace(selectedOres: OreId[]): ForgedAlloy | null {
    if (!isFurnaceUnlocked(this.stats.maxDepthReached)) {
      this.showToast(`Alloy Furnace unlocks at Depth ${FURNACE_UNLOCK_DEPTH}!`);
      return null;
    }
    const res = smeltAlloy(this.stash, selectedOres, undefined, this.fuelInventory);
    if (!res) {
      this.showToast('Missing required ores or high enough Fuel Level! Visit Coal Shop.');
      return null;
    }
    this.stash = res.nextStash;
    if (res.nextFuelInv) {
      this.fuelInventory = res.nextFuelInv;
    }
    this.alloys = [...this.alloys, res.alloy];
    this.stats.alloysSmelted += 1;
    this.advanceTribeMission('smelt_alloys', 1);
    sound.playForgeHammer();
    this.spawnBurst(
      this.getActiveStationPositions().furnace.tx * TILE_SIZE + 16,
      this.getActiveStationPositions().furnace.ty * TILE_SIZE + 12,
      20,
      '#f97316',
      res.alloy.highlight,
    );
    this.addTrauma(0.24);
    this.showToast(`Smelted ${res.alloy.name}!`);
    this.saveToStorage();
    this.hudDirty = true;
    this.pushHud(true);
    return res.alloy;
  }

  public startForgeSession(ingredients: CrucibleIngredient[]): boolean {
    const effUpgrades = getEffectiveForgeUpgrades(this.upgrades, this.equippedRaces);
    const maxSlots = getMaxForgeSlots(effUpgrades.anvilLevel);
    const res = deductCrucibleIngredients(this.stash, this.alloys, ingredients, maxSlots);
    if (!res) return false;
    this.stash = res.nextStash;
    this.alloys = res.nextAlloys;
    sound.playTransition();
    this.saveToStorage();
    this.hudDirty = true;
    this.pushHud(true);
    return true;
  }

  public recordForgeComplete(item: ForgedGearItem, equipImmediately: boolean): void {
    this.stats.itemsForged += 1;
    this.advanceTribeMission('forge_items', 1);
    sound.playForgeHammer();
    this.spawnBurst(
      this.getActiveStationPositions().anvil.tx * TILE_SIZE + 16,
      this.getActiveStationPositions().anvil.ty * TILE_SIZE + 12,
      24,
      item.color,
      item.accentColor,
    );
    this.addTrauma(0.32);
    if (equipImmediately) {
      this.equipForgedItem(item, false);
    } else {
      this.saveToStorage();
      this.hudDirty = true;
      this.pushHud(true);
    }
  }

  public recordOrbitLost(lostBlueprint: ForgedGearItem): void {
    const clean = this.normalizeGearItem({
      ...lostBlueprint,
      isStarter: false,
      infusedGem: undefined,
    });
    this.orbitGear = [...this.orbitGear, clean];
    this.saveToStorage();
    this.hudDirty = true;
    this.pushHud(true);
  }

  public recordForgeOverheat(salvagedAlloys: ForgedAlloy[]): void {
    if (salvagedAlloys.length > 0) {
      this.alloys = [...this.alloys, ...salvagedAlloys];
    }
    sound.playOverheatMeltdown();
    this.spawnBurst(
      this.getActiveStationPositions().furnace.tx * TILE_SIZE + 16,
      this.getActiveStationPositions().furnace.ty * TILE_SIZE + 12,
      28,
      '#ef4444',
      '#fb923c',
    );
    this.addTrauma(0.38);
    this.showToast(
      `Overheated into sludge! Salvaged ${salvagedAlloys.length} alloy${salvagedAlloys.length === 1 ? '' : 's'}.`,
    );
    this.saveToStorage();
    this.hudDirty = true;
    this.pushHud(true);
  }

  private normalizeGearItem(item: ForgedGearItem): ForgedGearItem {
    const maxDur = getGearMaxDurability(item);
    const dur = getGearDurability({ ...item, maxDurability: maxDur });
    const wt = item.category === 'weapon' ? getWeaponType(item) : undefined;
    const wtCfg = wt ? WEAPON_TYPE_STATS[wt] : null;
    const armorDR =
      item.category === 'armor'
        ? typeof item.damageReduction === 'number'
          ? item.damageReduction
          : 0.06
        : item.damageReduction;
    return {
      ...item,
      ...(wt ? { weaponType: wt, range: wtCfg!.range, cooldown: wtCfg!.cooldown } : {}),
      ...(item.category === 'armor' ? { damageReduction: armorDR } : {}),
      id: item.id || `gear_${Date.now()}_${Math.floor(Math.random() * 100000)}`,
      durability: dur,
      maxDurability: maxDur,
    };
  }

  public equipForgedItem(item: ForgedGearItem, playAudio = true): void {
    const normalized = this.normalizeGearItem(item);
    let returnedGemName = '';

    if (normalized.category === 'weapon') {
      const prev = this.weapon;
      const equipRes = equipWeaponPreservingGem(prev, normalized, this.gems);
      this.weapon = equipRes.nextWeapon;
      this.gems = equipRes.nextGems;
      if (equipRes.returnedGem) {
        returnedGemName = getGemDisplayName(equipRes.returnedGem);
      }
      if (!prev.isStarter && getGearDurability(prev) > 0) {
        const storedPrev: ForgedGearItem = { ...prev, infusedGem: undefined };
        this.backpackGear = [...this.backpackGear, this.normalizeGearItem(storedPrev)];
      }
      this.activeTool = 'weapon';
    } else if (normalized.category === 'pickaxe') {
      const prev = this.pickaxe;
      if (!prev.isStarter && getGearDurability(prev) > 0) {
        this.backpackGear = [...this.backpackGear, this.normalizeGearItem(prev)];
      }
      this.pickaxe = normalized;
      this.activeTool = 'pickaxe';
    } else {
      const prev = this.armor;
      if (!prev.isStarter && getGearDurability(prev) > 0) {
        this.backpackGear = [...this.backpackGear, this.normalizeGearItem(prev)];
      }
      this.armor = normalized;
      this.maxHp = normalized.maxHp || 100;
      this.hp = this.maxHp;
    }

    if (playAudio) {
      sound.playPickup();
    }
    this.showToast(
      returnedGemName
        ? `Equipped ${normalized.name} (${returnedGemName} returned to chest)!`
        : `Equipped ${normalized.name}!`,
    );
    this.saveToStorage();
    this.hudDirty = true;
    this.pushHud(true);
  }

  public storeForgedInBackpack(item: ForgedGearItem): boolean {
    const normalized = this.normalizeGearItem({ ...item, isStarter: false, infusedGem: undefined });
    this.backpackGear = [...this.backpackGear, normalized];
    sound.playPickup();
    this.showToast(`Stored ${normalized.name} in Backpack`);
    this.saveToStorage();
    this.hudDirty = true;
    this.pushHud(true);
    return true;
  }

  public equipBackpackGear(index: number): boolean {
    if (this.zone !== 'surface') {
      this.showToast('Return to Garden Smithy to swap gear!');
      return false;
    }
    if (index < 0 || index >= this.backpackGear.length) return false;
    const chosen = this.backpackGear[index];
    if (getGearDurability(chosen) <= 0) {
      this.backpackGear = this.backpackGear.filter((_, i) => i !== index);
      this.saveToStorage();
      this.hudDirty = true;
      this.pushHud(true);
      return false;
    }
    this.backpackGear = this.backpackGear.filter((_, i) => i !== index);
    this.equipForgedItem(chosen, true);
    return true;
  }

  public sellOre(oreId: OreId, amount = 1): boolean {
    if (this.zone !== 'surface') {
      this.showToast('Return to Garden Smithy to sell ores!');
      return false;
    }
    const res = sellOreFromStash(this.stash, this.gold, oreId, amount);
    if (!res) return false;
    const goldMult = this.getRaceBonuses().goldMult;
    const bonusGold = Math.round(res.earned * goldMult) - res.earned;
    this.stash = res.nextStash;
    this.gold = res.nextGold + Math.max(0, bonusGold);
    sound.playPickup();
    this.showToast(`Sold ${res.soldCount}x ${ORES[oreId].shortName} (+${res.earned + Math.max(0, bonusGold)}G)`);
    this.saveToStorage();
    this.hudDirty = true;
    this.pushHud(true);
    return true;
  }

  public sellBackpackGear(index: number): boolean {
    if (this.zone !== 'surface') {
      this.showToast('Return to Garden Smithy to sell gear!');
      return false;
    }
    const res = sellGearFromBackpack(this.backpackGear, this.gold, index);
    if (!res) return false;
    const goldMult = this.getRaceBonuses().goldMult;
    const bonusGold = Math.round(res.earned * goldMult) - res.earned;
    this.backpackGear = res.nextBackpack;
    this.gold = res.nextGold + Math.max(0, bonusGold);
    sound.playPickup();
    this.showToast(`Sold ${res.soldItem.name} (+${res.earned + Math.max(0, bonusGold)}G)`);
    this.saveToStorage();
    this.hudDirty = true;
    this.pushHud(true);
    return true;
  }

  public upgradeForgeStation(station: 'anvil' | 'hammer' | 'bellows'): boolean {
    if (this.zone !== 'surface') {
      this.showToast('Return to Garden Smithy to upgrade stations!');
      return false;
    }
    const res = upgradeStation(this.gold, this.upgrades, station);
    if (!res) {
      sound.playMineHit(false);
      this.showToast('Not enough Gold or already max level!');
      return false;
    }
    this.gold = res.nextGold;
    this.upgrades = res.nextUpgrades;
    sound.playForgeHammer();
    const label =
      station === 'anvil'
        ? `Anvil Lv.${res.newLevel} (${getMaxForgeSlots(res.newLevel)} Forge Slots!)`
        : station === 'hammer'
          ? `Hammer Lv.${res.newLevel} (Wider Timing Bar!)`
          : `Bellows Lv.${res.newLevel} (Steadier Heat Bar!)`;
    const stations = this.getActiveStationPositions();
    const burstTile = station === 'bellows' ? stations.furnace : stations.anvil;
    this.spawnBurst(
      burstTile.tx * TILE_SIZE + 16,
      burstTile.ty * TILE_SIZE + 12,
      18,
      '#fbbf24',
      '#fef08a',
    );
    this.addTrauma(0.22);
    this.showToast(`Upgraded ${label}`);
    this.saveToStorage();
    this.hudDirty = true;
    this.pushHud(true);
    return true;
  }

  public upgradeBagGem(gemId: string): boolean {
    if (!isGemSystemUnlocked(this.stats.maxDepthReached)) {
      this.showToast(`Gem Merging & Infusion unlock at Depth ${GEM_SYSTEM_UNLOCK_DEPTH}!`);
      return false;
    }
    const res = upgradeGem(this.gems, gemId, this.essences);
    if (!res) return false;
    this.gems = res.nextGems;
    this.essences = res.nextEssences;
    const def = GEMS[res.upgradedGem.type];
    sound.playForgeHammer();
    this.spawnBurst(
      this.getActiveStationPositions().anvil.tx * TILE_SIZE + 16,
      this.getActiveStationPositions().anvil.ty * TILE_SIZE + 12,
      14,
      def.color,
      def.highlight,
    );
    this.showToast(`Merged into Lv.${res.upgradedGem.level} ${def.name}!`);
    this.saveToStorage();
    this.hudDirty = true;
    this.pushHud(true);
    return true;
  }

  public upgradeWeaponGem(): boolean {
    if (!isGemSystemUnlocked(this.stats.maxDepthReached)) {
      this.showToast(`Gem Merging & Infusion unlock at Depth ${GEM_SYSTEM_UNLOCK_DEPTH}!`);
      return false;
    }
    const res = upgradeWeaponInfusedGem(this.weapon, this.gems, this.essences);
    if (!res) return false;
    this.weapon = res.nextWeapon;
    this.gems = res.nextGems;
    this.essences = res.nextEssences;
    const gem = this.weapon.infusedGem!;
    const def = GEMS[gem.type];
    sound.playForgeHammer();
    this.spawnBurst(
      this.getActiveStationPositions().anvil.tx * TILE_SIZE + 16,
      this.getActiveStationPositions().anvil.ty * TILE_SIZE + 12,
      14,
      def.color,
      def.highlight,
    );
    this.showToast(`Merged Sword ${def.name} to Lv.${gem.level}!`);
    this.saveToStorage();
    this.hudDirty = true;
    this.pushHud(true);
    return true;
  }

  public fuseGem(gemId: string): boolean {
    if (!isGemSystemUnlocked(this.stats.maxDepthReached)) {
      this.showToast(`Gem Merging & Infusion unlock at Depth ${GEM_SYSTEM_UNLOCK_DEPTH}!`);
      return false;
    }
    const res = fuseGemToWeapon(this.weapon, this.gems, gemId);
    if (!res) return false;
    this.weapon = res.nextWeapon;
    this.gems = res.nextGems;
    const infused = this.weapon.infusedGem!;
    const def = GEMS[infused.type];
    const displayName = getGemDisplayName(infused);
    sound.playPickup();
    this.spawnBurst(
      this.getActiveStationPositions().anvil.tx * TILE_SIZE + 16,
      this.getActiveStationPositions().anvil.ty * TILE_SIZE + 12,
      16,
      infused.evolved ? def.evolvedColor : def.color,
      infused.evolved ? def.evolvedHighlight : def.highlight,
    );
    this.showToast(
      `Fused ${infused.evolved ? 'Evolved' : `Lv.${infused.level}`} ${displayName} (+${getGemElementalDamage(infused)} ${def.elementLabel})!`,
    );
    this.saveToStorage();
    this.hudDirty = true;
    this.pushHud(true);
    return true;
  }

  public evolveBagGem(gemId: string): boolean {
    if (!isGemSystemUnlocked(this.stats.maxDepthReached)) {
      this.showToast(`Gem Merging & Infusion unlock at Depth ${GEM_SYSTEM_UNLOCK_DEPTH}!`);
      return false;
    }
    const res = evolveGem(this.gems, gemId, this.essences);
    if (!res) return false;
    this.gems = res.nextGems;
    this.essences = res.nextEssences;
    const def = GEMS[res.evolvedGem.type];
    sound.playForgeHammer();
    this.spawnBurst(
      this.getActiveStationPositions().anvil.tx * TILE_SIZE + 16,
      this.getActiveStationPositions().anvil.ty * TILE_SIZE + 12,
      24,
      def.evolvedColor,
      '#fef08a',
    );
    this.showToast(`Evolved into ${def.evolvedName}!`);
    this.saveToStorage();
    this.hudDirty = true;
    this.pushHud(true);
    return true;
  }

  public evolveWeaponGem(): boolean {
    if (!isGemSystemUnlocked(this.stats.maxDepthReached)) {
      this.showToast(`Gem Merging & Infusion unlock at Depth ${GEM_SYSTEM_UNLOCK_DEPTH}!`);
      return false;
    }
    const res = evolveWeaponInfusedGem(this.weapon, this.essences);
    if (!res) return false;
    this.weapon = res.nextWeapon;
    this.essences = res.nextEssences;
    const gem = this.weapon.infusedGem!;
    const def = GEMS[gem.type];
    sound.playForgeHammer();
    this.spawnBurst(
      this.getActiveStationPositions().anvil.tx * TILE_SIZE + 16,
      this.getActiveStationPositions().anvil.ty * TILE_SIZE + 12,
      24,
      def.evolvedColor,
      '#fef08a',
    );
    this.showToast(`Evolved Sword Gem into ${def.evolvedName}!`);
    this.saveToStorage();
    this.hudDirty = true;
    this.pushHud(true);
    return true;
  }

  private resetProgress(persist = true): void {
    this.stash = EMPTY_INVENTORY();
    this.satchel = EMPTY_INVENTORY();
    this.alloys = [];
    this.essences = 0;
    this.satchelEssences = 0;
    this.gems = [];
    this.satchelGems = [];
    this.gold = 0;
    this.backpackGear = [];
    this.orbitGear = [];
    this.landedCosmicPickups = [];
    this.activeNeighbor = null;
    this.neighborModalOpen = false;
    this.neighborSpawnTimer = 6;
    this.upgrades = DEFAULT_FORGE_UPGRADES();
    this.defeatedBossDepths = [];
    this.defeatedBossKinds = [];
    this.cheatCodesUsed = [];
    this.spaceUnlocked = false;
    this.lastDeathWasSpace = false;
    this.tutorialSeen = false;
    this.raceModalOpen = false;
    this.ownedRaces = ['human'];
    this.equippedRaces = ['human'];
    this.blueprintModalOpen = false;
    this.pedestalModalInstanceId = null;
    this.unlockedBlueprints = [];
    this.ownedFurniture = {};
    this.placedFurniture = [];
    this.stationPositions = {
      anvil: { ...DEFAULT_STATION_POSITIONS.anvil },
      furnace: { ...DEFAULT_STATION_POSITIONS.furnace },
      raceAltar: { ...DEFAULT_STATION_POSITIONS.raceAltar },
    };
    this.placingFurnitureId = null;
    this.placingRotation = 0;
    this.movingFurnitureId = null;
    this.movingFurnitureBackup = null;
    this.movingStationKind = null;
    this.editFurnitureMode = false;
    this.houseSleepTimer = 0;
    this.seatState = null;
    this.swingState = null;
    this.marshmallowModalOpen = false;
    this.poolRipples = [];
    this.activeFurnitureInstanceId = null;
    this.activeFurnitureTimer = 0;
    this.gemFragments = 0;
    this.charUpgrades = createDefaultCharUpgrades();
    this.dungeonReturnState = null;
    this.dungeonWave = 0;
    this.dungeonCleared = false;
    this.clearedSecretDoorDepths.clear();
    this.oxygen = 0;
    this.maxOxygen = 0;
    this.spaceChunkIds.clear();
    this.spaceMinedAsteroidIds.clear();
    this.spaceKilledEnemyIds.clear();
    this.spaceClearedShipKeys.clear();
    this.spaceCollectedRelicKeys.clear();
    this.spaceShips = [];
    this.spaceRelics = [];
    this.amethystOrbs = [];
    this.amethystShrapnels = [];
    this.pendingAmethystOrbSpawns = [];
    this.fortuneTimer = 0;
    this.fortuneCooldown = 0;
    this.spaceAsteroidMeta.clear();
    this.spaceEnemyIdMap.clear();
    this.weapon = { ...STARTER_WEAPON };
    this.pickaxe = { ...STARTER_PICKAXE };
    this.armor = { ...STARTER_ARMOR };
    this.maxHp = this.armor.maxHp;
    this.hp = this.maxHp;
    this.entryDepth = 1;
    this.stats = {
      maxDepthReached: 1,
      oresMined: 0,
      monstersDefeated: 0,
      itemsForged: 0,
      alloysSmelted: 0,
      essencesCollected: 0,
      gemsFound: 0,
    };
    this.lastDeathLostOres = 0;
    this.tribeState = createInitialTribeState();
    this.tribeModalOpen = false;
    this.warNpcs = [];
    this.warProjectiles = [];
    this.warResult = null;
    if (persist) {
      this.saveToStorage();
    }
  }

  private enterSurface(healFull: boolean): void {
    this.zone = 'surface';
    this.mapCacheDirty = true;
    this.caveGrid = null;
    this.ores = [];
    this.enemies = [];
    this.warNpcs = [];
    this.warProjectiles = [];
    this.warResult = null;
    this.pickups = [];
    this.projectiles = [];
    this.lightningArcs = [];
    this.hazards = [];
    this.discoveredSparkleOreIds.clear();
    this.boomerangDaggers = [];
    this.blinkSlashFx = [];
    this.amethystOrbs = [];
    this.amethystShrapnels = [];
    this.spaceAsteroidMeta.clear();
    this.spaceEnemyIdMap.clear();
    this.spaceShips = [];
    this.spaceRelics = [];
    this.activeShipKey = null;
    this.spaceshipWave = 0;
    this.spaceshipCleared = false;
    this.dungeonReturnState = null;
    this.dungeonWave = 0;
    this.dungeonCleared = false;
    this.clearedSecretDoorDepths.clear();
    this.rollTimer = 0;
    this.dashTimer = 0;
    this.spinTimer = 0;
    this.px = 12 * TILE_SIZE + 16;
    this.py = 12 * TILE_SIZE + 16;
    this.pvx = 0;
    this.pvy = 0;
    this.maxHp = this.armor.maxHp || 85;
    this.maxOxygen = this.armor.isSpaceArmor ? (this.armor.maxOxygen ?? 0) : 0;
    this.oxygen = this.maxOxygen;
    if (healFull) {
      this.hp = this.maxHp;
    }
    this.camX = this.px;
    this.camY = this.py;
    this.clampCameraToWorld();
    this.hudDirty = true;
  }

  private isCombatZone(): boolean {
    return (
      this.zone === 'cave' ||
      this.zone === 'space' ||
      this.zone === 'spaceship' ||
      this.zone === 'dungeon'
    );
  }

  private initSpaceStars(): void {
    if (this.spaceStarSeeds.length > 0) return;
    const cols = ['#ffffff', '#e0f2fe', '#c084fc', '#fde68a', '#7dd3fc'];
    for (let i = 0; i < 160; i++) {
      this.spaceStarSeeds.push({
        x: Math.random(),
        y: Math.random(),
        s: i % 9 === 0 ? 3 : i % 3 === 0 ? 2 : 1,
        c: cols[i % cols.length],
        p: Math.random() * Math.PI * 2,
      });
    }
  }

  private enterSpace(spawnAt?: { x: number; y: number }, forcedSeed?: number): void {
    const coopCheck = canEnterSpaceInCoop(this.coopTeamSize);
    if (!coopCheck.ok) {
      sound.playMineHit(false);
      this.showToast(coopCheck.reason ?? 'Cannot enter Space right now.');
      return;
    }
    if (!spawnAt && !canOpenSpacePortal(this.weapon, this.defeatedBossDepths)) {
      sound.playMineHit(false);
      this.showToast('Space Portal requires a Cosmic/Celestial weapon AND defeating the Depth 30 Duck Boss!');
      return;
    }
    // Every fresh trip into Space from the surface regenerates a brand-new world (or uses shared co-op seed)!
    if (!spawnAt) {
      this.spaceWorldSeed =
        typeof forcedSeed === 'number' && forcedSeed > 0
          ? forcedSeed
          : Math.floor(Math.random() * 2_000_000_000) + 1;
      this.spaceMinedAsteroidIds.clear();
      this.spaceKilledEnemyIds.clear();
      this.spaceClearedShipKeys.clear();
      this.spaceCollectedRelicKeys.clear();
    }
    this.initSpaceStars();
    this.zone = 'space';
    this.caveGrid = null;
    this.ores = [];
    this.enemies = [];
    this.pickups = [];
    this.projectiles = [];
    this.lightningArcs = [];
    this.hazards = [];
    this.discoveredSparkleOreIds.clear();
    this.boomerangDaggers = [];
    this.blinkSlashFx = [];
    this.amethystShrapnels = [];
    this.pendingAmethystOrbSpawns = [];
    this.spaceChunkIds.clear();
    this.spaceShips = [];
    this.spaceRelics = [];
    this.spaceAsteroidMeta.clear();
    this.spaceEnemyIdMap.clear();
    this.activeShipKey = null;
    this.spaceshipWave = 0;
    this.spaceshipCleared = false;
    this.rollTimer = 0;
    this.dashTimer = 0;
    this.spinTimer = 0;

    this.px = spawnAt ? spawnAt.x : 0;
    this.py = spawnAt ? spawnAt.y : 0;
    this.pvx = 0;
    this.pvy = 0;
    this.camX = this.px;
    this.camY = this.py;

    this.maxHp = this.armor.maxHp || 85;
    this.hp = Math.max(this.hp, Math.round(this.maxHp * 0.5));
    if (!spawnAt) {
      this.maxOxygen = this.armor.isSpaceArmor ? (this.armor.maxOxygen ?? 0) : 0;
      this.oxygen = this.maxOxygen;
      this.hp = this.maxHp;
    }

    this.syncSpaceChunks(true);
    sound.playCosmicChime();
    if (this.maxOxygen <= 0) {
      this.showToast('NO SPACE ARMOR! Vacuum suffocation in 3 seconds...');
    } else {
      const pwr = computeEquippedPowerLevel(this.weapon, this.pickaxe, this.armor);
      this.showToast(`New Deep Space Sector · Power ${pwr} · O₂ ${Math.round(this.oxygen)}s`);
    }
    this.hudDirty = true;
    this.pushHud(true);
  }

  private syncSpaceChunks(force = false): void {
    if (this.zone !== 'space') return;
    const centerCx = Math.floor(this.px / SPACE_CHUNK_SIZE);
    const centerCy = Math.floor(this.py / SPACE_CHUNK_SIZE);
    const activeKeys = new Set<string>();
    const powerLevel = computeEquippedPowerLevel(this.weapon, this.pickaxe, this.armor);

    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const cx = centerCx + dx;
        const cy = centerCy + dy;
        const key = getSpaceChunkKey(cx, cy);
        activeKeys.add(key);
        if (!force && this.spaceChunkIds.has(key)) continue;
        if (this.spaceChunkIds.has(key)) continue;
        this.spaceChunkIds.add(key);

        const bp = generateSpaceChunk(cx, cy, this.spaceWorldSeed);

        // Asteroids
        for (const ast of bp.asteroids) {
          if (this.spaceMinedAsteroidIds.has(ast.id)) continue;
          const id = this.nextEntityId++;
          const gemDrop = Math.random() < ast.gemChance ? rollSpaceGemType(Math.random) : null;
          this.ores.push({
            id,
            tx: Math.floor(ast.x / TILE_SIZE),
            ty: Math.floor(ast.y / TILE_SIZE),
            x: ast.x,
            y: ast.y,
            hp: ast.maxHp,
            maxHp: ast.maxHp,
            tierRequired: 1,
            drops: [{ oreId: ast.oreId, amount: ast.exclusive ? 1 : 1 + (Math.random() < 0.4 ? 1 : 0) }],
            gemDrop,
            gemDropLevel: gemDrop ? rollSpaceGemLevel(Math.random) : undefined,
            isAsteroid: true,
            isSpaceVariant: ast.variant || ast.exclusive,
            sparkling: ast.exclusive,
            hitFlashTimer: 0,
            shakeTimer: 0,
          });
          this.spaceAsteroidMeta.set(id, {
            seed: ast.seed,
            radius: ast.radius,
            oreId: ast.oreId,
            variant: ast.variant,
            exclusive: ast.exclusive,
            spaceId: ast.id,
          });
        }

        // Aliens & occasional Space Boss (scaled by equipped gear power level + distance + team size)
        const diff = getSpaceDifficultyMult(powerLevel, Math.hypot(cx, cy));
        const coopSpaceHpMult = getCoopMonsterHpMult(this.coopTeamSize);
        for (const sp of bp.enemies) {
          if (this.spaceKilledEnemyIds.has(sp.id)) continue;
          const cfg = ENEMY_CONFIGS[sp.kind];
          const eid = this.nextEntityId++;
          const hp = Math.round(cfg.maxHp * diff.hpMult * coopSpaceHpMult * (sp.isBoss ? 1.25 : 1));
          this.enemies.push({
            id: eid,
            kind: sp.kind,
            policy: cfg.policy,
            name: cfg.name,
            isBoss: sp.isBoss,
            bossTitle: sp.isBoss ? 'Cosmic Sovereign' : undefined,
            damageReduction: sp.isBoss ? 0.28 : 0.08,
            x: sp.x,
            y: sp.y,
            vx: 0,
            vy: 0,
            radius: sp.isBoss ? 24 : 13,
            hp,
            maxHp: hp,
            damage: Math.max(2, Math.round(cfg.damage * diff.dmgMult)),
            speed: cfg.speed,
            state: 'move',
            stateTimer: 0.4 + Math.random() * 0.8,
            hasToken: false,
            hitFlashTimer: 0,
            koTimer: 0,
            dirX: 0,
            dirY: 1,
            orbitAngle: Math.random() * Math.PI * 2,
            facing: 1,
          });
          this.spaceEnemyIdMap.set(eid, sp.id);
        }

        // Alien Spaceship mini-dungeon dock
        if (bp.spaceship && !this.spaceShips.some((s) => s.key === bp.spaceship!.key)) {
          this.spaceShips.push(bp.spaceship);
        }
      }
    }

    // Despawn entities far outside 3x3 neighborhood so infinite exploration stays fast
    const maxDist = SPACE_CHUNK_SIZE * 2.35;
    this.ores = this.ores.filter((o) => {
      if (Math.hypot(o.x - this.px, o.y - this.py) <= maxDist) return true;
      this.spaceAsteroidMeta.delete(o.id);
      return false;
    });
    this.enemies = this.enemies.filter((e) => {
      if (Math.hypot(e.x - this.px, e.y - this.py) <= maxDist) return true;
      this.spaceEnemyIdMap.delete(e.id);
      return false;
    });
    this.spaceShips = this.spaceShips.filter(
      (s) => Math.hypot(s.x - this.px, s.y - this.py) <= maxDist * 1.15,
    );
    this.spaceRelics = [];
    for (const k of Array.from(this.spaceChunkIds)) {
      if (!activeKeys.has(k)) this.spaceChunkIds.delete(k);
    }
  }

  private enterSpaceship(ship: SpaceShipSpec): void {
    this.spaceReturnPos = { x: ship.x, y: ship.y + ship.height * 0.65 };
    this.activeShipKey = ship.key;
    this.spaceshipCleared = this.spaceClearedShipKeys.has(ship.key);
    this.spaceshipWave = this.spaceshipCleared ? SPACESHIP_TOTAL_WAVES : 1;

    this.zone = 'spaceship';
    this.ores = [];
    this.enemies = [];
    this.pickups = [];
    this.projectiles = [];
    this.lightningArcs = [];
    this.hazards = [];
    this.amethystShrapnels = [];
    this.spaceAsteroidMeta.clear();
    this.spaceEnemyIdMap.clear();
    this.rollTimer = 0;
    this.dashTimer = 0;
    this.spinTimer = 0;

    // Sci-fi room tile grid (solid outer rim)
    const w = SPACESHIP_ROOM_COLS;
    const h = SPACESHIP_ROOM_ROWS;
    const tiles = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        tiles[y * w + x] = x === 0 || y === 0 || x === w - 1 || y === h - 1 ? 1 : 0;
      }
    }
    this.caveGrid = {
      depth: 1,
      width: w,
      height: h,
      tiles,
      spawnX: Math.floor(w / 2),
      spawnY: h - 3,
      ladderDownX: Math.floor(w / 2),
      ladderDownY: 2,
    };

    this.px = (w / 2) * TILE_SIZE;
    this.py = (h - 3) * TILE_SIZE;
    this.pvx = 0;
    this.pvy = 0;
    this.camX = this.px;
    this.camY = this.py;

    if (!this.spaceshipCleared) {
      this.spawnSpaceshipWave(1);
      this.showToast('Boarded Alien Spaceship! Wave 1/3');
    } else {
      this.showToast('Cleared Alien Spaceship');
    }
    sound.playCosmicChime();
    this.hudDirty = true;
    this.pushHud(true);
  }

  private spawnSpaceshipWave(wave: number): void {
    const w = SPACESHIP_ROOM_COLS * TILE_SIZE;
    const h = SPACESHIP_ROOM_ROWS * TILE_SIZE;
    const count = wave === SPACESHIP_TOTAL_WAVES ? 4 : 4 + wave;
    const powerLevel = computeEquippedPowerLevel(this.weapon, this.pickaxe, this.armor);
    const diff = getSpaceDifficultyMult(powerLevel, wave * 0.8);
    for (let i = 0; i < count; i++) {
      const bossKind =
        SPACE_BOSS_POOL[Math.floor(Math.random() * SPACE_BOSS_POOL.length)];
      const kind =
        wave === SPACESHIP_TOTAL_WAVES && i === 0
          ? bossKind
          : SPACE_ENEMY_POOL[(i + wave) % SPACE_ENEMY_POOL.length];
      const isBoss = (SPACE_BOSS_POOL as readonly string[]).includes(kind);
      const cfg = ENEMY_CONFIGS[kind];
      const ex = TILE_SIZE * 3 + ((i + 0.5) / count) * (w - TILE_SIZE * 6);
      const ey = TILE_SIZE * (3 + (i % 2) * 2.2);
      const hp = Math.round(cfg.maxHp * diff.hpMult * (isBoss ? 1.15 : 1 + wave * 0.14));
      this.enemies.push({
        id: this.nextEntityId++,
        kind,
        policy: cfg.policy,
        name: cfg.name,
        isBoss,
        bossTitle: isBoss ? 'Ship Commander' : undefined,
        damageReduction: isBoss ? 0.28 : 0.1,
        x: Math.min(w - TILE_SIZE * 3, Math.max(TILE_SIZE * 3, ex)),
        y: Math.min(h - TILE_SIZE * 5, Math.max(TILE_SIZE * 3, ey)),
        vx: 0,
        vy: 0,
        radius: isBoss ? 24 : 13,
        hp,
        maxHp: hp,
        damage: Math.max(2, Math.round(cfg.damage * diff.dmgMult * (1 + wave * 0.06))),
        speed: cfg.speed,
        state: 'move',
        stateTimer: 0.4,
        hasToken: false,
        hitFlashTimer: 0,
        koTimer: 0,
        dirX: 0,
        dirY: 1,
        orbitAngle: Math.random() * Math.PI * 2,
        facing: 1,
      });
    }
  }

  private exitSpaceship(): void {
    const ret = this.spaceReturnPos;
    this.enterSpace(ret);
    this.showToast('Exited back to Deep Space');
  }

  private enterSecretDungeon(): void {
    if (!this.caveGrid) return;
    this.dungeonReturnState = {
      grid: this.caveGrid,
      ores: [...this.ores],
      enemies: [...this.enemies],
      depth: this.depth,
      x: this.px,
      y: this.py,
    };
    this.dungeonCleared = this.clearedSecretDoorDepths.has(this.depth);
    this.dungeonWave = this.dungeonCleared ? 3 : 1;
    this.zone = 'dungeon';
    this.ores = [];
    this.enemies = [];
    this.pickups = [];
    this.projectiles = [];
    this.lightningArcs = [];
    this.hazards = [];
    this.boomerangDaggers = [];
    this.blinkSlashFx = [];
    this.rollTimer = 0;
    this.dashTimer = 0;
    this.spinTimer = 0;

    const w = 22;
    const h = 15;
    const tiles = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        tiles[y * w + x] = x === 0 || y === 0 || x === w - 1 || y === h - 1 ? 1 : 0;
      }
    }
    this.caveGrid = {
      depth: this.depth,
      width: w,
      height: h,
      tiles,
      spawnX: Math.floor(w / 2),
      spawnY: h - 3,
      ladderDownX: Math.floor(w / 2),
      ladderDownY: 2,
    };
    this.px = (w / 2) * TILE_SIZE;
    this.py = (h - 2.8) * TILE_SIZE;
    this.pvx = 0;
    this.pvy = 0;
    this.camX = this.px;
    this.camY = this.py;
    this.clampCameraToWorld();

    if (!this.dungeonCleared) {
      this.spawnDungeonWave(1);
      this.showToast('Secret Sanctum! Survive 3 Waves for Treasure!');
    } else {
      this.showToast('Secret Sanctum (Cleared)');
    }
    sound.playCosmicChime();
    this.hudDirty = true;
    this.pushHud(true);
  }

  private spawnDungeonWave(wave: number): void {
    const biome = getBiomeForDepth(this.depth);
    const { hpScale, dmgScale, damageReduction } = getEnemyDepthScaling(this.depth + 1);
    const w = 22 * TILE_SIZE;
    const h = 15 * TILE_SIZE;
    const count = wave === 3 ? 4 : 4 + wave;
    for (let i = 0; i < count; i++) {
      const bossKind = getBossKindForDepth(Math.min(MAX_CAVE_DEPTH, Math.ceil(this.depth / 5) * 5));
      const isBoss = wave === 3 && i === 0 && Boolean(bossKind);
      const kind: EnemyKind = isBoss
        ? (bossKind as EnemyKind)
        : biome.enemies[(i + wave) % biome.enemies.length];
      const cfg = ENEMY_CONFIGS[kind];
      const ex = TILE_SIZE * 3 + ((i + 0.5) / count) * (w - TILE_SIZE * 6);
      const ey = TILE_SIZE * (3 + (i % 2) * 2.2);
      const coopHpMult = getCoopMonsterHpMult(this.coopTeamSize);
      const hp = Math.round(cfg.maxHp * (isBoss ? 0.58 : hpScale * (0.95 + wave * 0.14)) * coopHpMult);
      const dmg = Math.max(2, Math.round(cfg.damage * (isBoss ? 0.85 : dmgScale * (0.95 + wave * 0.08))));
      this.enemies.push({
        id: this.nextEntityId++,
        kind,
        policy: cfg.policy,
        name: cfg.name,
        isBoss,
        bossTitle: isBoss ? 'Sanctum Guardian' : undefined,
        damageReduction: isBoss ? Math.min(0.45, damageReduction + 0.12) : damageReduction,
        x: Math.min(w - TILE_SIZE * 2.5, Math.max(TILE_SIZE * 2.5, ex)),
        y: Math.min(h - TILE_SIZE * 4.5, Math.max(TILE_SIZE * 2.5, ey)),
        vx: 0,
        vy: 0,
        radius: isBoss ? 22 : cfg.radius,
        hp,
        maxHp: hp,
        damage: dmg,
        speed: cfg.speed,
        state: 'move',
        stateTimer: 0.35 + i * 0.08,
        hasToken: false,
        hitFlashTimer: 0,
        koTimer: 0,
        dirX: 0,
        dirY: 1,
        orbitAngle: Math.random() * Math.PI * 2,
        facing: 1,
      });
    }
  }

  private exitSecretDungeon(): void {
    const ret = this.dungeonReturnState;
    if (!ret) {
      this.returnHomeSafely();
      return;
    }
    this.dungeonReturnState = null;
    this.zone = 'cave';
    this.caveGrid = ret.grid;
    this.ores = ret.ores;
    this.enemies = ret.enemies;
    this.depth = ret.depth;
    this.pickups = [];
    this.projectiles = [];
    this.lightningArcs = [];
    this.hazards = [];
    this.px = ret.x;
    this.py = ret.y;
    this.pvx = 0;
    this.pvy = 0;
    this.camX = this.px;
    this.camY = this.py;
    this.mapCacheDirty = true;
    this.clampCameraToWorld();
    sound.playTransition();
    this.showToast(`Returned to Depth ${this.depth}`);
    this.hudDirty = true;
    this.pushHud(true);
  }

  private triggerSpaceDeath(): void {
    this.spaceUnlocked = true;
    this.lastDeathWasSpace = true;
    const { keptSatchel, lostCount } = applyCaveDefeat(this.satchel);
    const { nextStash } = bankSatchelToStash(this.stash, keptSatchel);
    const treasure = applyCaveTreasureDefeat(this.satchelEssences, this.satchelGems);
    this.stash = nextStash;
    this.satchel = EMPTY_INVENTORY();
    this.essences += treasure.keptEssences;
    this.gems = [...this.gems, ...treasure.keptGems];
    this.satchelEssences = 0;
    this.satchelGems = [];
    this.lastDeathLostOres = lostCount;
    this.hp = 0;
    this.oxygen = 0;
    this.phase = 'gameover';
    this.keysHeld.clear();
    this.mouseDown = false;
    sound.playPlayerHurt();
    this.saveToStorage();
    this.syncBodyState();
    this.pushHud(true);
  }

  private enterCave(targetDepth: number, forcedSeed?: number): void {
    const clampedDepth = Math.max(1, Math.min(MAX_CAVE_DEPTH, targetDepth));
    this.zone = 'cave';
    this.mapCacheDirty = true;
    this.forgeOpen = false;
    this.furnaceOpen = false;
    this.gemModalOpen = false;
    this.backpackOpen = false;
    this.neighborModalOpen = false;
    this.depth = clampedDepth;
    if (clampedDepth > this.stats.maxDepthReached) {
      this.stats.maxDepthReached = clampedDepth;
      this.entryDepth = Math.min(clampedDepth, MAX_CAVE_DEPTH);
    }

    this.runSeed =
      typeof forcedSeed === 'number'
        ? forcedSeed
        : (Date.now() & 0xffffff) + clampedDepth * 313;
    const generated = generateCaveFloor(
      clampedDepth,
      this.runSeed,
      this.getEffectiveLuckBonus(),
    );
    const coopHpMult = getCoopMonsterHpMult(this.coopTeamSize);
    if (coopHpMult > 1) {
      for (const e of generated.enemies) {
        e.maxHp = Math.max(1, Math.round(e.maxHp * coopHpMult));
        e.hp = e.maxHp;
      }
    }
    this.caveGrid = generated.grid;
    this.ores = generated.ores;
    this.enemies = generated.enemies;
    this.pickups = [];
    this.projectiles = [];
    this.lightningArcs = [];
    this.hazards = [];
    this.discoveredSparkleOreIds.clear();
    this.boomerangDaggers = [];
    this.blinkSlashFx = [];
    this.rollTimer = 0;
    this.dashTimer = 0;
    this.spinTimer = 0;

    this.px = generated.grid.spawnX * TILE_SIZE + TILE_SIZE / 2;
    this.py = generated.grid.spawnY * TILE_SIZE + TILE_SIZE / 2;
    this.pvx = 0;
    this.pvy = 0;
    this.camX = this.px;
    this.camY = this.py;
    this.clampCameraToWorld();

    sound.playTransition();
    const biome = getBiomeForDepth(clampedDepth);
    const levelInRegion = getLevelInRegion(clampedDepth);
    const boss = this.enemies.find((e) => e.isBoss);
    if (boss) {
      this.addTrauma(0.32);
      this.showToast(`BOSS FLOOR (Depth ${clampedDepth}): ${boss.name}!`);
    } else {
      this.showToast(`Depth ${clampedDepth} (Lv ${levelInRegion}/${LEVELS_PER_REGION}) · ${biome.name}`);
    }
    this.saveToStorage();
    this.hudDirty = true;
    this.pushHud(true);
  }

  private returnHomeSafely(): void {
    const { nextStash, bankedTotal, summary } = bankSatchelToStash(this.stash, this.satchel);
    this.stash = nextStash;
    this.satchel = EMPTY_INVENTORY();

    const bankedEssences = this.satchelEssences;
    const bankedGemsCount = this.satchelGems.length;
    if (bankedEssences > 0) {
      this.essences += bankedEssences;
      this.satchelEssences = 0;
    }
    if (bankedGemsCount > 0) {
      this.gems = [...this.gems, ...this.satchelGems];
      this.satchelGems = [];
    }

    sound.playHeal();
    this.enterSurface(true);

    let toast = bankedTotal > 0 ? summary : 'Returned to Garden Smithy';
    if (bankedTotal === 0 && (bankedEssences > 0 || bankedGemsCount > 0)) {
      const bits: string[] = [];
      if (bankedEssences > 0) bits.push(`+${bankedEssences} Essence`);
      if (bankedGemsCount > 0) bits.push(`+${bankedGemsCount} Gem${bankedGemsCount === 1 ? '' : 's'}`);
      toast = `Banked ${bits.join(', ')}`;
    }

    // Chance (or 100% with GRAVITY) that lost-in-orbit gear falls back from space into the courtyard!
    const meteor = rollOrbitMeteorDrop(
      this.orbitGear,
      Math.random,
      undefined,
      Boolean(this.settings.guaranteedOrbitReturn),
    );
    if (meteor.droppedItem) {
      this.orbitGear = meteor.nextOrbitGear;
      const courtyardSpots = [
        { x: 11 * TILE_SIZE + 16, y: 14 * TILE_SIZE + 10 },
        { x: 13 * TILE_SIZE + 18, y: 13 * TILE_SIZE + 16 },
        { x: 9 * TILE_SIZE + 16, y: 14 * TILE_SIZE + 14 },
        { x: 14 * TILE_SIZE + 12, y: 11 * TILE_SIZE + 14 },
      ];
      const spot =
        courtyardSpots.find(
          (s) => !this.landedCosmicPickups.some((p) => Math.hypot(p.x - s.x, p.y - s.y) < 20),
        ) ?? courtyardSpots[this.landedCosmicPickups.length % courtyardSpots.length];
      this.landedCosmicPickups = [
        ...this.landedCosmicPickups,
        {
          id: this.nextEntityId++,
          x: spot.x,
          y: spot.y,
          item: makeCosmicGear(meteor.droppedItem),
        },
      ];
      sound.playCosmicChime();
      this.addTrauma(0.55);
      this.spawnBurst(spot.x, spot.y, 28, '#c084fc', '#38bdf8');
      this.spawnBurst(spot.x, spot.y, 14, '#fef08a', '#ffffff');
      toast = `METEOR! ${meteor.droppedItem.name} stabbed into the courtyard!`;
    }

    if (!this.activeNeighbor && Math.random() < NEIGHBOR_SPAWN_CHANCE_ON_RETURN) {
      this.activeNeighbor = generateNeighborRequest(
        this.stats.maxDepthReached,
        Math.random,
        `nbr_${this.nextEntityId++}`,
      );
      if (!meteor.droppedItem) {
        toast = `${this.activeNeighbor.neighborName} is peeking over your fence!`;
      }
    }

    this.showToast(toast);
    this.saveToStorage();
    this.pushHud(true);
  }

  private getNearestCosmicDrop(): LandedCosmicPickup | null {
    let best: LandedCosmicPickup | null = null;
    let bestDist = 52;
    for (const drop of this.landedCosmicPickups) {
      const d = Math.hypot(this.px - drop.x, this.py - drop.y);
      if (d < bestDist) {
        bestDist = d;
        best = drop;
      }
    }
    return best;
  }

  private getCurrentPrompt(): InteractionPrompt | null {
    if (
      this.phase !== 'playing' ||
      this.forgeOpen ||
      this.furnaceOpen ||
      this.gemModalOpen ||
      this.backpackOpen ||
      this.blueprintModalOpen ||
      this.tribeModalOpen ||
      this.coalShopOpen ||
      this.skinsModalOpen ||
      Boolean(this.warResult) ||
      this.pedestalModalInstanceId ||
      this.marshmallowModalOpen ||
      this.seatState ||
      this.swingState ||
      this.isPlacingOrMovingActive()
    ) {
      return null;
    }

    if (this.zone === 'war' && this.tribeState.tribeId) {
      const portal = getWarExitPortal(this.tribeState.tribeId);
      if (Math.hypot(this.px - portal.x, this.py - portal.y) < 58) {
        return {
          id: 'war_portal',
          label: 'Return to Garden',
          keyHint: 'E',
        };
      }
      return null;
    }

    if (this.zone === 'surface') {
      const nearbyCosmic = this.getNearestCosmicDrop();
      if (nearbyCosmic) {
        return {
          id: 'cosmic_drop',
          label: `Pick up ${nearbyCosmic.item.name}`,
          keyHint: 'E',
        };
      }

      if (this.activeNeighbor) {
        const spot = this.getNeighborSpot();
        if (Math.hypot(this.px - spot.x, this.py - (spot.y + 22)) < 68) {
          return {
            id: 'neighbor',
            label: `Talk to ${this.activeNeighbor.neighborName} (Fence)`,
            keyHint: 'E',
          };
        }
      }

      const stations = this.getActiveStationPositions();
      const distAnvil = Math.hypot(
        this.px - (stations.anvil.tx * TILE_SIZE + 16),
        this.py - (stations.anvil.ty * TILE_SIZE + 16),
      );
      const distFurnace = Math.hypot(
        this.px - (stations.furnace.tx * TILE_SIZE + 16),
        this.py - (stations.furnace.ty * TILE_SIZE + 16),
      );
      const distRace = Math.hypot(
        this.px - (stations.raceAltar.tx * TILE_SIZE + 16),
        this.py - (stations.raceAltar.ty * TILE_SIZE + 16),
      );

      // In Edit Mode, show Move / Pick Up prompts near furniture and stations!
      if (this.editFurnitureMode && !this.isCoopGuest()) {
        const nearFurn = this.findNearestPlacedFurnitureInZone('surface');
        if (nearFurn) {
          return {
            id: 'garden_furniture',
            label: `Move ${getFurnitureDef(nearFurn.id).name} · [F] Pick Up`,
            keyHint: 'E',
          };
        }
        if (distAnvil < 50) return { id: 'garden_station', label: 'Move Anvil', keyHint: 'E' };
        if (distFurnace < 50) return { id: 'garden_station', label: 'Move Furnace', keyHint: 'E' };
        if (distRace < 50) return { id: 'garden_station', label: 'Move Race Table', keyHint: 'E' };
      }

      const distDoor = Math.hypot(this.px - COTTAGE_DOOR_POS.x, this.py - (COTTAGE_DOOR_POS.y + 32));
      if (distDoor < 48 && this.py <= 348 && distDoor <= distFurnace) {
        return {
          id: 'enter_house',
          label: 'Enter Cottage',
          keyHint: 'E',
        };
      }
      if (distFurnace < 54 && (distFurnace <= distAnvil || distAnvil >= 54)) {
        return {
          id: 'furnace',
          label: isFurnaceUnlocked(this.stats.maxDepthReached)
            ? 'Smelt Alloys at Furnace'
            : `Furnace Locked (Reach Depth ${FURNACE_UNLOCK_DEPTH})`,
          keyHint: 'E',
        };
      }
      if (distAnvil < 54) {
        return { id: 'forge', label: 'Forge Gear at Anvil', keyHint: 'E' };
      }

      if (distRace < 48) {
        return { id: 'race_altar', label: 'Change / Roll Race (50 Essences)', keyHint: 'E' };
      }

      const distSign = Math.hypot(
        this.px - (SIGNPOST_TILE.x * TILE_SIZE + 16),
        this.py - (SIGNPOST_TILE.y * TILE_SIZE + 16),
      );
      if (distSign < 48 && this.stats.maxDepthReached > 1) {
        return {
          id: 'hearth', // handled via signpost check in interact()
          label: `Cave Start: Depth ${this.entryDepth} (Cycle)`,
          keyHint: 'E',
        };
      }

      const distCave = Math.hypot(
        this.px - (CAVE_MOUTH_TILE.x * TILE_SIZE + 16),
        this.py - (CAVE_MOUTH_TILE.y * TILE_SIZE + 16),
      );
      if (distCave < 60) {
        return {
          id: 'enter_cave',
          label: `Enter Secret Cave (Depth ${this.entryDepth})`,
          keyHint: 'E',
        };
      }

      // Check nearby interactive placed garden furniture (Swing, Pool, Fire Pit, Bench, Armchair, Pedestal)
      for (const pf of this.getActivePlacedFurniture()) {
        if ((pf.zone ?? 'surface') !== 'surface') continue;
        const def = getFurnitureDef(pf.id);
        if (!def.functional) continue;
        const eff = getEffectiveFurnitureSize(pf.id, pf.rotation ?? 0);
        const cx = (pf.tx + eff.tileW * 0.5) * TILE_SIZE;
        const cy = (pf.ty + eff.tileH * 0.5) * TILE_SIZE;
        if (Math.hypot(this.px - cx, this.py - cy) < Math.max(eff.tileW, eff.tileH) * 24 + 22) {
          let label = def.name;
          if (pf.id === 'garden_swing') {
            const locked =
              this.coopSwingRider &&
              this.coopSwingRider.instanceId === pf.instanceId &&
              this.coopSwingRider.peerId !== this.coopLocalId;
            label = locked ? `Swing Occupied (${this.coopSwingRider!.peerName})` : 'Swing on Oak Swing';
          } else if (pf.id === 'garden_pool') {
            label = 'Splash in Garden Pool';
          } else if (pf.id === 'cozy_campfire') {
            label = 'Roast Marshmallow';
          } else if (pf.id === 'gear_pedestal') {
            label = pf.displayGear ? `Pedestal: ${pf.displayGear.name}` : 'Display Gear on Pedestal';
          } else if (pf.id === 'stone_bench' || pf.id === 'cozy_armchair') {
            label = `Sit on ${def.name}`;
          }
          return {
            id: 'garden_furniture',
            label,
            keyHint: 'E',
          };
        }
      }

      if (canOpenSpacePortal(this.weapon, this.defeatedBossDepths)) {
        const distPortal = Math.hypot(
          this.px - CHIMNEY_WORLD_POS.x,
          this.py - CHIMNEY_WORLD_POS.y,
        );
        if (distPortal < CHIMNEY_PORTAL_RADIUS + 18) {
          return {
            id: 'space_portal',
            label: 'Enter Space Portal (Chimney)',
            keyHint: 'E',
          };
        }
      }
      return null;
    }

    if (this.zone === 'house') {
      if (this.editFurnitureMode && !this.isCoopGuest()) {
        const nearFurn = this.findNearestPlacedFurnitureInZone('house');
        if (nearFurn) {
          return {
            id: 'garden_furniture',
            label: `Move ${getFurnitureDef(nearFurn.id).name} · [F] Pick Up`,
            keyHint: 'E',
          };
        }
      }

      for (const pf of this.getActivePlacedFurniture()) {
        if ((pf.zone ?? 'surface') !== 'house') continue;
        const def = getFurnitureDef(pf.id);
        if (!def.functional) continue;
        const eff = getEffectiveFurnitureSize(pf.id, pf.rotation ?? 0);
        const cx = (pf.tx + eff.tileW * 0.5) * TILE_SIZE;
        const cy = (pf.ty + eff.tileH * 0.5) * TILE_SIZE;
        if (Math.hypot(this.px - cx, this.py - cy) < Math.max(eff.tileW, eff.tileH) * 24 + 20) {
          const label =
            pf.id === 'gear_pedestal'
              ? pf.displayGear
                ? `Pedestal: ${pf.displayGear.name}`
                : 'Display Gear on Pedestal'
              : `Sit on ${def.name}`;
          return { id: 'garden_furniture', label, keyHint: 'E' };
        }
      }

      const bedCx = (HOUSE_BED_RECT.x + HOUSE_BED_RECT.w * 0.5) * TILE_SIZE;
      const bedCy = (HOUSE_BED_RECT.y + HOUSE_BED_RECT.h * 0.5) * TILE_SIZE;
      if (Math.hypot(this.px - bedCx, this.py - bedCy) < 58) {
        return { id: 'house_bed', label: 'Sleep in Bed', keyHint: 'E' };
      }

      const bpCx = (HOUSE_BLUEPRINT_RECT.x + HOUSE_BLUEPRINT_RECT.w * 0.5) * TILE_SIZE;
      const bpCy = (HOUSE_BLUEPRINT_RECT.y + HOUSE_BLUEPRINT_RECT.h * 0.5) * TILE_SIZE;
      if (Math.hypot(this.px - bpCx, this.py - bpCy) < 60) {
        return { id: 'blueprint_table', label: 'Blueprint Table (Decor & Garden)', keyHint: 'E' };
      }

      const exitCx = (HOUSE_EXIT_TILES[0].x + 1) * TILE_SIZE;
      const exitCy = HOUSE_EXIT_TILES[0].y * TILE_SIZE;
      if (Math.hypot(this.px - exitCx, this.py - exitCy) < 52) {
        return { id: 'exit_house', label: 'Exit to Garden', keyHint: 'E' };
      }
      return null;
    }

    if (this.zone === 'space') {
      const nearRelic = this.spaceRelics.find(
        (r) => Math.hypot(this.px - r.x, this.py - r.y) < 48,
      );
      if (nearRelic) {
        return {
          id: 'cosmic_drop',
          label: `Claim ${nearRelic.item.name} (+50%)`,
          keyHint: 'E',
        };
      }
      const nearShip = this.spaceShips.find(
        (s) => Math.hypot(this.px - s.x, this.py - s.y) < 68,
      );
      if (nearShip) {
        const done = this.spaceClearedShipKeys.has(nearShip.key);
        return {
          id: 'enter_spaceship',
          label: done ? 'Alien Spaceship (Cleared)' : 'Enter Alien Spaceship',
          keyHint: 'E',
        };
      }
      if (Math.hypot(this.px, this.py) < 64) {
        return {
          id: 'return_earth',
          label: 'Return Home (Bank Space Loot)',
          keyHint: 'E',
        };
      }
      return null;
    }

    if (this.zone === 'spaceship' && this.caveGrid) {
      const exitX = (SPACESHIP_ROOM_COLS / 2) * TILE_SIZE;
      const exitY = (SPACESHIP_ROOM_ROWS - 2.2) * TILE_SIZE;
      if (Math.hypot(this.px - exitX, this.py - exitY) < 58) {
        return {
          id: 'exit_spaceship',
          label: 'Airlock Back to Space',
          keyHint: 'E',
        };
      }
      return null;
    }

    if (this.zone === 'dungeon' && this.caveGrid) {
      const exitX = (22 / 2) * TILE_SIZE;
      const exitY = (15 - 2.2) * TILE_SIZE;
      if (Math.hypot(this.px - exitX, this.py - exitY) < 58) {
        return {
          id: 'exit_secret_dungeon',
          label: this.dungeonCleared ? 'Exit Sanctum to Cave' : 'Flee Sanctum to Cave',
          keyHint: 'E',
        };
      }
      return null;
    }

    if (this.zone === 'cave' && this.caveGrid) {
      if (
        this.caveGrid.secretDoorX !== undefined &&
        this.caveGrid.secretDoorY !== undefined
      ) {
        const dx = this.caveGrid.secretDoorX * TILE_SIZE + 16;
        const dy = this.caveGrid.secretDoorY * TILE_SIZE + 16;
        if (Math.hypot(this.px - dx, this.py - dy) < 50) {
          const cleared = this.clearedSecretDoorDepths.has(this.depth);
          return {
            id: 'enter_secret_dungeon',
            label: cleared ? 'Secret Sanctum (Cleared)' : 'Enter Secret Dungeon',
            keyHint: 'E',
          };
        }
      }
      const exitX = this.caveGrid.spawnX * TILE_SIZE + 16;
      const exitY = (this.caveGrid.spawnY - 1) * TILE_SIZE + 16;
      if (Math.hypot(this.px - exitX, this.py - exitY) < 48) {
        return { id: 'exit_cave', label: 'Climb Ladder Home (Bank Ores)', keyHint: 'E' };
      }

      const downX = this.caveGrid.ladderDownX * TILE_SIZE + 16;
      const downY = this.caveGrid.ladderDownY * TILE_SIZE + 16;
      if (this.depth < MAX_CAVE_DEPTH && Math.hypot(this.px - downX, this.py - downY) < 48) {
        const living = countLivingEnemies(this.enemies);
        if (living > 0) {
          return {
            id: 'descend',
            label: `Stairs Sealed (${living} Monster${living === 1 ? '' : 's'} Left)`,
            keyHint: '!',
          };
        }
        return {
          id: 'descend',
          label: `Descend to Depth ${this.depth + 1}`,
          keyHint: 'E',
        };
      }
    }

    return null;
  }

  public interact(): void {
    if (this.phase !== 'playing') return;

    if (this.zone === 'war' && this.tribeState.tribeId) {
      const portal = getWarExitPortal(this.tribeState.tribeId);
      if (Math.hypot(this.px - portal.x, this.py - portal.y) < 58) {
        this.exitTribeWar();
      }
      return;
    }

    if (this.zone === 'surface') {
      const nearbyCosmic = this.getNearestCosmicDrop();
      if (nearbyCosmic) {
        const recovered = makeCosmicGear(nearbyCosmic.item);
        this.landedCosmicPickups = this.landedCosmicPickups.filter(
          (d) => d.id !== nearbyCosmic.id,
        );
        this.backpackGear = [...this.backpackGear, this.normalizeGearItem(recovered)];
        sound.playCosmicChime();
        this.spawnBurst(nearbyCosmic.x, nearbyCosmic.y, 24, '#c084fc', '#fef08a');
        this.showToast(`Recovered ${recovered.name} (Cosmic · 100 pts) -> Backpack [B]!`);
        this.saveToStorage();
        this.hudDirty = true;
        this.pushHud(true);
        return;
      }

      if (this.activeNeighbor) {
        const spot = this.getNeighborSpot();
        if (Math.hypot(this.px - spot.x, this.py - (spot.y + 22)) < 68) {
          this.setNeighborModalOpen(true);
          return;
        }
      }

      const stations = this.getActiveStationPositions();
      const distAnvil = Math.hypot(
        this.px - (stations.anvil.tx * TILE_SIZE + 16),
        this.py - (stations.anvil.ty * TILE_SIZE + 16),
      );
      const distFurnace = Math.hypot(
        this.px - (stations.furnace.tx * TILE_SIZE + 16),
        this.py - (stations.furnace.ty * TILE_SIZE + 16),
      );
      const distRace = Math.hypot(
        this.px - (stations.raceAltar.tx * TILE_SIZE + 16),
        this.py - (stations.raceAltar.ty * TILE_SIZE + 16),
      );

      // Edit Mode lets players move nearby furniture or stations with E
      if (this.editFurnitureMode && !this.isCoopGuest()) {
        const nearFurn = this.findNearestPlacedFurnitureInZone('surface');
        if (nearFurn) {
          this.startMovingPlacedFurniture(nearFurn.instanceId);
          return;
        }
        if (distAnvil < 50) { this.startMovingStation('anvil'); return; }
        if (distFurnace < 50) { this.startMovingStation('furnace'); return; }
        if (distRace < 50) { this.startMovingStation('raceAltar'); return; }
      }

      const distDoor = Math.hypot(this.px - COTTAGE_DOOR_POS.x, this.py - (COTTAGE_DOOR_POS.y + 32));
      if (distDoor < 48 && this.py <= 348 && distDoor <= distFurnace) {
        this.enterHouse();
        return;
      }
      if (distFurnace < 54 && (distFurnace <= distAnvil || distAnvil >= 54)) {
        this.setFurnaceOpen(true);
        return;
      }
      if (distAnvil < 54) {
        this.setForgeOpen(true);
        return;
      }

      if (distRace < 48) {
        this.setRaceModalOpen(true);
        return;
      }

      const distSign = Math.hypot(
        this.px - (SIGNPOST_TILE.x * TILE_SIZE + 16),
        this.py - (SIGNPOST_TILE.y * TILE_SIZE + 16),
      );
      if (distSign < 48 && this.stats.maxDepthReached > 1) {
        const cap = Math.min(MAX_CAVE_DEPTH, this.stats.maxDepthReached);
        const checkpoints: number[] = [];
        for (let d = 1; d <= cap; d += LEVELS_PER_REGION) {
          checkpoints.push(d);
        }
        if (!checkpoints.includes(cap)) {
          checkpoints.push(cap);
        }
        const curIdx = checkpoints.indexOf(this.entryDepth);
        this.entryDepth = checkpoints[(curIdx + 1) % checkpoints.length];
        sound.playPickup();
        this.showToast(`Cave rope set to Depth ${this.entryDepth}`);
        this.hudDirty = true;
        return;
      }

      const distCave = Math.hypot(
        this.px - (CAVE_MOUTH_TILE.x * TILE_SIZE + 16),
        this.py - (CAVE_MOUTH_TILE.y * TILE_SIZE + 16),
      );
      if (distCave < 60) {
        if (this.coopTeamSize > 1 && this.coopCallbacks?.onRequestVote) {
          if (this.coopCaveVoteCooldown <= 0) {
            this.coopCaveVoteCooldown = 2.5;
            this.coopCallbacks.onRequestVote(
              'enter_cave',
              this.entryDepth,
              (Date.now() & 0xffffff) + this.entryDepth * 313,
            );
          }
          return;
        }
        this.enterCave(this.entryDepth);
        return;
      }

      for (const pf of this.getActivePlacedFurniture()) {
        if ((pf.zone ?? 'surface') !== 'surface') continue;
        const def = getFurnitureDef(pf.id);
        if (!def.functional) continue;
        const eff = getEffectiveFurnitureSize(pf.id, pf.rotation ?? 0);
        const cx = (pf.tx + eff.tileW * 0.5) * TILE_SIZE;
        const cy = (pf.ty + eff.tileH * 0.5) * TILE_SIZE;
        if (Math.hypot(this.px - cx, this.py - cy) < Math.max(eff.tileW, eff.tileH) * 24 + 22) {
          if (pf.id === 'garden_swing') {
            this.startSwinging(pf.instanceId);
            return;
          }
          if (pf.id === 'cozy_campfire') {
            this.setMarshmallowModalOpen(true, pf.instanceId);
            return;
          }
          if (pf.id === 'gear_pedestal') {
            this.setPedestalModalInstanceId(pf.instanceId);
            return;
          }
          if (pf.id === 'stone_bench' || pf.id === 'cozy_armchair') {
            this.sitOnSeat(pf);
            return;
          }
          // Garden Pool splash burst + extra ripples!
          this.activeFurnitureInstanceId = pf.instanceId;
          this.activeFurnitureTimer = 2.0;
          sound.playPickup();
          this.spawnBurst(this.px, this.py, 16, '#67e8f9', '#e0f2fe');
          this.poolRipples.push(
            { x: this.px, y: this.py + 4, age: 0, maxAge: 1.1, maxRadius: 28 },
            { x: this.px, y: this.py + 4, age: -0.18, maxAge: 1.25, maxRadius: 36 },
          );
          this.showToast('Splash! Refreshing garden pool ripples.');
          return;
        }
      }

      if (canOpenSpacePortal(this.weapon, this.defeatedBossDepths)) {
        const distPortal = Math.hypot(
          this.px - CHIMNEY_WORLD_POS.x,
          this.py - CHIMNEY_WORLD_POS.y,
        );
        if (distPortal < CHIMNEY_PORTAL_RADIUS + 18) {
          if (this.coopTeamSize > 1 && this.coopCallbacks?.onRequestVote) {
            if (this.coopCaveVoteCooldown <= 0) {
              this.coopCaveVoteCooldown = 2.5;
              this.coopCallbacks.onRequestVote(
                'enter_space',
                1,
                Math.floor(Math.random() * 2_000_000_000) + 1,
              );
            }
            return;
          }
          this.enterSpace();
          return;
        }
      }
    } else if (this.zone === 'house') {
      if (this.editFurnitureMode && !this.isCoopGuest()) {
        const nearFurn = this.findNearestPlacedFurnitureInZone('house');
        if (nearFurn) {
          this.startMovingPlacedFurniture(nearFurn.instanceId);
          return;
        }
      }

      for (const pf of this.getActivePlacedFurniture()) {
        if ((pf.zone ?? 'surface') !== 'house') continue;
        const def = getFurnitureDef(pf.id);
        if (!def.functional) continue;
        const eff = getEffectiveFurnitureSize(pf.id, pf.rotation ?? 0);
        const cx = (pf.tx + eff.tileW * 0.5) * TILE_SIZE;
        const cy = (pf.ty + eff.tileH * 0.5) * TILE_SIZE;
        if (Math.hypot(this.px - cx, this.py - cy) < Math.max(eff.tileW, eff.tileH) * 24 + 20) {
          if (pf.id === 'gear_pedestal') {
            this.setPedestalModalInstanceId(pf.instanceId);
            return;
          }
          if (pf.id === 'stone_bench' || pf.id === 'cozy_armchair') {
            this.sitOnSeat(pf);
            return;
          }
        }
      }

      const bedCx = (HOUSE_BED_RECT.x + HOUSE_BED_RECT.w * 0.5) * TILE_SIZE;
      const bedCy = (HOUSE_BED_RECT.y + HOUSE_BED_RECT.h * 0.5) * TILE_SIZE;
      if (Math.hypot(this.px - bedCx, this.py - bedCy) < 58) {
        if (this.houseSleepTimer <= 0) {
          this.houseSleepTimer = 2.4;
          sound.playHeal();
          this.showToast('Zzz... You took a cozy nap. Nothing else happened!');
          this.hudDirty = true;
        }
        return;
      }

      const bpCx = (HOUSE_BLUEPRINT_RECT.x + HOUSE_BLUEPRINT_RECT.w * 0.5) * TILE_SIZE;
      const bpCy = (HOUSE_BLUEPRINT_RECT.y + HOUSE_BLUEPRINT_RECT.h * 0.5) * TILE_SIZE;
      if (Math.hypot(this.px - bpCx, this.py - bpCy) < 60) {
        this.setBlueprintModalOpen(true);
        return;
      }

      const exitCx = (HOUSE_EXIT_TILES[0].x + 1) * TILE_SIZE;
      const exitCy = HOUSE_EXIT_TILES[0].y * TILE_SIZE;
      if (Math.hypot(this.px - exitCx, this.py - exitCy) < 52) {
        this.exitHouse();
        return;
      }
    } else if (this.zone === 'space') {
      const nearRelic = this.spaceRelics.find(
        (r) => Math.hypot(this.px - r.x, this.py - r.y) < 48,
      );
      if (nearRelic) {
        const celestial = makeCelestialGear(nearRelic.item);
        this.spaceCollectedRelicKeys.add(nearRelic.key);
        this.spaceRelics = this.spaceRelics.filter((r) => r.key !== nearRelic.key);
        // Remove matching thrown-out gear from orbit if present
        const oi = this.orbitGear.findIndex((g) => g.id && g.id === nearRelic.item.id);
        if (oi >= 0) this.orbitGear = this.orbitGear.filter((_, idx) => idx !== oi);
        this.backpackGear = [...this.backpackGear, this.normalizeGearItem(celestial)];
        sound.playCosmicChime();
        this.spawnBurst(nearRelic.x, nearRelic.y, 30, '#67e8f9', '#fef08a');
        this.showToast(`Claimed ${celestial.name} (Celestial · +50%) -> Backpack [B]!`);
        this.saveToStorage();
        this.hudDirty = true;
        this.pushHud(true);
        return;
      }
      const nearShip = this.spaceShips.find(
        (s) => Math.hypot(this.px - s.x, this.py - s.y) < 68,
      );
      if (nearShip) {
        this.enterSpaceship(nearShip);
        return;
      }
      if (Math.hypot(this.px, this.py) < 64) {
        this.returnHomeSafely();
        return;
      }
    } else if (this.zone === 'spaceship') {
      const exitX = (SPACESHIP_ROOM_COLS / 2) * TILE_SIZE;
      const exitY = (SPACESHIP_ROOM_ROWS - 2.2) * TILE_SIZE;
      if (Math.hypot(this.px - exitX, this.py - exitY) < 58) {
        this.exitSpaceship();
        return;
      }
    } else if (this.zone === 'dungeon') {
      const exitX = (22 / 2) * TILE_SIZE;
      const exitY = (15 - 2.2) * TILE_SIZE;
      if (Math.hypot(this.px - exitX, this.py - exitY) < 58) {
        this.exitSecretDungeon();
        return;
      }
    } else if (this.zone === 'cave' && this.caveGrid) {
      if (
        this.caveGrid.secretDoorX !== undefined &&
        this.caveGrid.secretDoorY !== undefined
      ) {
        const dx = this.caveGrid.secretDoorX * TILE_SIZE + 16;
        const dy = this.caveGrid.secretDoorY * TILE_SIZE + 16;
        if (Math.hypot(this.px - dx, this.py - dy) < 50) {
          if (this.coopTeamSize > 1 && this.coopCallbacks?.onRequestVote) {
            this.coopCallbacks.onRequestVote(
              'enter_dungeon',
              this.depth,
              (Date.now() & 0xffffff) + this.depth * 911,
            );
            this.showToast('Vote started: Waiting for teammates to enter Secret Sanctum...');
            return;
          }
          this.enterSecretDungeon();
          return;
        }
      }
      const exitX = this.caveGrid.spawnX * TILE_SIZE + 16;
      const exitY = (this.caveGrid.spawnY - 1) * TILE_SIZE + 16;
      if (Math.hypot(this.px - exitX, this.py - exitY) < 48) {
        this.returnHomeSafely();
        return;
      }

      const downX = this.caveGrid.ladderDownX * TILE_SIZE + 16;
      const downY = this.caveGrid.ladderDownY * TILE_SIZE + 16;
      if (this.depth < MAX_CAVE_DEPTH && Math.hypot(this.px - downX, this.py - downY) < 48) {
        if (!canDescendCaveFloor(this.depth, this.enemies)) {
          const living = countLivingEnemies(this.enemies);
          sound.playMineHit(false);
          this.showToast(
            `Clear all ${living} monster${living === 1 ? '' : 's'} on this floor first!`,
          );
          return;
        }
        if (this.coopTeamSize > 1 && this.coopCallbacks?.onRequestVote) {
          this.coopCallbacks.onRequestVote(
            'descend',
            this.depth + 1,
            (Date.now() & 0xffffff) + (this.depth + 1) * 313,
          );
          this.showToast(`Vote started: Waiting for teammates to descend to Depth ${this.depth + 1}...`);
          return;
        }
        this.enterCave(this.depth + 1);
      }
    }
  }

  private screenToWorld(clientX: number, clientY: number): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    return {
      x: (sx - this.viewW / 2) / this.zoom + this.camX,
      y: (sy - this.viewH / 2) / this.zoom + this.camY,
    };
  }

  private update(dt: number): void {
    this.elapsed += dt;

    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) {
        this.toastText = null;
        this.hudDirty = true;
      }
    }

    this.trauma = Math.max(0, this.trauma - dt * 2.4);
    this.updateParticles(dt);
    this.updateFloatingTexts(dt);
    this.updateCoopVisuals(dt);

    // Ambient embers & garden fireflies even on title screen!
    if (this.zone === 'surface' && Math.random() < dt * 10) {
      const fPos = this.getActiveStationPositions().furnace;
      this.spawnEmber(
        fPos.tx * TILE_SIZE + 12 + Math.random() * 8,
        fPos.ty * TILE_SIZE + 10,
      );
    }
    if (this.zone === 'surface' && Math.random() < dt * 4) {
      this.spawnFirefly(
        (13 + Math.random() * 14) * TILE_SIZE,
        (7 + Math.random() * 10) * TILE_SIZE,
      );
    }

    if (this.phase === 'title') {
      // Frame the smithy cottage, glowing furnace, garden path, and secret cave on the right of the screen
      const targetX = 14.5 * TILE_SIZE + Math.sin(this.elapsed * 0.25) * 2.5 * TILE_SIZE;
      const targetY = 11.2 * TILE_SIZE + Math.cos(this.elapsed * 0.18) * 0.6 * TILE_SIZE;
      this.camX += (targetX - this.camX) * Math.min(1, dt * 3);
      this.camY += (targetY - this.camY) * Math.min(1, dt * 3);
      return;
    }

    if (
      this.phase !== 'playing' ||
      this.forgeOpen ||
      this.furnaceOpen ||
      this.gemModalOpen ||
      this.backpackOpen ||
      this.raceModalOpen ||
      this.blueprintModalOpen ||
      this.tribeModalOpen ||
      this.coalShopOpen ||
      this.skinsModalOpen ||
      Boolean(this.warResult) ||
      this.marshmallowModalOpen ||
      this.neighborModalOpen ||
      this.settingsOpen
    ) {
      return;
    }

    if (this.houseSleepTimer > 0) {
      this.houseSleepTimer = Math.max(0, this.houseSleepTimer - dt);
      if (this.houseSleepTimer === 0) {
        this.hudDirty = true;
      }
      return;
    }
    if (this.activeFurnitureTimer > 0) {
      this.activeFurnitureTimer = Math.max(0, this.activeFurnitureTimer - dt);
      if (this.activeFurnitureTimer === 0) {
        this.activeFurnitureInstanceId = null;
      }
    }

    // Update live pool water ripples and always spawn ripples around player when inside the pool
    for (let i = this.poolRipples.length - 1; i >= 0; i--) {
      this.poolRipples[i].age += dt;
      if (this.poolRipples[i].age >= this.poolRipples[i].maxAge) {
        this.poolRipples.splice(i, 1);
      }
    }
    if (this.zone === 'surface') {
      const inPool = getPoolContainingPoint(
        this.px,
        this.py,
        this.getActivePlacedFurniture(),
        TILE_SIZE,
        'surface',
      );
      if (inPool) {
        const moving = Math.hypot(this.pvx, this.pvy) > 12;
        this.poolRippleSpawnTimer -= dt;
        if (this.poolRippleSpawnTimer <= 0) {
          this.poolRippleSpawnTimer = moving ? 0.16 : 0.36;
          this.poolRipples.push({
            x: this.px + (Math.random() - 0.5) * 4,
            y: this.py + 3 + (Math.random() - 0.5) * 2,
            age: 0,
            maxAge: moving ? 0.95 : 1.15,
            maxRadius: moving ? 26 : 20,
          });
          if (this.poolRipples.length > 26) {
            this.poolRipples.shift();
          }
        }
      } else {
        this.poolRippleSpawnTimer = 0;
      }
    }

    // Freeze player neatly while sitting on a bench or armchair
    if (this.seatState) {
      this.px = this.seatState.x;
      this.py = this.seatState.y;
      return;
    }

    // Live pendulum physics while sitting on the 3x2 Oak Garden Swing
    if (this.swingState) {
      const res = stepSwingPhysics(this.swingState, dt);
      this.swingState = res.next;
      if (res.completedLoop) {
        const pf = this.getActivePlacedFurniture().find((p) => p.instanceId === this.swingState?.instanceId);
        if (pf) {
          const eff = getEffectiveFurnitureSize('garden_swing', pf.rotation ?? 0);
          const cx = (pf.tx + eff.tileW * 0.5) * TILE_SIZE;
          const cy = pf.ty * TILE_SIZE + 10;
          this.spawnBurst(cx, cy, 18, '#fde047', '#38bdf8');
        }
        sound.playCosmicChime();
        this.showToast(`WHOA! FULL 360° LOOP ×${this.swingState.fullLoops}!`);
        this.hudDirty = true;
      }
      if (this.coopTeamSize > 1) {
        this.swingSyncAccum += dt;
        if (this.swingSyncAccum >= 0.065) {
          this.swingSyncAccum = 0;
          const localName = this.coopMembers.find((m) => m.id === this.coopLocalId)?.name || 'Player';
          this.coopCallbacks?.onSwingState?.({
            instanceId: this.swingState.instanceId,
            peerId: this.coopLocalId,
            peerName: localName,
            angle: this.swingState.angle,
            omega: this.swingState.omega,
            fullLoops: this.swingState.fullLoops,
          });
        }
      }
      if (Math.random() < dt * 10) {
        this.hudDirty = true;
      }
      return;
    }

    // Hitstop freezes simulation physics briefly while rendering & shake continue
    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      return;
    }

    // Timers
    if (this.invulnTimer > 0) this.invulnTimer -= dt;
    if (this.hurtFlashTimer > 0) this.hurtFlashTimer -= dt;
    if (this.swingCooldown > 0) this.swingCooldown -= dt;
    if (this.swingTimer > 0) this.swingTimer -= dt;
    if (this.rollCooldown > 0) this.rollCooldown = Math.max(0, this.rollCooldown - dt);
    if (this.rollTimer > 0) this.rollTimer = Math.max(0, this.rollTimer - dt);
    if (this.abilityCooldown > 0) this.abilityCooldown = Math.max(0, this.abilityCooldown - dt);
    if (this.fortuneTimer > 0) {
      this.fortuneTimer = Math.max(0, this.fortuneTimer - dt);
      if (this.fortuneTimer === 0) {
        this.showToast('Fortune faded.');
        this.hudDirty = true;
      }
    }
    if (this.fortuneCooldown > 0) this.fortuneCooldown = Math.max(0, this.fortuneCooldown - dt);
    if (this.dashTimer > 0) this.dashTimer = Math.max(0, this.dashTimer - dt);
    if (this.spinTimer > 0) this.spinTimer = Math.max(0, this.spinTimer - dt);
    if (this.attackBufferedTimer > 0) this.attackBufferedTimer -= dt;
    if ((this.mouseDown || this.touchAttackHeld) && this.swingCooldown <= 0 && this.rollTimer <= 0 && this.dashTimer <= 0) {
      this.attackBufferedTimer = 0.08;
    }
    if (this.zone === 'surface' && !this.activeNeighbor) {
      this.neighborSpawnTimer -= dt;
      if (this.neighborSpawnTimer <= 0) {
        this.neighborSpawnTimer = 7 + Math.random() * 5;
        if (Math.random() < 0.85) {
          this.activeNeighbor = generateNeighborRequest(
            this.stats.maxDepthReached,
            Math.random,
            `nbr_${this.nextEntityId++}`,
          );
          this.showToast(`${this.activeNeighbor.neighborName} is peeking over your garden fence!`);
          this.hudDirty = true;
        }
      }
    }

    // Player Movement (Keyboard + Analog Touch Joystick)
    let ix = this.touchMoveX;
    let iy = this.touchMoveY;
    if (this.keysHeld.has('KeyA') || this.keysHeld.has('ArrowLeft')) ix -= 1;
    if (this.keysHeld.has('KeyD') || this.keysHeld.has('ArrowRight')) ix += 1;
    if (this.keysHeld.has('KeyW') || this.keysHeld.has('ArrowUp')) iy -= 1;
    if (this.keysHeld.has('KeyS') || this.keysHeld.has('ArrowDown')) iy += 1;

    const inputLen = Math.hypot(ix, iy);
    if (inputLen > 1) {
      ix /= inputLen;
      iy /= inputLen;
    }
    if (inputLen > 0.12) {
      this.lastMoveDirX = ix / (inputLen > 1 ? 1 : inputLen);
      this.lastMoveDirY = iy / (inputLen > 1 ? 1 : inputLen);
      if (Math.abs(ix) > 0.08) this.pFacing = ix > 0 ? 1 : -1;
    }

    const prevX = this.px;
    const prevY = this.py;
    if (this.dashTimer > 0) {
      // Sword Dash Slash movement with i-frames
      const dashSpeed = 460;
      this.pvx = this.dashDirX * dashSpeed;
      this.pvy = this.dashDirY * dashSpeed;
      this.moveCircleWithCollisions(this.pvx * dt, this.pvy * dt);
      if (Math.random() < dt * 42) {
        this.spawnBurst(this.px, this.py, 1, this.weapon.isCosmic ? '#e879f9' : '#38bdf8', '#ffffff');
      }
      if (this.isCombatZone()) {
        for (const enemy of this.enemies) {
          if (enemy.state === 'ko' || enemy.hp <= 0 || this.dashHitIds.has(enemy.id)) continue;
          if (Math.hypot(enemy.x - this.px, enemy.y - this.py) <= enemy.radius + this.pRadius + 14) {
            this.dashHitIds.add(enemy.id);
            const rawDashDmg = Math.max(1, Math.round((this.weapon.damage || 16) * 1.5));
            this.dealAbilityDamage(enemy, rawDashDmg, '#38bdf8', 'Dash');
          }
        }
      } else if (this.zone === 'war' && this.tribeState.tribeId) {
        const playerTribe = this.tribeState.tribeId;
        for (const npc of this.warNpcs) {
          if (npc.tribe === playerTribe || npc.state === 'ko' || npc.hp <= 0 || this.dashHitIds.has(npc.id)) continue;
          if (Math.hypot(npc.x - this.px, npc.y - this.py) <= npc.radius + this.pRadius + 14) {
            this.dashHitIds.add(npc.id);
            const rawDashDmg = Math.max(1, Math.round((this.weapon.damage || 16) * 1.5));
            this.dealWarNpcAbilityDamage(npc, rawDashDmg, '#38bdf8', 'Dash');
          }
        }
      }
    } else if (this.rollTimer > 0) {
      // Dodge Roll movement with brief i-frames
      this.pvx = this.rollDirX * ROLL_SPEED;
      this.pvy = this.rollDirY * ROLL_SPEED;
      this.moveCircleWithCollisions(this.pvx * dt, this.pvy * dt);
      if (Math.random() < dt * 30) {
        this.spawnBurst(this.px, this.py + 8, 1, '#e2e8f0', '#94a3b8');
      }
    } else {
      const baseSpeed = this.spinTimer > 0 ? 156 : 148;
      const moveSpeed = baseSpeed * this.getRaceBonuses().moveSpeedMult;
      this.pvx += (ix * moveSpeed - this.pvx) * Math.min(1, dt * 16);
      this.pvy += (iy * moveSpeed - this.pvy) * Math.min(1, dt * 16);
      this.moveCircleWithCollisions(this.pvx * dt, this.pvy * dt);
    }
    this.walkDist += Math.hypot(this.px - prevX, this.py - prevY);
    // Passive HP regen from Legendary Phoenix-Kin race
    const regenPct = this.getRaceBonuses().regenPerSecPct;
    if (regenPct > 0 && this.hp > 0 && this.hp < this.maxHp) {
      this.hp = Math.min(this.maxHp, this.hp + this.maxHp * regenPct * dt);
    }

    // Great Axe Whirlwind spinning AoE hits while moving freely
    if (this.spinTimer > 0 && (this.isCombatZone() || this.zone === 'war')) {
      this.spinTickAccum += dt;
      if (this.spinTickAccum >= 0.34) {
        this.spinTickAccum -= 0.34;
        sound.playSwing(false);
        const spinRange = 76;
        const rawSpinDmg = Math.max(1, Math.round((this.weapon.damage || 22) * 0.95));
        if (this.isCombatZone()) {
          for (const enemy of this.enemies) {
            if (enemy.state === 'ko' || enemy.hp <= 0) continue;
            if (Math.hypot(enemy.x - this.px, enemy.y - this.py) <= spinRange + enemy.radius) {
              this.dealAbilityDamage(enemy, rawSpinDmg, '#fb923c', 'Spin');
            }
          }
        } else if (this.zone === 'war' && this.tribeState.tribeId) {
          const playerTribe = this.tribeState.tribeId;
          for (const npc of this.warNpcs) {
            if (npc.tribe === playerTribe || npc.state === 'ko' || npc.hp <= 0) continue;
            if (Math.hypot(npc.x - this.px, npc.y - this.py) <= spinRange + npc.radius) {
              this.dealWarNpcAbilityDamage(npc, rawSpinDmg, '#fb923c', 'Spin');
            }
          }
        }
      }
    }

    // Update thrown Boomerang Daggers (outward then returning to player)
    this.updateBoomerangDaggers(dt);

    // Fade Katana Blink Slash trail FX
    for (let i = this.blinkSlashFx.length - 1; i >= 0; i--) {
      this.blinkSlashFx[i].life -= dt;
      if (this.blinkSlashFx[i].life <= 0) this.blinkSlashFx.splice(i, 1);
    }

    // Buffered Attack / Mine
    if (
      this.attackBufferedTimer > 0 &&
      this.swingCooldown <= 0 &&
      this.rollTimer <= 0 &&
      this.dashTimer <= 0 &&
      this.spinTimer <= 0
    ) {
      this.attackBufferedTimer = 0;
      this.triggerAttack(ix, iy);
    }

    // Active swing hit detection
    if (this.swingTimer > 0 && this.swingTimer > this.swingDuration * 0.2) {
      this.processSwingHits();
    }

    // Walk directly into cave entrance archway on surface to descend smoothly
    if (this.zone === 'surface') {
      const caveMouthX = CAVE_MOUTH_TILE.x * TILE_SIZE + 16;
      const caveMouthY = CAVE_MOUTH_TILE.y * TILE_SIZE + 16;
      const distToMouth = Math.hypot(this.px - caveMouthX, this.py - caveMouthY);
      if (distToMouth < 20) {
        if (this.coopTeamSize > 1 && this.coopCallbacks?.onRequestVote) {
          const safeDist = Math.max(0.01, distToMouth);
          const nx = distToMouth > 0.01 ? (this.px - caveMouthX) / safeDist : -1;
          const ny = distToMouth > 0.01 ? (this.py - caveMouthY) / safeDist : 0.3;
          this.px = caveMouthX + nx * 26;
          this.py = caveMouthY + ny * 26;
          this.pvx = 0;
          this.pvy = 0;
          if (this.coopCaveVoteCooldown <= 0) {
            this.coopCaveVoteCooldown = 2.5;
            this.coopCallbacks.onRequestVote(
              'enter_cave',
              this.entryDepth,
              (Date.now() & 0xffffff) + this.entryDepth * 313,
            );
          }
          return;
        }
        this.enterCave(this.entryDepth);
        return;
      }
      // Gentle garden regen
      if (this.hp < this.maxHp) {
        this.hp = Math.min(this.maxHp, this.hp + dt * 6);
      }
    }

    if (this.zone === 'house') {
      const exitCx = (HOUSE_EXIT_TILES[0].x + 1) * TILE_SIZE;
      const exitCy = (HOUSE_EXIT_TILES[0].y - 0.15) * TILE_SIZE;
      if (this.py > exitCy + 10 && Math.abs(this.px - exitCx) < 28) {
        this.exitHouse();
        return;
      }
    }

    if (this.zone === 'war') {
      this.updateWarBattle(dt);
      this.updateHazards(dt);
    }

    if (this.isCombatZone()) {
      this.updateOres(dt);
      this.updatePickups(dt);
      this.updateEnemies(dt);
      this.updateHazards(dt);
      this.updateProjectiles(dt);
      this.updateAmethystRing(dt);
      for (let i = this.lightningArcs.length - 1; i >= 0; i--) {
        this.lightningArcs[i].life -= dt;
        if (this.lightningArcs[i].life <= 0) {
          this.lightningArcs.splice(i, 1);
        }
      }
    }

    if (this.zone === 'space') {
      this.syncSpaceChunks(false);
    }

    // Oxygen drain & 3-second first-visit Space death
    if (this.zone === 'space' || this.zone === 'spaceship') {
      const oxRes = stepOxygenDrain(this.oxygen, this.maxOxygen, this.hp, this.maxHp, dt, 1.0);
      this.oxygen = oxRes.oxygen;
      this.hp = oxRes.hp;
      if (oxRes.suffocating && Math.random() < dt * 8) {
        this.addTrauma(0.18);
        this.spawnBurst(this.px, this.py, 2, '#38bdf8', '#f87171');
      }
      if (oxRes.died) {
        this.triggerSpaceDeath();
        return;
      }
      this.hudDirty = true;
    }

    // Alien Spaceship mini-dungeon wave progression
    if (this.zone === 'spaceship' && !this.spaceshipCleared && countLivingEnemies(this.enemies) === 0) {
      if (this.spaceshipWave < SPACESHIP_TOTAL_WAVES) {
        this.spaceshipWave += 1;
        this.spawnSpaceshipWave(this.spaceshipWave);
        sound.playCosmicChime();
        this.showToast(`Alien Spaceship Wave ${this.spaceshipWave}/${SPACESHIP_TOTAL_WAVES}!`);
        this.hudDirty = true;
      } else {
        this.spaceshipCleared = true;
        if (this.activeShipKey) this.spaceClearedShipKeys.add(this.activeShipKey);
        sound.playCosmicChime();
        this.spawnBurst(this.px, this.py - 20, 32, '#67e8f9', '#fde047');
        // Spawn juicy clear chest loot burst!
        for (let i = 0; i < 4; i++) {
          const oreId = SPACE_EXCLUSIVE_ORES[i % SPACE_EXCLUSIVE_ORES.length];
          const ang = (i / 4) * Math.PI * 2;
          this.pickups.push({
            id: this.nextEntityId++,
            kind: 'ore',
            oreId,
            x: (SPACESHIP_ROOM_COLS / 2) * TILE_SIZE,
            y: (SPACESHIP_ROOM_ROWS / 2) * TILE_SIZE,
            vx: Math.cos(ang) * 70,
            vy: Math.sin(ang) * 70,
            z: 10,
            vz: 115,
            amount: 1,
            age: 0,
          });
        }
        for (let g = 0; g < 2; g++) {
          const gt = g === 0 ? 'amethyst' : 'onyx';
          const ang = g * Math.PI + 0.7;
          this.pickups.push({
            id: this.nextEntityId++,
            kind: 'gem',
            oreId: 'coal',
            gemType: gt,
            gemLevel: rollSpaceGemLevel(Math.random),
            x: (SPACESHIP_ROOM_COLS / 2) * TILE_SIZE,
            y: (SPACESHIP_ROOM_ROWS / 2) * TILE_SIZE,
            vx: Math.cos(ang) * 65,
            vy: Math.sin(ang) * 65,
            z: 12,
            vz: 130,
            amount: 1,
            age: 0,
          });
        }
        const celestialRoll = rollCelestialOrbitDrop(this.orbitGear, Math.random, 0.2);
        if (celestialRoll.droppedItem) {
          const cel = this.normalizeGearItem(celestialRoll.droppedItem);
          this.orbitGear = celestialRoll.nextOrbitGear;
          this.backpackGear = [cel, ...this.backpackGear];
          this.saveToStorage();
          this.showToast(`Spaceship Cleared! Recovered ${cel.name} (Celestial · +50%) -> Bag [B]!`);
        } else {
          this.showToast('Spaceship Cleared! Space-Exclusive Ores & Gems Dropped!');
        }
        this.hudDirty = true;
      }
    }

    // Secret Cave Dungeon multi-wave progression & treasure reward burst
    if (this.zone === 'dungeon' && !this.dungeonCleared && countLivingEnemies(this.enemies) === 0) {
      if (this.dungeonWave < 3) {
        this.dungeonWave += 1;
        this.spawnDungeonWave(this.dungeonWave);
        sound.playCosmicChime();
        this.showToast(`Secret Sanctum Wave ${this.dungeonWave}/3!`);
        this.hudDirty = true;
      } else {
        this.dungeonCleared = true;
        this.clearedSecretDoorDepths.add(this.depth);
        const cx = (22 / 2) * TILE_SIZE;
        const cy = (15 / 2) * TILE_SIZE;
        const biome = getBiomeForDepth(this.depth);
        sound.playCosmicChime();
        this.spawnBurst(cx, cy, 34, '#c084fc', '#fde047');
        // High-tier biome ore shower
        const rarePool = biome.ores.length > 0 ? biome.ores : (['iron', 'gold'] as OreId[]);
        const oreCount = 5 + Math.min(4, Math.floor(this.depth / 5));
        for (let i = 0; i < oreCount; i++) {
          const oreId = rarePool[Math.min(rarePool.length - 1, Math.max(0, rarePool.length - 1 - (i % Math.min(3, rarePool.length))))];
          const ang = (i / oreCount) * Math.PI * 2;
          this.pickups.push({
            id: this.nextEntityId++,
            kind: 'ore',
            oreId,
            x: cx,
            y: cy,
            vx: Math.cos(ang) * (58 + Math.random() * 28),
            vy: Math.sin(ang) * (58 + Math.random() * 28),
            z: 10,
            vz: 120,
            amount: 2,
            age: 0,
          });
        }
        // Monster essences + 1-2 cave gems
        for (let e = 0; e < 3; e++) {
          const ang = (e / 3) * Math.PI * 2 + 0.4;
          this.pickups.push({
            id: this.nextEntityId++,
            kind: 'essence',
            oreId: 'coal',
            x: cx,
            y: cy,
            vx: Math.cos(ang) * 52,
            vy: Math.sin(ang) * 52,
            z: 10,
            vz: 110,
            amount: 1,
            age: 0,
          });
        }
        const gemCount = Math.random() < 0.55 ? 2 : 1;
        for (let g = 0; g < gemCount; g++) {
          const gt = CAVE_GEM_ORDER[Math.floor(Math.random() * CAVE_GEM_ORDER.length)];
          const ang = g * Math.PI + 0.9;
          this.pickups.push({
            id: this.nextEntityId++,
            kind: 'gem',
            oreId: 'coal',
            gemType: gt,
            gemLevel: Math.random() < 0.25 ? 2 : 1,
            x: cx,
            y: cy,
            vx: Math.cos(ang) * 64,
            vy: Math.sin(ang) * 64,
            z: 12,
            vz: 132,
            amount: 1,
            age: 0,
          });
        }
        const goldReward = 75 + this.depth * 18;
        this.gold += goldReward;
        this.saveToStorage();
        this.showToast(`Sanctum Cleared! +${goldReward}g, Rare Ores, Essences & Gems!`);
        this.hudDirty = true;
      }
    }

    // Smooth camera follow clamped within world bounds
    const followRate = Math.min(1, dt * 9);
    this.camX += (this.px - this.camX) * followRate;
    this.camY += (this.py - this.camY) * followRate;
    this.clampCameraToWorld();

    // Periodic HUD sync (only when dirty or every ~120ms for proximity prompts)
    if (this.hudDirty || this.elapsed - this.lastHudPush > 0.12) {
      this.pushHud(false);
    }
  }

  private clampCameraToWorld(): void {
    if (this.zone === 'space') {
      return; // Infinite space — no world clamp!
    }
    const worldW =
      this.zone === 'surface'
        ? SURFACE_WIDTH * TILE_SIZE
        : this.zone === 'house'
          ? HOUSE_WIDTH * TILE_SIZE
          : (this.caveGrid?.width ?? 42) * TILE_SIZE;
    const worldH =
      this.zone === 'surface'
        ? SURFACE_HEIGHT * TILE_SIZE
        : this.zone === 'house'
          ? HOUSE_HEIGHT * TILE_SIZE
          : (this.caveGrid?.height ?? 32) * TILE_SIZE;
    const halfViewW = this.viewW / (2 * this.zoom);
    const halfViewH = this.viewH / (2 * this.zoom);
    if (worldW > halfViewW * 2) {
      this.camX = Math.max(halfViewW, Math.min(worldW - halfViewW, this.camX));
    } else {
      this.camX = worldW / 2;
    }
    if (worldH > halfViewH * 2) {
      this.camY = Math.max(halfViewH, Math.min(worldH - halfViewH, this.camY));
    } else {
      this.camY = worldH / 2;
    }
  }

  public triggerRoll(): void {
    if (
      this.phase !== 'playing' ||
      this.forgeOpen ||
      this.furnaceOpen ||
      this.gemModalOpen ||
      this.backpackOpen ||
      this.settingsOpen
    ) {
      return;
    }
    if (this.rollCooldown > 0 || this.rollTimer > 0) return;

    let ix = this.touchMoveX;
    let iy = this.touchMoveY;
    if (this.keysHeld.has('KeyA') || this.keysHeld.has('ArrowLeft')) ix -= 1;
    if (this.keysHeld.has('KeyD') || this.keysHeld.has('ArrowRight')) ix += 1;
    if (this.keysHeld.has('KeyW') || this.keysHeld.has('ArrowUp')) iy -= 1;
    if (this.keysHeld.has('KeyS') || this.keysHeld.has('ArrowDown')) iy += 1;
    const len = Math.hypot(ix, iy);
    if (len > 0.12) {
      this.rollDirX = ix / len;
      this.rollDirY = iy / len;
    } else if (Math.hypot(this.lastMoveDirX, this.lastMoveDirY) > 0.12) {
      const l = Math.hypot(this.lastMoveDirX, this.lastMoveDirY);
      this.rollDirX = this.lastMoveDirX / l;
      this.rollDirY = this.lastMoveDirY / l;
    } else {
      this.rollDirX = this.pFacing >= 0 ? 1 : -1;
      this.rollDirY = 0;
    }
    if (Math.abs(this.rollDirX) > 0.08) this.pFacing = this.rollDirX > 0 ? 1 : -1;

    this.rollTimer = ROLL_DURATION;
    this.rollCooldown = this.weapon.isMaster ? 0 : ROLL_COOLDOWN * this.getRaceBonuses().cooldownMult;
    this.invulnTimer = Math.max(this.invulnTimer, ROLL_IFRAMES);
    sound.playRoll();
    this.spawnBurst(this.px, this.py + 6, 8, '#cbd5e1', '#ffffff');
    this.hudDirty = true;
    this.pushHud(true);
  }

  private getAimDirection(): { dx: number; dy: number } {
    if (this.hasPointerMoved) {
      const worldAim = this.screenToWorld(this.pointerScreenX, this.pointerScreenY);
      const dx = worldAim.x - this.px;
      const dy = worldAim.y - this.py;
      const len = Math.hypot(dx, dy);
      if (len > 4) return { dx: dx / len, dy: dy / len };
    }
    const moveLen = Math.hypot(this.lastMoveDirX, this.lastMoveDirY);
    if (moveLen > 0.12) {
      return { dx: this.lastMoveDirX / moveLen, dy: this.lastMoveDirY / moveLen };
    }
    return { dx: this.pFacing >= 0 ? 1 : -1, dy: 0 };
  }

  public triggerWeaponAbility(): void {
    if (
      this.phase !== 'playing' ||
      this.forgeOpen ||
      this.furnaceOpen ||
      this.gemModalOpen ||
      this.backpackOpen ||
      this.settingsOpen
    ) {
      return;
    }

    // Pickaxe ability: Fortune (boosts ore drop rates for a duration)
    if (this.activeTool === 'pickaxe') {
      if (this.fortuneCooldown > 0) return;
      this.fortuneTimer = FORTUNE_DURATION;
      this.fortuneCooldown =
        getAbilityCooldownForItem(this.pickaxe, FORTUNE_COOLDOWN) * this.getRaceBonuses().cooldownMult;
      sound.playCosmicChime();
      this.spawnBurst(this.px, this.py, 22, '#facc15', '#4ade80');
      this.addTrauma(0.14);
      this.showToast(`Fortune Active! 2.5× ore drops for ${FORTUNE_DURATION}s!`);
      this.hudDirty = true;
      this.pushHud(true);
      return;
    }

    if (this.abilityCooldown > 0) return;

    const wt = this.weapon.abilityWeaponType ?? getWeaponType(this.weapon);
    const aim = this.getAimDirection();
    this.activeTool = 'weapon';
    this.abilityCooldown =
      getAbilityCooldownForItem(this.weapon, WEAPON_ABILITY_COOLDOWN) * this.getRaceBonuses().cooldownMult;
    sound.playAbility(wt);

    if (wt === 'sword') {
      // Dash Slash: dash forward with i-frames, 1.5x sword base dmg to enemies passed through
      this.dashDirX = aim.dx;
      this.dashDirY = aim.dy;
      if (Math.abs(aim.dx) > 0.08) this.pFacing = aim.dx > 0 ? 1 : -1;
      this.dashTimer = 0.24;
      this.dashHitIds.clear();
      this.invulnTimer = Math.max(this.invulnTimer, 0.34);
      this.spawnBurst(this.px, this.py, 10, '#38bdf8', '#ffffff');
      this.addTrauma(0.16);
    } else if (wt === 'greataxe') {
      // Whirlwind: spin freely while moving, damaging all nearby monsters
      this.spinTimer = 2.0;
      this.spinTickAccum = 0.34; // trigger immediate first spin hit!
      this.spawnBurst(this.px, this.py, 12, '#fb923c', '#fde047');
      this.addTrauma(0.2);
    } else if (wt === 'katana') {
      // Blink Slash: teleport to nearest living enemy (or opposing Tribe War NPC) and deliver 1.5x base damage
      const startX = this.px;
      const startY = this.py;
      let nearest: Enemy | null = null;
      let nearestWarNpc: WarNpc | null = null;
      let nearestDist = 290;
      if (this.isCombatZone()) {
        for (const e of this.enemies) {
          if (e.state === 'ko' || e.hp <= 0) continue;
          const d = Math.hypot(e.x - this.px, e.y - this.py);
          if (d < nearestDist) {
            nearestDist = d;
            nearest = e;
          }
        }
      } else if (this.zone === 'war' && this.tribeState.tribeId) {
        const playerTribe = this.tribeState.tribeId;
        for (const npc of this.warNpcs) {
          if (npc.tribe === playerTribe || npc.state === 'ko' || npc.hp <= 0) continue;
          const d = Math.hypot(npc.x - this.px, npc.y - this.py);
          if (d < nearestDist) {
            nearestDist = d;
            nearestWarNpc = npc;
          }
        }
      }
      if (nearest) {
        const ang = Math.atan2(this.py - nearest.y, this.px - nearest.x);
        const targetX = nearest.x + Math.cos(ang) * (nearest.radius + 14);
        const targetY = nearest.y + Math.sin(ang) * (nearest.radius + 14);
        if (!this.isPointBlocked(targetX, targetY)) {
          this.px = targetX;
          this.py = targetY;
        } else if (!this.isPointBlocked(nearest.x, nearest.y)) {
          this.px = nearest.x;
          this.py = nearest.y;
        }
        this.pFacing = nearest.x >= this.px ? 1 : -1;
        this.invulnTimer = Math.max(this.invulnTimer, 0.22);
        const rawKatanaDmg = Math.max(1, Math.round((this.weapon.damage || 20) * 1.5));
        this.dealAbilityDamage(nearest, rawKatanaDmg, '#c084fc', 'Blink');
        this.swingAngle = Math.atan2(nearest.y - this.py, nearest.x - this.px);
        this.swingTool = 'weapon';
        this.swingDuration = 0.2;
        this.swingTimer = 0.2;
      } else if (nearestWarNpc) {
        const ang = Math.atan2(this.py - nearestWarNpc.y, this.px - nearestWarNpc.x);
        const targetX = nearestWarNpc.x + Math.cos(ang) * (nearestWarNpc.radius + 14);
        const targetY = nearestWarNpc.y + Math.sin(ang) * (nearestWarNpc.radius + 14);
        if (!this.isPointBlocked(targetX, targetY)) {
          this.px = targetX;
          this.py = targetY;
        } else if (!this.isPointBlocked(nearestWarNpc.x, nearestWarNpc.y)) {
          this.px = nearestWarNpc.x;
          this.py = nearestWarNpc.y;
        }
        this.pFacing = nearestWarNpc.x >= this.px ? 1 : -1;
        this.invulnTimer = Math.max(this.invulnTimer, 0.22);
        const rawKatanaDmg = Math.max(1, Math.round((this.weapon.damage || 20) * 1.5));
        this.dealWarNpcAbilityDamage(nearestWarNpc, rawKatanaDmg, '#c084fc', 'Blink');
        this.swingAngle = Math.atan2(nearestWarNpc.y - this.py, nearestWarNpc.x - this.px);
        this.swingTool = 'weapon';
        this.swingDuration = 0.2;
        this.swingTimer = 0.2;
      } else {
        // No enemy nearby: swift blink forward along aim vector
        const blinkDist = 96;
        for (let step = 8; step >= 1; step--) {
          const tx = startX + aim.dx * ((blinkDist * step) / 8);
          const ty = startY + aim.dy * ((blinkDist * step) / 8);
          if (!this.isPointBlocked(tx, ty)) {
            this.px = tx;
            this.py = ty;
            break;
          }
        }
      }
      this.blinkSlashFx.push({
        x1: startX,
        y1: startY,
        x2: this.px,
        y2: this.py,
        color: this.weapon.isCosmic ? '#e879f9' : '#e0f2fe',
        life: 0.3,
        maxLife: 0.3,
      });
      this.spawnBurst(startX, startY, 8, '#c084fc', '#ffffff');
      this.spawnBurst(this.px, this.py, 10, '#e0f2fe', '#c084fc');
      this.addTrauma(0.24);
    } else if (wt === 'dagger') {
      // Boomerang Throw: flies outward then boomerangs back, damaging enemies both ways
      const speed = 340;
      this.boomerangDaggers.push({
        id: this.nextEntityId++,
        x: this.px + aim.dx * 12,
        y: this.py + aim.dy * 12,
        vx: aim.dx * speed,
        vy: aim.dy * speed,
        phase: 'out',
        age: 0,
        rotation: 0,
        damage: Math.max(1, Math.round((this.weapon.damage || 16) * 1.1)),
        color: this.weapon.color,
        accentColor: this.weapon.accentColor,
        isCosmic: Boolean(this.weapon.isCosmic),
        outHitIds: new Set<number>(),
        backHitIds: new Set<number>(),
      });
      this.spawnBurst(this.px + aim.dx * 12, this.py + aim.dy * 12, 6, '#34d399', '#ffffff');
    }

    this.hudDirty = true;
    this.pushHud(true);
  }

  private dealAbilityDamage(enemy: Enemy, rawBaseDamage: number, fxColor: string, label: string): void {
    const rb = this.getRaceBonuses();
    const gem = this.weapon.infusedGem ?? null;
    const rawElem = gem ? Math.round(getGemElementalDamage(gem) * rb.gemDamageMult) : 0;
    const baseDmg = applyEnemyDamageReduction(Math.round(rawBaseDamage * rb.damageMult), enemy.damageReduction ?? 0);
    const elemDmg = rawElem > 0 ? applyEnemyDamageReduction(rawElem, enemy.damageReduction ?? 0) : 0;
    const total = baseDmg + elemDmg;
    enemy.hp -= total;
    enemy.hitFlashTimer = 0.08;
    const isKill = enemy.hp <= 0;
    sound.playEnemyHit(isKill);
    this.spawnFloatingText(enemy.x, enemy.y - 18, `${label} ${total}`, fxColor);
    this.spawnBurst(enemy.x, enemy.y, isKill ? 18 : 10, fxColor, '#fef08a');
    this.addTrauma(isKill ? 0.34 : 0.16);
    if (isKill) {
      enemy.state = 'ko';
      enemy.koTimer = 0.3;
      enemy.hasToken = false;
      this.stats.monstersDefeated += 1;
      this.advanceTribeMission('kill_monsters', 1);
      this.dropMonsterLoot(enemy);
      this.hudDirty = true;
    }
    if (gem && gem.type === 'onyx' && rawElem > 0) {
      const aimAngle = Math.atan2(enemy.y - this.py, enemy.x - this.px);
      this.triggerOnyxGravityPulse(aimAngle, rawElem, Boolean(gem.evolved));
    }
  }

  private dealWarNpcAbilityDamage(
    npc: WarNpc,
    rawBaseDamage: number,
    fxColor: string,
    label: string,
  ): void {
    if (npc.state === 'ko' || npc.hp <= 0) return;
    const rb = this.getRaceBonuses();
    const gem = this.weapon.infusedGem ?? null;
    const rawElem = gem ? Math.round(getGemElementalDamage(gem) * rb.gemDamageMult) : 0;
    const total = Math.max(1, Math.round(rawBaseDamage * rb.damageMult) + rawElem);
    const dx = npc.x - this.px;
    const dy = npc.y - this.py;
    this.damageWarNpc(npc, total, dx, dy, fxColor, label);
    this.addTrauma(npc.hp <= 0 ? 0.34 : 0.16);
    if (gem && gem.type === 'onyx' && rawElem > 0) {
      const aimAngle = Math.atan2(dy, dx);
      this.triggerOnyxGravityPulse(aimAngle, rawElem, Boolean(gem.evolved));
    }
  }

  private triggerOnyxGravityPulse(
    aimAngle: number,
    rawElementalDamage: number,
    evolved: boolean,
  ): void {
    const wtCfg = WEAPON_TYPE_STATS[getWeaponType(this.weapon)];
    const ideal = computeGravityClusterPoint(this.px, this.py, aimAngle, wtCfg.range);
    // Keep cluster point in front of weapon & outside walls
    let cx = this.px;
    let cy = this.py;
    for (let step = 1; step <= 6; step++) {
      const tx = this.px + ((ideal.x - this.px) * step) / 6;
      const ty = this.py + ((ideal.y - this.py) * step) / 6;
      if (this.isPointBlocked(tx, ty)) break;
      cx = tx;
      cy = ty;
    }
    // Guarantee cluster stays in front of player hitbox even near walls if possible
    const pullRadius = evolved ? ZETA_ONYX_PULL_RADIUS : ONYX_PULL_RADIUS;
    const pulseDmgBase = Math.max(4, Math.round(rawElementalDamage * (evolved ? 0.85 : 0.72)));

    sound.playGravityPulse(evolved);
    this.addTrauma(evolved ? 0.22 : 0.14);

    // 1. Reflect nearby enemy projectiles back at monsters!
    for (const pr of this.projectiles) {
      if (pr.fromPlayer) continue;
      const dCluster = Math.hypot(pr.x - cx, pr.y - cy);
      const dPlayer = Math.hypot(pr.x - this.px, pr.y - this.py);
      if (dCluster <= pullRadius || dPlayer <= 115) {
        pr.vx = -pr.vx * 1.4;
        pr.vy = -pr.vy * 1.4;
        pr.fromPlayer = true;
        pr.color = evolved ? '#f5d0fe' : '#c7d2fe';
        pr.life = Math.max(pr.life, 2.0);
        pr.damage = Math.max(pr.damage, Math.round(rawElementalDamage * 1.35 + pr.damage * 0.85));
        this.spawnBurst(pr.x, pr.y, 7, pr.color, '#ffffff');
        this.spawnFloatingText(pr.x, pr.y - 12, 'Reflected!', '#c7d2fe');
      }
    }

    // 2. Pull monsters into a tight cluster in front of the weapon & lock attacks for ~0.55s
    const pulled: Enemy[] = [];
    for (const target of this.enemies) {
      if (target.state === 'ko' || target.hp <= 0) continue;
      const d = Math.hypot(target.x - cx, target.y - cy);
      if (d <= pullRadius + target.radius) {
        pulled.push(target);
      }
    }

    pulled.forEach((target, idx) => {
      const ringAng = (idx / Math.max(1, pulled.length)) * Math.PI * 2;
      const clusterOffset = pulled.length === 1 ? 0 : Math.min(18, 8 + pulled.length * 1.5);
      let gx = cx + Math.cos(ringAng) * clusterOffset;
      let gy = cy + Math.sin(ringAng) * clusterOffset;
      if (this.isPointBlocked(gx, gy)) {
        gx = cx;
        gy = cy;
      }
      // Smoothly pull monster toward cluster point in front of weapon (NO teleport, NO stun!)
      target.pullTargetX = gx;
      target.pullTargetY = gy;
      target.pullTimer = target.isBoss ? ONYX_PULL_DURATION * 0.65 : ONYX_PULL_DURATION;

      const dmg = applyEnemyDamageReduction(pulseDmgBase, target.damageReduction ?? 0);
      target.hp -= dmg;
      target.hitFlashTimer = 0.08;
      this.spawnFloatingText(target.x, target.y - 16, `Pull ${dmg}`, evolved ? '#e879f9' : '#a5b4fc');
      if (target.hp <= 0) {
        target.state = 'ko';
        target.koTimer = 0.3;
        target.hasToken = false;
        this.stats.monstersDefeated += 1;
        this.dropMonsterLoot(target);
        this.hudDirty = true;
      }
    });

    // Also pull & damage opposing Tribe War NPCs (and reflect enemy arrows) in War zone
    if (this.zone === 'war' && this.tribeState.tribeId) {
      const playerTribe = this.tribeState.tribeId;
      for (const wp of this.warProjectiles) {
        if (wp.tribe === playerTribe) continue;
        const dCluster = Math.hypot(wp.x - cx, wp.y - cy);
        const dPlayer = Math.hypot(wp.x - this.px, wp.y - this.py);
        if (dCluster <= pullRadius || dPlayer <= 115) {
          wp.vx = -wp.vx * 1.4;
          wp.vy = -wp.vy * 1.4;
          wp.tribe = playerTribe;
          wp.color = evolved ? '#f5d0fe' : '#c7d2fe';
          wp.life = Math.max(wp.life, 2.0);
          wp.damage = Math.max(wp.damage, Math.round(rawElementalDamage * 1.35 + wp.damage * 0.85));
          this.spawnBurst(wp.x, wp.y, 7, wp.color, '#ffffff');
          this.spawnFloatingText(wp.x, wp.y - 12, 'Reflected!', '#c7d2fe');
        }
      }
      for (const npc of this.warNpcs) {
        if (npc.tribe === playerTribe || npc.state === 'ko' || npc.hp <= 0) continue;
        const d = Math.hypot(npc.x - cx, npc.y - cy);
        if (d <= pullRadius + npc.radius) {
          const pullStep = Math.min(28, d * 0.45);
          const tx = npc.x + ((cx - npc.x) / Math.max(1, d)) * pullStep;
          const ty = npc.y + ((cy - npc.y) / Math.max(1, d)) * pullStep;
          if (!isWarPointBlocked(tx, ty)) {
            npc.x = tx;
            npc.y = ty;
          }
          this.damageWarNpc(
            npc,
            pulseDmgBase,
            cx - npc.x,
            cy - npc.y,
            evolved ? '#e879f9' : '#a5b4fc',
            'Pull',
          );
        }
      }
    }

    // Visual gravity vortex ring
    this.hazards.push({
      id: this.nextEntityId++,
      kind: 'gravity_pulse',
      x: cx,
      y: cy,
      radius: pullRadius * 0.72,
      life: 0.4,
      maxLife: 0.4,
      tickAccum: 0,
      dps: 0,
    });
    this.spawnBurst(cx, cy, 12, evolved ? '#a855f7' : '#6366f1', '#e0e7ff');

    // 3. Evolved Zeta Onyx: queue an implosion boom once clustered!
    if (evolved) {
      const existingImplosions = this.hazards.filter((h) => h.kind === 'onyx_implosion');
      if (existingImplosions.length < 3) {
        this.hazards.push({
          id: this.nextEntityId++,
          kind: 'onyx_implosion',
          x: cx,
          y: cy,
          radius: ZETA_ONYX_IMPLOSION_RADIUS,
          life: 0.44,
          maxLife: 0.44,
          tickAccum: 0,
          dps: Math.max(18, Math.round(rawElementalDamage * 1.15)),
        });
      }
    }
  }

  private updateBoomerangDaggers(dt: number): void {
    for (let i = this.boomerangDaggers.length - 1; i >= 0; i--) {
      const dg = this.boomerangDaggers[i];
      dg.age += dt;
      dg.rotation += dt * 22;

      if (dg.phase === 'out') {
        dg.x += dg.vx * dt;
        dg.y += dg.vy * dt;
        if (dg.age >= 0.45 || this.isPointBlocked(dg.x, dg.y)) {
          dg.phase = 'back';
          this.spawnBurst(dg.x, dg.y, 5, dg.accentColor, '#ffffff');
        }
      } else {
        const dx = this.px - dg.x;
        const dy = this.py - dg.y;
        const dist = Math.hypot(dx, dy) || 1;
        const returnSpeed = 380;
        dg.vx = (dx / dist) * returnSpeed;
        dg.vy = (dy / dist) * returnSpeed;
        dg.x += dg.vx * dt;
        dg.y += dg.vy * dt;
        if (dist < 18 || dg.age > 2.4) {
          this.spawnBurst(this.px, this.py, 5, '#34d399', '#e2e8f0');
          this.boomerangDaggers.splice(i, 1);
          continue;
        }
      }

      if (this.isCombatZone()) {
        const hitSet = dg.phase === 'out' ? dg.outHitIds : dg.backHitIds;
        for (const enemy of this.enemies) {
          if (enemy.state === 'ko' || enemy.hp <= 0 || hitSet.has(enemy.id)) continue;
          if (Math.hypot(enemy.x - dg.x, enemy.y - dg.y) <= enemy.radius + 11) {
            hitSet.add(enemy.id);
            this.dealAbilityDamage(
              enemy,
              dg.damage,
              dg.isCosmic ? '#e879f9' : '#34d399',
              dg.phase === 'out' ? 'Throw' : 'Return',
            );
          }
        }
      } else if (this.zone === 'war' && this.tribeState.tribeId) {
        const playerTribe = this.tribeState.tribeId;
        const hitSet = dg.phase === 'out' ? dg.outHitIds : dg.backHitIds;
        for (const npc of this.warNpcs) {
          if (npc.tribe === playerTribe || npc.state === 'ko' || npc.hp <= 0 || hitSet.has(npc.id)) continue;
          if (Math.hypot(npc.x - dg.x, npc.y - dg.y) <= npc.radius + 11) {
            hitSet.add(npc.id);
            this.dealWarNpcAbilityDamage(
              npc,
              dg.damage,
              dg.isCosmic ? '#e879f9' : '#34d399',
              dg.phase === 'out' ? 'Throw' : 'Return',
            );
          }
        }
      }
    }
  }

  private triggerAttack(ix = 0, iy = 0): void {
    const isPick = this.activeTool === 'pickaxe';
    this.swingTool = this.activeTool;
    const wtCfg = WEAPON_TYPE_STATS[getWeaponType(this.weapon)];
    this.swingDuration = isPick ? 0.18 : (this.weapon.customSwingDuration ?? wtCfg.swingDuration);
    this.swingTimer = this.swingDuration;
    this.swingCooldown = isPick
      ? (this.pickaxe.mineCooldown || 0.32)
      : (this.weapon.cooldown || wtCfg.cooldown);
    this.swingRecoveryTotal = Math.max(0.01, this.swingCooldown - this.swingDuration);
    this.swingHitIds.clear();

    if (this.hasPointerMoved) {
      const worldAim = this.screenToWorld(this.pointerScreenX, this.pointerScreenY);
      const dx = worldAim.x - this.px;
      const dy = worldAim.y - this.py;
      if (Math.hypot(dx, dy) > 4) {
        this.swingAngle = Math.atan2(dy, dx);
        if (Math.abs(dx) > 2) this.pFacing = dx > 0 ? 1 : -1;
      } else {
        this.swingAngle = this.pFacing > 0 ? 0 : Math.PI;
      }
    } else if (Math.hypot(ix, iy) > 0.12) {
      this.swingAngle = Math.atan2(iy, ix);
    } else if (Math.hypot(this.lastMoveDirX, this.lastMoveDirY) > 0.12) {
      this.swingAngle = Math.atan2(this.lastMoveDirY, this.lastMoveDirX);
    } else {
      this.swingAngle = this.pFacing > 0 ? 0 : Math.PI;
    }

    sound.playSwing(isPick);
  }

  private processSwingHits(): void {
    if (!this.isCombatZone() && this.zone !== 'war') return;
    const isPick = this.swingTool === 'pickaxe';
    const wtCfg = WEAPON_TYPE_STATS[getWeaponType(this.weapon)];
    const reach = isPick ? 48 : (this.weapon.range || wtCfg.range);
    const arcHalf = isPick ? 1.05 : (this.weapon.customArcHalf ?? wtCfg.arcHalf);

    let hitRockWithPick = false;
    let hitEnemyWithWeapon = false;

    // 1. Check Ore Veins
    for (let i = this.ores.length - 1; i >= 0; i--) {
      const ore = this.ores[i];
      if (this.swingHitIds.has(ore.id)) continue;
      const dx = ore.x - this.px;
      const dy = ore.y - this.py;
      const dist = Math.hypot(dx, dy);
      if (dist > reach + 14) continue;
      const angleDiff = Math.abs(this.normalizeAngle(Math.atan2(dy, dx) - this.swingAngle));
      if (angleDiff > arcHalf && dist > 22) continue;

      this.swingHitIds.add(ore.id);

      if (!isPick) {
        // Swords do not deal damage to ores
        ore.shakeTimer = 0.08;
        sound.playMineHit(false);
        this.spawnBurst(ore.x, ore.y, 3, '#94a3b8', '#cbd5e1');
        if (!this.hintedPickaxe) {
          this.hintedPickaxe = true;
          this.spawnFloatingText(ore.x, ore.y - 16, 'Press [2] Pickaxe!', '#fde047');
        } else {
          this.spawnFloatingText(ore.x, ore.y - 14, '0', '#94a3b8');
        }
      } else {
        hitRockWithPick = true;
        const hit = computeMiningHit(this.pickaxe, ore.tierRequired);
        const boostedMineDmg = Math.max(1, Math.round(hit.damage * this.getRaceBonuses().minePowerMult));
        ore.hp -= boostedMineDmg;
        ore.hitFlashTimer = 0.07;
        ore.shakeTimer = 0.18;
        sound.playMineHit(hit.effective);
        // Keep stone rock sparks neutral before cracking so contained ores stay hidden
        this.spawnBurst(ore.x, ore.y, hit.effective ? 7 : 4, '#94a3b8', '#e2e8f0');
        if (!hit.effective) {
          this.spawnFloatingText(
            ore.x,
            ore.y - 14,
            `Hard! Need T${hit.requiredTier} Pick`,
            '#fda4af',
          );
        } else {
          this.spawnFloatingText(ore.x, ore.y - 12, `-${hit.damage}`, '#e2e8f0');
        }
      }

      if (ore.hp <= 0) {
        this.breakOreNode(i);
      }
    }

    // 2. Check Tribe War Enemy NPCs
    if (this.zone === 'war' && this.tribeState.tribeId && !isPick) {
      const playerTribe = this.tribeState.tribeId;
      for (let i = this.warNpcs.length - 1; i >= 0; i--) {
        const npc = this.warNpcs[i];
        if (npc.tribe === playerTribe || npc.state === 'ko' || npc.hp <= 0 || this.swingHitIds.has(npc.id)) continue;
        const dx = npc.x - this.px;
        const dy = npc.y - this.py;
        const dist = Math.hypot(dx, dy);
        if (dist > reach + npc.radius) continue;
        const angleDiff = Math.abs(this.normalizeAngle(Math.atan2(dy, dx) - this.swingAngle));
        if (angleDiff > arcHalf && dist > 26) continue;

        this.swingHitIds.add(npc.id);
        hitEnemyWithWeapon = true;
        const rb = this.getRaceBonuses();
        const gem = this.weapon.infusedGem ?? null;
        const elemDmg = gem ? Math.round(getGemElementalDamage(gem) * rb.gemDamageMult) : 0;
        const boostedDmg = Math.max(8, Math.round((this.weapon.damage || 16) * rb.damageMult) + elemDmg);
        this.damageWarNpc(npc, boostedDmg, dx, dy, '#fde047');
        if (gem && gem.type === 'onyx' && elemDmg > 0) {
          this.triggerOnyxGravityPulse(Math.atan2(dy, dx), elemDmg, Boolean(gem.evolved));
        }
      }
    }

    // 3. Check Enemies
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const enemy = this.enemies[i];
      if (enemy.state === 'ko' || this.swingHitIds.has(enemy.id)) continue;
      const dx = enemy.x - this.px;
      const dy = enemy.y - this.py;
      const dist = Math.hypot(dx, dy);
      if (dist > reach + enemy.radius) continue;
      const angleDiff = Math.abs(this.normalizeAngle(Math.atan2(dy, dx) - this.swingAngle));
      if (angleDiff > arcHalf && dist > 24) continue;

      this.swingHitIds.add(enemy.id);

      if (isPick) {
        sound.playMineHit(false);
        this.spawnBurst(enemy.x, enemy.y, 4, '#94a3b8', '#cbd5e1');
        if (!this.hintedWeapon) {
          this.hintedWeapon = true;
          this.spawnFloatingText(enemy.x, enemy.y - 16, 'Press [1] Blade!', '#fde047');
        } else {
          this.spawnFloatingText(enemy.x, enemy.y - 14, '0', '#94a3b8');
        }
        continue;
      }

      hitEnemyWithWeapon = true;
      const rb = this.getRaceBonuses();
      const boostedWeapon =
        rb.damageMult !== 1
          ? { ...this.weapon, damage: Math.max(1, Math.round(this.weapon.damage * rb.damageMult)) }
          : this.weapon;
      const hit = computeWeaponHit(
        boostedWeapon,
        enemy.hp,
        dx,
        dy,
        false,
        enemy.damageReduction ?? 0,
      );
      if (hit.elementalDamage > 0 && rb.gemDamageMult !== 1) {
        const extraElem = Math.round(hit.elementalDamage * (rb.gemDamageMult - 1));
        hit.elementalDamage += extraElem;
        hit.totalDamage += extraElem;
        hit.isKill = enemy.hp - hit.totalDamage <= 0;
      }
      enemy.hp -= hit.totalDamage;
      enemy.hitFlashTimer = 0.06;

      // Apply elemental effects from fused gem (and Lv.5 evolved effects)
      if (hit.element && hit.elementalDamage > 0) {
        if (hit.element === 'fire') {
          enemy.burnTimer = hit.evolved ? 4.0 : 3.0;
          enemy.burnDps = Math.max(enemy.burnDps ?? 0, Math.max(2, Math.round(hit.elementalDamage * 0.6)));
          if (hit.evolved) {
            this.hazards.push({
              id: this.nextEntityId++,
              kind: 'lava',
              x: enemy.x,
              y: enemy.y,
              radius: 26,
              life: 3.8,
              maxLife: 3.8,
              tickAccum: 0.15,
              dps: Math.max(8, Math.round(hit.elementalDamage * 0.45)),
            });
            this.spawnBurst(enemy.x, enemy.y, 10, '#ea580c', '#facc15');
            this.spawnFloatingText(enemy.x, enemy.y - 24, 'Lava!', '#fb923c');
          }
        } else if (hit.element === 'ice') {
          enemy.chillTimer = hit.evolved ? 4.0 : 2.6;
          if (hit.evolved) {
            this.hazards.push({
              id: this.nextEntityId++,
              kind: 'ice_pillar',
              x: enemy.x,
              y: enemy.y,
              radius: 24,
              life: 2.5,
              maxLife: 2.5,
              tickAccum: 0,
              dps: 0,
            });
            for (const target of this.enemies) {
              if (target.state === 'ko' || target.hp <= 0) continue;
              if (Math.hypot(target.x - enemy.x, target.y - enemy.y) <= 28 + target.radius) {
                target.freezeTimer = 2.2;
                target.chillTimer = 4.0;
                target.vx = 0;
                target.vy = 0;
              }
            }
            this.spawnBurst(enemy.x, enemy.y, 12, '#0ea5e9', '#e0f2fe');
            this.spawnFloatingText(enemy.x, enemy.y - 24, 'Frozen!', '#7dd3fc');
          }
        } else if (hit.element === 'poison') {
          enemy.poisonTimer = hit.evolved ? 5.0 : 4.0;
          enemy.poisonDps = Math.max(enemy.poisonDps ?? 0, Math.max(2, Math.round(hit.elementalDamage * 0.5)));
          if (hit.evolved) {
            this.hazards.push({
              id: this.nextEntityId++,
              kind: 'toxic_cloud',
              x: enemy.x,
              y: enemy.y,
              radius: 40,
              life: 4.4,
              maxLife: 4.4,
              tickAccum: 0.15,
              dps: Math.max(7, Math.round(hit.elementalDamage * 0.4)),
            });
            this.spawnBurst(enemy.x, enemy.y, 12, '#22c55e', '#bef264');
            this.spawnFloatingText(enemy.x, enemy.y - 24, 'Toxic Cloud!', '#4ade80');
          }
        } else if (hit.element === 'lightning') {
          const livingCandidates = this.enemies.filter(
            (other) => other.id !== enemy.id && other.state !== 'ko' && other.hp > 0,
          );
          const chainTargets = selectLightningChainTargets(
            enemy.id,
            enemy.x,
            enemy.y,
            livingCandidates,
            TOPAZ_CHAIN_MAX_TARGETS,
            hit.evolved ? 158 : 148,
          );
          let sourceX = enemy.x;
          let sourceY = enemy.y;

          chainTargets.forEach((chainTarget, hop) => {
            const hopMult = Math.max(0.55, 0.85 - hop * 0.1);
            const rawChainDmg = Math.max(3, Math.round(hit.elementalDamage * hopMult));
            const chainDmg = applyEnemyDamageReduction(
              rawChainDmg,
              chainTarget.damageReduction ?? 0,
            );
            chainTarget.hp -= chainDmg;
            chainTarget.hitFlashTimer = 0.08;
            this.lightningArcs.push({
              x1: sourceX,
              y1: sourceY,
              x2: chainTarget.x,
              y2: chainTarget.y,
              life: 0.25,
              maxLife: 0.25,
            });
            this.spawnBurst(chainTarget.x, chainTarget.y, 7, '#facc15', '#fef9c3');
            this.spawnFloatingText(
              chainTarget.x,
              chainTarget.y - 14,
              `Chain ${chainDmg}`,
              '#fef08a',
            );
            if (chainTarget.hp <= 0) {
              chainTarget.state = 'ko';
              chainTarget.koTimer = 0.3;
              chainTarget.hasToken = false;
              this.stats.monstersDefeated += 1;
              this.dropMonsterLoot(chainTarget);
              this.hudDirty = true;
            }
            sourceX = chainTarget.x;
            sourceY = chainTarget.y;
          });

          if (hit.evolved) {
            const activeClouds = this.hazards.filter((h) => h.kind === 'thunder_cloud');
            if (activeClouds.length >= 3) {
              const oldestIdx = this.hazards.findIndex((h) => h.kind === 'thunder_cloud');
              if (oldestIdx >= 0) this.hazards.splice(oldestIdx, 1);
            }
            this.hazards.push({
              id: this.nextEntityId++,
              kind: 'thunder_cloud',
              x: enemy.x,
              y: enemy.y,
              radius: 135,
              life: 5.2,
              maxLife: 5.2,
              tickAccum: 0.35,
              dps: Math.max(14, Math.round(hit.elementalDamage * 0.72)),
            });
            this.spawnBurst(enemy.x, enemy.y - 24, 14, '#facc15', '#ffffff');
            this.spawnFloatingText(enemy.x, enemy.y - 26, 'Thunder Cloud!', '#fde047');
          }
        } else if (hit.element === 'gravity') {
          const aimAngle = Math.atan2(enemy.y - this.py, enemy.x - this.px);
          this.triggerOnyxGravityPulse(aimAngle, hit.elementalDamage, hit.evolved);
        }
      }

      sound.playEnemyHit(hit.isKill);
      this.spawnFloatingText(
        enemy.x,
        enemy.y - 16,
        `${hit.totalDamage}`,
        isPick ? '#cbd5e1' : (hit.elementColor ?? '#fde047'),
      );
      this.spawnBurst(
        enemy.x,
        enemy.y,
        hit.isKill ? 18 : 8,
        hit.elementColor ?? '#f8fafc',
        '#fb923c',
      );
      this.addTrauma(hit.isKill ? 0.38 : 0.2);
      this.hitstopTimer = hit.isKill ? 0.05 : 0.03;

      if (enemy.hp <= 0) {
        enemy.state = 'ko';
        enemy.koTimer = 0.3;
        enemy.hasToken = false;
        this.stats.monstersDefeated += 1;
        this.advanceTribeMission('kill_monsters', 1);
        this.dropMonsterLoot(enemy);
        this.hudDirty = true;
      }
    }

    // Consume durability for active swings that landed a hit
    const unbreakable = Boolean(this.settings.unbreakableGear);
    if (hitRockWithPick) {
      const brokenName = this.pickaxe.name;
      const dur = consumeGearDurability(this.pickaxe, 1, unbreakable);
      if (dur.broke) {
        sound.playPlayerHurt();
        this.addTrauma(0.28);
        this.spawnBurst(this.px, this.py, 14, '#cbd5e1', '#f87171');
        this.pickaxe = { ...STARTER_PICKAXE };
        this.showToast(`${brokenName} broke! Switched to Worn Pickaxe.`);
      } else {
        this.pickaxe = dur.nextItem!;
        if (!unbreakable && !this.pickaxe.isCosmic && dur.remaining === 5) {
          this.showToast(`${this.pickaxe.name} durability low (5 left)!`);
        }
      }
      this.saveToStorage();
      this.hudDirty = true;
    }

    if (hitEnemyWithWeapon) {
      const brokenName = this.weapon.name;
      const rescuedGem = this.weapon.infusedGem;
      const dur = consumeGearDurability(this.weapon, 1, unbreakable);
      if (dur.broke) {
        sound.playPlayerHurt();
        this.addTrauma(0.28);
        this.spawnBurst(this.px, this.py, 14, '#cbd5e1', '#f87171');
        if (rescuedGem) {
          this.gems = [
            ...this.gems,
            {
              id: `gem_break_${Date.now()}_${this.nextEntityId++}`,
              type: rescuedGem.type,
              level: rescuedGem.level,
              ...(rescuedGem.evolved ? { evolved: true } : {}),
            },
          ];
          this.showToast(
            `${brokenName} broke (${getGemDisplayName(rescuedGem)} returned to chest)!`,
          );
        } else {
          this.showToast(`${brokenName} broke! Switched to Iron Practice Blade.`);
        }
        this.weapon = { ...STARTER_WEAPON };
      } else {
        this.weapon = dur.nextItem!;
        if (dur.remaining === 5) {
          this.showToast(`${this.weapon.name} durability low (5 left)!`);
        }
      }
      this.saveToStorage();
      this.hudDirty = true;
    }
  }

  private breakOreNode(index: number): void {
    const ore = this.ores[index];
    this.ores.splice(index, 1);
    const astMeta = this.spaceAsteroidMeta.get(ore.id);
    if (astMeta) {
      this.spaceMinedAsteroidIds.add(astMeta.spaceId);
      this.spaceAsteroidMeta.delete(ore.id);
    }
    if (ore.sparkling) {
      sound.playSparklingOreFound();
      this.spawnBurst(ore.x, ore.y, 26, '#facc15', '#38bdf8');
      this.showToast(astMeta?.exclusive ? 'Rare Space Asteroid cracked!' : 'Sparkling Ore cracked! Jackpot loot!');
    } else {
      sound.playOreBreak();
    }
    this.addTrauma(ore.sparkling ? 0.36 : 0.28);
    this.hitstopTimer = 0.04;
    this.spawnBurst(ore.x, ore.y, 10, '#94a3b8', '#e2e8f0');

    const coopOreEntries: Array<{ oreId: OreId; amount: number }> = [];
    const coopGems: SocketGem[] = [];

    const effectivePick = this.pickaxe.unlockTier >= ore.tierRequired;
    if (!effectivePick) {
      this.spawnFloatingText(ore.x, ore.y - 22, 'Weak pick! ¼ drops', '#fca5a5');
    }

    for (const entry of ore.drops) {
      const oreDef = ORES[entry.oreId];
      const baseAmount = rollPickaxeOreDropAmount(
        entry.amount,
        this.pickaxe,
        Math.random,
        this.fortuneTimer > 0,
      );
      const rawAmount = effectivePick
        ? baseAmount
        : applyUnderTieredMiningDropPenalty(baseAmount, false, Math.random());
      const oreMult = this.getRaceBonuses().oreDropMult;
      const finalAmount =
        oreMult > 1
          ? Math.floor(rawAmount * oreMult) + (Math.random() < (rawAmount * oreMult) % 1 ? 1 : 0)
          : rawAmount;
      if (finalAmount <= 0) continue;
      this.spawnBurst(ore.x, ore.y, 6, oreDef.color, oreDef.highlight);
      if (this.coopTeamSize > 1 && this.coopCallbacks?.onDistributeLoot) {
        coopOreEntries.push({ oreId: entry.oreId, amount: finalAmount });
      } else {
        for (let k = 0; k < finalAmount; k++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 48 + Math.random() * 58;
          this.pickups.push({
            id: this.nextEntityId++,
            kind: 'ore',
            oreId: entry.oreId,
            x: ore.x,
            y: ore.y,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            z: 6,
            vz: 75 + Math.random() * 35,
            amount: 1,
            age: 0,
          });
        }
      }
    }

    // Reveal gems (Lv.1 in caves, up to Lv.3 in Space!)
    if (ore.gemDrop) {
      const gemDef = GEMS[ore.gemDrop];
      const dropLevel = ore.gemDropLevel ?? 1;
      const ang = Math.random() * Math.PI * 2;
      this.spawnBurst(ore.x, ore.y, 12, gemDef.color, gemDef.highlight);
      if (this.coopTeamSize > 1 && this.coopCallbacks?.onDistributeLoot) {
        coopGems.push({
          id: `ore-gem-${this.nextEntityId++}`,
          type: ore.gemDrop,
          level: dropLevel,
        });
      } else {
        this.pickups.push({
          id: this.nextEntityId++,
          kind: 'gem',
          oreId: 'coal',
          gemType: ore.gemDrop,
          gemLevel: dropLevel,
          x: ore.x,
          y: ore.y,
          vx: Math.cos(ang) * 52,
          vy: Math.sin(ang) * 52,
          z: 9,
          vz: 110,
          amount: 1,
          age: 0,
        });
      }
    }

    if (
      this.coopTeamSize > 1 &&
      this.coopCallbacks?.onDistributeLoot &&
      (coopOreEntries.length > 0 || coopGems.length > 0)
    ) {
      this.coopCallbacks.onDistributeLoot(
        { ores: coopOreEntries, gems: coopGems, essences: 0, gold: 0, gemFragments: 0 },
        ore.sparkling ? 'Sparkling Ore' : 'Ore Vein',
      );
      this.stats.oresMined += 1;
      this.advanceTribeMission('mine_ores', 1);
    }
  }

  private dropMonsterLoot(enemy: Enemy): void {
    const cfg = ENEMY_CONFIGS[enemy.kind];
    const inCoopSplit = Boolean(this.coopTeamSize > 1 && this.coopCallbacks?.onDistributeLoot);
    const coopOres: Array<{ oreId: OreId; amount: number }> = [];
    const coopGems: SocketGem[] = [];
    const oreDrops = enemy.isBoss ? 5 : 1;
    for (let i = 0; i < oreDrops; i++) {
      const oreId = cfg.drops[Math.floor(Math.random() * cfg.drops.length)];
      if (inCoopSplit) {
        coopOres.push({ oreId, amount: 1 });
      } else {
        const ang = Math.random() * Math.PI * 2;
        const spd = enemy.isBoss ? 55 + Math.random() * 45 : 40;
        this.pickups.push({
          id: this.nextEntityId++,
          kind: 'ore',
          oreId,
          x: enemy.x,
          y: enemy.y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          z: 6,
          vz: 80 + Math.random() * 35,
          amount: 1,
          age: 0,
        });
      }
    }

    // Regular monsters rarely drop Essences; bosses always drop a jackpot + guaranteed gem!
    const essenceAmount = getMonsterEssenceDrop(enemy.kind, this.depth, Math.random());
    const eAng = Math.random() * Math.PI * 2;
    if (essenceAmount > 0) {
      this.spawnBurst(enemy.x, enemy.y, enemy.isBoss ? 22 : 8, '#a855f7', '#f0abfc');
      if (!inCoopSplit) {
        this.pickups.push({
          id: this.nextEntityId++,
          kind: 'essence',
          oreId: 'coal',
          x: enemy.x,
          y: enemy.y,
          vx: Math.cos(eAng) * 46,
          vy: Math.sin(eAng) * 46,
          z: 8,
          vz: 95,
          amount: essenceAmount,
          age: 0,
        });
      }
    }

    const spaceEid = this.spaceEnemyIdMap.get(enemy.id);
    if (spaceEid) {
      this.spaceKilledEnemyIds.add(spaceEid);
      this.spaceEnemyIdMap.delete(enemy.id);
    }

    // Mythic Vampire race: heal 1% of max health on every kill!
    const healPct = this.getRaceBonuses().healOnKillPct;
    if (healPct > 0 && this.hp > 0 && this.hp < this.maxHp) {
      const healAmt = Math.max(1, Math.round(this.maxHp * healPct));
      this.hp = Math.min(this.maxHp, this.hp + healAmt);
      this.spawnFloatingText(this.px, this.py - 22, `+${healAmt} HP`, '#fb7185');
      this.hudDirty = true;
    }

    // Amethyst / Beta Amethyst gem: queue orb generation for 1 frame after kill/explosion
    if (this.weapon.infusedGem?.type === 'amethyst') {
      const evolved = Boolean(this.weapon.infusedGem.evolved);
      this.pendingAmethystOrbSpawns.push({ evolved, framesLeft: 0 });
      this.spawnBurst(
        this.px,
        this.py,
        evolved ? 10 : 6,
        evolved ? '#fde047' : '#c084fc',
        '#ffffff',
      );
    }

    if (enemy.isBoss) {
      const inSpace = this.zone === 'space' || this.zone === 'spaceship';
      const firstKill = !inSpace && !this.defeatedBossDepths.includes(this.depth);
      const gemChance = inSpace ? 1.0 : getBossGemDropChance(this.depth, this.defeatedBossDepths);
      const isNewKind = !this.defeatedBossKinds.includes(enemy.kind);
      if (isNewKind) {
        this.defeatedBossKinds = [...this.defeatedBossKinds, enemy.kind];
        this.showToast(`Unlocked ${enemy.name} Trophy Statue Blueprint!`);
        this.saveToStorage();
      }
      if (firstKill) {
        this.defeatedBossDepths = [...this.defeatedBossDepths, this.depth];
        this.saveToStorage();
      }

      let celestialToast: string | null = null;
      if (inSpace && this.zone === 'space') {
        const celestialRoll = rollCelestialOrbitDrop(this.orbitGear, Math.random, 0.2);
        if (celestialRoll.droppedItem) {
          const cel = this.normalizeGearItem(celestialRoll.droppedItem);
          this.orbitGear = celestialRoll.nextOrbitGear;
          this.backpackGear = [cel, ...this.backpackGear];
          this.saveToStorage();
          sound.playCosmicChime();
          celestialToast = `Recovered ${cel.name} (Celestial · +50%) -> Bag [B]!`;
        }
      }

      if (Math.random() < gemChance) {
        const gemDrop = inSpace
          ? rollSpaceGemType(Math.random)
          : CAVE_GEM_ORDER[Math.floor(Math.random() * CAVE_GEM_ORDER.length)];
        const gemLevel = inSpace ? rollSpaceGemLevel(Math.random) : 1;
        const gemDef = GEMS[gemDrop];
        this.spawnBurst(enemy.x, enemy.y, 18, gemDef.color, gemDef.highlight);
        if (inCoopSplit) {
          coopGems.push({
            id: `boss-gem-${this.nextEntityId++}`,
            type: gemDrop,
            level: gemLevel,
          });
        } else {
          this.pickups.push({
            id: this.nextEntityId++,
            kind: 'gem',
            oreId: 'coal',
            gemType: gemDrop,
            gemLevel,
            x: enemy.x,
            y: enemy.y,
            vx: Math.cos(eAng + 1.5) * 52,
            vy: Math.sin(eAng + 1.5) * 52,
            z: 10,
            vz: 115,
            amount: 1,
            age: 0,
          });
        }
        this.showToast(
          celestialToast
            ? `${enemy.name} slain! ${celestialToast}`
            : inSpace
              ? `DEFEATED ${enemy.name}! Space Lv.${gemLevel} ${gemDef.name} dropped!`
              : firstKill
                ? `DEFEATED ${enemy.name}! First-Kill Gem!`
                : `DEFEATED ${enemy.name}!`,
        );
      } else {
        this.showToast(celestialToast ? `${enemy.name} slain! ${celestialToast}` : `DEFEATED ${enemy.name}!`);
      }
    }

    if (
      inCoopSplit &&
      this.coopCallbacks?.onDistributeLoot &&
      (coopOres.length > 0 || coopGems.length > 0 || essenceAmount > 0)
    ) {
      this.coopCallbacks.onDistributeLoot(
        {
          ores: coopOres,
          gems: coopGems,
          essences: essenceAmount,
          gold: enemy.isBoss ? 120 + this.depth * 25 : 0,
          gemFragments: 0,
        },
        enemy.isBoss ? `${enemy.name} (Boss)` : enemy.name,
      );
    }
  }

  private updateAmethystRing(dt: number): void {
    const infused = this.weapon.infusedGem;
    const isAmethyst = infused?.type === 'amethyst';
    const gemLevel = infused?.level ?? 1;
    const maxOrbs = getAmethystMaxOrbs(gemLevel);

    if (!isAmethyst) {
      if (this.amethystOrbs.length > 0) this.amethystOrbs = [];
      if (this.pendingAmethystOrbSpawns.length > 0) this.pendingAmethystOrbSpawns = [];
    } else if (this.pendingAmethystOrbSpawns.length > 0) {
      // Flush orb spawns exactly 1 frame after kill/explosion so explosions never collide with array iteration
      const remaining: Array<{ evolved: boolean; framesLeft: number }> = [];
      for (const req of this.pendingAmethystOrbSpawns) {
        if (req.framesLeft <= 0) {
          this.amethystOrbs = addAmethystOrbs(
            this.amethystOrbs,
            req.evolved,
            () => this.nextEntityId++,
            Math.random,
            maxOrbs,
          );
        } else {
          remaining.push({ ...req, framesLeft: req.framesLeft - 1 });
        }
      }
      this.pendingAmethystOrbSpawns = remaining;
    }

    // While swapped to the pickaxe, hide & pause orbiting meteors/stars (they return when swapping back to the weapon!)
    if (this.activeTool === 'weapon') {
      // Orbit ring spin & cooldown ticks
      const spinSpeed = 2.6;
      for (let i = 0; i < this.amethystOrbs.length; i++) {
        const orb = this.amethystOrbs[i];
        orb.angle += spinSpeed * dt;
        orb.maxHits = AMETHYST_ORB_MAX_HITS;
        if (orb.hitFlash > 0) orb.hitFlash = Math.max(0, orb.hitFlash - dt);
        for (const key of Object.keys(orb.cooldowns)) {
          const nid = Number(key);
          orb.cooldowns[nid] -= dt;
          if (orb.cooldowns[nid] <= 0) delete orb.cooldowns[nid];
        }
      }

      // Snapshot orbs before checking hits so kills/explosions never skip elements mid-loop
      const orbSnapshot = [...this.amethystOrbs];
      const killedByOrbs: Enemy[] = [];
      const hitEnemyIds = new Set<number>();

      for (const orb of orbSnapshot) {
        if (!this.amethystOrbs.some((o) => o.id === orb.id)) continue;
        const pos = getAmethystOrbWorldPos(this.px, this.py, orb, AMETHYST_RING_RADIUS);
        const orbHitRadius = orb.isStar ? 16 : 14;
        for (const enemy of this.enemies) {
          if (enemy.state === 'ko' || enemy.hp <= 0 || hitEnemyIds.has(enemy.id)) continue;
          if ((orb.cooldowns[enemy.id] ?? 0) > 0) continue;
          if (Math.hypot(enemy.x - pos.x, enemy.y - pos.y) <= enemy.radius + orbHitRadius) {
            orb.cooldowns[enemy.id] = 0.25;
            const res = hitAmethystOrb(
              this.amethystOrbs,
              orb.id,
              pos.x,
              pos.y,
              this.weapon.damage || 16,
              gemLevel,
              () => this.nextEntityId++,
            );
            this.amethystOrbs = res.survivingOrbs;
            enemy.hp -= res.contactDamage;
            enemy.hitFlashTimer = 0.06;
            this.spawnFloatingText(enemy.x, enemy.y - 16, `${res.contactDamage}`, orb.isStar ? '#fde047' : '#d8b4fe');
            this.spawnBurst(pos.x, pos.y, res.exploded ? 18 : 6, orb.isStar ? '#fef08a' : '#c084fc', '#ffffff');
            if (enemy.hp <= 0) {
              hitEnemyIds.add(enemy.id);
              killedByOrbs.push(enemy);
            }
            if (res.exploded) {
              sound.playEnemyHit(true);
              this.amethystShrapnels.push(...res.shrapnel);
              break;
            }
            sound.playEnemyHit(false);
          }
        }
      }

      for (const enemy of killedByOrbs) {
        if (enemy.state === 'ko') continue;
        enemy.state = 'ko';
        enemy.koTimer = 0.3;
        enemy.hasToken = false;
        this.stats.monstersDefeated += 1;
        this.dropMonsterLoot(enemy);
        this.hudDirty = true;
      }
    }

    // Update exploded shrapnel (Beta Amethyst star shrapnels glow & home onto enemies!)
    for (let i = this.amethystShrapnels.length - 1; i >= 0; i--) {
      const sh = this.amethystShrapnels[i];
      sh.life -= dt;
      if (sh.life <= 0) {
        this.amethystShrapnels.splice(i, 1);
        continue;
      }
      if (sh.homing) {
        let best: Enemy | null = null;
        let bestDist = 260;
        for (const e of this.enemies) {
          if (e.state === 'ko' || e.hp <= 0) continue;
          const d = Math.hypot(e.x - sh.x, e.y - sh.y);
          if (d < bestDist) {
            bestDist = d;
            best = e;
          }
        }
        if (best) {
          const spd = Math.hypot(sh.vx, sh.vy) || 260;
          const tx = ((best.x - sh.x) / (bestDist || 1)) * spd;
          const ty = ((best.y - sh.y) / (bestDist || 1)) * spd;
          sh.vx += (tx - sh.vx) * Math.min(1, dt * 8);
          sh.vy += (ty - sh.vy) * Math.min(1, dt * 8);
        }
      }
      sh.x += sh.vx * dt;
      sh.y += sh.vy * dt;
      if (sh.glowing && Math.random() < dt * 18) {
        this.spawnBurst(sh.x, sh.y, 1, '#fef08a', '#c084fc');
      }

      let hit = false;
      for (const enemy of this.enemies) {
        if (enemy.state === 'ko' || enemy.hp <= 0) continue;
        if (Math.hypot(enemy.x - sh.x, enemy.y - sh.y) <= enemy.radius + 7) {
          enemy.hp -= sh.damage;
          enemy.hitFlashTimer = 0.06;
          this.spawnFloatingText(enemy.x, enemy.y - 14, `${sh.damage}`, sh.color);
          this.spawnBurst(sh.x, sh.y, 7, sh.color, '#ffffff');
          if (enemy.hp <= 0) {
            enemy.state = 'ko';
            enemy.koTimer = 0.3;
            enemy.hasToken = false;
            this.stats.monstersDefeated += 1;
            this.dropMonsterLoot(enemy);
            this.hudDirty = true;
          }
          hit = true;
          break;
        }
      }
      if (hit) this.amethystShrapnels.splice(i, 1);
    }
  }

  private updateOres(dt: number): void {
    for (const ore of this.ores) {
      if (ore.hitFlashTimer > 0) ore.hitFlashTimer -= dt;
      if (ore.shakeTimer > 0) ore.shakeTimer -= dt;
      if (ore.sparkling) {
        if (Math.random() < dt * 4.5) {
          this.spawnBurst(
            ore.x + (Math.random() - 0.5) * 26,
            ore.y + (Math.random() - 0.5) * 24,
            1,
            Math.random() < 0.5 ? '#fde047' : '#7dd3fc',
            '#ffffff',
          );
        }
        if (
          !this.discoveredSparkleOreIds.has(ore.id) &&
          Math.hypot(this.px - ore.x, this.py - ore.y) <= 220
        ) {
          this.discoveredSparkleOreIds.add(ore.id);
          sound.playSparklingOreFound();
          this.spawnBurst(ore.x, ore.y, 16, '#fde047', '#e0f2fe');
          this.showToast('Sparkling Ore spotted nearby!');
        }
      }
    }
  }

  private updatePickups(dt: number): void {
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const p = this.pickups[i];
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.pow(0.05, dt);
      p.vy *= Math.pow(0.05, dt);

      if (p.z > 0 || p.vz > 0) {
        p.z += p.vz * dt;
        p.vz -= 260 * dt;
        if (p.z <= 0) {
          p.z = 0;
          p.vz = 0;
        }
      }

      const dx = this.px - p.x;
      const dy = this.py - p.y;
      const dist = Math.hypot(dx, dy);
      if (p.age > 0.18 && dist < 82) {
        const pull = 280;
        p.x += (dx / (dist || 1)) * pull * dt;
        p.y += (dy / (dist || 1)) * pull * dt;
      }

      if (p.age > 0.14 && dist < 18) {
        if (p.kind === 'essence') {
          this.satchelEssences += p.amount;
          this.stats.essencesCollected += p.amount;
          sound.playPickup();
          this.spawnFloatingText(p.x, p.y - 10, `+${p.amount} Essence`, '#f0abfc');
        } else if (p.kind === 'gem' && p.gemType) {
          const def = GEMS[p.gemType];
          const gemLvl = Math.max(1, Math.min(MAX_GEM_LEVEL, p.gemLevel ?? 1));
          const found: SocketGem = {
            id: `gem_${Date.now()}_${this.nextEntityId++}`,
            type: p.gemType,
            level: gemLvl,
          };
          this.satchelGems = [...this.satchelGems, found];
          this.stats.gemsFound += 1;
          sound.playPickup();
          this.spawnFloatingText(p.x, p.y - 12, `+1 Lv.${gemLvl} ${def.name}`, def.highlight);
          this.showToast(`Found Lv.${gemLvl} ${def.name} Gem!`);
        } else {
          this.satchel[p.oreId] = (this.satchel[p.oreId] ?? 0) + p.amount;
          this.stats.oresMined += p.amount;
          this.advanceTribeMission('mine_ores', p.amount);
          sound.playPickup();
          const def = ORES[p.oreId];
          this.spawnFloatingText(p.x, p.y - 10, `+${p.amount} ${def.shortName}`, def.highlight);
        }
        this.pickups.splice(i, 1);
        this.hudDirty = true;
      }
    }
  }

  private updateEnemies(dt: number): void {
    // Count current attack tokens (max 3 concurrent attackers for fair readable crowds)
    let activeTokens = 0;
    for (const e of this.enemies) {
      if (e.hasToken) activeTokens++;
    }

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.hitFlashTimer > 0) e.hitFlashTimer -= dt;

      if (e.state === 'ko') {
        e.koTimer -= dt;
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        e.vx *= Math.pow(0.05, dt);
        e.vy *= Math.pow(0.05, dt);
        if (e.koTimer <= 0) {
          this.enemies.splice(i, 1);
        }
        continue;
      }

      const dx = this.px - e.x;
      const dy = this.py - e.y;
      const dist = Math.hypot(dx, dy) || 1;
      const nx = dx / dist;
      const ny = dy / dist;

      // Smooth Onyx gravity pull (drags enemy toward cluster point in front of weapon, ZERO stun!)
      if (e.pullTimer && e.pullTimer > 0 && e.pullTargetX !== undefined && e.pullTargetY !== undefined) {
        e.pullTimer = Math.max(0, e.pullTimer - dt);
        const pdx = e.pullTargetX - e.x;
        const pdy = e.pullTargetY - e.y;
        const pDist = Math.hypot(pdx, pdy);
        if (pDist > 2) {
          const pullRate = Math.min(1, dt * (e.isBoss ? 5.2 : 9.2));
          const stepX = e.x + pdx * pullRate;
          const stepY = e.y + pdy * pullRate;
          if (!this.isPointBlocked(stepX, stepY)) {
            e.x = stepX;
            e.y = stepY;
          } else {
            e.pullTimer = 0;
          }
        } else {
          e.pullTimer = 0;
        }
      }

      const isFrozen = Boolean(e.freezeTimer && e.freezeTimer > 0);
      if (isFrozen) {
        e.freezeTimer = Math.max(0, (e.freezeTimer ?? 0) - dt);
        e.vx = 0;
        e.vy = 0;
        // Nerfed Alpha Sapphire: frozen monsters stay rooted in place, but can still aim and attack!
        if (Math.abs(dx) > 3) e.facing = dx > 0 ? 1 : -1;
        e.stateTimer -= dt;
        const timings = getEnemyAbilityTimings(e.policy, Boolean(e.isBoss));
        if (e.policy === 'ranged_kiter') {
          if (e.state === 'windup') {
            if (e.stateTimer <= 0) {
              const projColor =
                e.kind === 'toaster_overlord'
                  ? '#fb923c'
                  : e.kind === 'cosmic_duck'
                    ? '#fde047'
                    : e.kind === 'crystal_wraith'
                      ? '#c084fc'
                      : '#22d3ee';
              const offsets =
                e.kind === 'cosmic_duck'
                  ? [-0.22, 0.22]
                  : e.kind === 'pulsar_architect'
                    ? [-0.26, 0, 0.26]
                    : [0];
              const baseAngle = Math.atan2(ny, nx);
              for (const angleOff of offsets) {
                const a = baseAngle + angleOff;
                this.projectiles.push({
                  id: this.nextEntityId++,
                  x: e.x + Math.cos(a) * 14,
                  y: e.y + Math.sin(a) * 14,
                  vx: Math.cos(a) * (e.isBoss ? 210 : 190),
                  vy: Math.sin(a) * (e.isBoss ? 210 : 190),
                  radius: e.isBoss ? 7 : 5,
                  damage: e.damage,
                  color: projColor,
                  life: 2.3,
                  fromPlayer: false,
                });
              }
              e.state = 'recover';
              e.stateTimer = timings.recoverDuration;
            }
          } else if (dist < timings.triggerRange && e.stateTimer <= 0) {
            e.state = 'windup';
            e.stateTimer = timings.windupDuration;
            e.dirX = nx;
            e.dirY = ny;
          }
        } else if (dist < e.radius + this.pRadius + 16 && e.stateTimer <= 0) {
          e.stateTimer = Math.max(0.55, timings.postCooldown + 0.25);
          this.damagePlayer(e.damage, nx, ny);
        }
      } else {
        if (Math.abs(dx) > 3) e.facing = dx > 0 ? 1 : -1;

        const aggroRange = e.isBoss ? 360 : 290;
        e.stateTimer -= dt;

        if (dist > aggroRange) {
          e.hasToken = false;
          e.state = 'idle';
          e.vx *= Math.pow(0.05, dt);
          e.vy *= Math.pow(0.05, dt);
        } else {
        // Acquire token if needed (up to 5 active attackers, bosses never starved)
        if (!e.hasToken && (e.isBoss || activeTokens < 5)) {
          e.hasToken = true;
          activeTokens++;
        }

        const timings = getEnemyAbilityTimings(e.policy, Boolean(e.isBoss));

        if (e.policy === 'hop_chaser') {
          if (e.state === 'idle' && e.stateTimer <= 0) {
            e.state = 'move';
            e.stateTimer = timings.hopMoveDuration;
            const spd = e.hasToken
              ? e.speed * timings.hopSpeedMultToken
              : e.speed * timings.hopSpeedMultIdle;
            e.vx = nx * spd;
            e.vy = ny * spd;
          } else if (e.state === 'move' && e.stateTimer <= 0) {
            e.state = 'idle';
            e.stateTimer =
              timings.idleCooldownMin + Math.random() * timings.idleCooldownJitter;
          } else if (e.state === 'idle') {
            e.vx *= Math.pow(0.02, dt);
            e.vy *= Math.pow(0.02, dt);
          }
        } else if (e.policy === 'orbiter') {
          e.orbitAngle += dt * 1.9;
          if (e.state === 'idle' || e.state === 'move') {
            const desiredDist = 78;
            const radialPush = (dist - desiredDist) * 1.4;
            const tangX = -ny;
            const tangY = nx;
            const spd = e.speed;
            e.vx += ((nx * radialPush + tangX * spd * 0.85) - e.vx) * Math.min(1, dt * 6);
            e.vy += ((ny * radialPush + tangY * spd * 0.85) - e.vy) * Math.min(1, dt * 6);
            if (e.hasToken && dist < timings.triggerRange && e.stateTimer <= 0) {
              e.state = 'windup';
              e.stateTimer = timings.windupDuration;
              e.dirX = nx;
              e.dirY = ny;
            }
          } else if (e.state === 'windup') {
            e.vx *= Math.pow(0.04, dt);
            e.vy *= Math.pow(0.04, dt);
            if (e.stateTimer <= 0) {
              e.state = 'active';
              e.stateTimer = timings.activeDuration;
              e.vx = e.dirX * e.speed * 2.35;
              e.vy = e.dirY * e.speed * 2.35;
              if (e.kind === 'void_leviathan') {
                const baseAngle = Math.atan2(e.dirY, e.dirX);
                for (const off of [-0.18, 0.18]) {
                  const a = baseAngle + off;
                  this.projectiles.push({
                    id: this.nextEntityId++,
                    x: e.x + Math.cos(a) * 16,
                    y: e.y + Math.sin(a) * 16,
                    vx: Math.cos(a) * 205,
                    vy: Math.sin(a) * 205,
                    radius: 7,
                    damage: Math.round(e.damage * 0.85),
                    color: '#c084fc',
                    life: 2.2,
                    fromPlayer: false,
                  });
                }
              }
            }
          } else if (e.state === 'active') {
            if (e.stateTimer <= 0) {
              e.state = 'recover';
              e.stateTimer = timings.recoverDuration;
            }
          } else if (e.state === 'recover') {
            e.vx *= Math.pow(0.08, dt);
            e.vy *= Math.pow(0.08, dt);
            if (e.stateTimer <= 0) {
              e.state = 'move';
              e.stateTimer = timings.postCooldown;
            }
          }
        } else if (e.policy === 'charger') {
          if (e.state === 'idle' || e.state === 'move') {
            e.vx += (nx * e.speed * 0.78 - e.vx) * Math.min(1, dt * 5);
            e.vy += (ny * e.speed * 0.78 - e.vy) * Math.min(1, dt * 5);
            if (e.hasToken && dist < timings.triggerRange && e.stateTimer <= 0) {
              e.state = 'windup';
              e.stateTimer = timings.windupDuration;
              e.dirX = nx;
              e.dirY = ny;
            }
          } else if (e.state === 'windup') {
            e.vx *= Math.pow(0.02, dt);
            e.vy *= Math.pow(0.02, dt);
            if (e.stateTimer <= 0) {
              e.state = 'active';
              e.stateTimer = timings.activeDuration;
              e.vx = e.dirX * e.speed * 3.4;
              e.vy = e.dirY * e.speed * 3.4;
            }
          } else if (e.state === 'active') {
            if (e.stateTimer <= 0) {
              e.state = 'recover';
              e.stateTimer = timings.recoverDuration;
            }
          } else if (e.state === 'recover') {
            e.vx *= Math.pow(0.04, dt);
            e.vy *= Math.pow(0.04, dt);
            if (e.stateTimer <= 0) {
              e.state = 'move';
              e.stateTimer = timings.postCooldown;
            }
          }
        } else if (e.policy === 'ranged_kiter') {
          if (e.state === 'idle' || e.state === 'move') {
            const ideal = 155;
            const moveDir = dist < ideal - 25 ? -1 : dist > ideal + 35 ? 1 : 0;
            const strafeX = -ny * 0.55;
            const strafeY = nx * 0.55;
            e.vx += ((nx * moveDir + strafeX) * e.speed - e.vx) * Math.min(1, dt * 6);
            e.vy += ((ny * moveDir + strafeY) * e.speed - e.vy) * Math.min(1, dt * 6);
            if (e.hasToken && dist < timings.triggerRange && e.stateTimer <= 0) {
              e.state = 'windup';
              e.stateTimer = timings.windupDuration;
              e.dirX = nx;
              e.dirY = ny;
            }
          } else if (e.state === 'windup') {
            e.vx *= Math.pow(0.03, dt);
            e.vy *= Math.pow(0.03, dt);
            if (e.stateTimer <= 0) {
              const projColor =
                e.kind === 'toaster_overlord'
                  ? '#fb923c'
                  : e.kind === 'cosmic_duck'
                    ? '#fde047'
                    : e.kind === 'crystal_wraith'
                      ? '#c084fc'
                      : '#22d3ee';
              const offsets =
                e.kind === 'cosmic_duck'
                  ? [-0.22, 0.22]
                  : e.kind === 'pulsar_architect'
                    ? [-0.26, 0, 0.26]
                    : [0];
              const baseAngle = Math.atan2(e.dirY, e.dirX);
              for (const angleOff of offsets) {
                const a = baseAngle + angleOff;
                this.projectiles.push({
                  id: this.nextEntityId++,
                  x: e.x + Math.cos(a) * 14,
                  y: e.y + Math.sin(a) * 14,
                  vx: Math.cos(a) * (e.isBoss ? 210 : 190),
                  vy: Math.sin(a) * (e.isBoss ? 210 : 190),
                  radius: e.isBoss ? 7 : 5,
                  damage: e.damage,
                  color: projColor,
                  life: 2.3,
                  fromPlayer: false,
                });
              }
              e.state = 'recover';
              e.stateTimer = timings.recoverDuration;
            }
          } else if (e.state === 'recover') {
            e.vx *= Math.pow(0.06, dt);
            e.vy *= Math.pow(0.06, dt);
            if (e.stateTimer <= 0) {
              e.state = 'move';
              e.stateTimer = timings.postCooldown;
            }
          }
        }
        }
      }

      // Elemental DoT & Chill status ticks
      if (e.chillTimer && e.chillTimer > 0) {
        e.chillTimer = Math.max(0, e.chillTimer - dt);
      }
      const hasBurn = Boolean(e.burnTimer && e.burnTimer > 0);
      const hasPoison = Boolean(e.poisonTimer && e.poisonTimer > 0);
      if (hasBurn) e.burnTimer = Math.max(0, (e.burnTimer ?? 0) - dt);
      if (hasPoison) e.poisonTimer = Math.max(0, (e.poisonTimer ?? 0) - dt);

      if (hasBurn || hasPoison) {
        e.dotTickAccum = (e.dotTickAccum ?? 0) + dt;
        if (e.dotTickAccum >= 0.5) {
          e.dotTickAccum -= 0.5;
          const burnTick = hasBurn ? Math.max(1, Math.round((e.burnDps ?? 2) * 0.5)) : 0;
          const poisonTick = hasPoison ? Math.max(1, Math.round((e.poisonDps ?? 2) * 0.5)) : 0;
          const rawDotTotal = burnTick + poisonTick;
          const dotTotal =
            rawDotTotal > 0 ? applyEnemyDamageReduction(rawDotTotal, e.damageReduction ?? 0) : 0;
          if (dotTotal > 0) {
            e.hp -= dotTotal;
            e.hitFlashTimer = 0.04;
            const dotColor = burnTick >= poisonTick ? '#fb923c' : '#4ade80';
            this.spawnFloatingText(e.x, e.y - 14, `-${dotTotal}`, dotColor);
            this.spawnBurst(e.x, e.y, 4, dotColor, '#fef08a');
            if (e.hp <= 0) {
              e.state = 'ko';
              e.koTimer = 0.3;
              e.hasToken = false;
              this.stats.monstersDefeated += 1;
              this.dropMonsterLoot(e);
              this.hudDirty = true;
              continue;
            }
          }
        }
      }

      // Move enemy with cave wall collision (frozen = immobilized; chilled = slowed)
      if (!isFrozen) {
        const moveMult = e.chillTimer && e.chillTimer > 0 ? 0.58 : 1;
        this.moveEnemyWithCollisions(e, e.vx * dt * moveMult, e.vy * dt * moveMult);
      }

      // Contact damage check
      if (dist < e.radius + this.pRadius - 2) {
        this.damagePlayer(e.damage, nx, ny);
      }
    }
  }

  private updateHazards(dt: number): void {
    for (let i = this.hazards.length - 1; i >= 0; i--) {
      const h = this.hazards[i];
      h.life -= dt;
      if (h.life <= 0) {
        if (h.kind === 'onyx_implosion') {
          sound.playGravityImplosion();
          this.addTrauma(0.38);
          this.spawnBurst(h.x, h.y, 28, '#a855f7', '#fef08a');
          this.spawnBurst(h.x, h.y, 18, '#c7d2fe', '#ffffff');
          this.spawnFloatingText(h.x, h.y - 26, 'IMPLODE!', '#f5d0fe');
          for (const e of this.enemies) {
            if (e.state === 'ko' || e.hp <= 0) continue;
            const d = Math.hypot(e.x - h.x, e.y - h.y);
            if (d <= h.radius + e.radius * 0.5) {
              const dmg = applyEnemyDamageReduction(
                Math.max(18, Math.round(h.dps)),
                e.damageReduction ?? 0,
              );
              e.hp -= dmg;
              e.hitFlashTimer = 0.1;
              const ang = Math.atan2(e.y - h.y, e.x - h.x);
              e.vx = Math.cos(ang) * (e.isBoss ? 110 : 280);
              e.vy = Math.sin(ang) * (e.isBoss ? 110 : 280);
              this.spawnFloatingText(e.x, e.y - 18, `Implode ${dmg}`, '#e879f9');
              if (e.hp <= 0) {
                e.state = 'ko';
                e.koTimer = 0.3;
                e.hasToken = false;
                this.stats.monstersDefeated += 1;
                this.dropMonsterLoot(e);
                this.hudDirty = true;
              }
            }
          }
        }
        this.hazards.splice(i, 1);
        continue;
      }

      // Subtle ambient particles inside evolved hazards
      if (Math.random() < dt * 7) {
        const ang = Math.random() * Math.PI * 2;
        const r = Math.random() * h.radius * (h.kind === 'thunder_cloud' ? 0.22 : 0.8);
        const px = h.x + Math.cos(ang) * r;
        const py = h.y + Math.sin(ang) * r;
        if (h.kind === 'lava') {
          this.spawnBurst(px, py, 1, '#f97316', '#facc15');
        } else if (h.kind === 'toxic_cloud') {
          this.spawnBurst(px, py, 1, '#22c55e', '#bef264');
        } else if (h.kind === 'ice_pillar') {
          this.spawnBurst(px, py - 8, 1, '#7dd3fc', '#ffffff');
        } else if (h.kind === 'thunder_cloud') {
          this.spawnBurst(px, h.y - 26 + Math.sin(ang) * 6, 1, '#facc15', '#ffffff');
        }
      }

      if (h.dps <= 0) continue;
      h.tickAccum += dt;

      if (h.kind === 'thunder_cloud') {
        if (h.tickAccum >= 0.55) {
          h.tickAccum -= 0.55;
          const targets = this.enemies
            .filter(
              (e) =>
                e.state !== 'ko' &&
                e.hp > 0 &&
                Math.hypot(e.x - h.x, e.y - h.y) <= h.radius + e.radius * 0.5,
            )
            .sort(
              (a, b) =>
                Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y),
            )
            .slice(0, 2);

          if (targets.length > 0) {
            const rawBoltDmg = Math.max(12, Math.round(h.dps * 0.65));
            for (const target of targets) {
              const boltDmg = applyEnemyDamageReduction(rawBoltDmg, target.damageReduction ?? 0);
              target.hp -= boltDmg;
              target.hitFlashTimer = 0.08;
              this.lightningArcs.push({
                x1: h.x + (Math.random() - 0.5) * 16,
                y1: h.y - 24,
                x2: target.x,
                y2: target.y,
                life: 0.24,
                maxLife: 0.24,
              });
              this.spawnBurst(target.x, target.y, 7, '#facc15', '#ffffff');
              this.spawnFloatingText(target.x, target.y - 16, `Bolt ${boltDmg}`, '#fef08a');
              if (target.hp <= 0) {
                target.state = 'ko';
                target.koTimer = 0.3;
                target.hasToken = false;
                this.stats.monstersDefeated += 1;
                this.dropMonsterLoot(target);
                this.hudDirty = true;
              }
            }
          }
        }
        continue;
      }

      if (h.tickAccum >= 0.45) {
        h.tickAccum -= 0.45;
        const rawTickDmg = Math.max(2, Math.round(h.dps * 0.45));
        for (const e of this.enemies) {
          if (e.state === 'ko' || e.hp <= 0) continue;
          if (Math.hypot(e.x - h.x, e.y - h.y) <= h.radius + e.radius * 0.6) {
            const tickDmg = applyEnemyDamageReduction(rawTickDmg, e.damageReduction ?? 0);
            e.hp -= tickDmg;
            e.hitFlashTimer = 0.04;
            if (h.kind === 'lava') {
              e.burnTimer = Math.max(e.burnTimer ?? 0, 1.5);
              e.burnDps = Math.max(e.burnDps ?? 0, Math.round(h.dps * 0.45));
              this.spawnFloatingText(e.x, e.y - 12, `-${tickDmg}`, '#fb923c');
            } else if (h.kind === 'toxic_cloud') {
              e.poisonTimer = Math.max(e.poisonTimer ?? 0, 2.5);
              e.poisonDps = Math.max(e.poisonDps ?? 0, Math.round(h.dps * 0.45));
              this.spawnFloatingText(e.x, e.y - 12, `-${tickDmg}`, '#4ade80');
            }
            if (e.hp <= 0) {
              e.state = 'ko';
              e.koTimer = 0.3;
              e.hasToken = false;
              this.stats.monstersDefeated += 1;
              this.dropMonsterLoot(e);
              this.hudDirty = true;
            }
          }
        }
      }
    }
  }

  private updateProjectiles(dt: number): void {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.life -= dt;
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;

      if (pr.life <= 0 || this.isPointBlocked(pr.x, pr.y)) {
        this.spawnBurst(pr.x, pr.y, 6, pr.color, '#ffffff');
        this.projectiles.splice(i, 1);
        continue;
      }

      if (!pr.fromPlayer) {
        // Amethyst / Beta Amethyst orbiting meteors & stars can block enemy projectiles (counts as 1 hit)
        if (
          this.activeTool === 'weapon' &&
          this.weapon.infusedGem?.type === 'amethyst' &&
          this.amethystOrbs.length > 0
        ) {
          let blocked = false;
          for (const orb of [...this.amethystOrbs]) {
            const pos = getAmethystOrbWorldPos(this.px, this.py, orb, AMETHYST_RING_RADIUS);
            const orbHitRadius = orb.isStar ? 16 : 14;
            if (Math.hypot(pos.x - pr.x, pos.y - pr.y) <= orbHitRadius + pr.radius) {
              const res = hitAmethystOrb(
                this.amethystOrbs,
                orb.id,
                pos.x,
                pos.y,
                this.weapon.damage || 16,
                this.weapon.infusedGem.level ?? 1,
                () => this.nextEntityId++,
              );
              this.amethystOrbs = res.survivingOrbs;
              this.spawnBurst(
                pr.x,
                pr.y,
                res.exploded ? 14 : 8,
                orb.isStar ? '#fef08a' : '#c084fc',
                '#ffffff',
              );
              this.spawnFloatingText(
                pos.x,
                pos.y - 12,
                'BLOCK!',
                orb.isStar ? '#fde047' : '#d8b4fe',
              );
              if (res.exploded) {
                sound.playEnemyHit(true);
                this.amethystShrapnels.push(...res.shrapnel);
              } else {
                sound.playEnemyHit(false);
              }
              this.projectiles.splice(i, 1);
              blocked = true;
              break;
            }
          }
          if (blocked) continue;
        }

        const dx = this.px - pr.x;
        const dy = this.py - pr.y;
        if (Math.hypot(dx, dy) < this.pRadius + pr.radius) {
          this.damagePlayer(pr.damage, pr.vx, pr.vy);
          this.spawnBurst(pr.x, pr.y, 8, pr.color, '#ffffff');
          this.projectiles.splice(i, 1);
        }
      } else {
        // Reflected projectiles damage monsters!
        let hitEnemy = false;
        for (const e of this.enemies) {
          if (e.state === 'ko' || e.hp <= 0) continue;
          if (Math.hypot(e.x - pr.x, e.y - pr.y) < e.radius + pr.radius) {
            const dmg = applyEnemyDamageReduction(pr.damage, e.damageReduction ?? 0);
            e.hp -= dmg;
            e.hitFlashTimer = 0.08;
            sound.playEnemyHit(e.hp <= 0);
            this.spawnBurst(pr.x, pr.y, 10, pr.color, '#ffffff');
            this.spawnFloatingText(e.x, e.y - 16, `Reflect ${dmg}`, '#c7d2fe');
            if (e.hp <= 0) {
              e.state = 'ko';
              e.koTimer = 0.3;
              e.hasToken = false;
              this.stats.monstersDefeated += 1;
              this.dropMonsterLoot(e);
              this.hudDirty = true;
            }
            hitEnemy = true;
            break;
          }
        }
        if (hitEnemy) {
          this.projectiles.splice(i, 1);
        }
      }
    }
  }

  private damagePlayer(amount: number, dirX: number, dirY: number): void {
    if (this.invulnTimer > 0 || this.phase !== 'playing') return;
    const armorDR = (this.armor.damageReduction ?? 0) + this.getRaceBonuses().defenseBonus;
    const reducedAmount = applyPlayerArmorReduction(amount, armorDR);
    this.hp = Math.max(0, this.hp - reducedAmount);
    this.invulnTimer = 0.68;
    this.hurtFlashTimer = 0.16;
    const len = Math.hypot(dirX, dirY) || 1;
    this.pvx += (dirX / len) * 165;
    this.pvy += (dirY / len) * 165;

    sound.playPlayerHurt();
    this.addTrauma(0.45);
    this.hitstopTimer = 0.04;
    this.spawnFloatingText(this.px, this.py - 18, `-${reducedAmount}`, '#f87171');
    this.spawnBurst(this.px, this.py, 10, '#ef4444', '#fca5a5');

    const unbreakableArmor = Boolean(this.settings.unbreakableGear);
    const prevArmorName = this.armor.name;
    const armorDur = consumeGearDurability(this.armor, 1, unbreakableArmor);
    if (armorDur.broke) {
      this.armor = { ...STARTER_ARMOR };
      this.maxHp = this.armor.maxHp || 100;
      this.hp = Math.min(this.hp, this.maxHp);
      this.showToast(`${prevArmorName} broke! Wearing Apprentice Tunic.`);
    } else {
      this.armor = armorDur.nextItem!;
      if (!unbreakableArmor && !this.armor.isCosmic && armorDur.remaining === 5) {
        this.showToast(`${this.armor.name} durability low (5 left)!`);
      }
    }
    this.saveToStorage();
    this.hudDirty = true;

    if (this.hp <= 0) {
      if (this.zone === 'war') {
        this.finishWarBattle(false);
        return;
      }
      if (this.zone === 'space' || this.zone === 'spaceship') {
        this.triggerSpaceDeath();
        return;
      }
      this.lastDeathWasSpace = false;
      // Cave defeat: drop partial unbanked satchel ores, essences & gems, bank remainder, transition to gameover
      const { keptSatchel, lostCount } = applyCaveDefeat(this.satchel);
      const { nextStash } = bankSatchelToStash(this.stash, keptSatchel);
      const treasure = applyCaveTreasureDefeat(this.satchelEssences, this.satchelGems);
      this.stash = nextStash;
      this.satchel = EMPTY_INVENTORY();
      this.essences += treasure.keptEssences;
      this.gems = [...this.gems, ...treasure.keptGems];
      this.satchelEssences = 0;
      this.satchelGems = [];
      this.lastDeathLostOres = lostCount;
      this.phase = 'gameover';
      this.keysHeld.clear();
      this.mouseDown = false;
      this.saveToStorage();
      this.syncBodyState();
      this.pushHud(true);
    }
  }

  private isSurfaceTileBlockedForFurniture(tx: number, ty: number): boolean {
    if (tx < 0 || ty < 0 || tx >= SURFACE_WIDTH || ty >= SURFACE_HEIGHT) return true;
    const t = this.surfaceTiles[ty * SURFACE_WIDTH + tx];
    if (t === 3 || t === 4 || t === 5) return true;
    const pos = this.getActiveStationPositions();
    if (tx === pos.anvil.tx && ty === pos.anvil.ty) return true;
    if (tx === pos.furnace.tx && ty === pos.furnace.ty) return true;
    if (tx === pos.raceAltar.tx && ty === pos.raceAltar.ty) return true;
    if (tx === SIGNPOST_TILE.x && ty === SIGNPOST_TILE.y) return true;
    return false;
  }

  private isBaseSurfaceTileBlocked(tx: number, ty: number): boolean {
    if (tx < 0 || ty < 0 || tx >= SURFACE_WIDTH || ty >= SURFACE_HEIGHT) return true;
    // Allow walking onto the cottage roof ladder & chimney so players can enter the Space Portal!
    if (tx >= 5 && tx <= 7 && ty >= 3 && ty <= 9) {
      return false;
    }
    const t = this.surfaceTiles[ty * SURFACE_WIDTH + tx];
    if (t === 3 || t === 4 || t === 5) return true;
    const pos = this.getActiveStationPositions();
    if (tx === pos.anvil.tx && ty === pos.anvil.ty) return true;
    if (tx === pos.furnace.tx && ty === pos.furnace.ty) return true;
    if (tx === pos.raceAltar.tx && ty === pos.raceAltar.ty) return true;
    if (tx === SIGNPOST_TILE.x && ty === SIGNPOST_TILE.y) return true;
    return false;
  }

  private isTileBlocked(tx: number, ty: number): boolean {
    if (this.zone === 'space') {
      return false; // Infinite open space!
    }
    if (this.zone === 'house') {
      if (tx < 1 || tx >= HOUSE_WIDTH - 1 || ty < 2 || ty >= HOUSE_HEIGHT - 1) {
        if (HOUSE_EXIT_TILES.some((e) => e.x === tx && e.y === ty)) return false;
        return true;
      }
      if (this.isHouseTileBlockedForFurniture(tx, ty)) return true;
      for (const pf of this.getActivePlacedFurniture()) {
        if ((pf.zone ?? 'surface') !== 'house') continue;
        const def = getFurnitureDef(pf.id);
        if (def.walkable) continue;
        const eff = getEffectiveFurnitureSize(pf.id, pf.rotation ?? 0);
        if (tx >= pf.tx && tx < pf.tx + eff.tileW && ty >= pf.ty && ty < pf.ty + eff.tileH) {
          return true;
        }
      }
      return false;
    }
    if (this.zone === 'surface') {
      if (this.isBaseSurfaceTileBlocked(tx, ty)) return true;
      for (const pf of this.getActivePlacedFurniture()) {
        if ((pf.zone ?? 'surface') !== 'surface') continue;
        const def = getFurnitureDef(pf.id);
        if (def.walkable) continue;
        const eff = getEffectiveFurnitureSize(pf.id, pf.rotation ?? 0);
        if (tx >= pf.tx && tx < pf.tx + eff.tileW && ty >= pf.ty && ty < pf.ty + eff.tileH) {
          return true;
        }
      }
      return false;
    }
    if (!this.caveGrid) return true;
    if (tx < 0 || ty < 0 || tx >= this.caveGrid.width || ty >= this.caveGrid.height) return true;
    return this.caveGrid.tiles[ty * this.caveGrid.width + tx] === 1;
  }

  private isPointBlocked(x: number, y: number): boolean {
    if (this.zone === 'war') return isWarPointBlocked(x, y);
    return this.isTileBlocked(Math.floor(x / TILE_SIZE), Math.floor(y / TILE_SIZE));
  }

  private damageWarNpc(
    npc: WarNpc,
    rawDmg: number,
    dirX: number,
    dirY: number,
    color: string,
    label?: string,
  ): void {
    if (npc.state === 'ko' || npc.hp <= 0) return;
    const dmg = Math.max(1, Math.round(rawDmg));
    npc.hp = Math.max(0, npc.hp - dmg);
    npc.hitFlashTimer = 0.12;
    const len = Math.hypot(dirX, dirY) || 1;
    npc.x += (dirX / len) * 5;
    npc.y += (dirY / len) * 5;
    if (isWarPointBlocked(npc.x, npc.y)) {
      npc.x -= (dirX / len) * 5;
      npc.y -= (dirY / len) * 5;
    }
    this.spawnFloatingText(npc.x, npc.y - 18, label ? `${label} ${dmg}` : `-${dmg}`, color);
    this.spawnBurst(npc.x, npc.y, npc.hp <= 0 ? 16 : 6, npc.tribe === 'red' ? '#f87171' : '#60a5fa', '#fef08a');
    sound.playEnemyHit(npc.hp <= 0);
    if (npc.hp <= 0) {
      npc.state = 'ko';
      npc.koTimer = 0.45;
      if (this.tribeState.tribeId && npc.tribe !== this.tribeState.tribeId) {
        this.warEnemiesDefeated += 1;
        this.stats.monstersDefeated += 1;
        this.advanceTribeMission('kill_monsters', 1);
      }
      this.hudDirty = true;
    }
  }

  private updateWarBattle(dt: number): void {
    const playerTribe = this.tribeState.tribeId;
    if (!playerTribe) return;

    // Update NPC AI: each NPC targets nearest opposing living NPC (or the player if enemy)
    for (let i = this.warNpcs.length - 1; i >= 0; i--) {
      const npc = this.warNpcs[i];
      if (npc.hitFlashTimer > 0) npc.hitFlashTimer = Math.max(0, npc.hitFlashTimer - dt);
      if (npc.windupTimer > 0) npc.windupTimer = Math.max(0, npc.windupTimer - dt);
      if (npc.attackCooldown > 0) npc.attackCooldown = Math.max(0, npc.attackCooldown - dt);

      if (npc.state === 'ko') {
        npc.koTimer -= dt;
        if (npc.koTimer <= 0) {
          this.warNpcs.splice(i, 1);
        }
        continue;
      }

      // Find nearest opposing target
      let targetX = this.px;
      let targetY = this.py;
      let targetNpc: WarNpc | null = null;
      let bestDist = npc.tribe !== playerTribe ? Math.hypot(this.px - npc.x, this.py - npc.y) : Infinity;

      for (const other of this.warNpcs) {
        if (other.id === npc.id || other.tribe === npc.tribe || other.state === 'ko' || other.hp <= 0) continue;
        const d = Math.hypot(other.x - npc.x, other.y - npc.y);
        if (d < bestDist) {
          bestDist = d;
          targetNpc = other;
          targetX = other.x;
          targetY = other.y;
        }
      }

      if (!Number.isFinite(bestDist)) continue;

      const dx = targetX - npc.x;
      const dy = targetY - npc.y;
      const dist = Math.max(0.01, Math.hypot(dx, dy));
      npc.facing = dx >= 0 ? 1 : -1;

      if (dist > npc.attackRange) {
        const stepX = (dx / dist) * npc.speed * dt;
        const stepY = (dy / dist) * npc.speed * dt;
        if (!isWarPointBlocked(npc.x + stepX, npc.y)) npc.x += stepX;
        if (!isWarPointBlocked(npc.x, npc.y + stepY)) npc.y += stepY;
        npc.walkPhase += dt * 2.2;
      } else if (npc.attackCooldown <= 0) {
        npc.attackCooldown = npc.role === 'archer' ? 1.7 : npc.role === 'brute' ? 1.35 : 1.05;
        npc.windupTimer = 0.25;

        if (npc.role === 'archer') {
          const speed = 225;
          this.warProjectiles.push({
            id: this.nextEntityId++,
            x: npc.x,
            y: npc.y - 4,
            vx: (dx / dist) * speed,
            vy: (dy / dist) * speed,
            damage: npc.damage,
            tribe: npc.tribe,
            life: 1.8,
            color: npc.tribe === 'red' ? '#fca5a5' : '#93c5fd',
          });
        } else if (targetNpc) {
          this.damageWarNpc(
            targetNpc,
            npc.damage,
            dx,
            dy,
            npc.tribe === playerTribe ? '#86efac' : '#fca5a5',
          );
        } else if (npc.tribe !== playerTribe) {
          this.damagePlayer(npc.damage, dx, dy);
        }
      }
    }

    // Update archer arrows
    for (let i = this.warProjectiles.length - 1; i >= 0; i--) {
      const p = this.warProjectiles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.life <= 0 || isWarPointBlocked(p.x, p.y)) {
        this.warProjectiles.splice(i, 1);
        continue;
      }
      let hit = false;
      // Check enemy player if arrow belongs to opposing tribe
      if (p.tribe !== playerTribe && Math.hypot(this.px - p.x, this.py - p.y) < 14) {
        this.damagePlayer(p.damage, p.vx, p.vy);
        hit = true;
      }
      if (!hit) {
        for (const npc of this.warNpcs) {
          if (npc.tribe === p.tribe || npc.state === 'ko' || npc.hp <= 0) continue;
          if (Math.hypot(npc.x - p.x, npc.y - p.y) < npc.radius + 5) {
            this.damageWarNpc(npc, p.damage, p.vx, p.vy, p.color);
            hit = true;
            break;
          }
        }
      }
      if (hit) {
        this.warProjectiles.splice(i, 1);
      }
    }

    // Victory check when all opposing NPCs are defeated
    const enemiesRemaining = this.warNpcs.filter(
      (n) => n.tribe !== playerTribe && n.state !== 'ko' && n.hp > 0,
    ).length;
    if (enemiesRemaining === 0 && !this.warResult) {
      this.finishWarBattle(true);
    }
  }

  private renderWarNpcs(ctx: CanvasRenderingContext2D): void {
    const playerTribe = this.tribeState.tribeId ?? 'red';
    for (const npc of this.warNpcs) {
      renderWarNpc(ctx, npc, npc.tribe === playerTribe, this.elapsed);
    }
    // Render archer projectiles
    for (const p of this.warProjectiles) {
      ctx.save();
      ctx.translate(Math.round(p.x), Math.round(p.y));
      ctx.rotate(Math.atan2(p.vy, p.vx));
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-6, -1, 10, 2);
      ctx.fillStyle = p.color;
      ctx.fillRect(3, -2, 4, 4);
      ctx.restore();
    }
  }

  private moveCircleWithCollisions(dx: number, dy: number): void {
    const r = this.pRadius;
    const tryMove = (nx: number, ny: number): boolean => {
      if (this.zone === 'war') {
        return (
          !isWarPointBlocked(nx - r, ny - r) &&
          !isWarPointBlocked(nx + r, ny - r) &&
          !isWarPointBlocked(nx - r, ny + r) &&
          !isWarPointBlocked(nx + r, ny + r)
        );
      }
      if (this.zone !== 'space') {
        const minTx = Math.floor((nx - r) / TILE_SIZE);
        const maxTx = Math.floor((nx + r) / TILE_SIZE);
        const minTy = Math.floor((ny - r) / TILE_SIZE);
        const maxTy = Math.floor((ny + r) / TILE_SIZE);
        for (let ty = minTy; ty <= maxTy; ty++) {
          for (let tx = minTx; tx <= maxTx; tx++) {
            if (this.isTileBlocked(tx, ty)) return false;
          }
        }
      }
      if (this.zone === 'cave' || this.zone === 'space') {
        for (const ore of this.ores) {
          const meta = this.spaceAsteroidMeta.get(ore.id);
          const colR = meta ? meta.radius * 0.72 : 11;
          if (Math.hypot(nx - ore.x, ny - ore.y) < r + colR) return false;
        }
      }
      return true;
    };

    if (tryMove(this.px + dx, this.py)) {
      this.px += dx;
    }
    if (tryMove(this.px, this.py + dy)) {
      this.py += dy;
    }
  }

  private moveEnemyWithCollisions(e: Enemy, dx: number, dy: number): void {
    const r = e.radius * 0.8;
    const tryMove = (nx: number, ny: number): boolean => {
      const minTx = Math.floor((nx - r) / TILE_SIZE);
      const maxTx = Math.floor((nx + r) / TILE_SIZE);
      const minTy = Math.floor((ny - r) / TILE_SIZE);
      const maxTy = Math.floor((ny + r) / TILE_SIZE);
      for (let ty = minTy; ty <= maxTy; ty++) {
        for (let tx = minTx; tx <= maxTx; tx++) {
          if (this.isTileBlocked(tx, ty)) return false;
        }
      }
      return true;
    };

    if (tryMove(e.x + dx, e.y)) {
      e.x += dx;
    } else {
      e.vx *= -0.4;
    }
    if (tryMove(e.x, e.y + dy)) {
      e.y += dy;
    } else {
      e.vy *= -0.4;
    }
  }

  // Pooled particle & floating text helpers
  private spawnBurst(x: number, y: number, count: number, colorA: string, colorB: string): void {
    for (let i = 0; i < count; i++) {
      const p = this.particles[this.particleCursor];
      this.particleCursor = (this.particleCursor + 1) % PARTICLE_POOL_SIZE;
      const ang = Math.random() * Math.PI * 2;
      const spd = 28 + Math.random() * 110;
      p.active = true;
      p.x = x;
      p.y = y;
      p.vx = Math.cos(ang) * spd;
      p.vy = Math.sin(ang) * spd - 20;
      p.size = 2 + Math.floor(Math.random() * 2);
      p.color = i % 2 === 0 ? colorA : colorB;
      p.maxLife = 0.25 + Math.random() * 0.28;
      p.life = p.maxLife;
      p.gravity = 190;
    }
  }

  private spawnEmber(x: number, y: number): void {
    const p = this.particles[this.particleCursor];
    this.particleCursor = (this.particleCursor + 1) % PARTICLE_POOL_SIZE;
    p.active = true;
    p.x = x;
    p.y = y;
    p.vx = (Math.random() - 0.5) * 14;
    p.vy = -22 - Math.random() * 22;
    p.size = 2;
    p.color = Math.random() < 0.5 ? '#f97316' : '#fde047';
    p.maxLife = 0.65 + Math.random() * 0.45;
    p.life = p.maxLife;
    p.gravity = -12;
  }

  private spawnFirefly(x: number, y: number): void {
    const p = this.particles[this.particleCursor];
    this.particleCursor = (this.particleCursor + 1) % PARTICLE_POOL_SIZE;
    p.active = true;
    p.x = x;
    p.y = y;
    p.vx = (Math.random() - 0.5) * 16;
    p.vy = -8 + (Math.random() - 0.5) * 12;
    p.size = 2;
    p.color = '#bef264';
    p.maxLife = 1.2 + Math.random() * 0.9;
    p.life = p.maxLife;
    p.gravity = 0;
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string): void {
    const ft = this.floatTexts[this.floatCursor];
    this.floatCursor = (this.floatCursor + 1) % FLOAT_TEXT_POOL_SIZE;
    ft.active = true;
    ft.x = x;
    ft.y = y;
    ft.vy = -28;
    ft.text = text;
    ft.color = color;
    ft.maxLife = 0.85;
    ft.life = ft.maxLife;
  }

  private updateParticles(dt: number): void {
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.gravity * dt;
    }
  }

  private updateFloatingTexts(dt: number): void {
    for (let i = 0; i < FLOAT_TEXT_POOL_SIZE; i++) {
      const ft = this.floatTexts[i];
      if (!ft.active) continue;
      ft.life -= dt;
      if (ft.life <= 0) {
        ft.active = false;
        continue;
      }
      ft.y += ft.vy * dt;
    }
  }

  private addTrauma(amount: number): void {
    if (!this.settings.screenShake) {
      this.trauma = 0;
      return;
    }
    this.trauma = Math.min(1, this.trauma + amount);
  }

  public showToast(text: string): void {
    this.toastText = text;
    this.toastTimer = 2.6;
    this.hudDirty = true;
  }

  private normalizeAngle(a: number): number {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  // Rendering
  private render(): void {
    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#0e0c12';
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    const shake = this.trauma * this.trauma * 7;
    const sx = (Math.random() * 2 - 1) * shake;
    const sy = (Math.random() * 2 - 1) * shake;

    ctx.save();
    const offsetX = Math.round(this.viewW / 2 - (this.camX + sx) * this.zoom);
    const offsetY = Math.round(this.viewH / 2 - (this.camY + sy) * this.zoom);
    ctx.translate(offsetX, offsetY);
    ctx.scale(this.zoom, this.zoom);

    if (this.zone === 'surface') {
      this.renderSurface(ctx);
    } else if (this.zone === 'house') {
      renderHouseInterior(ctx, this.elapsed, this.houseSleepTimer > 0, Boolean(this.settings.santaTheme));
      this.renderZoneFurniture(ctx, 'house');
    } else if (this.zone === 'space') {
      this.renderSpace(ctx);
    } else if (this.zone === 'spaceship') {
      this.renderSpaceship(ctx);
    } else if (this.zone === 'dungeon') {
      this.renderSecretDungeon(ctx);
    } else if (this.zone === 'war') {
      renderWarMap(ctx, this.tribeState.tribeId ?? 'red', this.elapsed);
      this.renderWarNpcs(ctx);
    } else {
      this.renderCave(ctx);
    }

    // Draw teammates in the same zone/depth
    this.renderCoopPeers(ctx);

    // Draw player (tucked into bed when napping, or rotating on the swing seat when riding!)
    if (this.swingState && this.zone === 'surface') {
      const pf = this.getActivePlacedFurniture().find((p) => p.instanceId === this.swingState?.instanceId);
      if (pf) {
        const eff = getEffectiveFurnitureSize('garden_swing', pf.rotation ?? 0);
        const baseW = getFurnitureDef('garden_swing').tileW * TILE_SIZE;
        const swingWorldX = pf.tx * TILE_SIZE + (eff.tileW * TILE_SIZE - baseW) * 0.5;
        const riderHasHead = Boolean(this.skinsState.equippedSkins.head);
        const riderHasArmor = Boolean(this.skinsState.equippedSkins.armor);
        const riderSprite = getPlayerSprite(0, this.armor.color, this.armor.accentColor, {
          hideHead: riderHasHead,
          hideBody: riderHasArmor,
        });
        drawActiveSwingRider(
          ctx,
          swingWorldX,
          pf.ty * TILE_SIZE,
          this.swingState.angle,
          riderSprite,
          this.swingState.omega,
          {
            drawBack: (c) => drawPlayerBackSkin(c, this.skinsState.equippedSkins, this.elapsed, false),
            drawFront: (c) => drawPlayerFrontSkins(c, this.skinsState.equippedSkins, this.elapsed, 0, false),
          },
        );
      }
    } else if (!(this.zone === 'house' && this.houseSleepTimer > 0)) {
      this.renderPlayer(ctx);
    }

    // Also render a teammate swinging on the host's garden swing!
    if (
      this.zone === 'surface' &&
      this.coopSwingRider &&
      this.coopSwingRider.peerId !== this.coopLocalId
    ) {
      const pf = this.getActivePlacedFurniture().find(
        (p) => p.instanceId === this.coopSwingRider?.instanceId,
      );
      if (pf) {
        const eff = getEffectiveFurnitureSize('garden_swing', pf.rotation ?? 0);
        const baseW = getFurnitureDef('garden_swing').tileW * TILE_SIZE;
        const swingWorldX = pf.tx * TILE_SIZE + (eff.tileW * TILE_SIZE - baseW) * 0.5;
        const remotePeer = this.remotePeers.get(this.coopSwingRider.peerId);
        const riderSprite = getPlayerSprite(
          0,
          remotePeer?.armorColor ?? '#38bdf8',
          remotePeer?.armorAccent ?? '#e0f2fe',
        );
        drawActiveSwingRider(
          ctx,
          swingWorldX,
          pf.ty * TILE_SIZE,
          this.coopSwingRider.angle,
          riderSprite,
          this.coopSwingRider.omega,
        );
        // Compact nameplate above the swinging teammate
        const pivotX = Math.round(swingWorldX + baseW * 0.5);
        const pivotY = Math.round(pf.ty * TILE_SIZE + 10);
        const ropeLen = 36;
        const seatX = pivotX + Math.sin(this.coopSwingRider.angle) * ropeLen;
        const seatY = pivotY + Math.cos(this.coopSwingRider.angle) * ropeLen;
        ctx.save();
        ctx.font = 'bold 6.5px Silkscreen, monospace';
        ctx.textAlign = 'center';
        const tag = this.coopSwingRider.peerName || remotePeer?.name || 'Ally';
        const tw = Math.max(28, ctx.measureText(tag).width + 6);
        ctx.fillStyle = 'rgba(10,12,20,0.82)';
        ctx.fillRect(seatX - tw / 2, seatY - 34, tw, 10);
        ctx.fillStyle = '#7dd3fc';
        ctx.fillText(tag, seatX, seatY - 26.5);
        ctx.restore();
      }
    }

    // Draw combat projectiles & FX across ALL zones (fixes invisible star fragments in caves
    // and invisible thrown daggers / blink trails / lightning arcs in Space, Spaceship & Sanctum!)
    this.renderCombatFx(ctx);

    // Draw live teammate forging popups & God Hit holy light beams
    this.renderCoopForgePopups(ctx);

    // Draw particles
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x - p.size / 2), Math.round(p.y - p.size / 2), p.size, p.size);
    }
    ctx.globalAlpha = 1;

    // Draw floating combat/loot numbers
    ctx.font = 'bold 8px Silkscreen, monospace';
    ctx.textAlign = 'center';
    for (let i = 0; i < FLOAT_TEXT_POOL_SIZE; i++) {
      const ft = this.floatTexts[i];
      if (!ft.active) continue;
      ctx.globalAlpha = Math.max(0, Math.min(1, (ft.life / ft.maxLife) * 1.4));
      ctx.fillStyle = '#120d10';
      ctx.fillText(ft.text, Math.round(ft.x) + 1, Math.round(ft.y) + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, Math.round(ft.x), Math.round(ft.y));
    }
    ctx.globalAlpha = 1;

    ctx.restore();

    // Lighting overlay for cave atmosphere
    if (this.zone === 'cave') {
      this.renderCaveLighting(ctx, offsetX, offsetY);
    }

    // Falling snow overlay when SANTA Christmas theme is active
    if (this.settings.santaTheme) {
      ctx.save();
      for (const fl of this.snowFlakes) {
        const fx = ((fl.x + this.elapsed * fl.drift) % 1) * this.viewW;
        const fy = ((fl.y + this.elapsed * fl.spd) % 1) * this.viewH;
        const sway = Math.sin(this.elapsed * 2 + fl.x * 18) * 10;
        ctx.fillStyle = fl.r >= 3 ? 'rgba(255,255,255,0.85)' : 'rgba(224,242,254,0.72)';
        ctx.fillRect(Math.round(fx + sway), Math.round(fy), fl.r, fl.r);
      }
      ctx.restore();
    }

    // Subtle critical HP red peripheral vignette
    if (this.phase === 'playing' && this.hp > 0 && this.hp <= this.maxHp * 0.3) {
      const pulse = 0.14 + Math.sin(this.elapsed * 6) * 0.06;
      const grad = ctx.createRadialGradient(
        this.viewW / 2,
        this.viewH / 2,
        this.viewH * 0.28,
        this.viewW / 2,
        this.viewH / 2,
        this.viewW * 0.65,
      );
      grad.addColorStop(0, 'rgba(185,28,28,0)');
      grad.addColorStop(1, `rgba(185,28,28,${pulse.toFixed(3)})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.viewW, this.viewH);
    }
  }

  private rebuildMapCache(): void {
    this.mapCacheDirty = false;
    const santa = Boolean(this.settings.santaTheme);
    if (this.zone === 'surface') {
      this.mapCacheCanvas.width = SURFACE_WIDTH * TILE_SIZE;
      this.mapCacheCanvas.height = SURFACE_HEIGHT * TILE_SIZE;
      const mctx = this.mapCacheCtx;
      mctx.imageSmoothingEnabled = false;

      // Ground tiles
      for (let y = 0; y < SURFACE_HEIGHT; y++) {
        for (let x = 0; x < SURFACE_WIDTH; x++) {
          const t = this.surfaceTiles[y * SURFACE_WIDTH + x];
          const px = x * TILE_SIZE;
          const py = y * TILE_SIZE;
          const checker = (x + y) % 2 === 0;

          if (t === 0) {
            mctx.fillStyle = santa
              ? checker ? '#e2eef8' : '#d5e6f4'
              : checker ? '#2f5e3b' : '#2b5636';
            mctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
            if ((x * 7 + y * 13) % 7 === 0) {
              mctx.fillStyle = santa ? '#f8fafc' : '#3d774b';
              mctx.fillRect(px + 6, py + 10, 4, 2);
              mctx.fillRect(px + 20, py + 22, 4, 2);
            }
          } else if (t === 1) {
            mctx.fillStyle = santa
              ? checker ? '#8fa3b5' : '#8094a8'
              : checker ? '#4e484c' : '#454044';
            mctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
            mctx.fillStyle = santa ? '#64748b' : '#332f33';
            mctx.fillRect(px, py + TILE_SIZE - 2, TILE_SIZE, 2);
            mctx.fillRect(px + TILE_SIZE - 2, py, 2, TILE_SIZE);
            mctx.fillStyle = santa ? '#f1f5f9' : '#5f595e';
            mctx.fillRect(px + 4, py + 4, 8, 6);
          } else if (t === 2) {
            mctx.fillStyle = santa
              ? checker ? '#cbd5e1' : '#b8c7d9'
              : checker ? '#75563c' : '#6b4d35';
            mctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
            mctx.fillStyle = santa ? '#f8fafc' : '#8b684a';
            mctx.fillRect(px + 7, py + 8, 6, 4);
            mctx.fillRect(px + 18, py + 19, 6, 4);
          } else if (t === 3) {
            mctx.fillStyle = santa ? '#1d4034' : '#1e3928';
            mctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
            mctx.fillStyle = santa ? '#f1f5f9' : '#284c35';
            mctx.fillRect(px + 4, py + 4, TILE_SIZE - 8, TILE_SIZE - 8);
          } else if (t === 4) {
            mctx.fillStyle = '#3b2c25';
            mctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
          } else if (t === 5) {
            mctx.fillStyle = '#3b2618';
            mctx.fillRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);
            mctx.fillStyle = '#523420';
            mctx.fillRect(px + 4, py + 4, TILE_SIZE - 8, TILE_SIZE - 8);
            mctx.fillStyle = santa ? '#e2e8f0' : '#4ade80';
            mctx.fillRect(px + 10, py + 10, 12, 10);
            mctx.fillStyle = santa ? '#ef4444' : '#16a34a';
            mctx.fillRect(px + 12, py + 12, 8, 6);
          }
        }
      }

      // Blacksmith's Cottage
      const cx = 5 * TILE_SIZE;
      const cy = 4 * TILE_SIZE;
      const cw = 8 * TILE_SIZE;
      const ch = 5 * TILE_SIZE;
      mctx.fillStyle = santa ? '#991b1b' : '#5b3025';
      mctx.fillRect(cx - 6, cy, cw + 12, 82);
      mctx.fillStyle = santa ? '#b91c1c' : '#733e2f';
      for (let rx = cx; rx < cx + cw; rx += 16) {
        mctx.fillRect(rx, cy + 10, 12, 62);
      }
      if (santa) {
        // Thick snow cap & festive string lights along eaves
        mctx.fillStyle = '#f8fafc';
        mctx.fillRect(cx - 8, cy - 2, cw + 16, 14);
        mctx.fillRect(cx - 6, cy + 72, cw + 12, 10);
        const lightCols = ['#ef4444', '#22c55e', '#facc15', '#38bdf8'];
        for (let lx = cx + 6; lx < cx + cw - 6; lx += 16) {
          mctx.fillStyle = lightCols[Math.floor(lx / 16) % lightCols.length];
          mctx.fillRect(lx, cy + 82, 6, 6);
        }
      }
      mctx.fillStyle = '#57534e';
      mctx.fillRect(cx + 28, cy - 14, 24, 34);
      // Wooden roof ladder leading up to the chimney (walkable access to Space Portal!)
      mctx.fillStyle = '#5c3a21';
      mctx.fillRect(cx + 31, cy + 20, 3, 134);
      mctx.fillRect(cx + 46, cy + 20, 3, 134);
      mctx.fillStyle = '#a16207';
      for (let ly = cy + 28; ly < cy + 150; ly += 14) {
        mctx.fillRect(cx + 31, ly, 18, 3);
      }
      if (santa) {
        mctx.fillStyle = '#f8fafc';
        mctx.fillRect(cx + 26, cy - 16, 28, 6);
      }
      mctx.fillStyle = '#c2a684';
      mctx.fillRect(cx, cy + 82, cw, ch - 82);
      mctx.fillStyle = '#4e3528';
      mctx.fillRect(cx, cy + 82, cw, 6);
      mctx.fillRect(cx, cy + 82, 8, ch - 82);
      mctx.fillRect(cx + cw - 8, cy + 82, 8, ch - 82);
      mctx.fillStyle = '#3e271d';
      mctx.fillRect(cx + 108, cy + 104, 34, 56);
      if (santa) {
        // Wreath on cottage door
        mctx.fillStyle = '#16a34a';
        mctx.fillRect(cx + 118, cy + 118, 14, 14);
        mctx.fillStyle = '#3e271d';
        mctx.fillRect(cx + 122, cy + 122, 6, 6);
        mctx.fillStyle = '#ef4444';
        mctx.fillRect(cx + 123, cy + 116, 4, 4);
      }
      mctx.fillStyle = '#fbbf24';
      mctx.fillRect(cx + 36, cy + 102, 32, 26);
      mctx.fillStyle = '#4e3528';
      mctx.fillRect(cx + 50, cy + 102, 4, 26);
      mctx.fillRect(cx + 36, cy + 113, 32, 4);

      // Flowers (tucked under snow dust in winter)
      if (!santa) {
        for (const fl of this.surfaceFlowers) {
          mctx.drawImage(getFlowerSprite(fl.v), fl.x * TILE_SIZE, fl.y * TILE_SIZE, 28, 28);
        }
      }

      // Anvil, Furnace, Race Table are rendered dynamically in renderSurface() so they can be moved!
      // Hearth bench removed per player request (returning home already heals to full).

      // Secret Cave Entrance Archway
      const cmx = CAVE_MOUTH_TILE.x * TILE_SIZE;
      const cmy = CAVE_MOUTH_TILE.y * TILE_SIZE;
      mctx.fillStyle = '#3f3f46';
      mctx.fillRect(cmx - 12, cmy - 20, 56, 52);
      mctx.fillStyle = '#52525b';
      mctx.fillRect(cmx - 8, cmy - 16, 48, 44);
      mctx.fillStyle = santa ? '#f8fafc' : '#365314';
      mctx.fillRect(cmx - 12, cmy - 20, 56, 8);
      mctx.fillRect(cmx - 8, cmy - 12, 8, 12);
      mctx.fillRect(cmx + 32, cmy - 12, 10, 14);
      mctx.fillStyle = '#09070d';
      mctx.fillRect(cmx + 2, cmy - 2, 28, 34);
      mctx.fillStyle = '#fbbf24';
      mctx.fillRect(cmx - 10, cmy + 6, 6, 8);

      // Garden Trees (Decorated Christmas Pines in SANTA theme!)
      for (const tr of this.surfaceTrees) {
        const tx = tr.x * TILE_SIZE;
        const ty = tr.y * TILE_SIZE;
        mctx.fillStyle = '#5c3a21';
        mctx.fillRect(tx + 12, ty + 16, 8, 16);
        if (santa) {
          mctx.fillStyle = '#14532d';
          mctx.fillRect(tx + 2, ty + 6, 28, 12);
          mctx.fillStyle = '#166534';
          mctx.fillRect(tx + 6, ty - 2, 20, 10);
          mctx.fillStyle = '#15803d';
          mctx.fillRect(tx + 10, ty - 10, 12, 10);
          // Snow drifts on boughs
          mctx.fillStyle = '#f8fafc';
          mctx.fillRect(tx + 3, ty + 6, 8, 3);
          mctx.fillRect(tx + 19, ty + 6, 8, 3);
          mctx.fillRect(tx + 8, ty - 2, 6, 3);
          // Ornaments & golden star topper
          mctx.fillStyle = '#ef4444';
          mctx.fillRect(tx + 8, ty + 11, 4, 4);
          mctx.fillStyle = '#38bdf8';
          mctx.fillRect(tx + 20, ty + 10, 4, 4);
          mctx.fillStyle = '#e879f9';
          mctx.fillRect(tx + 14, ty + 2, 4, 4);
          mctx.fillStyle = '#facc15';
          mctx.fillRect(tx + 13, ty - 14, 6, 6);
        } else {
          mctx.fillStyle = '#166534';
          mctx.fillRect(tx + 2, ty - 4, 28, 22);
          mctx.fillStyle = '#22c55e';
          mctx.fillRect(tx + 6, ty - 8, 20, 14);
          mctx.fillStyle = '#ef4444';
          mctx.fillRect(tx + 10, ty + 2, 4, 4);
          mctx.fillRect(tx + 20, ty + 6, 4, 4);
        }
      }

      // Static cave label (Anvil/Furnace/Race Table labels are rendered dynamically!)
      mctx.font = 'bold 7px Silkscreen, monospace';
      mctx.textAlign = 'center';
      mctx.fillStyle = santa ? '#1e3a8a' : '#bae6fd';
      mctx.fillText('SECRET CAVE', CAVE_MOUTH_TILE.x * TILE_SIZE + 16, CAVE_MOUTH_TILE.y * TILE_SIZE - 24);
    } else if (this.caveGrid) {
      const { width, height, tiles } = this.caveGrid;
      this.mapCacheCanvas.width = width * TILE_SIZE;
      this.mapCacheCanvas.height = height * TILE_SIZE;
      const mctx = this.mapCacheCtx;
      mctx.imageSmoothingEnabled = false;
      const biome = getBiomeForDepth(this.depth);

      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const t = tiles[y * width + x];
          const px = x * TILE_SIZE;
          const py = y * TILE_SIZE;
          const checker = (x + y) % 2 === 0;

          if (t === 1) {
            mctx.fillStyle = santa ? '#334155' : biome.wallTop;
            mctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
            if ((x * 13 + y * 7) % 5 === 0) {
              mctx.fillStyle = santa ? '#475569' : biome.wallSide;
              mctx.fillRect(px + 6, py + 6, 5, 4);
              mctx.fillRect(px + 18, py + 18, 4, 3);
            }
            if (y + 1 < height && tiles[(y + 1) * width + x] !== 1) {
              mctx.fillStyle = santa ? '#64748b' : biome.wallSide;
              mctx.fillRect(px, py + TILE_SIZE - 10, TILE_SIZE, 10);
              if (santa) {
                // Snowy cave ledge cap
                mctx.fillStyle = '#f1f5f9';
                mctx.fillRect(px, py + TILE_SIZE - 11, TILE_SIZE, 4);
              }
            }
          } else {
            mctx.fillStyle = santa
              ? checker ? '#cbd5e1' : '#bccad9'
              : checker ? biome.floorPrimary : biome.floorSecondary;
            mctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
            if ((x * 11 + y * 5) % 17 === 0) {
              mctx.fillStyle = santa ? '#f8fafc' : biome.wallSide;
              mctx.fillRect(px + 12, py + 14, 5, 3);
            }
            if (t === 2) {
              mctx.drawImage(getExitLadderSprite(), px, py, TILE_SIZE, TILE_SIZE);
            } else if (t === 3) {
              mctx.drawImage(getStairsDownSprite(), px, py, TILE_SIZE, TILE_SIZE);
            }
          }
        }
      }
    }
  }

  private renderZoneFurniture(ctx: CanvasRenderingContext2D, zone: FurnitureZone): void {
    const activePlaced = this.getActivePlacedFurniture();
    // Draw walkable carpets & pools underneath solid furniture/statues/pedestals
    const zoneItems = activePlaced.filter((pf) => (pf.zone ?? 'surface') === zone);
    zoneItems.sort((a, b) => {
      const aWalk = a.id === 'woven_carpet' ? 0 : a.id === 'garden_pool' ? 1 : 2;
      const bWalk = b.id === 'woven_carpet' ? 0 : b.id === 'garden_pool' ? 1 : 2;
      if (aWalk !== bWalk) return aWalk - bWalk;
      return a.ty - b.ty;
    });

    const nearEdit =
      this.editFurnitureMode && !this.isCoopGuest()
        ? this.findNearestPlacedFurnitureInZone(zone)
        : null;

    for (const pf of zoneItems) {
      if (this.movingFurnitureId === pf.instanceId) continue;
      const isSwingActive =
        pf.id === 'garden_swing' &&
        (this.swingState?.instanceId === pf.instanceId ||
          this.coopSwingRider?.instanceId === pf.instanceId);
      const isActive =
        pf.id === 'garden_swing'
          ? isSwingActive
          : this.activeFurnitureInstanceId === pf.instanceId && this.activeFurnitureTimer > 0;
      const poolConnections =
        pf.id === 'garden_pool' ? getPoolConnections(pf, activePlaced) : undefined;
      const roasters =
        pf.id === 'cozy_campfire' ? this.getCampfireRoasterVisuals(pf.instanceId) : undefined;

      drawGardenFurniture(
        ctx,
        pf.id,
        pf.tx * TILE_SIZE,
        pf.ty * TILE_SIZE,
        this.elapsed,
        isActive,
        1,
        {
          rotation: pf.rotation ?? 0,
          poolConnections,
          displayGear: pf.displayGear,
          roasters,
          highlight: nearEdit?.instanceId === pf.instanceId,
        },
      );
      if (pf.id === 'garden_pool' && this.poolRipples.length > 0) {
        const waterRect = getPoolWaterRect(
          pf.tx,
          pf.ty,
          TILE_SIZE,
          pf.rotation ?? 0,
          poolConnections,
        );
        drawPoolRipplesClipped(ctx, waterRect, this.poolRipples);
      }
    }

    // Live ghost preview when placing or moving furniture in this zone
    if (this.placingFurnitureId && this.zone === zone) {
      const target = this.getCurrentPlacementTile(this.placingFurnitureId);
      if (target) {
        const { tx, ty } = target;
        const eff = getEffectiveFurnitureSize(this.placingFurnitureId, this.placingRotation);
        const isBlocked =
          zone === 'house'
            ? (x: number, y: number) => this.isHouseTileBlockedForFurniture(x, y)
            : (x: number, y: number) => this.isSurfaceTileBlockedForFurniture(x, y);
        const valid = canPlaceFurnitureAt(
          this.placingFurnitureId,
          tx,
          ty,
          this.placedFurniture,
          isBlocked,
          {
            zone,
            rotation: this.placingRotation,
            ignoreInstanceId: this.movingFurnitureId ?? undefined,
          },
        );
        ctx.save();
        ctx.fillStyle = valid ? 'rgba(74, 222, 128, 0.28)' : 'rgba(248, 113, 113, 0.34)';
        ctx.strokeStyle = valid ? '#4ade80' : '#f87171';
        ctx.lineWidth = 2;
        ctx.fillRect(tx * TILE_SIZE, ty * TILE_SIZE, eff.tileW * TILE_SIZE, eff.tileH * TILE_SIZE);
        ctx.strokeRect(tx * TILE_SIZE, ty * TILE_SIZE, eff.tileW * TILE_SIZE, eff.tileH * TILE_SIZE);
        ctx.restore();
        drawGardenFurniture(
          ctx,
          this.placingFurnitureId,
          tx * TILE_SIZE,
          ty * TILE_SIZE,
          this.elapsed,
          false,
          0.72,
          {
            rotation: this.placingRotation,
            displayGear: this.movingFurnitureBackup?.displayGear,
          },
        );
      }
    }
  }

  private renderSurface(ctx: CanvasRenderingContext2D): void {
    if (this.mapCacheDirty) {
      this.rebuildMapCache();
    }
    ctx.drawImage(this.mapCacheCanvas, 0, 0);

    // Subtle welcome mat & label outside Cottage Door so players know they can enter
    ctx.fillStyle = '#92400e';
    ctx.fillRect(COTTAGE_DOOR_POS.x - 14, COTTAGE_DOOR_POS.y, 28, 8);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(COTTAGE_DOOR_POS.x - 10, COTTAGE_DOOR_POS.y + 2, 20, 4);
    ctx.font = 'bold 6px Silkscreen, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fef3c7';
    ctx.fillText('HOME', COTTAGE_DOOR_POS.x, COTTAGE_DOOR_POS.y - 58);

    // Placed garden furniture (connected pools, pedestals, statues, swing, campfire, benches, carpets...)
    this.renderZoneFurniture(ctx, 'surface');

    // Swirling Chimney Space Portal when holding a Cosmic/Celestial weapon AND after defeating the Depth 30 Duck Boss!
    if (canOpenSpacePortal(this.weapon, this.defeatedBossDepths)) {
      const px = CHIMNEY_WORLD_POS.x;
      const py = CHIMNEY_WORLD_POS.y;
      const pulse = 1 + Math.sin(this.elapsed * 5.2) * 0.1;
      ctx.save();
      ctx.translate(px, py);
      const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, 30 * pulse);
      grad.addColorStop(0, 'rgba(224, 242, 254, 0.95)');
      grad.addColorStop(0.35, 'rgba(56, 189, 248, 0.78)');
      grad.addColorStop(0.7, 'rgba(168, 85, 247, 0.55)');
      grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, 30 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#67e8f9';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 18 * pulse, this.elapsed * 4, this.elapsed * 4 + Math.PI * 1.4);
      ctx.stroke();
      ctx.strokeStyle = '#e879f9';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, 13 * pulse, -this.elapsed * 5, -this.elapsed * 5 + Math.PI * 1.3);
      ctx.stroke();
      ctx.restore();
    }

    const stations = this.getActiveStationPositions();
    const santa = Boolean(this.settings.santaTheme);

    // Dynamic Moveable Anvil
    const anx = stations.anvil.tx * TILE_SIZE;
    const any = stations.anvil.ty * TILE_SIZE;
    ctx.drawImage(getAnvilSprite(), anx, any, TILE_SIZE, TILE_SIZE);
    ctx.font = 'bold 7px Silkscreen, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = santa ? '#0f172a' : '#fef3c7';
    ctx.fillText('ANVIL', anx + 16, any - 2);

    // Dynamic Moveable Animated Forge Furnace
    const fnx = stations.furnace.tx * TILE_SIZE;
    const fny = stations.furnace.ty * TILE_SIZE;
    const furnaceFrame: 0 | 1 = Math.floor(this.elapsed * 6) % 2 === 0 ? 0 : 1;
    ctx.drawImage(getFurnaceSprite(furnaceFrame), fnx, fny, TILE_SIZE, TILE_SIZE);
    ctx.fillStyle = 'rgba(249, 115, 22, 0.22)';
    ctx.beginPath();
    ctx.arc(fnx + 16, fny + 18, 36 + Math.sin(this.elapsed * 8) * 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = santa ? '#dc2626' : '#fdba74';
    ctx.fillText('FURNACE', fnx + 16, fny - 2);

    // Dynamic Moveable Glowing Race Altar Shrine
    const rax = stations.raceAltar.tx * TILE_SIZE;
    const ray = stations.raceAltar.ty * TILE_SIZE;
    const rPulse = 0.8 + Math.sin(this.elapsed * 4.5) * 0.2;
    const rGlow = ctx.createRadialGradient(rax + 16, ray + 14, 2, rax + 16, ray + 14, 28 * rPulse);
    rGlow.addColorStop(0, 'rgba(244, 63, 94, 0.45)');
    rGlow.addColorStop(0.55, 'rgba(192, 132, 252, 0.26)');
    rGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rGlow;
    ctx.beginPath();
    ctx.arc(rax + 16, ray + 14, 28 * rPulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e1b2e';
    ctx.fillRect(rax + 5, ray + 14, 22, 14);
    ctx.fillStyle = '#6d28d9';
    ctx.fillRect(rax + 7, ray + 16, 18, 10);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(rax + 4, ray + 12, 24, 3);
    const bob = Math.sin(this.elapsed * 5) * 2.5;
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.moveTo(rax + 16, ray + 1 + bob);
    ctx.lineTo(rax + 21, ray + 7 + bob);
    ctx.lineTo(rax + 16, ray + 12 + bob);
    ctx.lineTo(rax + 11, ray + 7 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(rax + 14, ray + 4 + bob, 3, 3);
    ctx.font = 'bold 6px Silkscreen, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fecdd3';
    ctx.fillText('RACES', rax + 16, ray - 2);

    // Ghost outline when moving a station (Anvil / Furnace / Race Table)
    if (this.movingStationKind) {
      const target = this.getCurrentStationPlacementTile();
      const valid = this.canMoveStationTo(this.movingStationKind, target.tx, target.ty);
      ctx.save();
      ctx.fillStyle = valid ? 'rgba(56, 189, 248, 0.3)' : 'rgba(248, 113, 113, 0.35)';
      ctx.strokeStyle = valid ? '#38bdf8' : '#f87171';
      ctx.lineWidth = 2;
      ctx.fillRect(target.tx * TILE_SIZE, target.ty * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      ctx.strokeRect(target.tx * TILE_SIZE, target.ty * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      ctx.restore();
    }

    // Depth Signpost near Cave
    ctx.fillStyle = '#5c3a21';
    ctx.fillRect(SIGNPOST_TILE.x * TILE_SIZE + 13, SIGNPOST_TILE.y * TILE_SIZE + 12, 6, 18);
    ctx.fillStyle = '#92613a';
    ctx.fillRect(SIGNPOST_TILE.x * TILE_SIZE + 4, SIGNPOST_TILE.y * TILE_SIZE + 4, 24, 12);
    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 7px Silkscreen, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`D${this.entryDepth}`, SIGNPOST_TILE.x * TILE_SIZE + 16, SIGNPOST_TILE.y * TILE_SIZE + 13);

    // Crashed Cosmic Meteor Gear stabbed into courtyard ground
    for (const drop of this.landedCosmicPickups) {
      const pulse = 0.8 + Math.sin(this.elapsed * 5 + drop.id) * 0.2;
      ctx.save();
      ctx.translate(Math.round(drop.x), Math.round(drop.y));

      // Impact crater & cosmic scorch glow
      ctx.fillStyle = 'rgba(88, 28, 135, 0.55)';
      ctx.beginPath();
      ctx.ellipse(0, 5, 16, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(56, 189, 248, ${(0.7 * pulse).toFixed(2)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 5, 14, 6.5, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Stabbed Cosmic weapon / pickaxe / armor tilted in the soil
      ctx.save();
      ctx.rotate(-0.32);
      if (drop.item.category === 'weapon') {
        ctx.fillStyle = drop.item.color;
        ctx.fillRect(-2, -16, 4, 18);
        ctx.fillStyle = '#c084fc';
        ctx.fillRect(-1, -15, 2, 16);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(-6, -15, 12, 3);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(-2, -21, 4, 6);
      } else if (drop.item.category === 'pickaxe') {
        ctx.fillStyle = '#78350f';
        ctx.fillRect(-1.5, -18, 3, 20);
        ctx.fillStyle = drop.item.color;
        ctx.fillRect(-10, -14, 20, 4);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(-11, -13, 4, 4);
        ctx.fillRect(7, -13, 4, 4);
      } else {
        ctx.fillStyle = drop.item.color;
        ctx.fillRect(-9, -12, 18, 15);
        ctx.fillStyle = '#c084fc';
        ctx.fillRect(-6, -9, 12, 4);
      }
      ctx.restore();

      // Orbiting star sparkles & label
      for (let s = 0; s < 3; s++) {
        const ang = this.elapsed * 2.6 + s * ((Math.PI * 2) / 3);
        const sx = Math.cos(ang) * 14;
        const sy = Math.sin(ang) * 7 - 6;
        ctx.fillStyle = s % 2 === 0 ? '#e879f9' : '#7dd3fc';
        ctx.fillRect(sx - 1.5, sy - 1.5, 3, 3);
      }
      ctx.font = 'bold 6px Silkscreen, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#e879f9';
      ctx.fillText('COSMIC METEOR!', 0, -24);
      ctx.restore();
    }

    // Wooden Garden Fence (where quirky neighbors peek over!)
    const fenceX = 15 * TILE_SIZE;
    const fenceY = 7 * TILE_SIZE + 8;
    const fenceW = 7 * TILE_SIZE;
    const fenceRailCol = santa ? '#92613a' : '#7c4d2b';
    const fencePostCol = santa ? '#6b4226' : '#5c3a21';
    // Render peeking neighbor right behind the fence rail!
    if (this.activeNeighbor) {
      const n = this.activeNeighbor;
      const spot = this.getNeighborSpot();
      const bob = Math.sin(this.elapsed * 3.8) * 1.6;
      const nx = Math.round(spot.x);
      const ny = Math.round(spot.y + bob);
      ctx.save();
      ctx.translate(nx, ny);
      // Shoulders / shirt peeking up
      ctx.fillStyle = '#18181b';
      ctx.fillRect(-10, -2, 20, 12);
      ctx.fillStyle = n.shirtColor;
      ctx.fillRect(-8, 0, 16, 10);
      // Head
      ctx.fillStyle = '#18181b';
      ctx.fillRect(-8, -16, 16, 16);
      ctx.fillStyle = n.skinColor;
      ctx.fillRect(-6, -14, 12, 12);
      // Eyes looking toward player
      const lookX = Math.max(-1, Math.min(1, Math.round((this.px - spot.x) / 60)));
      ctx.fillStyle = '#18181b';
      ctx.fillRect(-4 + lookX, -9, 2, 3);
      ctx.fillRect(2 + lookX, -9, 2, 3);
      // Eyebrows / grin
      ctx.fillRect(-2, -4, 4, 1.5);
      // Hat (or Santa hat in SANTA mode!)
      if (santa) {
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(-7, -21, 14, 6);
        ctx.fillRect(-4, -24, 8, 4);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(-8, -16, 16, 3);
        ctx.fillRect(3, -24, 4, 4);
      } else {
        ctx.fillStyle = '#18181b';
        ctx.fillRect(-9, -18, 18, 5);
        ctx.fillStyle = n.hatColor;
        ctx.fillRect(-8, -17, 16, 4);
        ctx.fillRect(-5, -22, 10, 6);
      }
      // Bobbing speech bubble indicator
      const bubbleY = -36 + Math.sin(this.elapsed * 5.2) * 2;
      ctx.fillStyle = '#fef3c7';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.5;
      ctx.fillRect(-10, bubbleY - 8, 20, 13);
      ctx.strokeRect(-10, bubbleY - 8, 20, 13);
      ctx.fillRect(-2, bubbleY + 5, 4, 3);
      ctx.fillStyle = '#b45309';
      ctx.font = 'bold 9px Silkscreen, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('!', 0, bubbleY + 2);
      ctx.restore();
    }

    // Fence posts & horizontal rails in front of peeking neighbor
    ctx.fillStyle = fenceRailCol;
    ctx.fillRect(fenceX, fenceY + 6, fenceW, 4);
    ctx.fillRect(fenceX, fenceY + 14, fenceW, 4);
    for (let px = fenceX; px <= fenceX + fenceW; px += 24) {
      ctx.fillStyle = '#1c120d';
      ctx.fillRect(px - 4, fenceY - 2, 8, 24);
      ctx.fillStyle = fencePostCol;
      ctx.fillRect(px - 3, fenceY - 1, 6, 22);
      if (santa) {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(px - 4, fenceY - 3, 8, 3);
      }
    }
    if (this.activeNeighbor) {
      const spot = this.getNeighborSpot();
      // Cute gripping hands resting on top of the fence rail!
      ctx.fillStyle = '#18181b';
      ctx.fillRect(spot.x - 12, fenceY + 3, 6, 6);
      ctx.fillRect(spot.x + 6, fenceY + 3, 6, 6);
      ctx.fillStyle = this.activeNeighbor.skinColor;
      ctx.fillRect(spot.x - 11, fenceY + 4, 4, 4);
      ctx.fillRect(spot.x + 7, fenceY + 4, 4, 4);
    }
  }

  private renderSpaceBackdrop(ctx: CanvasRenderingContext2D): void {
    this.initSpaceStars();
    const halfW = this.viewW / (2 * this.zoom) + 60;
    const halfH = this.viewH / (2 * this.zoom) + 60;
    ctx.fillStyle = '#04030e';
    ctx.fillRect(this.camX - halfW, this.camY - halfH, halfW * 2, halfH * 2);

    // Soft parallax nebula wash
    const neb = ctx.createRadialGradient(
      this.camX - Math.sin(this.elapsed * 0.08) * 60,
      this.camY - 40,
      40,
      this.camX,
      this.camY,
      Math.max(halfW, halfH) * 1.05,
    );
    neb.addColorStop(0, 'rgba(88, 28, 135, 0.28)');
    neb.addColorStop(0.5, 'rgba(14, 116, 144, 0.14)');
    neb.addColorStop(1, 'rgba(4, 3, 14, 0)');
    ctx.fillStyle = neb;
    ctx.fillRect(this.camX - halfW, this.camY - halfH, halfW * 2, halfH * 2);

    // Parallax stars tiling smoothly across infinite space
    const spanW = halfW * 2;
    const spanH = halfH * 2;
    for (const st of this.spaceStarSeeds) {
      const px = this.camX - halfW + ((((st.x * 1600 - this.camX * 0.18) % spanW) + spanW) % spanW);
      const py = this.camY - halfH + ((((st.y * 1200 - this.camY * 0.18) % spanH) + spanH) % spanH);
      ctx.globalAlpha = 0.45 + Math.sin(this.elapsed * 2.5 + st.p) * 0.35;
      ctx.fillStyle = st.c;
      ctx.fillRect(Math.round(px), Math.round(py), st.s, st.s);
    }
    ctx.globalAlpha = 1;
  }

  private renderSpaceEntities(ctx: CanvasRenderingContext2D): void {
    // Pickups
    for (const p of this.pickups) {
      const bob = Math.sin(this.elapsed * 5 + p.id) * 2;
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 6, 7, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      if (p.kind === 'gem' && p.gemType) {
        const gd = GEMS[p.gemType];
        ctx.fillStyle = gd.color;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - p.z - 6 + bob);
        ctx.lineTo(p.x + 6, p.y - p.z + bob);
        ctx.lineTo(p.x, p.y - p.z + 6 + bob);
        ctx.lineTo(p.x - 6, p.y - p.z + bob);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = gd.highlight;
        ctx.fillRect(p.x - 2, p.y - p.z - 3 + bob, 3, 3);
      } else if (p.kind === 'essence') {
        ctx.fillStyle = '#c084fc';
        ctx.beginPath();
        ctx.arc(p.x, p.y - p.z + bob, 5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const def = ORES[p.oreId];
        ctx.fillStyle = def.color;
        ctx.fillRect(p.x - 5, p.y - p.z - 5 + bob, 10, 10);
        ctx.fillStyle = def.highlight;
        ctx.fillRect(p.x - 3, p.y - p.z - 3 + bob, 4, 4);
      }
    }

    // Space alien monsters & Nebula Warden
    for (const e of this.enemies) {
      const frame: 0 | 1 = Math.floor(this.elapsed * 5 + e.id) % 2 === 0 ? 0 : 1;
      const sprite = getEnemySprite(e.kind, frame);
      const size = e.isBoss ? 52 : 30;
      ctx.save();
      ctx.translate(Math.round(e.x), Math.round(e.y));
      if (e.state === 'ko') {
        ctx.globalAlpha = Math.max(0, e.koTimer / 0.3);
        ctx.rotate((1 - e.koTimer / 0.3) * 1.2 * e.facing);
      }
      if (e.isBoss && e.state !== 'ko') {
        const pulse = 1 + Math.sin(this.elapsed * 6) * 0.08;
        ctx.strokeStyle = 'rgba(103,232,249,0.75)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 26 * pulse, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.scale(e.facing, 1);
      ctx.drawImage(sprite, -size / 2, -size / 2, size, size);
      if (e.hitFlashTimer > 0) {
        ctx.fillStyle = 'rgba(255,255,255,0.7)';
        ctx.fillRect(-size / 2 + 2, -size / 2 + 2, size - 4, size - 4);
      }
      if (this.settings.santaTheme) {
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.moveTo(-7, -size / 2 + 4);
        ctx.lineTo(7, -size / 2 + 4);
        ctx.lineTo(2, -size / 2 - 6);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(-8, -size / 2 + 2, 16, 3);
      }
      ctx.restore();
      if (e.state !== 'ko' && (e.hp < e.maxHp || e.isBoss)) {
        const w = e.isBoss ? 44 : 24;
        ctx.fillStyle = '#09090b';
        ctx.fillRect(e.x - w / 2, e.y - size / 2 - 6, w, 4);
        ctx.fillStyle = e.isBoss ? '#67e8f9' : '#f43f5e';
        ctx.fillRect(e.x - w / 2 + 1, e.y - size / 2 - 5, Math.max(0, (w - 2) * (e.hp / e.maxHp)), 2);
      }
    }

    // Enemy projectiles
    for (const pr of this.projectiles) {
      ctx.fillStyle = pr.color;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private renderCombatFx(ctx: CanvasRenderingContext2D): void {
    // Chain Lightning Arcs from Topaz weapons (visible in ALL zones)
    for (const arc of this.lightningArcs) {
      const alpha = Math.max(0, Math.min(1, arc.life / arc.maxLife));
      const midX = (arc.x1 + arc.x2) / 2 + (Math.random() - 0.5) * 14;
      const midY = (arc.y1 + arc.y2) / 2 + (Math.random() - 0.5) * 14;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(arc.x1, arc.y1);
      ctx.lineTo(midX, midY);
      ctx.lineTo(arc.x2, arc.y2);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    }

    // Katana / Master Blink Slash afterimage line (visible in ALL zones)
    for (const fx of this.blinkSlashFx) {
      const alpha = Math.max(0, fx.life / fx.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 4 * alpha + 1;
      ctx.beginPath();
      ctx.moveTo(fx.x1, fx.y1);
      ctx.lineTo(fx.x2, fx.y2);
      ctx.stroke();
      ctx.restore();
    }

    // Thrown Boomerang Daggers (visible in ALL zones!)
    for (const dg of this.boomerangDaggers) {
      ctx.save();
      ctx.translate(Math.round(dg.x), Math.round(dg.y));
      ctx.rotate(dg.rotation);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-9, -3, 18, 6);
      ctx.fillStyle = dg.isCosmic ? '#e879f9' : dg.color;
      ctx.fillRect(-6, -2, 12, 4);
      ctx.fillStyle = dg.accentColor;
      ctx.fillRect(4, -1.5, 5, 3);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-8, -1.5, 4, 3);
      ctx.restore();
    }

    // Amethyst / Beta Amethyst exploded star fragments (visible in ALL zones!)
    for (const sh of this.amethystShrapnels) {
      ctx.save();
      ctx.translate(sh.x, sh.y);
      ctx.rotate(Math.atan2(sh.vy, sh.vx));
      if (sh.glowing) {
        ctx.shadowColor = '#fde047';
        ctx.shadowBlur = 10;
      }
      ctx.fillStyle = '#0f0720';
      ctx.beginPath();
      ctx.moveTo(7.5, 0);
      ctx.lineTo(-5, -4);
      ctx.lineTo(-2.5, 0);
      ctx.lineTo(-5, 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = sh.color;
      ctx.beginPath();
      ctx.moveTo(6.5, 0);
      ctx.lineTo(-4, -3.2);
      ctx.lineTo(-2, 0);
      ctx.lineTo(-4, 3.2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  private renderSpace(ctx: CanvasRenderingContext2D): void {
    this.renderSpaceBackdrop(ctx);

    // Return Earth portal beacon at (0,0)
    const pPulse = 1 + Math.sin(this.elapsed * 4.5) * 0.08;
    const beacon = ctx.createRadialGradient(0, 0, 4, 0, 0, 44 * pPulse);
    beacon.addColorStop(0, 'rgba(186, 230, 253, 0.95)');
    beacon.addColorStop(0.45, 'rgba(56, 189, 248, 0.55)');
    beacon.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = beacon;
    ctx.beginPath();
    ctx.arc(0, 0, 44 * pPulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#67e8f9';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 26 * pPulse, this.elapsed * 2, this.elapsed * 2 + Math.PI * 1.5);
    ctx.stroke();

    // Alien Spaceships floating as enterable mini-dungeon docks
    for (const s of this.spaceShips) {
      const done = this.spaceClearedShipKeys.has(s.key);
      ctx.save();
      ctx.translate(s.x, s.y + Math.sin(this.elapsed * 2 + s.seed) * 4);
      // Tractor beam
      const beam = ctx.createLinearGradient(0, 8, 0, 48);
      beam.addColorStop(0, done ? 'rgba(74,222,128,0.22)' : 'rgba(56,189,248,0.34)');
      beam.addColorStop(1, 'rgba(56,189,248,0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(-18, 12);
      ctx.lineTo(18, 12);
      ctx.lineTo(30, 48);
      ctx.lineTo(-30, 48);
      ctx.closePath();
      ctx.fill();
      // Saucer dome & hull
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.ellipse(0, 2, 46, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = done ? '#334155' : '#475569';
      ctx.beginPath();
      ctx.ellipse(0, 0, 42, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = done ? '#4ade80' : '#22d3ee';
      ctx.beginPath();
      ctx.ellipse(0, -10, 20, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.fillRect(-10, -15, 8, 3);
      for (let i = -3; i <= 3; i++) {
        ctx.fillStyle = (Math.floor(this.elapsed * 6) + i) % 2 === 0 ? '#fde047' : '#e879f9';
        ctx.fillRect(i * 11 - 2, 6, 4, 3);
      }
      ctx.restore();
    }

    // Floating Celestial thrown-out gear relics
    for (const rel of this.spaceRelics) {
      const bob = Math.sin(this.elapsed * 4) * 4;
      ctx.save();
      ctx.translate(rel.x, rel.y + bob);
      const rg = ctx.createRadialGradient(0, 0, 2, 0, 0, 30);
      rg.addColorStop(0, 'rgba(254, 249, 195, 0.9)');
      rg.addColorStop(0.5, 'rgba(103, 232, 249, 0.55)');
      rg.addColorStop(1, 'rgba(168, 85, 247, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(0, 0, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = rel.item.color;
      ctx.fillRect(-5, -14, 10, 24);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-2, -12, 4, 18);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(-9, 2, 18, 4);
      ctx.restore();
    }

    // Floating Asteroids (minable for normal, Space Variant, and Space-Exclusive ores!)
    for (const ore of this.ores) {
      const meta = this.spaceAsteroidMeta.get(ore.id);
      const r = meta?.radius ?? 20;
      const def = meta ? ORES[meta.oreId] : ORES.iron;
      const shake = ore.shakeTimer > 0 ? Math.sin(this.elapsed * 80) * 2.5 : 0;
      ctx.save();
      ctx.translate(ore.x + shake, ore.y);
      ctx.fillStyle = meta?.exclusive ? '#1e1b4b' : meta?.variant ? '#312e81' : '#334155';
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + (meta?.seed ?? 0);
        const rr = r * (0.86 + ((i * 7 + (meta?.seed ?? 0)) % 5) * 0.05);
        if (i === 0) ctx.moveTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
        else ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = meta?.exclusive ? '#67e8f9' : meta?.variant ? '#c084fc' : '#64748b';
      ctx.lineWidth = meta?.exclusive ? 2.2 : 1.5;
      ctx.stroke();

      // Glowing ore crystal vein specks inside the asteroid
      ctx.fillStyle = ore.hitFlashTimer > 0 ? '#ffffff' : def.highlight;
      ctx.fillRect(-r * 0.35, -r * 0.25, 5, 4);
      ctx.fillRect(r * 0.15, r * 0.08, 4, 4);
      ctx.fillRect(-r * 0.08, r * 0.28, 3, 3);
      if (ore.hp < ore.maxHp) {
        ctx.fillStyle = '#09090b';
        ctx.fillRect(-16, -r - 8, 32, 4);
        ctx.fillStyle = meta?.exclusive ? '#67e8f9' : '#38bdf8';
        ctx.fillRect(-15, -r - 7, Math.max(0, 30 * (ore.hp / ore.maxHp)), 2);
      }
      ctx.restore();
    }

    this.renderSpaceEntities(ctx);
  }

  private renderSpaceship(ctx: CanvasRenderingContext2D): void {
    this.renderSpaceBackdrop(ctx);
    const w = SPACESHIP_ROOM_COLS * TILE_SIZE;
    const h = SPACESHIP_ROOM_ROWS * TILE_SIZE;
    // Metallic sci-fi hull floor
    for (let y = 0; y < SPACESHIP_ROOM_ROWS; y++) {
      for (let x = 0; x < SPACESHIP_ROOM_COLS; x++) {
        const edge = x === 0 || y === 0 || x === SPACESHIP_ROOM_COLS - 1 || y === SPACESHIP_ROOM_ROWS - 1;
        ctx.fillStyle = edge ? '#0f172a' : (x + y) % 2 === 0 ? '#1e293b' : '#253147';
        ctx.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
        if (edge) {
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 1;
          ctx.strokeRect(x * TILE_SIZE + 2, y * TILE_SIZE + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        }
      }
    }
    // Glowing airlock exit pad
    const ex = w / 2;
    const ey = (SPACESHIP_ROOM_ROWS - 2.2) * TILE_SIZE;
    ctx.fillStyle = 'rgba(34,211,238,0.28)';
    ctx.beginPath();
    ctx.arc(ex, ey, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#67e8f9';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ex, ey, 20, 0, Math.PI * 2);
    ctx.stroke();

    // Subtle alien reactor ring in center
    ctx.strokeStyle = this.spaceshipCleared ? 'rgba(74,222,128,0.35)' : 'rgba(192,132,252,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 54, 0, Math.PI * 2);
    ctx.stroke();

    this.renderSpaceEntities(ctx);
  }

  private renderSecretDungeon(ctx: CanvasRenderingContext2D): void {
    const cols = 22;
    const rows = 15;
    const w = cols * TILE_SIZE;
    const h = rows * TILE_SIZE;
    // Deep ancient stone sanctum floor & brick walls
    ctx.fillStyle = '#0c0814';
    ctx.fillRect(-160, -160, w + 320, h + 320);
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const edge = x === 0 || y === 0 || x === cols - 1 || y === rows - 1;
        if (edge) {
          ctx.fillStyle = (x + y) % 2 === 0 ? '#272038' : '#1e182d';
          ctx.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
          ctx.strokeStyle = '#4c3d6b';
          ctx.lineWidth = 1;
          ctx.strokeRect(x * TILE_SIZE + 2, y * TILE_SIZE + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        } else {
          ctx.fillStyle = (x + y) % 2 === 0 ? '#312742' : '#292038';
          ctx.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = 'rgba(255,255,255,0.03)';
          ctx.fillRect(x * TILE_SIZE + 2, y * TILE_SIZE + 2, TILE_SIZE - 4, 2);
        }
      }
    }
    // Glowing rune circle in center of sanctum
    const pulse = 0.25 + Math.sin(this.elapsed * 3.8) * 0.1;
    ctx.strokeStyle = this.dungeonCleared
      ? `rgba(74, 222, 128, ${(pulse + 0.2).toFixed(2)})`
      : `rgba(192, 132, 252, ${(pulse + 0.2).toFixed(2)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 58, 0, Math.PI * 2);
    ctx.stroke();

    // Flickering wall torches
    const torchPositions = [
      [TILE_SIZE * 2, TILE_SIZE * 1.1],
      [w - TILE_SIZE * 2, TILE_SIZE * 1.1],
      [TILE_SIZE * 2, h - TILE_SIZE * 1.4],
      [w - TILE_SIZE * 2, h - TILE_SIZE * 1.4],
      [w / 2 - TILE_SIZE * 3, TILE_SIZE * 1.1],
      [w / 2 + TILE_SIZE * 3, TILE_SIZE * 1.1],
    ];
    for (let i = 0; i < torchPositions.length; i++) {
      const [tx, ty] = torchPositions[i];
      const f = 0.85 + Math.sin(this.elapsed * 9 + i * 1.7) * 0.15;
      const g = ctx.createRadialGradient(tx, ty, 2, tx, ty, 44 * f);
      g.addColorStop(0, 'rgba(253, 224, 71, 0.34)');
      g.addColorStop(0.5, 'rgba(249, 115, 22, 0.14)');
      g.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(tx, ty, 44 * f, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#78350f';
      ctx.fillRect(tx - 2, ty, 4, 8);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(tx - 3, ty - 5, 6, 6);
    }

    // Glowing exit portal back to cave
    const ex = w / 2;
    const ey = (rows - 2.2) * TILE_SIZE;
    ctx.fillStyle = 'rgba(250, 204, 21, 0.24)';
    ctx.beginPath();
    ctx.arc(ex, ey, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ex, ey, 18, 0, Math.PI * 2);
    ctx.stroke();

    this.renderSpaceEntities(ctx);
  }

  private renderCave(ctx: CanvasRenderingContext2D): void {
    if (!this.caveGrid) return;
    if (this.mapCacheDirty) {
      this.rebuildMapCache();
    }
    ctx.drawImage(this.mapCacheCanvas, 0, 0);

    // Visual floor-clear seal over descent stairs while monsters remain alive
    if (this.depth < MAX_CAVE_DEPTH) {
      const sx = this.caveGrid.ladderDownX * TILE_SIZE;
      const sy = this.caveGrid.ladderDownY * TILE_SIZE;
      const livingCount = countLivingEnemies(this.enemies);
      if (livingCount > 0) {
        ctx.save();
        ctx.fillStyle = 'rgba(127, 29, 29, 0.55)';
        ctx.fillRect(sx + 2, sy + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        ctx.fillStyle = '#7f1d1d';
        ctx.fillRect(sx + 3, sy + 8, TILE_SIZE - 6, 4);
        ctx.fillRect(sx + 3, sy + 20, TILE_SIZE - 6, 4);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(sx + 4, sy + 9, TILE_SIZE - 8, 2);
        ctx.fillRect(sx + 4, sy + 21, TILE_SIZE - 8, 2);
        // Iron lock center
        ctx.fillStyle = '#18181b';
        ctx.fillRect(sx + 11, sy + 11, 10, 10);
        ctx.fillStyle = '#fca5a5';
        ctx.fillRect(sx + 13, sy + 14, 6, 5);
        ctx.font = 'bold 6px Silkscreen, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fecaca';
        ctx.fillText(`SEALED (${livingCount})`, sx + 16, sy - 3);
        ctx.restore();
      } else {
        const glow = 0.25 + Math.sin(this.elapsed * 5) * 0.12;
        ctx.save();
        ctx.strokeStyle = `rgba(74, 222, 128, ${glow.toFixed(2)})`;
        ctx.lineWidth = 2;
        ctx.strokeRect(sx + 1, sy + 1, TILE_SIZE - 2, TILE_SIZE - 2);
        ctx.restore();
      }
    }

    // Glowing Secret Dungeon Door hidden inside the cave!
    if (
      this.caveGrid.secretDoorX !== undefined &&
      this.caveGrid.secretDoorY !== undefined
    ) {
      const dx = this.caveGrid.secretDoorX * TILE_SIZE;
      const dy = this.caveGrid.secretDoorY * TILE_SIZE;
      const cleared = this.clearedSecretDoorDepths.has(this.depth);
      const pulse = 0.72 + Math.sin(this.elapsed * 4.5) * 0.22;
      const grad = ctx.createRadialGradient(dx + 16, dy + 16, 2, dx + 16, dy + 16, 30 * pulse);
      grad.addColorStop(0, cleared ? 'rgba(74,222,128,0.42)' : 'rgba(192,132,252,0.58)');
      grad.addColorStop(0.55, cleared ? 'rgba(34,197,94,0.16)' : 'rgba(250,204,21,0.22)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(dx + 16, dy + 16, 30 * pulse, 0, Math.PI * 2);
      ctx.fill();
      // Stone archway & glowing rune door
      ctx.fillStyle = '#18181b';
      ctx.fillRect(dx + 3, dy + 2, 26, 28);
      ctx.fillStyle = cleared ? '#365314' : '#4c1d95';
      ctx.fillRect(dx + 6, dy + 5, 20, 24);
      ctx.fillStyle = cleared ? '#4ade80' : '#facc15';
      ctx.fillRect(dx + 4, dy + 3, 24, 3);
      ctx.fillRect(dx + 14, dy + 12, 4, 4);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(dx + 20, dy + 17, 3, 3);
      ctx.font = 'bold 6px Silkscreen, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = cleared ? '#bbf7d0' : '#fef08a';
      ctx.fillText(cleared ? 'CLEARED' : 'SECRET', dx + 16, dy - 3);
    }

    // Uniform Mystery Ore Rocks (look identical until broken open)
    for (const ore of this.ores) {
      const shakeX = ore.shakeTimer > 0 ? (Math.random() - 0.5) * 4 : 0;
      const ox = Math.round(ore.x - TILE_SIZE / 2 + shakeX);
      const oy = Math.round(ore.y - TILE_SIZE / 2);

      if (ore.sparkling) {
        // Luminous golden-cyan halo & glittering orbiting stars for Sparkling Ore!
        const pulse = 1 + Math.sin(this.elapsed * 6.5 + ore.id) * 0.14;
        const g = ctx.createRadialGradient(ore.x, ore.y, 3, ore.x, ore.y, 26 * pulse);
        g.addColorStop(0, 'rgba(254, 240, 138, 0.58)');
        g.addColorStop(0.55, 'rgba(56, 189, 248, 0.32)');
        g.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(ore.x, ore.y, 26 * pulse, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.drawImage(getMysteryOreRockSprite(), ox, oy, TILE_SIZE, TILE_SIZE);

      if (ore.sparkling) {
        for (let s = 0; s < 3; s++) {
          const sa = this.elapsed * 2.4 + s * ((Math.PI * 2) / 3) + ore.id;
          const sx = Math.round(ore.x + Math.cos(sa) * 14);
          const sy = Math.round(ore.y + Math.sin(sa * 1.3) * 11);
          const twinkle = 0.5 + 0.5 * Math.sin(this.elapsed * 10 + s * 2.1);
          ctx.fillStyle = s % 2 === 0 ? '#fef08a' : '#e0f2fe';
          ctx.globalAlpha = 0.45 + twinkle * 0.55;
          ctx.fillRect(sx - 1, sy - 4, 2, 8);
          ctx.fillRect(sx - 4, sy - 1, 8, 2);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(sx - 1, sy - 1, 2, 2);
        }
        ctx.globalAlpha = 1;
      }

      if (ore.hitFlashTimer > 0) {
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.fillRect(ox + 4, oy + 4, TILE_SIZE - 8, TILE_SIZE - 8);
      }

      // Show neutral stone damage bar when damaged
      if (ore.hp < ore.maxHp) {
        const ratio = Math.max(0, ore.hp / ore.maxHp);
        ctx.fillStyle = '#09090b';
        ctx.fillRect(ox + 4, oy - 4, 24, 4);
        ctx.fillStyle = ore.sparkling ? '#fde047' : '#cbd5e1';
        ctx.fillRect(ox + 5, oy - 3, Math.round(22 * ratio), 2);
      }
    }

    // Pickups (Ores, Essences, Lv.1 Gems)
    for (const p of this.pickups) {
      const bob = Math.sin(this.elapsed * 5 + p.id) * 2;
      const py = Math.round(p.y - p.z + bob);
      const px = Math.round(p.x);
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.fillRect(px - 5, Math.round(p.y + 4), 10, 3);

      if (p.kind === 'essence') {
        ctx.fillStyle = 'rgba(168, 85, 247, 0.32)';
        ctx.fillRect(px - 6, py - 6, 12, 12);
        ctx.fillStyle = '#181024';
        ctx.fillRect(px - 4, py - 4, 8, 8);
        ctx.fillStyle = '#a855f7';
        ctx.fillRect(px - 3, py - 3, 6, 6);
        ctx.fillStyle = '#f0abfc';
        ctx.fillRect(px - 2, py - 2, 2, 2);
      } else if (p.kind === 'gem' && p.gemType) {
        const def = GEMS[p.gemType];
        ctx.fillStyle = '#120d10';
        ctx.fillRect(px - 5, py - 6, 10, 12);
        ctx.fillStyle = def.color;
        ctx.fillRect(px - 4, py - 5, 8, 10);
        ctx.fillStyle = def.highlight;
        ctx.fillRect(px - 2, py - 4, 4, 4);
      } else {
        ctx.drawImage(getOrePickupSprite(p.oreId), px - 7, py - 7, 14, 12);
      }
    }

    // Evolved Omega Ruby Lava pools beneath enemies' feet
    for (const h of this.hazards) {
      if (h.kind !== 'lava') continue;
      const alpha = Math.min(1, h.life / 0.6);
      const pulse = 0.92 + Math.sin(this.elapsed * 9 + h.id) * 0.08;
      const rx = Math.round(h.x);
      const ry = Math.round(h.y + 4);
      const rad = Math.round(h.radius * pulse);
      ctx.save();
      ctx.globalAlpha = 0.88 * alpha;
      ctx.fillStyle = '#7c2d12';
      ctx.beginPath();
      ctx.ellipse(rx, ry, rad, Math.round(rad * 0.65), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.ellipse(rx, ry, Math.round(rad * 0.78), Math.round(rad * 0.5), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.fillRect(rx - 7, ry - 2, 5, 3);
      ctx.fillRect(rx + 4, ry + 1, 4, 2);
      ctx.restore();
    }

    // Enemies & Depth-5 Bosses
    for (const e of this.enemies) {
      const frame: 0 | 1 = Math.floor(this.elapsed * 5 + e.id) % 2 === 0 ? 0 : 1;
      const sprite = getEnemySprite(e.kind, frame);
      const size = e.isBoss ? 50 : e.kind === 'obsidian_golem' ? 36 : 28;

      if (e.isBoss && e.state !== 'ko') {
        const pulse = 1 + Math.sin(this.elapsed * 6) * 0.08;
        ctx.save();
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.72)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(e.x, e.y + 10, 22 * pulse, 12 * pulse, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Telegraph visuals before dangerous hits
      if (e.state === 'windup') {
        if (e.policy === 'charger') {
          ctx.strokeStyle = 'rgba(239, 68, 68, 0.72)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(e.x, e.y);
          ctx.lineTo(e.x + e.dirX * 110, e.y + e.dirY * 110);
          ctx.stroke();
        } else {
          ctx.strokeStyle = 'rgba(250, 204, 21, 0.8)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.radius + 6, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      ctx.save();
      ctx.translate(Math.round(e.x), Math.round(e.y));
      if (e.state === 'ko') {
        ctx.globalAlpha = Math.max(0, e.koTimer / 0.3);
        ctx.rotate((1 - e.koTimer / 0.3) * 1.3 * e.facing);
      }
      ctx.scale(e.facing, 1);
      ctx.drawImage(sprite, -size / 2, -size / 2, size, size);
      if (e.freezeTimer && e.freezeTimer > 0) {
        ctx.fillStyle = 'rgba(125, 211, 252, 0.55)';
        ctx.fillRect(-size / 2 + 1, -size / 2 + 1, size - 2, size - 2);
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-size / 2 + 1, -size / 2 + 1, size - 2, size - 2);
      } else if (e.chillTimer && e.chillTimer > 0) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.38)';
        ctx.fillRect(-size / 2 + 3, -size / 2 + 3, size - 6, size - 6);
      }
      if (e.hitFlashTimer > 0) {
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.fillRect(-size / 2 + 2, -size / 2 + 2, size - 4, size - 4);
      }
      // Festive Santa hat perched on every monster when SANTA theme is active!
      if (this.settings.santaTheme) {
        const hw = e.isBoss ? 12 : 7;
        const hh = e.isBoss ? 14 : 9;
        const hatY = -size / 2 + (e.isBoss ? 6 : 4);
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.moveTo(-hw, hatY);
        ctx.lineTo(hw, hatY);
        ctx.lineTo(hw * 0.25, hatY - hh);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(-hw - 1, hatY - 2, hw * 2 + 2, e.isBoss ? 4 : 3);
        ctx.fillRect(Math.round(hw * 0.25) - 2, hatY - hh - 2, e.isBoss ? 5 : 4, e.isBoss ? 5 : 4);
      }
      ctx.restore();

      // Status effect pips above enemy
      if (e.state !== 'ko') {
        let pipX = Math.round(e.x - 8);
        const pipY = Math.round(e.y - size / 2 - 9);
        if (e.burnTimer && e.burnTimer > 0) {
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(pipX, pipY, 4, 3);
          pipX += 5;
        }
        if (e.freezeTimer && e.freezeTimer > 0) {
          ctx.fillStyle = '#e0f2fe';
          ctx.fillRect(pipX, pipY, 5, 4);
          pipX += 6;
        } else if (e.chillTimer && e.chillTimer > 0) {
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(pipX, pipY, 4, 3);
          pipX += 5;
        }
        if (e.poisonTimer && e.poisonTimer > 0) {
          ctx.fillStyle = '#22c55e';
          ctx.fillRect(pipX, pipY, 4, 3);
        }
      }

      // Enemy HP bar
      if (e.state !== 'ko' && (e.hp < e.maxHp || e.isBoss)) {
        const w = e.isBoss ? 40 : 24;
        const ratio = Math.max(0, e.hp / e.maxHp);
        ctx.fillStyle = '#09090b';
        ctx.fillRect(Math.round(e.x - w / 2), Math.round(e.y - size / 2 - 5), w, e.isBoss ? 5 : 4);
        ctx.fillStyle = e.isBoss ? '#facc15' : '#ef4444';
        ctx.fillRect(Math.round(e.x - w / 2 + 1), Math.round(e.y - size / 2 - 4), Math.round((w - 2) * ratio), e.isBoss ? 3 : 2);
      }
    }

    // Evolved Alpha Sapphire Ice Pillars, Delta Emerald Toxic Clouds & Gamma Topaz Thunder Clouds
    for (const h of this.hazards) {
      if (h.kind === 'lava') continue;
      const alpha = Math.min(1, h.life / 0.55);
      const hx = Math.round(h.x);
      const hy = Math.round(h.y);
      ctx.save();
      if (h.kind === 'ice_pillar') {
        ctx.globalAlpha = 0.9 * alpha;
        ctx.fillStyle = '#0284c7';
        ctx.fillRect(hx - 10, hy - 22, 20, 28);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(hx - 7, hy - 28, 14, 32);
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(hx - 4, hy - 32, 8, 34);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(hx - 2, hy - 29, 3, 20);
      } else if (h.kind === 'toxic_cloud') {
        const sway = Math.sin(this.elapsed * 4 + h.id) * 3;
        ctx.globalAlpha = 0.42 * alpha;
        ctx.fillStyle = '#15803d';
        ctx.beginPath();
        ctx.arc(hx, hy, h.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#4ade80';
        ctx.beginPath();
        ctx.arc(hx - 12 + sway, hy - 6, h.radius * 0.55, 0, Math.PI * 2);
        ctx.arc(hx + 14 - sway, hy + 4, h.radius * 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#bef264';
        ctx.fillRect(hx - 6, hy - 8, 4, 4);
        ctx.fillRect(hx + 8, hy + 2, 3, 3);
      } else if (h.kind === 'thunder_cloud') {
        const bob = Math.sin(this.elapsed * 5 + h.id) * 2;
        const cy = Math.round(hy - 28 + bob);
        // Subtle storm strike radius ring on floor
        ctx.globalAlpha = 0.16 * alpha;
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(hx, hy, h.radius, 0, Math.PI * 2);
        ctx.stroke();

        // Dark storm cloud puff overhead
        ctx.globalAlpha = 0.92 * alpha;
        ctx.fillStyle = '#1e1b4b';
        ctx.fillRect(hx - 20, cy - 8, 40, 14);
        ctx.fillRect(hx - 14, cy - 14, 28, 8);
        ctx.fillStyle = '#334155';
        ctx.fillRect(hx - 18, cy - 7, 36, 10);
        ctx.fillRect(hx - 12, cy - 12, 24, 7);
        ctx.fillStyle = '#475569';
        ctx.fillRect(hx - 10, cy - 11, 16, 4);
        // Electric lightning core inside cloud
        ctx.fillStyle = '#facc15';
        ctx.fillRect(hx - 5, cy - 3, 4, 4);
        ctx.fillRect(hx + 2, cy - 5, 4, 4);
        ctx.fillStyle = '#fef9c3';
        ctx.fillRect(hx - 3, cy - 2, 2, 3);
        ctx.fillRect(hx + 3, cy - 4, 2, 2);
      } else if (h.kind === 'gravity_pulse') {
        const progress = 1 - Math.max(0, h.life / h.maxLife);
        const r = h.radius * (1 - progress * 0.72);
        ctx.globalAlpha = 0.85 * (1 - progress * 0.75);
        ctx.strokeStyle = '#818cf8';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(hx, hy, Math.max(6, r), 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#e0e7ff';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(hx, hy, Math.max(4, r * 0.55), 0, Math.PI * 2);
        ctx.stroke();
      } else if (h.kind === 'onyx_implosion') {
        const progress = 1 - Math.max(0, h.life / h.maxLife);
        const coreR = Math.max(4, 24 * (1 - progress * 0.78));
        ctx.globalAlpha = 0.35 + progress * 0.45;
        ctx.strokeStyle = '#e879f9';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(hx, hy, h.radius * (1 - progress * 0.35), 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#1e1b4b';
        ctx.beginPath();
        ctx.arc(hx, hy, coreR, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#f5d0fe';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.restore();
    }

    // Projectiles
    for (const pr of this.projectiles) {
      ctx.fillStyle = '#09090b';
      ctx.fillRect(Math.round(pr.x - pr.radius - 1), Math.round(pr.y - pr.radius - 1), pr.radius * 2 + 2, pr.radius * 2 + 2);
      ctx.fillStyle = pr.color;
      ctx.fillRect(Math.round(pr.x - pr.radius), Math.round(pr.y - pr.radius), pr.radius * 2, pr.radius * 2);
    }
  }

  private renderPlayer(ctx: CanvasRenderingContext2D): void {
    const walkFrame: 0 | 1 =
      Math.hypot(this.pvx, this.pvy) > 15 ? (Math.floor(this.walkDist / 12) % 2 === 0 ? 0 : 1) : 0;
    const armorSkin = this.skinsState.equippedSkins.armor
      ? getSkinDef(this.skinsState.equippedSkins.armor)
      : undefined;
    const headSkin = this.skinsState.equippedSkins.head
      ? getSkinDef(this.skinsState.equippedSkins.head)
      : undefined;
    const sprite = getPlayerSprite(
      walkFrame,
      armorSkin ? armorSkin.primaryColor : this.armor.color,
      armorSkin ? armorSkin.accentColor : this.armor.accentColor,
      {
        hideHead: Boolean(headSkin),
        hideBody: Boolean(armorSkin),
      },
    );
    const hasCelestial = Boolean(
      this.weapon.isCelestial || this.pickaxe.isCelestial || this.armor.isCelestial,
    );
    const hasCosmic = Boolean(
      hasCelestial || isCosmicOrCelestial(this.weapon) || isCosmicOrCelestial(this.pickaxe) || isCosmicOrCelestial(this.armor),
    );

    ctx.save();
    ctx.translate(Math.round(this.px), Math.round(this.py));

    // Celestial (+50%) or Cosmic (+20%) glimmer aura
    if (hasCosmic) {
      const auraPulse = 1 + Math.sin(this.elapsed * (hasCelestial ? 6.5 : 4.5)) * 0.12;
      const rad = (hasCelestial ? 28 : 22) * auraPulse;
      const cosmicGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, rad);
      if (hasCelestial) {
        cosmicGrad.addColorStop(0, 'rgba(254, 249, 195, 0.48)');
        cosmicGrad.addColorStop(0.45, 'rgba(103, 232, 249, 0.34)');
        cosmicGrad.addColorStop(0.8, 'rgba(192, 132, 252, 0.2)');
        cosmicGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      } else {
        cosmicGrad.addColorStop(0, 'rgba(192, 132, 252, 0.34)');
        cosmicGrad.addColorStop(0.55, 'rgba(56, 189, 248, 0.22)');
        cosmicGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      }
      ctx.fillStyle = cosmicGrad;
      ctx.beginPath();
      ctx.arc(0, 0, rad, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = hasCelestial ? 'rgba(103, 232, 249, 0.85)' : 'rgba(232, 121, 249, 0.55)';
      ctx.lineWidth = hasCelestial ? 1.8 : 1.2;
      ctx.beginPath();
      ctx.ellipse(0, 4, (hasCelestial ? 21 : 17) * auraPulse, (hasCelestial ? 11 : 9) * auraPulse, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (this.weapon.isMaster) {
      const mPulse = 1 + Math.sin(this.elapsed * 5.2) * 0.09;
      const mg = ctx.createRadialGradient(0, 0, 4, 0, 0, 22 * mPulse);
      mg.addColorStop(0, 'rgba(250, 204, 21, 0.32)');
      mg.addColorStop(1, 'rgba(250, 204, 21, 0)');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(0, 0, 22 * mPulse, 0, Math.PI * 2);
      ctx.fill();
    }

    const poolHit =
      this.zone === 'surface'
        ? getPoolContainingPoint(
            this.px,
            this.py,
            this.getActivePlacedFurniture(),
            TILE_SIZE,
            'surface',
          )
        : null;

    // Shadow (softened underwater when submerged in pool!)
    if (!poolHit) {
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.fillRect(-9, 10, 18, 4);
    } else {
      ctx.fillStyle = 'rgba(8, 51, 68, 0.35)';
      ctx.beginPath();
      ctx.ellipse(0, 4, 11, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Invulnerability blink
    if (this.invulnTimer > 0 && Math.floor(this.elapsed * 20) % 2 === 0 && this.hurtFlashTimer <= 0) {
      ctx.globalAlpha = 0.55;
    }

    ctx.save();
    if (poolHit) {
      // Clip bottom half of the body cleanly beneath the pool waterline!
      ctx.beginPath();
      ctx.rect(-24, -28, 48, 30);
      ctx.clip();
    }
    ctx.scale(this.pFacing, 1);
    if (this.rollTimer > 0) {
      const rollFrac = 1 - this.rollTimer / ROLL_DURATION;
      ctx.rotate(rollFrac * Math.PI * 2);
    }
    drawPlayerBackSkin(ctx, this.skinsState.equippedSkins, this.elapsed, Boolean(poolHit));
    ctx.drawImage(sprite, -14, poolHit ? -10 : -14, 28, 28);
    drawPlayerFrontSkins(ctx, this.skinsState.equippedSkins, this.elapsed, walkFrame, Boolean(poolHit));
    if (this.hurtFlashTimer > 0) {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.55)';
      ctx.fillRect(-10, -10, 20, 22);
    }
    ctx.restore();

    const activeToolSkinSlot: SkinSlot | null =
      this.activeTool === 'pickaxe'
        ? 'pickaxe'
        : weaponTypeToSkinSlot(getWeaponType(this.weapon));
    const vfxList = getActiveVfxList(this.skinsState.equippedSkins, activeToolSkinSlot);
    if (vfxList.length > 0) {
      drawMajorSkinVfx(ctx, vfxList, this.elapsed);
    }

    // Crisp shimmering waterline ring across the waist when half-submerged in the pool!
    if (poolHit) {
      ctx.save();
      const wave = Math.sin(this.elapsed * 7) * 1.2;
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.9)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-10, 2 + wave * 0.4);
      ctx.quadraticCurveTo(0, 4.5 - wave * 0.5, 10, 2 + wave * 0.4);
      ctx.stroke();
      ctx.restore();
    }

    // Great Axe Whirlwind spinning aura ring
    if (this.spinTimer > 0) {
      ctx.save();
      ctx.strokeStyle = this.weapon.isCosmic ? 'rgba(232,121,249,0.75)' : 'rgba(251,146,60,0.7)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 44, this.elapsed * 18, this.elapsed * 18 + Math.PI * 1.4);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(254,240,138,0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 56, -this.elapsed * 15, -this.elapsed * 15 + Math.PI * 1.1);
      ctx.stroke();
      ctx.restore();
    }

    // Golden shimmer ring while Pickaxe Fortune ability is active
    if (this.fortuneTimer > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(250,204,21,0.75)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, 20 + Math.sin(this.elapsed * 10) * 2.5, this.elapsed * 4, this.elapsed * 4 + Math.PI * 1.6);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(74,222,128,0.6)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 25, -this.elapsed * 5, -this.elapsed * 5 + Math.PI * 1.1);
      ctx.stroke();
      ctx.restore();
    }

    // Render held tool + swing arc
    this.renderPlayerTool(ctx, Boolean(poolHit));

    // Amethyst / Beta Amethyst orbiting ring of scraps, meteors, or glowing stars (hidden while using pickaxe)
    if (
      this.activeTool === 'weapon' &&
      this.weapon.infusedGem?.type === 'amethyst' &&
      this.amethystOrbs.length > 0
    ) {
      ctx.save();
      ctx.strokeStyle = this.weapon.infusedGem.evolved
        ? 'rgba(253,224,71,0.38)'
        : 'rgba(192,132,252,0.34)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, AMETHYST_RING_RADIUS, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      for (const orb of this.amethystOrbs) {
        const ox = Math.cos(orb.angle) * AMETHYST_RING_RADIUS;
        const oy = Math.sin(orb.angle) * AMETHYST_RING_RADIUS;
        ctx.save();
        ctx.translate(ox, oy);
        if (orb.isStar) {
          ctx.shadowColor = '#fde047';
          ctx.shadowBlur = 10;
          ctx.fillStyle = orb.hitFlash > 0 ? '#ffffff' : '#fef08a';
          ctx.beginPath();
          for (let k = 0; k < 10; k++) {
            const ang = (k / 10) * Math.PI * 2 - Math.PI / 2 + this.elapsed * 3;
            const rr = k % 2 === 0 ? 7.5 : 3.4;
            if (k === 0) ctx.moveTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
            else ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
          }
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillStyle = orb.hitFlash > 0 ? '#ffffff' : orb.kind === 'meteor' ? '#7c3aed' : '#94a3b8';
          ctx.beginPath();
          ctx.arc(0, 0, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = orb.kind === 'meteor' ? '#e879f9' : '#e2e8f0';
          ctx.fillRect(-2, -2, 3, 3);
        }
        ctx.restore();
      }
      ctx.restore();
    }

    // Orbiting cosmic/celestial starlight glints in foreground around character
    if (hasCosmic) {
      const sparkCount = hasCelestial ? 7 : 4;
      for (let i = 0; i < sparkCount; i++) {
        const ang = this.elapsed * (hasCelestial ? 3.4 : 2.4) + i * ((Math.PI * 2) / sparkCount);
        const sx = Math.cos(ang) * (hasCelestial ? 22 : 18);
        const sy = Math.sin(ang) * (hasCelestial ? 15 : 12) - 2;
        const twinkle = 0.55 + Math.sin(this.elapsed * 8 + i * 1.7) * 0.45;
        ctx.save();
        ctx.globalAlpha = twinkle;
        ctx.fillStyle = hasCelestial
          ? i % 3 === 0
            ? '#fef08a'
            : i % 3 === 1
              ? '#67e8f9'
              : '#e879f9'
          : i % 2 === 0
            ? '#e879f9'
            : '#7dd3fc';
        ctx.fillRect(sx - 2, sy - 0.6, 4, 1.2);
        ctx.fillRect(sx - 0.6, sy - 2, 1.2, 4);
        ctx.fillStyle = '#fef9c3';
        ctx.fillRect(sx - 0.7, sy - 0.7, 1.4, 1.4);
        ctx.restore();
      }
    }

    ctx.restore();
  }

  private renderPlayerTool(ctx: CanvasRenderingContext2D, poolSubmerged = false): void {
    const isPick = (this.swingTimer > 0 ? this.swingTool : this.activeTool) === 'pickaxe';
    const wt = !isPick ? getWeaponType(this.weapon) : null;
    const toolSkinSlot: SkinSlot | null = isPick ? 'pickaxe' : wt ? weaponTypeToSkinSlot(wt) : null;
    const toolSkinDef =
      toolSkinSlot && this.skinsState.equippedSkins[toolSkinSlot]
        ? getSkinDef(this.skinsState.equippedSkins[toolSkinSlot]!)
        : undefined;
    const rawTierDef = isPick ? this.pickaxe : this.weapon;
    const tierDef = toolSkinDef
      ? { ...rawTierDef, color: toolSkinDef.primaryColor, accentColor: toolSkinDef.accentColor }
      : rawTierDef;
    const infused = !isPick ? this.weapon.infusedGem : undefined;
    const gemDef = infused ? GEMS[infused.type] : null;
    const gemColor = gemDef ? (infused?.evolved ? gemDef.evolvedColor : gemDef.color) : null;
    const gemHighlight = gemDef ? (infused?.evolved ? gemDef.evolvedHighlight : gemDef.highlight) : null;

    const isSwinging = this.swingTimer > 0 || (this.spinTimer > 0 && !isPick);
    const isRecovering = !isSwinging && this.swingCooldown > 0 && this.swingRecoveryTotal > 0.015;
    // Anchor idle weapons outward at the character's front hand so skins never overlap the head/hat/beard!
    const idleHandX = this.pFacing * (wt === 'greataxe' ? 5.5 : 4.5);
    const idleHandY = 4.2 + (poolSubmerged ? 4 : 0);
    const idleLocalAngle = wt === 'greataxe' ? 0.08 : -0.14;

    let angle = this.pFacing > 0 ? idleLocalAngle : Math.PI - idleLocalAngle;
    if (this.spinTimer > 0 && !isPick) {
      angle = this.elapsed * 20;
    } else if (this.swingTimer > 0) {
      const t = 1 - this.swingTimer / this.swingDuration;
      const sweep = (t - 0.45) * 2.1;
      angle = this.swingAngle + sweep;

      // Translucent pixel slash arc during active swing
      if (t > 0.15 && t < 0.78) {
        const isAxeReach = wt === 'greataxe' || wt === 'master';
        ctx.strokeStyle =
          wt === 'master'
            ? '#facc15'
            : tierDef.isCosmic
              ? '#e879f9'
              : (gemColor ?? tierDef.accentColor);
        ctx.lineWidth = isPick ? 2 : isAxeReach ? 5 : tierDef.isCosmic || infused?.evolved ? 4 : 3;
        ctx.globalAlpha = 0.82;
        const arcR = isPick ? 26 : isAxeReach ? 40 : wt === 'dagger' ? 20 : wt === 'katana' ? 28 : 30;
        ctx.beginPath();
        ctx.arc(0, 0, arcR, this.swingAngle - (isAxeReach ? 0.95 : 0.7), this.swingAngle + (isAxeReach ? 0.95 : 0.7));
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    } else if (isRecovering) {
      // Smooth follow-through return to idle during hidden recovery so swings feel connected
      const recT = Math.min(1, Math.max(0, 1 - this.swingCooldown / this.swingRecoveryTotal));
      const eased = recT * recT * (3 - 2 * recT);
      const endAngle = this.swingAngle + 0.55 * 2.1;
      const targetIdle = this.pFacing > 0 ? idleLocalAngle : Math.PI - idleLocalAngle;
      let diff = targetIdle - endAngle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      angle = endAngle + diff * eased;
    }

    ctx.save();
    if (!isSwinging && !isRecovering) {
      // Idle pose: translate to front hand & mirror cleanly horizontally so curved blades stay upright on both facings
      ctx.translate(idleHandX, idleHandY);
      ctx.scale(this.pFacing, 1);
      ctx.rotate(idleLocalAngle);
    } else {
      ctx.rotate(angle);
    }
    if (toolSkinDef && drawCustomToolSkin(ctx, toolSkinDef, isPick, wt, this.elapsed, gemColor)) {
      ctx.restore();
      return;
    }
    // Wooden handle
    ctx.fillStyle = wt === 'master' ? '#fef08a' : '#78350f';
    ctx.fillRect(6, -1.5, wt === 'greataxe' || wt === 'master' ? 22 : wt === 'dagger' ? 10 : 14, 3);
    if (isPick) {
      // Curved crescent double-pointed pickaxe head with metallic bevel & glint
      ctx.fillStyle = '#27272a';
      ctx.fillRect(15, -3.2, 4, 6.4);
      ctx.fillStyle = tierDef.accentColor;
      ctx.fillRect(15.6, -2.2, 2.8, 4.4);

      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.moveTo(19, -3.8);
      ctx.quadraticCurveTo(22.5, -9, 13.8, -14.8);
      ctx.quadraticCurveTo(17.2, -9.2, 16, -2.5);
      ctx.lineTo(16, 2.5);
      ctx.quadraticCurveTo(17.2, 9.2, 13.8, 14.8);
      ctx.quadraticCurveTo(22.5, 9, 19, 3.8);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = tierDef.color;
      ctx.beginPath();
      ctx.moveTo(18.5, -3);
      ctx.quadraticCurveTo(21.4, -7.8, 14.6, -13.2);
      ctx.quadraticCurveTo(17.4, -8.2, 16.4, -2);
      ctx.lineTo(16.4, 2);
      ctx.quadraticCurveTo(17.4, 8.2, 14.6, 13.2);
      ctx.quadraticCurveTo(21.4, 7.8, 18.5, 3);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = tierDef.accentColor;
      ctx.beginPath();
      ctx.moveTo(18.2, -2.8);
      ctx.quadraticCurveTo(20.9, -7.2, 14.9, -12.6);
      ctx.quadraticCurveTo(19.2, -7.2, 17.5, -2);
      ctx.lineTo(17.5, 2);
      ctx.quadraticCurveTo(19.2, 7.2, 14.9, 12.6);
      ctx.quadraticCurveTo(20.9, 7.2, 18.2, 2.8);
      ctx.closePath();
      ctx.fill();

      const glintCycle = (this.elapsed * 2.2) % 2.4;
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = glintCycle < 1 ? 0.88 : 0.62;
      const glintY = glintCycle < 1 ? -11 + glintCycle * 22 : -9.8;
      const glintX = 18.6 - Math.abs(glintY) * 0.16;
      ctx.fillRect(glintX, glintY, 1.8, 1.8);
      ctx.fillRect(14.8, -12.2, 1.8, 1.6);
      if (glintCycle < 0.75) {
        ctx.fillRect(15.2, -14.2, 1.1, 4.4);
        ctx.fillRect(13.6, -12.6, 4.4, 1.1);
      }
      ctx.globalAlpha = 1;
    } else if (wt === 'greataxe') {
      // Medieval Double-Sided Battle Axe (twin curved crescent blades, central collar, top spike, glint)
      // Pommel cap & grip wrap
      ctx.fillStyle = '#27272a';
      ctx.fillRect(3.5, -2.4, 3.8, 4.8);
      ctx.fillStyle = '#a16207';
      ctx.fillRect(7.3, -1.7, 6.5, 3.4);

      // Sharp top spear-point spike finial
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.moveTo(27.5, -2.6);
      ctx.lineTo(35.5, 0);
      ctx.lineTo(27.5, 2.6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = tierDef.color;
      ctx.beginPath();
      ctx.moveTo(27.8, -1.8);
      ctx.lineTo(34, 0);
      ctx.lineTo(27.8, 1.8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = gemHighlight ?? tierDef.accentColor;
      ctx.beginPath();
      ctx.moveTo(28, -1);
      ctx.lineTo(33.2, 0);
      ctx.lineTo(28, 0.2);
      ctx.closePath();
      ctx.fill();

      // Twin symmetrical curved crescent blades (dark outline)
      ctx.fillStyle = '#18181b';
      // Upper blade
      ctx.beginPath();
      ctx.moveTo(22.2, -2.2);
      ctx.quadraticCurveTo(20.8, -9.2, 16.5, -13.2);
      ctx.quadraticCurveTo(24.8, -16.8, 32.8, -13.2);
      ctx.quadraticCurveTo(28.5, -9.2, 27.2, -2.2);
      ctx.closePath();
      ctx.fill();
      // Lower blade
      ctx.beginPath();
      ctx.moveTo(22.2, 2.2);
      ctx.quadraticCurveTo(20.8, 9.2, 16.5, 13.2);
      ctx.quadraticCurveTo(24.8, 16.8, 32.8, 13.2);
      ctx.quadraticCurveTo(28.5, 9.2, 27.2, 2.2);
      ctx.closePath();
      ctx.fill();

      // Twin blade metal fills
      ctx.fillStyle = tierDef.color;
      // Upper blade fill
      ctx.beginPath();
      ctx.moveTo(22.8, -2.8);
      ctx.quadraticCurveTo(21.5, -8.8, 17.8, -12.4);
      ctx.quadraticCurveTo(24.8, -15.4, 31.6, -12.4);
      ctx.quadraticCurveTo(27.8, -8.8, 26.5, -2.8);
      ctx.closePath();
      ctx.fill();
      // Lower blade fill
      ctx.beginPath();
      ctx.moveTo(22.8, 2.8);
      ctx.quadraticCurveTo(21.5, 8.8, 17.8, 12.4);
      ctx.quadraticCurveTo(24.8, 15.4, 31.6, 12.4);
      ctx.quadraticCurveTo(27.8, 8.8, 26.5, 2.8);
      ctx.closePath();
      ctx.fill();

      // Razor-sharp curved edge bevel highlights on both blades
      ctx.strokeStyle = gemHighlight ?? tierDef.accentColor;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(18.2, -12.2);
      ctx.quadraticCurveTo(24.8, -15.1, 31.2, -12.2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(18.2, 12.2);
      ctx.quadraticCurveTo(24.8, 15.1, 31.2, 12.2);
      ctx.stroke();

      // Central forged steel collar socket & rivets
      ctx.fillStyle = '#18181b';
      ctx.fillRect(21.5, -3.8, 6.4, 7.6);
      ctx.fillStyle = '#52525b';
      ctx.fillRect(22.3, -2.9, 4.8, 5.8);
      ctx.fillStyle = tierDef.accentColor;
      ctx.fillRect(23.9, -1.6, 1.6, 1.6);
      ctx.fillRect(23.9, 0.5, 1.6, 1.6);

      // Animated metallic glint sparkle
      const axeGlint = (this.elapsed * 2.4) % 2.4;
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = axeGlint < 1 ? 0.9 : 0.55;
      ctx.fillRect(28.5, -13.2, 2, 1.4);
      if (axeGlint < 0.7) {
        ctx.fillRect(29, -14.8, 1.1, 4.4);
        ctx.fillRect(27.4, -13.1, 4.4, 1.1);
      }
      ctx.globalAlpha = 1;
    } else if (wt === 'katana') {
      // Sleek curved Katana
      ctx.fillStyle = '#18181b';
      ctx.fillRect(13.5, -4.5, 2.5, 9);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(14, -3.8, 1.5, 7.6);
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.moveTo(15.5, -2.2);
      ctx.quadraticCurveTo(26, -3.4, 37, -1);
      ctx.lineTo(34, 1.8);
      ctx.quadraticCurveTo(25, 0.2, 15.5, 1.8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = tierDef.color;
      ctx.beginPath();
      ctx.moveTo(16, -1.6);
      ctx.quadraticCurveTo(26, -2.6, 35.5, -0.6);
      ctx.lineTo(33.5, 1.1);
      ctx.quadraticCurveTo(25, -0.2, 16, 1.1);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = gemHighlight ?? '#f8fafc';
      ctx.fillRect(18, -1.5, 15, 1.1);
    } else if (wt === 'dagger') {
      // Nimble short Dagger
      ctx.fillStyle = '#18181b';
      ctx.fillRect(11, -3.8, 2.2, 7.6);
      ctx.fillStyle = tierDef.accentColor;
      ctx.fillRect(11.4, -3.2, 1.4, 6.4);
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.moveTo(13, -2.5);
      ctx.lineTo(19, -2.5);
      ctx.lineTo(24.5, 0);
      ctx.lineTo(19, 2.5);
      ctx.lineTo(13, 2.5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = tierDef.color;
      ctx.beginPath();
      ctx.moveTo(13.5, -1.6);
      ctx.lineTo(18.8, -1.6);
      ctx.lineTo(23.2, 0);
      ctx.lineTo(18.8, 1.6);
      ctx.lineTo(13.5, 1.6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = 0.82;
      ctx.fillRect(18.5, -0.9, 3, 1);
      ctx.globalAlpha = 1;
    } else {
      // Pointed Sword with metallic bevel & glint
      ctx.fillStyle = '#52525b';
      ctx.fillRect(4, -2, 3, 4);
      ctx.fillStyle = '#18181b';
      ctx.fillRect(13, -5.5, 3, 11);
      ctx.fillStyle = tierDef.accentColor;
      ctx.fillRect(13.5, -4.5, 2, 9);
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.moveTo(15, -3.4);
      ctx.lineTo(28, -3.4);
      ctx.lineTo(35.5, 0);
      ctx.lineTo(28, 3.4);
      ctx.lineTo(15, 3.4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = tierDef.color;
      ctx.beginPath();
      ctx.moveTo(15.5, -2.4);
      ctx.lineTo(27.8, -2.4);
      ctx.lineTo(33.8, 0);
      ctx.lineTo(27.8, 2.4);
      ctx.lineTo(15.5, 2.4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = gemHighlight ?? tierDef.accentColor;
      ctx.beginPath();
      ctx.moveTo(16, -2.0);
      ctx.lineTo(27.8, -2.0);
      ctx.lineTo(33.2, 0);
      ctx.lineTo(27.5, -0.3);
      ctx.lineTo(16, -0.3);
      ctx.closePath();
      ctx.fill();
      const glintCycle = (this.elapsed * 2.2) % 2.4;
      const glintX = glintCycle < 1 ? 18 + glintCycle * 11 : 29;
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = glintCycle < 1 ? 0.85 : 0.65;
      ctx.fillRect(glintX, -1.8, 2.2, 1.4);
      ctx.fillRect(30, -0.7, 2.5, 1.1);
      if (glintCycle < 0.7) {
        ctx.fillRect(31.5, -2.6, 1.2, 5.2);
        ctx.fillRect(29.5, -0.6, 5.2, 1.2);
      }
      ctx.globalAlpha = 1;
    }
    if (!isPick && gemColor) {
      if (infused?.evolved) {
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(12, -3, 5, 6);
      }
      ctx.fillStyle = gemColor;
      ctx.fillRect(13, -2, 3, 4);
    }
    ctx.restore();
  }

  private drawSimpleTool(
    ctx: CanvasRenderingContext2D,
    angle: number,
    isPick: boolean,
    wt: WeaponType | null,
    color: string,
    accent: string,
  ): void {
    ctx.save();
    ctx.rotate(angle);
    // Wooden or golden master handle
    ctx.fillStyle = wt === 'master' ? '#fef08a' : '#78350f';
    const handleLen = wt === 'greataxe' || wt === 'master' ? 22 : wt === 'dagger' ? 10 : 14;
    ctx.fillRect(6, -1.5, handleLen, 3);

    if (isPick) {
      ctx.fillStyle = '#27272a';
      ctx.fillRect(15, -3.2, 4, 6.4);
      ctx.fillStyle = accent;
      ctx.fillRect(15.6, -2.2, 2.8, 4.4);
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.moveTo(19, -3.8);
      ctx.quadraticCurveTo(22.5, -9, 13.8, -14.8);
      ctx.quadraticCurveTo(17.2, -9.2, 16, -2.5);
      ctx.lineTo(16, 2.5);
      ctx.quadraticCurveTo(17.2, 9.2, 13.8, 14.8);
      ctx.quadraticCurveTo(22.5, 9, 19, 3.8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(18.5, -3);
      ctx.quadraticCurveTo(21.4, -7.8, 14.6, -13.2);
      ctx.quadraticCurveTo(17.4, -8.2, 16.4, -2);
      ctx.lineTo(16.4, 2);
      ctx.quadraticCurveTo(17.4, 8.2, 14.6, 13.2);
      ctx.quadraticCurveTo(21.4, 7.8, 18.5, 3);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(18.2, -2.8);
      ctx.quadraticCurveTo(20.9, -7.2, 14.9, -12.6);
      ctx.quadraticCurveTo(19.2, -7.2, 17.5, -2);
      ctx.lineTo(17.5, 2);
      ctx.quadraticCurveTo(19.2, 7.2, 14.9, 12.6);
      ctx.quadraticCurveTo(20.9, 7.2, 18.2, 2.8);
      ctx.closePath();
      ctx.fill();
    } else if (wt === 'greataxe') {
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.moveTo(22.2, -2.2);
      ctx.quadraticCurveTo(20.8, -9.2, 16.5, -13.2);
      ctx.quadraticCurveTo(24.8, -16.8, 32.8, -13.2);
      ctx.quadraticCurveTo(28.5, -9.2, 27.2, -2.2);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(22.2, 2.2);
      ctx.quadraticCurveTo(20.8, 9.2, 16.5, 13.2);
      ctx.quadraticCurveTo(24.8, 16.8, 32.8, 13.2);
      ctx.quadraticCurveTo(28.5, 9.2, 27.2, 2.2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(22.8, -2.8);
      ctx.quadraticCurveTo(21.5, -8.8, 17.8, -12.4);
      ctx.quadraticCurveTo(24.8, -15.4, 31.6, -12.4);
      ctx.quadraticCurveTo(27.8, -8.8, 26.5, -2.8);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(22.8, 2.8);
      ctx.quadraticCurveTo(21.5, 8.8, 17.8, 12.4);
      ctx.quadraticCurveTo(24.8, 15.4, 31.6, 12.4);
      ctx.quadraticCurveTo(27.8, 8.8, 26.5, 2.8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = accent;
      ctx.fillRect(23.5, -2.5, 3, 5);
    } else if (wt === 'katana') {
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(14, -3.8, 1.5, 7.6);
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.moveTo(15.5, -2.2);
      ctx.quadraticCurveTo(26, -3.4, 36, -1);
      ctx.lineTo(33.5, 1.8);
      ctx.quadraticCurveTo(25, 0.2, 15.5, 1.8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(16, -1.6);
      ctx.quadraticCurveTo(26, -2.6, 34.8, -0.6);
      ctx.lineTo(32.8, 1.1);
      ctx.quadraticCurveTo(25, -0.2, 16, 1.1);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = accent;
      ctx.fillRect(18, -1.5, 14, 1);
    } else if (wt === 'dagger') {
      ctx.fillStyle = accent;
      ctx.fillRect(11.4, -3.2, 1.4, 6.4);
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.moveTo(13, -2.4);
      ctx.lineTo(19, -2.4);
      ctx.lineTo(24.5, 0);
      ctx.lineTo(19, 2.4);
      ctx.lineTo(13, 2.4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(13.5, -1.6);
      ctx.lineTo(18.8, -1.6);
      ctx.lineTo(23.2, 0);
      ctx.lineTo(18.8, 1.6);
      ctx.lineTo(13.5, 1.6);
      ctx.closePath();
      ctx.fill();
    } else {
      // Sword (and golden-hilted Master blade)
      ctx.fillStyle = '#18181b';
      ctx.fillRect(13, -5.2, 3, 10.4);
      ctx.fillStyle = wt === 'master' ? '#facc15' : accent;
      ctx.fillRect(13.5, -4.2, 2, 8.4);
      const tipX = wt === 'master' ? 39 : 34.5;
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.moveTo(15, -3.2);
      ctx.lineTo(tipX - 6.5, -3.2);
      ctx.lineTo(tipX, 0);
      ctx.lineTo(tipX - 6.5, 3.2);
      ctx.lineTo(15, 3.2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(15.5, -2.3);
      ctx.lineTo(tipX - 6.8, -2.3);
      ctx.lineTo(tipX - 1.5, 0);
      ctx.lineTo(tipX - 6.8, 2.3);
      ctx.lineTo(15.5, 2.3);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = accent;
      ctx.fillRect(16, -1.6, tipX - 24, 1.2);
    }
    ctx.restore();
  }

  private renderCaveLighting(
    ctx: CanvasRenderingContext2D,
    offsetX: number,
    offsetY: number,
  ): void {
    const biome = getBiomeForDepth(this.depth);
    const lctx = this.lightCtx;
    lctx.globalCompositeOperation = 'source-over';
    lctx.clearRect(0, 0, this.viewW, this.viewH);
    lctx.fillStyle = `rgba(8, 7, 14, ${biome.ambientDarkness})`;
    lctx.fillRect(0, 0, this.viewW, this.viewH);

    // Cut out player lantern & ore/stairs lights
    lctx.globalCompositeOperation = 'destination-out';
    const lightWorldR = (this.armor.lightRadius || 155) + Math.sin(this.elapsed * 7) * 3;
    const pScreenX = this.px * this.zoom + offsetX;
    const pScreenY = this.py * this.zoom + offsetY;
    const pScreenR = lightWorldR * this.zoom;

    const grad = lctx.createRadialGradient(pScreenX, pScreenY, pScreenR * 0.18, pScreenX, pScreenY, pScreenR);
    grad.addColorStop(0, 'rgba(0,0,0,1)');
    grad.addColorStop(0.6, 'rgba(0,0,0,0.65)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    lctx.fillStyle = grad;
    lctx.beginPath();
    lctx.arc(pScreenX, pScreenY, pScreenR, 0, Math.PI * 2);
    lctx.fill();

    // Subtle light around exit ladder & stairs down
    if (this.caveGrid) {
      const spots = [
        { x: this.caveGrid.spawnX * TILE_SIZE + 16, y: (this.caveGrid.spawnY - 1) * TILE_SIZE + 16, r: 70 },
        { x: this.caveGrid.ladderDownX * TILE_SIZE + 16, y: this.caveGrid.ladderDownY * TILE_SIZE + 16, r: 75 },
      ];
      for (const s of spots) {
        const sx = s.x * this.zoom + offsetX;
        const sy = s.y * this.zoom + offsetY;
        const sr = s.r * this.zoom;
        const sg = lctx.createRadialGradient(sx, sy, 4, sx, sy, sr);
        sg.addColorStop(0, 'rgba(0,0,0,0.85)');
        sg.addColorStop(1, 'rgba(0,0,0,0)');
        lctx.fillStyle = sg;
        lctx.beginPath();
        lctx.arc(sx, sy, sr, 0, Math.PI * 2);
        lctx.fill();
      }
    }

    ctx.drawImage(this.lightCanvas, 0, 0);

    // Subtle warm lantern tint around the blacksmith
    const warmGrad = ctx.createRadialGradient(pScreenX, pScreenY, 8, pScreenX, pScreenY, pScreenR * 0.65);
    warmGrad.addColorStop(0, 'rgba(251, 191, 36, 0.14)');
    warmGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = warmGrad;
    ctx.beginPath();
    ctx.arc(pScreenX, pScreenY, pScreenR * 0.65, 0, Math.PI * 2);
    ctx.fill();
  }

  private syncBodyState(): void {
    document.body.dataset.state = this.phase;
    document.body.dataset.backpackOpen = String(this.backpackOpen);
  }

  private pushHud(force: boolean): void {
    if (!force && !this.hudDirty && this.elapsed - this.lastHudPush < 0.12) return;
    this.hudDirty = false;
    this.lastHudPush = this.elapsed;

    const biome = getBiomeForDepth(this.depth);
    const livingBoss =
      this.isCombatZone()
        ? this.enemies.find((e) => e.isBoss && e.state !== 'ko' && e.hp > 0)
        : undefined;
    this.onHudUpdate({
      phase: this.phase,
      zone: this.zone,
      depth: this.depth,
      biomeName:
        this.zone === 'surface'
          ? 'Garden Smithy'
          : this.zone === 'house'
            ? 'Blacksmith Cottage'
            : this.zone === 'space'
              ? 'Deep Space'
              : this.zone === 'spaceship'
                ? 'Alien Spaceship'
                : this.zone === 'dungeon'
                  ? 'Secret Sanctum'
                  : this.zone === 'war'
                    ? 'Tribe War'
                    : biome.name,
      hp: Math.round(this.hp),
      maxHp: Math.round(this.maxHp),
      activeTool: this.activeTool,
      weapon: { ...this.weapon },
      pickaxe: { ...this.pickaxe },
      armor: { ...this.armor },
      stash: { ...this.stash },
      satchel: { ...this.satchel },
      alloys: [...this.alloys],
      essences: this.essences,
      satchelEssences: this.satchelEssences,
      gems: [...this.gems],
      satchelGems: [...this.satchelGems],
      gold: this.gold,
      backpackGear: [...this.backpackGear],
      upgrades: { ...this.upgrades },
      effectiveUpgrades: getEffectiveForgeUpgrades(this.upgrades, this.equippedRaces),
      forgeOpen: this.forgeOpen,
      furnaceOpen: this.furnaceOpen,
      gemModalOpen: this.gemModalOpen,
      backpackOpen: this.backpackOpen,
      raceModalOpen: this.raceModalOpen,
      blueprintModalOpen: this.blueprintModalOpen,
      unlockedBlueprints: [...this.unlockedBlueprints],
      ownedFurniture: { ...this.ownedFurniture } as Record<string, number>,
      placedFurniture: [...this.getActivePlacedFurniture()],
      placingFurnitureId: this.placingFurnitureId,
      placingRotation: this.placingRotation,
      movingFurnitureId: this.movingFurnitureId,
      movingStationKind: this.movingStationKind,
      stationPositions: {
        anvil: { ...this.getActiveStationPositions().anvil },
        furnace: { ...this.getActiveStationPositions().furnace },
        raceAltar: { ...this.getActiveStationPositions().raceAltar },
      },
      editFurnitureMode: this.editFurnitureMode,
      furnitureSidebarOpen: this.furnitureSidebarOpen,
      pedestalModalInstanceId: this.pedestalModalInstanceId,
      defeatedBossKinds: this.getAllDefeatedBossKinds(),
      houseSleeping: this.houseSleepTimer > 0,
      seatActive: Boolean(this.seatState),
      swingActive: Boolean(this.swingState),
      swingLoops: this.swingState?.fullLoops ?? 0,
      swingSpeedPct: this.swingState
        ? Math.min(100, Math.round((Math.abs(this.swingState.omega) / 10.5) * 100))
        : 0,
      swingLockedByName:
        this.coopSwingRider && this.coopSwingRider.peerId !== this.coopLocalId
          ? this.coopSwingRider.peerName
          : null,
      marshmallowModalOpen: this.marshmallowModalOpen,
      roastingPeers: Array.from(this.coopRoastingPeers.values()).map((r) => ({
        peerId: r.peerId,
        peerName: r.peerName,
        distance: r.distance,
        roast: r.roast,
        finished: r.finished,
      })),
      settingsOpen: this.settingsOpen,
      settings: { ...this.settings },
      muted: sound.muted,
      prompt: this.getCurrentPrompt(),
      toastText: this.toastText,
      livingEnemiesCount: this.isCombatZone() ? countLivingEnemies(this.enemies) : 0,
      activeBoss: livingBoss
        ? {
            name: livingBoss.name,
            title: livingBoss.bossTitle ?? '',
            hp: Math.max(0, Math.ceil(livingBoss.hp)),
            maxHp: livingBoss.maxHp,
          }
        : null,
      lastDeathLostOres: this.lastDeathLostOres,
      entryDepth: this.entryDepth,
      defeatedBossDepths: [...this.defeatedBossDepths],
      orbitCount: this.orbitGear.length,
      cosmicDropCount: this.landedCosmicPickups.length,
      rollCooldown: this.rollCooldown,
      rollMaxCooldown: this.weapon.isMaster ? 0 : ROLL_COOLDOWN * this.getRaceBonuses().cooldownMult,
      abilityCooldown: this.abilityCooldown,
      abilityMaxCooldown:
        getAbilityCooldownForItem(this.weapon, WEAPON_ABILITY_COOLDOWN) * this.getRaceBonuses().cooldownMult,
      fortuneTimer: this.fortuneTimer,
      fortuneCooldown: this.fortuneCooldown,
      fortuneMaxCooldown:
        getAbilityCooldownForItem(this.pickaxe, FORTUNE_COOLDOWN) * this.getRaceBonuses().cooldownMult,
      neighborModalOpen: this.neighborModalOpen,
      activeNeighbor: this.activeNeighbor ? { ...this.activeNeighbor } : null,
      saveSlots: this.getSaveSlotSummaries(),
      cheatCodesUsed: [...this.cheatCodesUsed],
      spaceUnlocked: this.spaceUnlocked,
      lastDeathWasSpace: this.lastDeathWasSpace,
      hasCosmicEquipped: canOpenSpacePortal(this.weapon, this.defeatedBossDepths),
      duckBossDefeated: isDuckBossDefeated(this.defeatedBossDepths),
      oxygen: Math.max(0, this.oxygen),
      maxOxygen: Math.max(0, this.maxOxygen),
      spaceshipWave: this.spaceshipWave,
      spaceshipTotalWaves: SPACESHIP_TOTAL_WAVES,
      spaceshipCleared: this.spaceshipCleared,
      dungeonWave: this.dungeonWave,
      dungeonTotalWaves: 3,
      dungeonCleared: this.dungeonCleared,
      tutorialSeen: this.tutorialSeen,
      ownedRaces: [...this.ownedRaces],
      equippedRaces: [...this.equippedRaces],
      gemFragments: this.gemFragments,
      charUpgrades: { ...this.charUpgrades },
      luckBonus: this.getRaceBonuses().luckBonus,
      amethystOrbCount: this.amethystOrbs.length,
      amethystMaxOrbs:
        this.weapon.infusedGem?.type === 'amethyst'
          ? getAmethystMaxOrbs(this.weapon.infusedGem.level)
          : 0,
      equippedPowerLevel: computeEquippedPowerLevel(this.weapon, this.pickaxe, this.armor),
      spaceDifficultyMult: getSpaceDifficultyMult(
        computeEquippedPowerLevel(this.weapon, this.pickaxe, this.armor),
        Math.hypot(this.px / SPACE_CHUNK_SIZE, this.py / SPACE_CHUNK_SIZE),
      ).hpMult,
      tribeModalOpen: this.tribeModalOpen,
      tribeId: this.tribeState.tribeId,
      tribeQp: this.tribeState.questPoints,
      tribeClaimedPassLevels: [...this.tribeState.claimedPassLevels],
      tribeDailyMissions: this.tribeState.dailyMissions.map((m) => ({ ...m })),
      tribeWeeklyMissions: this.tribeState.weeklyMissions.map((m) => ({ ...m })),
      tribeWarWins: this.tribeState.warWins,
      tribeWarLosses: this.tribeState.warLosses,
      warAlliesAlive:
        this.zone === 'war' && this.tribeState.tribeId
          ? this.warNpcs.filter(
              (n) => n.tribe === this.tribeState.tribeId && n.state !== 'ko' && n.hp > 0,
            ).length
          : 0,
      warEnemiesAlive:
        this.zone === 'war' && this.tribeState.tribeId
          ? this.warNpcs.filter(
              (n) => n.tribe !== this.tribeState.tribeId && n.state !== 'ko' && n.hp > 0,
            ).length
          : 0,
      warResult: this.warResult ? { ...this.warResult } : null,
      coalShopOpen: this.coalShopOpen,
      fuelInventory: { ...this.fuelInventory },
      skinsModalOpen: this.skinsModalOpen,
      ownedSkinIds: [...this.skinsState.ownedSkinIds],
      equippedSkins: { ...this.skinsState.equippedSkins } as Record<string, string>,
      gachaCoins: this.skinsState.gachaCoins,
      gachaTotalPulls: this.skinsState.totalPulls,
      activeSeasonId: getActiveSeason().id,
      activeSeasonName: getActiveSeason().name,
      activeSeasonCountdown: formatSeasonCountdown(getActiveSeason()),
      stats: { ...this.stats },
    });
  }

  private saveSettings(): void {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.settings));
    } catch {
      // ignore storage quota errors
    }
  }

  private loadSettings(): void {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<GameSettings>;
      this.settings = {
        screenShake: parsed.screenShake ?? true,
        soundEnabled: parsed.soundEnabled ?? true,
        autoGodHit: parsed.autoGodHit ?? false,
        autoWhiteHot: parsed.autoWhiteHot ?? false,
        autoBullseyeQuench: parsed.autoBullseyeQuench ?? false,
        unbreakableGear: parsed.unbreakableGear ?? false,
        guaranteedOrbitReturn: parsed.guaranteedOrbitReturn ?? false,
        santaTheme: parsed.santaTheme ?? false,
      };
      sound.muted = !this.settings.soundEnabled;
    } catch {
      // ignore corrupt settings
    }
  }

  private buildSaveData(): SaveData {
    return {
      stash: { ...this.stash },
      alloys: [...this.alloys],
      essences: this.essences,
      gems: [...this.gems],
      gold: this.gold,
      backpackGear: [...this.backpackGear],
      orbitGear: [...this.orbitGear],
      landedCosmicPickups: [...this.landedCosmicPickups],
      upgrades: { ...this.upgrades },
      defeatedBossDepths: [...this.defeatedBossDepths],
      defeatedBossKinds: this.getAllDefeatedBossKinds(),
      activeNeighbor: this.activeNeighbor ? { ...this.activeNeighbor } : null,
      cheatCodesUsed: [...this.cheatCodesUsed],
      spaceUnlocked: this.spaceUnlocked,
      tutorialSeen: this.tutorialSeen,
      ownedRaces: [...this.ownedRaces],
      equippedRaces: [...this.equippedRaces],
      gemFragments: this.gemFragments,
      charUpgrades: { ...this.charUpgrades },
      unlockedBlueprints: [...this.unlockedBlueprints],
      ownedFurniture: { ...this.ownedFurniture },
      placedFurniture: [...this.placedFurniture],
      stationPositions: {
        anvil: { ...this.stationPositions.anvil },
        furnace: { ...this.stationPositions.furnace },
        raceAltar: { ...this.stationPositions.raceAltar },
      },
      tribeState: this.tribeState,
      fuelInventory: { ...this.fuelInventory },
      skinsState: this.skinsState,
      weapon: { ...this.weapon },
      pickaxe: { ...this.pickaxe },
      armor: { ...this.armor },
      stats: { ...this.stats },
      entryDepth: this.entryDepth,
    };
  }

  private applySaveData(parsed: Partial<SaveData>): void {
    if (parsed.stash) {
      const clean = EMPTY_INVENTORY();
      for (const id of ORE_ORDER) {
        clean[id] = Number(parsed.stash[id] ?? 0);
      }
      this.stash = clean;
    }
    if (Array.isArray(parsed.alloys)) {
      this.alloys = parsed.alloys.filter(
        (a): a is ForgedAlloy =>
          Boolean(a && typeof a.id === 'string' && typeof a.name === 'string' && typeof a.forgePower === 'number'),
      );
    }
    if (typeof parsed.essences === 'number' && Number.isFinite(parsed.essences)) {
      this.essences = Math.max(0, Math.floor(parsed.essences));
    }
    if (typeof parsed.gold === 'number' && Number.isFinite(parsed.gold)) {
      this.gold = Math.max(0, Math.floor(parsed.gold));
    }
    if (Array.isArray(parsed.backpackGear)) {
      this.backpackGear = parsed.backpackGear
        .filter(
          (g): g is ForgedGearItem =>
            Boolean(g && typeof g.name === 'string' && typeof g.category === 'string'),
        )
        .map((g) => this.normalizeGearItem(g))
        .filter((g) => getGearDurability(g) > 0);
    }
    if (Array.isArray(parsed.orbitGear)) {
      this.orbitGear = parsed.orbitGear
        .filter(
          (g): g is ForgedGearItem =>
            Boolean(g && typeof g.name === 'string' && typeof g.category === 'string'),
        )
        .map((g) => this.normalizeGearItem(g));
    }
    if (Array.isArray(parsed.landedCosmicPickups)) {
      this.landedCosmicPickups = parsed.landedCosmicPickups
        .filter(
          (p): p is LandedCosmicPickup =>
            Boolean(
              p &&
                typeof p.id === 'number' &&
                typeof p.x === 'number' &&
                typeof p.y === 'number' &&
                p.item &&
                typeof p.item.name === 'string',
            ),
        )
        .map((p) => ({
          ...p,
          item: this.normalizeGearItem(makeCosmicGear(p.item)),
        }));
    }
    if (parsed.upgrades) {
      this.upgrades = {
        anvilLevel: Math.max(1, Math.min(MAX_STATION_UPGRADE_LEVEL, Math.round(parsed.upgrades.anvilLevel ?? 1))),
        hammerLevel: Math.max(1, Math.min(MAX_STATION_UPGRADE_LEVEL, Math.round(parsed.upgrades.hammerLevel ?? 1))),
        bellowsLevel: Math.max(1, Math.min(MAX_STATION_UPGRADE_LEVEL, Math.round(parsed.upgrades.bellowsLevel ?? 1))),
      };
    }
    if (Array.isArray(parsed.defeatedBossDepths)) {
      this.defeatedBossDepths = parsed.defeatedBossDepths.filter(
        (d): d is number => typeof d === 'number' && Number.isFinite(d) && d >= 1,
      );
    }
    if (parsed.activeNeighbor && typeof parsed.activeNeighbor.neighborName === 'string') {
      this.activeNeighbor = parsed.activeNeighbor;
    } else {
      this.activeNeighbor = null;
    }
    if (Array.isArray(parsed.cheatCodesUsed)) {
      this.cheatCodesUsed = Array.from(
        new Set(
          parsed.cheatCodesUsed
            .filter((c): c is string => typeof c === 'string' && GAMEPLAY_CHEAT_CODES.has(c.toUpperCase()))
            .map((c) => c.toUpperCase()),
        ),
      );
    } else {
      this.cheatCodesUsed = [];
    }
    this.spaceUnlocked = Boolean(parsed.spaceUnlocked);
    this.tutorialSeen = Boolean(parsed.tutorialSeen);
    const raceState = normalizeRaceState(parsed.ownedRaces, parsed.equippedRaces);
    this.ownedRaces = raceState.ownedRaces;
    this.equippedRaces = raceState.equippedRaces;
    if (typeof parsed.gemFragments === 'number' && Number.isFinite(parsed.gemFragments)) {
      this.gemFragments = Math.max(0, Math.floor(parsed.gemFragments));
    } else {
      this.gemFragments = 0;
    }
    this.charUpgrades = normalizeCharUpgrades(parsed.charUpgrades);
    const houseState = normalizeHouseState(parsed);
    this.unlockedBlueprints = houseState.unlockedBlueprints;
    this.ownedFurniture = houseState.ownedFurniture;
    this.placedFurniture = houseState.placedFurniture;
    this.stationPositions = houseState.stationPositions;
    this.defeatedBossKinds = Array.from(
      new Set([...getBossKindsFromDepths(this.defeatedBossDepths), ...houseState.defeatedBossKinds]),
    );
    this.tribeState = normalizeTribeState(parsed.tribeState);
    this.fuelInventory = normalizeFuelInventory(parsed.fuelInventory, this.stash.coal ?? 0);
    this.skinsState = normalizeSkinsState(parsed.skinsState);
    if (Array.isArray(parsed.gems)) {
      this.gems = parsed.gems
        .filter(
          (g): g is SocketGem =>
            Boolean(
              g &&
                typeof g.id === 'string' &&
                typeof g.type === 'string' &&
                g.type in GEMS &&
                typeof g.level === 'number',
            ),
        )
        .map((g) => {
          const level = Math.max(1, Math.min(MAX_GEM_LEVEL, Math.round(g.level)));
          return {
            id: g.id,
            type: g.type as GemType,
            level,
            evolved: level >= MAX_GEM_LEVEL && Boolean(g.evolved),
          };
        });
    }
    if (parsed.weapon && typeof parsed.weapon.damage === 'number') {
      this.weapon = this.normalizeGearItem(parsed.weapon);
    }
    if (parsed.pickaxe && typeof parsed.pickaxe.minePower === 'number') {
      this.pickaxe = this.normalizeGearItem(parsed.pickaxe);
    }
    if (parsed.armor && typeof parsed.armor.maxHp === 'number') {
      this.armor = this.normalizeGearItem(parsed.armor);
    }
    if (typeof parsed.entryDepth === 'number') {
      this.entryDepth = Math.max(1, Math.min(MAX_CAVE_DEPTH, parsed.entryDepth));
    }
    if (parsed.stats) {
      this.stats = {
        maxDepthReached: parsed.stats.maxDepthReached ?? 1,
        oresMined: parsed.stats.oresMined ?? 0,
        monstersDefeated: parsed.stats.monstersDefeated ?? 0,
        itemsForged: parsed.stats.itemsForged ?? 0,
        alloysSmelted: parsed.stats.alloysSmelted ?? 0,
        essencesCollected: parsed.stats.essencesCollected ?? 0,
        gemsFound: parsed.stats.gemsFound ?? 0,
      };
    }
    this.syncPlayerMaxHp(false);
    this.hp = this.maxHp;
  }

  private persistSaveSlots(): void {
    try {
      localStorage.setItem(
        SAVE_SLOTS_KEY,
        JSON.stringify(this.saveSlots.slice(0, MAX_SAVE_SLOTS)),
      );
    } catch {
      // ignore storage quota errors
    }
  }

  private loadSaveSlotsFromStorage(): void {
    try {
      const raw = localStorage.getItem(SAVE_SLOTS_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return;
      this.saveSlots = parsed
        .filter(
          (s): s is StoredSaveSlot<SaveData> =>
            Boolean(
              s &&
                typeof s.id === 'string' &&
                typeof s.name === 'string' &&
                typeof s.savedAt === 'number' &&
                s.data &&
                typeof s.data === 'object',
            ),
        )
        .slice(0, MAX_SAVE_SLOTS);
    } catch {
      // ignore corrupt save slots
    }
  }

  private saveToStorage(): void {
    try {
      const payload = this.buildSaveData();
      localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  }

  private updateCoopVisuals(dt: number): void {
    if (this.coopCaveVoteCooldown > 0) {
      this.coopCaveVoteCooldown = Math.max(0, this.coopCaveVoteCooldown - dt);
    }
    for (const peer of this.remotePeers.values()) {
      peer.x = lerpPvpValue(peer.x, peer.targetX, dt, 15);
      peer.y = lerpPvpValue(peer.y, peer.targetY, dt, 15);
    }
    // Smoothly predict the remote swing rider's pendulum motion between network packets
    if (
      this.zone === 'surface' &&
      this.coopSwingRider &&
      this.coopSwingRider.peerId !== this.coopLocalId
    ) {
      const stepped = stepSwingPhysics(
        {
          instanceId: this.coopSwingRider.instanceId,
          angle: this.coopSwingRider.angle,
          omega: this.coopSwingRider.omega,
          fullLoops: this.coopSwingRider.fullLoops,
          lastLoopIndex: Math.floor(Math.abs(this.coopSwingRider.angle) / (Math.PI * 2)),
          peakAngle: Math.abs(this.coopSwingRider.angle),
        },
        dt,
      );
      this.coopSwingRider = {
        ...this.coopSwingRider,
        angle: stepped.next.angle,
        omega: stepped.next.omega,
        fullLoops: stepped.next.fullLoops,
      };
    }
    for (let i = this.forgePopups.length - 1; i >= 0; i--) {
      this.forgePopups[i].life -= dt;
      if (this.forgePopups[i].life <= 0) {
        this.forgePopups.splice(i, 1);
      }
    }
  }

  private renderCoopPeers(ctx: CanvasRenderingContext2D): void {
    if (this.remotePeers.size === 0) return;
    const activeSwingPeerId =
      this.zone === 'surface' &&
      this.coopSwingRider &&
      this.coopSwingRider.peerId !== this.coopLocalId &&
      this.getActivePlacedFurniture().some(
        (p) => p.instanceId === this.coopSwingRider?.instanceId && p.id === 'garden_swing',
      )
        ? this.coopSwingRider.peerId
        : null;
    for (const peer of this.remotePeers.values()) {
      if (peer.zone !== this.zone) continue;
      if (this.zone === 'cave' && peer.depth !== this.depth) continue;
      // Do not draw a duplicate standing copy of a teammate currently riding the garden swing!
      if (activeSwingPeerId && peer.id === activeSwingPeerId) continue;

      const moving = Math.hypot(peer.targetX - peer.x, peer.targetY - peer.y) > 2;
      const walkFrame: 0 | 1 = moving
        ? Math.floor(peer.walkDist / 12) % 2 === 0
          ? 0
          : 1
        : 0;
      const sprite = getPlayerSprite(walkFrame, peer.armorColor, peer.armorAccent);

      ctx.save();
      ctx.translate(Math.round(peer.x), Math.round(peer.y));

      // Subtle celestial / cosmic glimmer ring
      if (peer.isCosmic || peer.isCelestial) {
        const rad = peer.isCelestial ? 22 : 17;
        const grad = ctx.createRadialGradient(0, 0, 3, 0, 0, rad);
        grad.addColorStop(0, peer.isCelestial ? 'rgba(254,240,138,0.38)' : 'rgba(192,132,252,0.32)');
        grad.addColorStop(1, 'rgba(56,189,248,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, rad, 0, Math.PI * 2);
        ctx.fill();
      }

      // Ground shadow
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.ellipse(0, 10, 9, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      // Sprite
      ctx.save();
      ctx.scale(peer.facing, 1);
      if (peer.rollActive) ctx.globalAlpha = 0.65;
      ctx.drawImage(sprite, -12, -16, 24, 24);
      ctx.restore();
      ctx.globalAlpha = 1;

      // Teammate's actual held weapon or pickaxe (matching their activeTool & weaponType)
      const peerIsPick = peer.activeTool === 'pickaxe';
      const peerAngle = peer.swingActive
        ? peer.swingAngle
        : peer.facing > 0
          ? -0.35
          : Math.PI + 0.35;
      if (peer.swingActive) {
        const isAxeReach = !peerIsPick && (peer.weaponType === 'greataxe' || peer.weaponType === 'master');
        ctx.strokeStyle =
          peer.weaponType === 'master' && !peerIsPick
            ? '#facc15'
            : (peerIsPick ? peer.isPickaxeCosmic : peer.isCosmic)
              ? '#e879f9'
              : peerIsPick
                ? peer.pickaxeAccent
                : peer.weaponAccent;
        ctx.lineWidth = peerIsPick ? 2 : isAxeReach ? 4 : 3;
        ctx.globalAlpha = 0.78;
        ctx.beginPath();
        ctx.arc(
          0,
          0,
          peerIsPick ? 24 : isAxeReach ? 34 : peer.weaponType === 'dagger' ? 18 : 26,
          peer.swingAngle - 0.75,
          peer.swingAngle + 0.75,
        );
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      this.drawSimpleTool(
        ctx,
        peerAngle,
        peerIsPick,
        peerIsPick ? null : peer.weaponType,
        peerIsPick ? peer.pickaxeColor : peer.weaponColor,
        peerIsPick ? peer.pickaxeAccent : peer.weaponAccent,
      );

      // Teammate nameplate
      ctx.font = 'bold 6.5px Silkscreen, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(10,12,20,0.82)';
      const tag = peer.isForging ? `${peer.name} [FORGING]` : peer.name;
      const w = Math.max(28, ctx.measureText(tag).width + 6);
      ctx.fillRect(-w / 2, -29, w, 10);
      ctx.fillStyle = peer.isForging ? '#fde047' : '#7dd3fc';
      ctx.fillText(tag, 0, -21.5);

      // Compact HP bar
      if (peer.maxHp > 0 && (peer.hp < peer.maxHp || this.zone !== 'surface')) {
        const ratio = Math.max(0, Math.min(1, peer.hp / peer.maxHp));
        ctx.fillStyle = 'rgba(15,23,42,0.85)';
        ctx.fillRect(-12, -18.5, 24, 3);
        ctx.fillStyle = ratio > 0.4 ? '#4ade80' : '#f87171';
        ctx.fillRect(-12, -18.5, Math.round(24 * ratio), 3);
      }

      ctx.restore();
    }
  }

  private renderCoopForgePopups(ctx: CanvasRenderingContext2D): void {
    if (this.forgePopups.length === 0) return;
    for (const pop of this.forgePopups) {
      const progress = 1 - pop.life / pop.maxLife;
      const alpha = Math.max(0, Math.min(1, (pop.life / pop.maxLife) * 1.45));

      // Golden beam of holy light from the sky for God Hit!
      if (pop.isGodHit) {
        const beamW = (1 - progress * 0.4) * 34;
        const grad = ctx.createLinearGradient(pop.x, pop.y - 260, pop.x, pop.y + 18);
        grad.addColorStop(0, 'rgba(254, 249, 195, 0)');
        grad.addColorStop(0.55, `rgba(253, 224, 71, ${(alpha * 0.42).toFixed(3)})`);
        grad.addColorStop(1, `rgba(255, 251, 235, ${(alpha * 0.72).toFixed(3)})`);
        ctx.save();
        ctx.fillStyle = grad;
        ctx.fillRect(Math.round(pop.x - beamW / 2), Math.round(pop.y - 260), Math.round(beamW), 278);

        // Bright core ray
        ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.8).toFixed(3)})`;
        ctx.fillRect(Math.round(pop.x - 3), Math.round(pop.y - 260), 6, 274);

        // Soft halo ring at their anvil/feet
        ctx.strokeStyle = `rgba(253, 224, 71, ${(alpha * 0.9).toFixed(3)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(pop.x, pop.y + 8, 12 + progress * 18, 5 + progress * 8, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Floating popup text above the forging friend
      const ty = pop.y - 38 - progress * 24;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = pop.isGodHit ? 'bold 10px Silkscreen, monospace' : 'bold 8px Silkscreen, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#0b0a10';
      ctx.fillText(pop.text, Math.round(pop.x) + 1, Math.round(ty) + 1);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, Math.round(pop.x), Math.round(ty));
      ctx.restore();
    }
  }

  private loadFromStorage(): void {
    this.loadSettings();
    this.loadSaveSlotsFromStorage();
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<SaveData>;
      this.applySaveData(parsed);
    } catch {
      // ignore corrupt save
    }
  }
}
