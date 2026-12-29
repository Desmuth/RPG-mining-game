import { useEffect, useRef, useState } from 'react';
import { BackpackModal } from './components/BackpackModal';
import { BlueprintModal } from './components/BlueprintModal';
import { CoalShopModal } from './components/CoalShopModal';
import { CoopModal } from './components/CoopModal';
import { CoopVoteBar } from './components/CoopVoteBar';
import { ForgeModal } from './components/ForgeModal';
import { FurnaceModal } from './components/FurnaceModal';
import { FurnitureSidebar } from './components/FurnitureSidebar';
import { GameHud } from './components/GameHud';
import { GameOverModal } from './components/GameOverModal';
import { GemForgeModal } from './components/GemForgeModal';
import { MarshmallowModal } from './components/MarshmallowModal';
import { NeighborModal } from './components/NeighborModal';
import { PauseModal } from './components/PauseModal';
import { PedestalModal } from './components/PedestalModal';
import { PvpArena } from './components/PvpArena';
import { PvpModal } from './components/PvpModal';
import { RaceModal } from './components/RaceModal';
import {
  DEFAULT_STATION_POSITIONS,
  getFurnitureDef,
  type FurnitureId,
  type PlacedFurniture,
  type StationKind,
} from './game/houseLogic';
import { SaveSlotsModal, type SaveSlotsModalMode } from './components/SaveSlotsModal';
import { SettingsModal } from './components/SettingsModal';
import { SkinsGachaModal } from './components/SkinsGachaModal';
import { TitleScreen } from './components/TitleScreen';
import { TouchControls } from './components/TouchControls';
import { TradeModal } from './components/TradeModal';
import { TribeModal } from './components/TribeModal';
import { TutorialOverlay } from './components/TutorialOverlay';
import { WarResultModal } from './components/WarResultModal';
import {
  canTeamEnterDepth,
  canTeamEnterSpace,
  castCoopVote,
  createCoopVote,
  createEmptyTradeOffer,
  evaluateCoopVote,
  splitLootAcrossTeam,
  updateTradeOfferInSession,
  validateTradeOffer,
  type CoopForgeEventKind,
  type CoopLootPool,
  type CoopMemberSummary,
  type CoopTradeSession,
  type CoopVoteKind,
  type CoopVoteState,
  type TradeOffer,
} from './game/coopLogic';
import {
  CoopNetworkClient,
  type CoopConnectionStatus,
  type CoopNetRole,
  type CoopWireMessage,
} from './game/coopNet';
import {
  EMPTY_INVENTORY,
  STARTER_ARMOR,
  STARTER_PICKAXE,
  STARTER_WEAPON,
} from './game/data';
import { detectTouchMobileDevice } from './game/device';
import { GameEngine } from './game/engine';
import { DEFAULT_FORGE_UPGRADES, isNameChangeAllowed } from './game/logic';
import {
  buildPvpLoadout,
  canStartPvpMatch,
  normalizeRoomCode,
  type PvpLoadout,
} from './game/pvpLogic';
import {
  PvpNetworkClient,
  type PvpConnectionStatus,
  type PvpNetRole,
  type PvpWireMessage,
} from './game/pvpNet';
import type { RaceId } from './game/races';
import type { CharUpgradeStat } from './game/upgrades';
import type {
  CrucibleIngredient,
  ForgedAlloy,
  ForgedGearItem,
  HudSnapshot,
  OreId,
  ToolSlot,
} from './game/types';

const INITIAL_HUD: HudSnapshot = {
  phase: 'title',
  zone: 'surface',
  depth: 1,
  entryDepth: 1,
  biomeName: 'Garden Smithy',
  hp: 85,
  maxHp: 85,
  activeTool: 'pickaxe',
  weapon: { ...STARTER_WEAPON },
  pickaxe: { ...STARTER_PICKAXE },
  armor: { ...STARTER_ARMOR },
  stash: EMPTY_INVENTORY(),
  satchel: EMPTY_INVENTORY(),
  alloys: [],
  essences: 0,
  satchelEssences: 0,
  gems: [],
  satchelGems: [],
  gold: 0,
  backpackGear: [],
  upgrades: DEFAULT_FORGE_UPGRADES(),
  forgeOpen: false,
  furnaceOpen: false,
  gemModalOpen: false,
  backpackOpen: false,
  settingsOpen: false,
  settings: {
    screenShake: true,
    soundEnabled: true,
    autoGodHit: false,
    autoWhiteHot: false,
    autoBullseyeQuench: false,
    unbreakableGear: false,
    guaranteedOrbitReturn: false,
    santaTheme: false,
  },
  muted: false,
  prompt: null,
  toastText: null,
  livingEnemiesCount: 0,
  activeBoss: null,
  lastDeathLostOres: 0,
  defeatedBossDepths: [],
  rollCooldown: 0,
  rollMaxCooldown: 2,
  abilityCooldown: 0,
  abilityMaxCooldown: 5,
  neighborModalOpen: false,
  activeNeighbor: null,
  saveSlots: [],
  stats: {
    maxDepthReached: 1,
    oresMined: 0,
    monstersDefeated: 0,
    itemsForged: 0,
    alloysSmelted: 0,
    essencesCollected: 0,
    gemsFound: 0,
  },
};

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [hasSave, setHasSave] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(() => detectTouchMobileDevice());
  const [backpackTab, setBackpackTab] = useState<'inventory' | 'upgrades'>('inventory');
  const [saveSlotsModalMode, setSaveSlotsModalMode] = useState<SaveSlotsModalMode | null>(null);

  // 1v1 PvP state (serverless PeerJS WebRTC)
  const [pvpOpen, setPvpOpen] = useState(false);
  const [pvpInMatch, setPvpInMatch] = useState(false);
  const [pvpPlayerName, setPvpPlayerName] = useState(() => {
    try {
      return localStorage.getItem('hearth_hollow_pvp_name') || 'Blacksmith';
    } catch {
      return 'Blacksmith';
    }
  });
  const [nameError, setNameError] = useState<string | null>(null);
  const [pvpRole, setPvpRole] = useState<PvpNetRole | null>(null);
  const [pvpStatus, setPvpStatus] = useState<PvpConnectionStatus>('idle');
  const [pvpStatusDetail, setPvpStatusDetail] = useState('');
  const [pvpRoomCode, setPvpRoomCode] = useState('');
  const [pvpHostLoadout, setPvpHostLoadout] = useState<PvpLoadout | null>(null);
  const [pvpGuestLoadout, setPvpGuestLoadout] = useState<PvpLoadout | null>(null);
  const [pvpNoCheatsOnly, setPvpNoCheatsOnly] = useState(false);
  const [pvpMatchSanta, setPvpMatchSanta] = useState(false);

  const pvpNetRef = useRef<PvpNetworkClient | null>(null);
  const myPvpLoadout = buildPvpLoadout(
    pvpPlayerName,
    hud.weapon,
    hud.armor,
    hud.settings,
    hud.cheatCodesUsed ?? [],
  );
  const myLoadoutRef = useRef<PvpLoadout>(myPvpLoadout);
  const hostLoadoutRef = useRef<PvpLoadout | null>(pvpHostLoadout);
  const guestLoadoutRef = useRef<PvpLoadout | null>(pvpGuestLoadout);
  const noCheatsOnlyRef = useRef<boolean>(pvpNoCheatsOnly);
  const pvpRoleRef = useRef<PvpNetRole | null>(pvpRole);
  const santaThemeRef = useRef<boolean>(Boolean(hud.settings.santaTheme));

  myLoadoutRef.current = myPvpLoadout;
  hostLoadoutRef.current = pvpHostLoadout;
  guestLoadoutRef.current = pvpGuestLoadout;
  noCheatsOnlyRef.current = pvpNoCheatsOnly;
  pvpRoleRef.current = pvpRole;
  santaThemeRef.current = Boolean(hud.settings.santaTheme);

  // Team Co-op state (max 4 players, serverless PeerJS star topology)
  const [coopOpen, setCoopOpen] = useState(false);
  const [coopRole, setCoopRole] = useState<CoopNetRole | null>(null);
  const [coopStatus, setCoopStatus] = useState<CoopConnectionStatus>('idle');
  const [coopStatusDetail, setCoopStatusDetail] = useState('');
  const [coopRoomCode, setCoopRoomCode] = useState('');
  const [coopSelfId, setCoopSelfId] = useState('local');
  const [coopMembers, setCoopMembers] = useState<CoopMemberSummary[]>([]);
  const [coopVote, setCoopVote] = useState<CoopVoteState | null>(null);
  const [coopNowMs, setCoopNowMs] = useState(() => Date.now());
  const [coopTrade, setCoopTrade] = useState<CoopTradeSession | null>(null);
  const [coopTradePartnerName, setCoopTradePartnerName] = useState('Ally');

  const coopNetRef = useRef<CoopNetworkClient | null>(null);
  const coopRoleRef = useRef<CoopNetRole | null>(coopRole);
  const coopSelfIdRef = useRef<string>(coopSelfId);
  const coopMembersRef = useRef<CoopMemberSummary[]>(coopMembers);
  const coopVoteRef = useRef<CoopVoteState | null>(coopVote);
  const coopTradeRef = useRef<CoopTradeSession | null>(coopTrade);
  const coopNameRef = useRef<string>(pvpPlayerName);
  const coopRoomCodeRef = useRef<string>(coopRoomCode);
  const coopSeenEventIdsRef = useRef<Set<string>>(new Set());
  const hudRef = useRef<HudSnapshot>(hud);

  coopRoleRef.current = coopRole;
  coopSelfIdRef.current = coopSelfId;
  coopMembersRef.current = coopMembers;
  coopVoteRef.current = coopVote;
  coopTradeRef.current = coopTrade;
  coopNameRef.current = pvpPlayerName;
  coopRoomCodeRef.current = coopRoomCode;
  hudRef.current = hud;

  const markEventSeen = (eventId: string): boolean => {
    const set = coopSeenEventIdsRef.current;
    if (set.has(eventId)) return true;
    set.add(eventId);
    if (set.size > 400) {
      const oldest = set.values().next().value;
      if (oldest) set.delete(oldest);
    }
    return false;
  };

  const makeEventId = (prefix: string): string =>
    `${prefix}-${coopSelfIdRef.current || 'p'}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  useEffect(() => {
    const syncDevice = () => setIsTouchDevice(detectTouchMobileDevice());
    syncDevice();
    const mql = window.matchMedia?.('(pointer: coarse)');
    mql?.addEventListener?.('change', syncDevice);
    return () => {
      mql?.removeEventListener?.('change', syncDevice);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new GameEngine(canvas, (snapshot) => {
      setHud(snapshot);
    });
    engineRef.current = engine;
    setHasSave(engine.hasSavedProgress());
    engine.startLoop();

    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      engine.startGame(false);
    }

    return () => {
      engine.destroy();
      engineRef.current = null;
      pvpNetRef.current?.cleanup();
      pvpNetRef.current = null;
      coopNetRef.current?.cleanup();
      coopNetRef.current = null;
    };
  }, []);

  // Sync engine co-op state & callbacks whenever team membership changes
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.setCoopTeamState(Math.max(1, coopMembers.length), coopSelfId, coopMembers);
  }, [coopMembers, coopSelfId]);

  const syncHostRoster = (nextMembers: CoopMemberSummary[]) => {
    coopMembersRef.current = nextMembers;
    setCoopMembers(nextMembers);
    coopNetRef.current?.broadcast({
      type: 'coop:roster',
      members: nextMembers,
      roomCode: coopRoomCodeRef.current,
    });
  };

  const checkTeamGateForVote = (kind: CoopVoteKind, targetDepth: number): { ok: boolean; reason: string | null } => {
    const members = coopMembersRef.current;
    if (members.length <= 1) return { ok: true, reason: null };
    if (kind === 'enter_space') {
      return canTeamEnterSpace(members);
    }
    if (kind === 'enter_cave') {
      return canTeamEnterDepth(members, targetDepth);
    }
    if (kind === 'descend' && targetDepth > 1) {
      // Allow advancing one floor forward together once everyone reached the current floor.
      return canTeamEnterDepth(members, targetDepth - 1);
    }
    return { ok: true, reason: null };
  };

  const startCoopVoteAsHost = (
    kind: CoopVoteKind,
    targetDepth: number,
    seed: number,
    proposerId: string,
    proposerName: string,
  ) => {
    if (coopVoteRef.current) return;
    const gate = checkTeamGateForVote(kind, targetDepth);
    if (!gate.ok) {
      engineRef.current?.showToast(gate.reason ?? 'A teammate has not unlocked that area yet.');
      return;
    }
    const ids = coopMembersRef.current.map((m) => m.id);
    if (ids.length <= 1) {
      if (kind === 'enter_cave' || kind === 'descend') {
        engineRef.current?.enterCaveCoop(targetDepth, seed);
      } else if (kind === 'enter_space') {
        engineRef.current?.enterSpaceCoop(seed);
      } else {
        engineRef.current?.enterDungeonCoop(seed);
      }
      return;
    }
    const vote = createCoopVote({
      id: makeEventId('vote'),
      kind,
      targetDepth,
      seed,
      proposerId,
      proposerName,
      memberIds: ids,
      nowMs: Date.now(),
    });
    coopVoteRef.current = vote;
    setCoopVote(vote);
    coopNetRef.current?.broadcast({ type: 'coop:vote_sync', vote });
    engineRef.current?.showToast(
      kind === 'enter_space'
        ? 'Vote started: Waiting for teammates to enter Space...'
        : kind === 'enter_dungeon'
          ? 'Vote started: Waiting for teammates to enter Dungeon...'
          : `Vote started: Waiting for teammates to enter Depth ${targetDepth}...`,
    );
  };

  const applyCoopVoteDecisionAsHost = (
    voteId: string,
    memberId: string,
    decision: 'agree' | 'decline',
  ) => {
    const cur = coopVoteRef.current;
    if (!cur || cur.id !== voteId) return;
    const next = castCoopVote(cur, memberId, decision);
    const outcome = evaluateCoopVote(next, Date.now());
    if (outcome === 'approved') {
      const eventId = makeEventId('vexec');
      coopVoteRef.current = null;
      setCoopVote(null);
      coopNetRef.current?.broadcast({ type: 'coop:vote_sync', vote: null });
      coopNetRef.current?.broadcast({
        type: 'coop:vote_exec',
        eventId,
        kind: next.kind,
        targetDepth: next.targetDepth,
        seed: next.seed,
      });
      if (!markEventSeen(eventId)) {
        if (next.kind === 'enter_cave' || next.kind === 'descend') {
          engineRef.current?.enterCaveCoop(next.targetDepth, next.seed);
        } else if (next.kind === 'enter_space') {
          engineRef.current?.enterSpaceCoop(next.seed);
        } else {
          engineRef.current?.enterDungeonCoop(next.seed);
        }
      }
      setCoopOpen(false);
    } else if (outcome === 'declined' || outcome === 'expired') {
      coopVoteRef.current = null;
      setCoopVote(null);
      coopNetRef.current?.broadcast({ type: 'coop:vote_sync', vote: null });
    } else {
      coopVoteRef.current = next;
      setCoopVote(next);
      coopNetRef.current?.broadcast({ type: 'coop:vote_sync', vote: next });
    }
  };

  const ensureCoopNet = (): CoopNetworkClient => {
    if (coopNetRef.current) return coopNetRef.current;
    const client = new CoopNetworkClient({
      onStatus: (status, detail) => {
        setCoopStatus(status);
        setCoopStatusDetail(detail ?? '');
        if (client.roomCode) setCoopRoomCode(client.roomCode);
        if (client.selfId) {
          setCoopSelfId(client.selfId);
          coopSelfIdRef.current = client.selfId;
        }
        if ((status === 'waiting' || status === 'connected') && client.role === 'host') {
          const selfSummary = engineRef.current?.getLocalCoopMemberSummary(
            client.selfId || 'host',
            coopNameRef.current,
            true,
          );
          if (selfSummary) {
            const others = coopMembersRef.current.filter((m) => m.id !== selfSummary.id);
            syncHostRoster([selfSummary, ...others]);
          }
        }
        if (status === 'connected' && client.role === 'guest') {
          const selfSummary = engineRef.current?.getLocalCoopMemberSummary(
            client.selfId || 'guest',
            coopNameRef.current,
            false,
          );
          if (selfSummary) {
            client.broadcast({ type: 'coop:hello', member: selfSummary });
          }
        }
      },
      onMessage: (msg: CoopWireMessage, fromPeerId: string) => {
        const engine = engineRef.current;
        if (msg.type === 'coop:hello') {
          if (coopRoleRef.current === 'host') {
            const selfSummary = engine?.getLocalCoopMemberSummary(
              coopSelfIdRef.current || 'host',
              coopNameRef.current,
              true,
            );
            const others = coopMembersRef.current.filter(
              (m) => m.id !== msg.member.id && m.id !== selfSummary?.id,
            );
            const next = selfSummary ? [selfSummary, ...others, msg.member] : [...others, msg.member];
            syncHostRoster(next);
            const curHud = hudRef.current;
            client.sendTo(fromPeerId, {
              type: 'coop:garden_sync',
              placedFurniture: (curHud.placedFurniture ?? []) as PlacedFurniture[],
              stationPositions: curHud.stationPositions ?? DEFAULT_STATION_POSITIONS,
              swingRider: engine?.getCurrentSwingRider() ?? null,
            });
          }
        } else if (msg.type === 'coop:roster') {
          coopMembersRef.current = msg.members;
          setCoopMembers(msg.members);
          if (msg.roomCode) setCoopRoomCode(msg.roomCode);
        } else if (msg.type === 'coop:pose') {
          const member = coopMembersRef.current.find((m) => m.id === msg.pose.id);
          engine?.upsertRemotePeerPose(msg.pose, member?.name);
          // Safety net: if a Guest is inside the same cave depth as the Host with a different seed, resync immediately.
          if (
            coopRoleRef.current === 'guest' &&
            member?.isHost &&
            msg.pose.zone === 'cave' &&
            typeof msg.pose.caveSeed === 'number' &&
            msg.pose.caveSeed > 0 &&
            engine &&
            engine.getCurrentCaveDepth() === msg.pose.depth &&
            engine.getCurrentCaveSeed() !== msg.pose.caveSeed
          ) {
            engine.enterCaveCoop(msg.pose.depth, msg.pose.caveSeed);
          }
          // Safety net: if a Guest is inside Space with the Host on a different spaceSeed, resync immediately.
          if (
            coopRoleRef.current === 'guest' &&
            member?.isHost &&
            msg.pose.zone === 'space' &&
            typeof msg.pose.spaceSeed === 'number' &&
            msg.pose.spaceSeed > 0 &&
            engine &&
            engine.getCurrentSpaceSeed() > 0 &&
            engine.getCurrentSpaceSeed() !== msg.pose.spaceSeed
          ) {
            engine.enterSpaceCoop(msg.pose.spaceSeed);
          }
          // Only trigger React state update when summary fields actually change (avoids 20Hz re-renders)
          const luckChanged =
            typeof msg.pose.luckBonus === 'number' &&
            Math.abs((member?.luckBonus ?? 0) - msg.pose.luckBonus) > 0.001;
          const toolChanged =
            msg.pose.activeTool !== undefined && member?.activeTool !== msg.pose.activeTool;
          const depthUnlockChanged =
            typeof msg.pose.maxDepthReached === 'number' &&
            (member?.maxDepthReached ?? 1) !== msg.pose.maxDepthReached;
          const spaceUnlockChanged =
            typeof msg.pose.spacePortalUnlocked === 'boolean' &&
            Boolean(member?.spacePortalUnlocked) !== msg.pose.spacePortalUnlocked;
          if (
            member &&
            (member.zone !== msg.pose.zone ||
              member.depth !== msg.pose.depth ||
              member.hp !== msg.pose.hp ||
              member.maxHp !== msg.pose.maxHp ||
              member.isForging !== msg.pose.isForging ||
              luckChanged ||
              toolChanged ||
              depthUnlockChanged ||
              spaceUnlockChanged)
          ) {
            const nextSummary = coopMembersRef.current.map((m) =>
              m.id === msg.pose.id
                ? {
                    ...m,
                    zone: msg.pose.zone,
                    depth: msg.pose.depth,
                    hp: msg.pose.hp,
                    maxHp: msg.pose.maxHp,
                    isForging: msg.pose.isForging,
                    luckBonus: msg.pose.luckBonus ?? m.luckBonus,
                    activeTool: msg.pose.activeTool ?? m.activeTool,
                    weaponType: msg.pose.weaponType ?? m.weaponType,
                    maxDepthReached: msg.pose.maxDepthReached ?? m.maxDepthReached,
                    spacePortalUnlocked: msg.pose.spacePortalUnlocked ?? m.spacePortalUnlocked,
                  }
                : m,
            );
            coopMembersRef.current = nextSummary;
            setCoopMembers(nextSummary);
          }
        } else if (msg.type === 'coop:forge') {
          if (!markEventSeen(msg.event.eventId)) {
            engine?.pushRemoteForgePopup(msg.event);
          }
        } else if (msg.type === 'coop:loot') {
          if (coopRoleRef.current === 'host') {
            client.broadcastExcept(msg, fromPeerId);
          }
          if (!markEventSeen(msg.eventId)) {
            const myShare = msg.shares.find((s) => s.memberId === coopSelfIdRef.current);
            if (myShare) {
              engine?.grantCoopLoot(myShare, msg.sourceLabel);
            }
          }
        } else if (msg.type === 'coop:vote_start') {
          if (coopRoleRef.current === 'host') {
            startCoopVoteAsHost(
              msg.kind,
              msg.targetDepth,
              msg.seed,
              msg.proposerId,
              msg.proposerName,
            );
          }
        } else if (msg.type === 'coop:vote_sync') {
          coopVoteRef.current = msg.vote;
          setCoopVote(msg.vote);
        } else if (msg.type === 'coop:vote_cast') {
          if (coopRoleRef.current === 'host') {
            applyCoopVoteDecisionAsHost(msg.voteId, msg.memberId, msg.decision);
          }
        } else if (msg.type === 'coop:vote_exec') {
          if (!markEventSeen(msg.eventId)) {
            if (msg.kind === 'enter_cave' || msg.kind === 'descend') {
              engine?.enterCaveCoop(msg.targetDepth, msg.seed);
            } else if (msg.kind === 'enter_space') {
              engine?.enterSpaceCoop(msg.seed);
            } else {
              engine?.enterDungeonCoop(msg.seed);
            }
            setCoopOpen(false);
          }
        } else if (msg.type === 'coop:trade_open') {
          if (coopRoleRef.current === 'host' && msg.toId !== coopSelfIdRef.current) {
            client.sendTo(msg.toId, msg);
            return;
          }
          if (msg.toId === coopSelfIdRef.current) {
            const session: CoopTradeSession = {
              tradeId: msg.tradeId,
              peerAId: msg.fromId,
              peerBId: msg.toId,
              offerA: createEmptyTradeOffer(),
              offerB: createEmptyTradeOffer(),
              readyA: false,
              readyB: false,
              confirmedA: false,
              confirmedB: false,
            };
            coopTradeRef.current = session;
            setCoopTrade(session);
            setCoopTradePartnerName(msg.fromName);
            setCoopOpen(false);
          }
        } else if (msg.type === 'coop:trade_offer') {
          const cur = coopTradeRef.current;
          if (!cur || cur.tradeId !== msg.tradeId) {
            if (coopRoleRef.current === 'host') client.broadcastExcept(msg, fromPeerId);
            return;
          }
          const side: 'A' | 'B' = cur.peerAId === msg.fromId ? 'A' : 'B';
          const next = updateTradeOfferInSession(cur, side, msg.offer);
          coopTradeRef.current = next;
          setCoopTrade(next);
        } else if (msg.type === 'coop:trade_ready') {
          const cur = coopTradeRef.current;
          if (!cur || cur.tradeId !== msg.tradeId) {
            if (coopRoleRef.current === 'host') client.broadcastExcept(msg, fromPeerId);
            return;
          }
          const next: CoopTradeSession =
            cur.peerAId === msg.fromId
              ? { ...cur, readyA: msg.ready, confirmedA: false, confirmedB: false }
              : { ...cur, readyB: msg.ready, confirmedA: false, confirmedB: false };
          coopTradeRef.current = next;
          setCoopTrade(next);
        } else if (msg.type === 'coop:trade_confirm') {
          const cur = coopTradeRef.current;
          if (!cur || cur.tradeId !== msg.tradeId) {
            if (coopRoleRef.current === 'host') client.broadcastExcept(msg, fromPeerId);
            return;
          }
          const next: CoopTradeSession =
            cur.peerAId === msg.fromId
              ? { ...cur, confirmedA: msg.confirmed }
              : { ...cur, confirmedB: msg.confirmed };
          coopTradeRef.current = next;
          setCoopTrade(next);
          if (next.confirmedA && next.confirmedB) {
            const eventId = makeEventId('trcommit');
            const commitMsg: CoopWireMessage = {
              type: 'coop:trade_commit',
              eventId,
              session: next,
            };
            client.broadcast(commitMsg);
            if (!markEventSeen(eventId)) {
              const iAmA = next.peerAId === coopSelfIdRef.current;
              const give = iAmA ? next.offerA : next.offerB;
              const receive = iAmA ? next.offerB : next.offerA;
              const inv = engine?.getTradeInventorySnapshot();
              if (inv && validateTradeOffer(inv, give).ok) {
                engine?.applyCoopTrade(give, receive);
              }
              coopTradeRef.current = null;
              setCoopTrade(null);
            }
          }
        } else if (msg.type === 'coop:trade_commit') {
          if (coopRoleRef.current === 'host') client.broadcastExcept(msg, fromPeerId);
          if (!markEventSeen(msg.eventId)) {
            const iAmA = msg.session.peerAId === coopSelfIdRef.current;
            const iAmB = msg.session.peerBId === coopSelfIdRef.current;
            if (iAmA || iAmB) {
              const give = iAmA ? msg.session.offerA : msg.session.offerB;
              const receive = iAmA ? msg.session.offerB : msg.session.offerA;
              const inv = engine?.getTradeInventorySnapshot();
              if (inv && validateTradeOffer(inv, give).ok) {
                engine?.applyCoopTrade(give, receive);
              }
              coopTradeRef.current = null;
              setCoopTrade(null);
            }
          }
        } else if (msg.type === 'coop:trade_cancel' || msg.type === 'coop:trade_decline') {
          if (coopRoleRef.current === 'host') client.broadcastExcept(msg, fromPeerId);
          if (coopTradeRef.current?.tradeId === msg.tradeId) {
            coopTradeRef.current = null;
            setCoopTrade(null);
          }
        } else if (msg.type === 'coop:garden_sync') {
          if (coopRoleRef.current === 'guest') {
            engine?.applyCoopGardenSync(
              msg.placedFurniture,
              msg.stationPositions,
              msg.swingRider,
            );
          }
        } else if (msg.type === 'coop:swing_req') {
          if (coopRoleRef.current === 'host') {
            const currentRider = engine?.getCurrentSwingRider() ?? null;
            if (currentRider && currentRider.peerId !== msg.peerId) {
              client.sendTo(fromPeerId, {
                type: 'coop:swing_denied',
                instanceId: msg.instanceId,
                occupiedBy: currentRider.peerName,
              });
            } else {
              const nextRider = {
                instanceId: msg.instanceId,
                peerId: msg.peerId,
                peerName: msg.peerName,
                angle: 0,
                omega: 0,
                fullLoops: 0,
              };
              engine?.applyCoopSwingState(nextRider);
              client.broadcast({ type: 'coop:swing_state', rider: nextRider });
            }
          }
        } else if (msg.type === 'coop:swing_state') {
          engine?.applyCoopSwingState(msg.rider);
          if (coopRoleRef.current === 'host') {
            client.broadcastExcept(msg, fromPeerId);
          }
        } else if (msg.type === 'coop:swing_denied') {
          engine?.handleCoopSwingDenied(msg.occupiedBy);
        } else if (msg.type === 'coop:swing_leave') {
          if (coopRoleRef.current === 'host') {
            const currentRider = engine?.getCurrentSwingRider() ?? null;
            if (
              currentRider &&
              currentRider.peerId === msg.peerId &&
              currentRider.instanceId === msg.instanceId
            ) {
              engine?.applyCoopSwingState(null);
              client.broadcast({ type: 'coop:swing_state', rider: null });
            }
          }
        } else if (msg.type === 'coop:roast_state') {
          engine?.applyCoopRoastState(msg.peerId, msg.state);
          if (coopRoleRef.current === 'host') {
            client.broadcastExcept(msg, fromPeerId);
          }
        } else if (msg.type === 'coop:leave') {
          if (coopRoleRef.current === 'host') {
            engine?.removeRemotePeer(msg.memberId);
            engine?.applyCoopRoastState(msg.memberId, null);
            const curRider = engine?.getCurrentSwingRider() ?? null;
            if (curRider?.peerId === msg.memberId) {
              engine?.applyCoopSwingState(null);
              client.broadcast({ type: 'coop:swing_state', rider: null });
            }
            const next = coopMembersRef.current.filter((m) => m.id !== msg.memberId);
            syncHostRoster(next);
          }
        }
      },
      onPeerDisconnect: (peerId) => {
        const engine = engineRef.current;
        engine?.removeRemotePeer(peerId);
        engine?.applyCoopRoastState(peerId, null);
        if (coopRoleRef.current === 'host') {
          const curRider = engine?.getCurrentSwingRider() ?? null;
          if (curRider?.peerId === peerId) {
            engine?.applyCoopSwingState(null);
            client.broadcast({ type: 'coop:swing_state', rider: null });
          }
          const next = coopMembersRef.current.filter((m) => m.id !== peerId);
          syncHostRoster(next);
        } else {
          engine?.clearCoopGardenSync();
          setCoopMembers([]);
          setCoopVote(null);
          setCoopTrade(null);
        }
      },
    });
    coopNetRef.current = client;
    return client;
  };

  // Register engine co-op callbacks (loot multiplier/split + unanimous vote hooks)
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.setCoopCallbacks({
      onDistributeLoot: (pool: CoopLootPool, sourceLabel: string) => {
        const ids = coopMembersRef.current.map((m) => m.id);
        if (ids.length <= 1) return;
        const shares = splitLootAcrossTeam(pool, ids);
        const eventId = makeEventId('loot');
        coopNetRef.current?.broadcast({
          type: 'coop:loot',
          eventId,
          shares,
          sourceLabel,
        });
        if (!markEventSeen(eventId)) {
          const myShare = shares.find((s) => s.memberId === coopSelfIdRef.current);
          if (myShare) {
            engine.grantCoopLoot(myShare, sourceLabel);
          }
        }
      },
      onRequestVote: (kind: CoopVoteKind, targetDepth: number, seed: number) => {
        const gate = checkTeamGateForVote(kind, targetDepth);
        if (!gate.ok) {
          engineRef.current?.showToast(gate.reason ?? 'A teammate has not unlocked that area yet.');
          return;
        }
        const proposerId = coopSelfIdRef.current || 'local';
        const proposerName = coopNameRef.current || 'Blacksmith';
        if (coopRoleRef.current === 'host') {
          startCoopVoteAsHost(kind, targetDepth, seed, proposerId, proposerName);
        } else {
          coopNetRef.current?.broadcast({
            type: 'coop:vote_start',
            kind,
            targetDepth,
            seed,
            proposerId,
            proposerName,
          });
          engineRef.current?.showToast(
            kind === 'enter_space'
              ? 'Vote requested: Waiting for teammates to enter Space...'
              : kind === 'enter_dungeon'
                ? 'Vote requested: Waiting for teammates to enter Dungeon...'
                : `Vote requested: Waiting for teammates to enter Depth ${targetDepth}...`,
          );
        }
      },
      onGardenChanged: (placed, stations) => {
        if (coopRoleRef.current === 'host') {
          coopNetRef.current?.broadcast({
            type: 'coop:garden_sync',
            placedFurniture: placed,
            stationPositions: stations,
            swingRider: engineRef.current?.getCurrentSwingRider() ?? null,
          });
        }
      },
      onSwingRequest: (instanceId) => {
        if (coopRoleRef.current === 'guest') {
          coopNetRef.current?.broadcast({
            type: 'coop:swing_req',
            instanceId,
            peerId: coopSelfIdRef.current || 'guest',
            peerName: coopNameRef.current || 'Ally',
          });
        }
      },
      onSwingLeave: (instanceId) => {
        if (coopRoleRef.current === 'guest') {
          coopNetRef.current?.broadcast({
            type: 'coop:swing_leave',
            instanceId,
            peerId: coopSelfIdRef.current || 'guest',
          });
        }
      },
      onSwingState: (rider) => {
        if (!coopRoleRef.current) return;
        const net = coopNetRef.current;
        if (!net) return;
        if (rider === null) {
          net.broadcast({ type: 'coop:swing_state', rider: null });
        } else {
          net.broadcastFast({ type: 'coop:swing_state', rider });
        }
      },
      onRoastState: (state) => {
        if (coopRoleRef.current) {
          coopNetRef.current?.broadcast({
            type: 'coop:roast_state',
            peerId: coopSelfIdRef.current || 'local',
            state,
          });
        }
      },
    });
    return () => {
      engine.setCoopCallbacks(null);
    };
  }, []);

  // Broadcast local position/state at ~20Hz via unreliable fast channel while in a team
  useEffect(() => {
    if (!coopRole) return;
    const timer = window.setInterval(() => {
      const engine = engineRef.current;
      const net = coopNetRef.current;
      const selfId = coopSelfIdRef.current;
      if (!engine || !net || !selfId) return;
      const pose = engine.getLocalCoopPoseSnapshot(selfId);
      net.broadcastFast({ type: 'coop:pose', pose });
    }, 50);
    return () => window.clearInterval(timer);
  }, [coopRole]);

  // Vote countdown ticker
  useEffect(() => {
    if (!coopVote) return;
    const timer = window.setInterval(() => {
      const now = Date.now();
      setCoopNowMs(now);
      if (coopRoleRef.current === 'host' && coopVoteRef.current) {
        const outcome = evaluateCoopVote(coopVoteRef.current, now);
        if (outcome === 'expired') {
          coopVoteRef.current = null;
          setCoopVote(null);
          coopNetRef.current?.broadcast({ type: 'coop:vote_sync', vote: null });
        }
      }
    }, 500);
    return () => window.clearInterval(timer);
  }, [coopVote]);

  const handleHostCoop = () => {
    const net = ensureCoopNet();
    setCoopRole('host');
    net.host();
  };

  const handleJoinCoop = (code: string) => {
    const net = ensureCoopNet();
    setCoopRole('guest');
    setCoopRoomCode(normalizeRoomCode(code));
    net.join(code);
  };

  const handleLeaveCoop = () => {
    const selfId = coopSelfIdRef.current;
    if (coopNetRef.current && selfId) {
      coopNetRef.current.broadcast({ type: 'coop:leave', memberId: selfId });
    }
    coopNetRef.current?.cleanup();
    coopNetRef.current = null;
    engineRef.current?.clearCoopGardenSync();
    setCoopRole(null);
    setCoopStatus('idle');
    setCoopStatusDetail('');
    setCoopRoomCode('');
    setCoopMembers([]);
    setCoopVote(null);
    setCoopTrade(null);
  };

  const handleCoopEnterMines = () => {
    const targetDepth = Math.max(1, hud.entryDepth ?? 1);
    const seed = (Date.now() & 0xffffff) + targetDepth * 313;
    if (coopMembersRef.current.length <= 1) {
      engineRef.current?.enterCaveCoop(targetDepth, seed);
      setCoopOpen(false);
      return;
    }
    const gate = checkTeamGateForVote('enter_cave', targetDepth);
    if (!gate.ok) {
      engineRef.current?.showToast(gate.reason ?? 'A teammate has not unlocked that depth yet.');
      return;
    }
    if (coopRoleRef.current === 'host') {
      startCoopVoteAsHost(
        'enter_cave',
        targetDepth,
        seed,
        coopSelfIdRef.current || 'host',
        coopNameRef.current || 'Host',
      );
      setCoopOpen(false);
    } else {
      coopNetRef.current?.broadcast({
        type: 'coop:vote_start',
        kind: 'enter_cave',
        targetDepth,
        seed,
        proposerId: coopSelfIdRef.current || 'guest',
        proposerName: coopNameRef.current || 'Ally',
      });
      engineRef.current?.showToast(`Vote requested: Waiting for teammates to enter Depth ${targetDepth}...`);
      setCoopOpen(false);
    }
  };

  const handleCoopVoteDecision = (decision: 'agree' | 'decline') => {
    const cur = coopVoteRef.current;
    if (!cur) return;
    if (coopRoleRef.current === 'host') {
      applyCoopVoteDecisionAsHost(cur.id, coopSelfIdRef.current, decision);
    } else {
      coopNetRef.current?.broadcast({
        type: 'coop:vote_cast',
        voteId: cur.id,
        memberId: coopSelfIdRef.current,
        decision,
      });
    }
  };

  const handleStartCoopTrade = (target: CoopMemberSummary) => {
    const selfId = coopSelfIdRef.current;
    if (!selfId || target.id === selfId) return;
    const tradeId = makeEventId('trade');
    const session: CoopTradeSession = {
      tradeId,
      peerAId: selfId,
      peerBId: target.id,
      offerA: createEmptyTradeOffer(),
      offerB: createEmptyTradeOffer(),
      readyA: false,
      readyB: false,
      confirmedA: false,
      confirmedB: false,
    };
    coopTradeRef.current = session;
    setCoopTrade(session);
    setCoopTradePartnerName(target.name);
    setCoopOpen(false);
    coopNetRef.current?.broadcast({
      type: 'coop:trade_open',
      tradeId,
      fromId: selfId,
      fromName: coopNameRef.current || 'Blacksmith',
      toId: target.id,
      toName: target.name,
    });
  };

  const handleUpdateTradeOffer = (nextOffer: TradeOffer) => {
    const cur = coopTradeRef.current;
    if (!cur) return;
    const side: 'A' | 'B' = cur.peerAId === coopSelfIdRef.current ? 'A' : 'B';
    const next = updateTradeOfferInSession(cur, side, nextOffer);
    coopTradeRef.current = next;
    setCoopTrade(next);
    coopNetRef.current?.broadcast({
      type: 'coop:trade_offer',
      tradeId: cur.tradeId,
      fromId: coopSelfIdRef.current,
      offer: nextOffer,
    });
  };

  const handleToggleTradeReady = () => {
    const cur = coopTradeRef.current;
    if (!cur) return;
    const isA = cur.peerAId === coopSelfIdRef.current;
    const nextReady = !(isA ? cur.readyA : cur.readyB);
    const next: CoopTradeSession = isA
      ? { ...cur, readyA: nextReady, confirmedA: false, confirmedB: false }
      : { ...cur, readyB: nextReady, confirmedA: false, confirmedB: false };
    coopTradeRef.current = next;
    setCoopTrade(next);
    coopNetRef.current?.broadcast({
      type: 'coop:trade_ready',
      tradeId: cur.tradeId,
      fromId: coopSelfIdRef.current,
      ready: nextReady,
    });
  };

  const handleConfirmTrade = () => {
    const cur = coopTradeRef.current;
    if (!cur) return;
    const isA = cur.peerAId === coopSelfIdRef.current;
    const next: CoopTradeSession = isA
      ? { ...cur, confirmedA: true }
      : { ...cur, confirmedB: true };
    coopTradeRef.current = next;
    setCoopTrade(next);
    coopNetRef.current?.broadcast({
      type: 'coop:trade_confirm',
      tradeId: cur.tradeId,
      fromId: coopSelfIdRef.current,
      confirmed: true,
    });
    if (next.confirmedA && next.confirmedB) {
      const eventId = makeEventId('trcommit');
      coopNetRef.current?.broadcast({
        type: 'coop:trade_commit',
        eventId,
        session: next,
      });
      if (!markEventSeen(eventId)) {
        const give = isA ? next.offerA : next.offerB;
        const receive = isA ? next.offerB : next.offerA;
        const inv = engineRef.current?.getTradeInventorySnapshot();
        if (inv && validateTradeOffer(inv, give).ok) {
          engineRef.current?.applyCoopTrade(give, receive);
        }
        coopTradeRef.current = null;
        setCoopTrade(null);
      }
    }
  };

  const handleCancelTrade = () => {
    const cur = coopTradeRef.current;
    if (cur) {
      coopNetRef.current?.broadcast({
        type: 'coop:trade_cancel',
        tradeId: cur.tradeId,
        reason: 'Cancelled by player',
      });
    }
    coopTradeRef.current = null;
    setCoopTrade(null);
  };

  const handleForgeEvent = (evt: {
    kind: CoopForgeEventKind;
    label: string;
    color: string;
  }) => {
    if (!coopRoleRef.current || coopMembersRef.current.length <= 1) return;
    const pose = engineRef.current?.getLocalCoopPoseSnapshot(coopSelfIdRef.current);
    coopNetRef.current?.broadcast({
      type: 'coop:forge',
      event: {
        eventId: makeEventId('forge'),
        peerId: coopSelfIdRef.current,
        peerName: coopNameRef.current || 'Blacksmith',
        x: pose?.x ?? 0,
        y: pose?.y ?? 0,
        kind: evt.kind,
        label: evt.label,
        color: evt.color,
      },
    });
  };

  const ensurePvpNet = (): PvpNetworkClient => {
    if (pvpNetRef.current) return pvpNetRef.current;
    const client = new PvpNetworkClient({
      onStatus: (status, detail) => {
        setPvpStatus(status);
        setPvpStatusDetail(detail ?? '');
        if (status === 'waiting' && client.roomCode) {
          setPvpRoomCode(client.roomCode);
        }
        if (status === 'connected') {
          if (client.roomCode) setPvpRoomCode(client.roomCode);
          if (client.role === 'guest') {
            client.send({ type: 'lobby:hello', loadout: myLoadoutRef.current });
          } else if (client.role === 'host') {
            const hl = myLoadoutRef.current;
            setPvpHostLoadout(hl);
            client.send({
              type: 'lobby:state',
              hostLoadout: hl,
              guestLoadout: guestLoadoutRef.current,
              noCheatsOnly: noCheatsOnlyRef.current,
            });
          }
        }
      },
      onMessage: (msg: PvpWireMessage) => {
        if (msg.type === 'lobby:hello') {
          if (pvpRoleRef.current === 'host') {
            const hl = myLoadoutRef.current;
            setPvpHostLoadout(hl);
            setPvpGuestLoadout(msg.loadout);
            client.send({
              type: 'lobby:state',
              hostLoadout: hl,
              guestLoadout: msg.loadout,
              noCheatsOnly: noCheatsOnlyRef.current,
            });
          }
        } else if (msg.type === 'lobby:state') {
          setPvpHostLoadout(msg.hostLoadout);
          setPvpGuestLoadout(msg.guestLoadout);
          setPvpNoCheatsOnly(msg.noCheatsOnly);
        } else if (msg.type === 'match:start') {
          setPvpHostLoadout(msg.hostLoadout);
          setPvpGuestLoadout(msg.guestLoadout);
          setPvpMatchSanta(msg.santaTheme);
          setPvpOpen(false);
          setPvpInMatch(true);
        } else if (msg.type === 'lobby:return') {
          setPvpInMatch(false);
          setPvpOpen(true);
        } else {
          // Real-time match messages forwarded straight to mounted PvpArena
          window.dispatchEvent(new CustomEvent('hh-pvp-msg', { detail: msg }));
        }
      },
      onPeerClose: () => {
        setPvpGuestLoadout((prev) => (pvpRoleRef.current === 'host' ? null : prev));
        setPvpInMatch(false);
        setPvpOpen(true);
      },
    });
    pvpNetRef.current = client;
    return client;
  };

  const handleOpenPvp = () => {
    setPvpHostLoadout(myLoadoutRef.current);
    setPvpGuestLoadout(null);
    setPvpRole(null);
    setPvpStatus('idle');
    setPvpStatusDetail('');
    setPvpRoomCode('');
    setPvpOpen(true);
  };

  const handleUpdatePvpName = (name: string) => {
    const check = isNameChangeAllowed(pvpPlayerName, name);
    if (!check.ok) {
      setNameError(check.reason ?? 'That name is reserved.');
      return;
    }
    setNameError(null);
    setPvpPlayerName(name);
    engineRef.current?.setPlayerName(name);
    try {
      localStorage.setItem('hearth_hollow_pvp_name', name);
    } catch {
      // ignore storage errors
    }
    const updated = buildPvpLoadout(
      name,
      hud.weapon,
      hud.armor,
      hud.settings,
      hud.cheatCodesUsed ?? [],
    );
    if (pvpRoleRef.current === 'host') {
      setPvpHostLoadout(updated);
      if (pvpNetRef.current?.isConnected()) {
        pvpNetRef.current.send({
          type: 'lobby:state',
          hostLoadout: updated,
          guestLoadout: guestLoadoutRef.current,
          noCheatsOnly: noCheatsOnlyRef.current,
        });
      }
    } else if (pvpRoleRef.current === 'guest') {
      setPvpGuestLoadout(updated);
      if (pvpNetRef.current?.isConnected()) {
        pvpNetRef.current.send({ type: 'lobby:hello', loadout: updated });
      }
    } else {
      setPvpHostLoadout(updated);
    }
  };

  const handleHostDuel = () => {
    const net = ensurePvpNet();
    setPvpRole('host');
    setPvpHostLoadout(myLoadoutRef.current);
    setPvpGuestLoadout(null);
    net.host();
  };

  const handleJoinDuel = (code: string) => {
    const net = ensurePvpNet();
    setPvpRole('guest');
    setPvpRoomCode(normalizeRoomCode(code));
    setPvpGuestLoadout(myLoadoutRef.current);
    net.join(code);
  };

  const handleToggleNoCheatsOnly = (enabled: boolean) => {
    setPvpNoCheatsOnly(enabled);
    if (pvpRoleRef.current === 'host' && pvpNetRef.current?.isConnected()) {
      pvpNetRef.current.send({
        type: 'lobby:state',
        hostLoadout: myLoadoutRef.current,
        guestLoadout: guestLoadoutRef.current,
        noCheatsOnly: enabled,
      });
    }
  };

  const handleStartPvpMatch = () => {
    if (pvpRoleRef.current !== 'host') return;
    const hl = myLoadoutRef.current;
    const gl = guestLoadoutRef.current;
    const gate = canStartPvpMatch(hl, gl, noCheatsOnlyRef.current);
    if (!gate.ok || !gl) return;
    const santa = santaThemeRef.current;
    setPvpHostLoadout(hl);
    setPvpGuestLoadout(gl);
    setPvpMatchSanta(santa);
    setPvpOpen(false);
    setPvpInMatch(true);
    pvpNetRef.current?.send({
      type: 'match:start',
      hostLoadout: hl,
      guestLoadout: gl,
      santaTheme: santa,
    });
  };

  const handleLeavePvpRoom = () => {
    pvpNetRef.current?.cleanup();
    pvpNetRef.current = null;
    setPvpRole(null);
    setPvpStatus('idle');
    setPvpStatusDetail('');
    setPvpRoomCode('');
    setPvpHostLoadout(myLoadoutRef.current);
    setPvpGuestLoadout(null);
    setPvpInMatch(false);
  };

  const handleClosePvp = () => {
    handleLeavePvpRoom();
    setPvpOpen(false);
  };

  const handlePvpBackToLobby = () => {
    pvpNetRef.current?.send({ type: 'lobby:return' });
    setPvpInMatch(false);
    setPvpOpen(true);
  };

  const handlePvpExit = () => {
    handleLeavePvpRoom();
    setPvpOpen(false);
  };

  const handleContinue = () => {
    engineRef.current?.startGame(false);
  };

  const handleNewGame = () => {
    if (engineRef.current?.hasSavedProgress()) {
      setSaveSlotsModalMode('archive_new_game');
      return;
    }
    engineRef.current?.startGame(true);
    setHasSave(false);
  };

  const handleConfirmArchiveNewGame = (saveName: string, replaceSlotId?: string) => {
    engineRef.current?.archiveAndStartNewGame(saveName, replaceSlotId);
    setHasSave(false);
    setSaveSlotsModalMode(null);
  };

  const handleSaveCurrentToSlot = (saveName: string, replaceSlotId?: string) => {
    engineRef.current?.saveCurrentToSlot(saveName, replaceSlotId);
  };

  const handleLoadSaveSlot = (slotId: string) => {
    const ok = engineRef.current?.loadSaveSlot(slotId) ?? false;
    if (ok) {
      setHasSave(engineRef.current?.hasSavedProgress() ?? false);
      setSaveSlotsModalMode(null);
    }
  };

  const handleRenameSaveSlot = (slotId: string, newName: string) => {
    engineRef.current?.renameSaveSlotById(slotId, newName);
  };

  const handleDeleteSaveSlot = (slotId: string) => {
    engineRef.current?.deleteSaveSlotById(slotId);
  };

  const handleSelectTool = (tool: ToolSlot) => {
    engineRef.current?.setActiveTool(tool);
  };

  const handleInteract = () => {
    engineRef.current?.interact();
  };

  const handleRopeHome = () => {
    engineRef.current?.triggerRopeHome();
  };

  const handleRoll = () => {
    engineRef.current?.triggerRoll();
  };

  const handleAbility = () => {
    engineRef.current?.triggerWeaponAbility();
  };

  const handleOpenForge = () => {
    engineRef.current?.setForgeOpen(true);
  };

  const handleCloseForge = () => {
    engineRef.current?.setForgeOpen(false);
  };

  const handleOpenFurnace = () => {
    engineRef.current?.setFurnaceOpen(true);
  };

  const handleCloseFurnace = () => {
    engineRef.current?.setFurnaceOpen(false);
  };

  const handleOpenGems = () => {
    engineRef.current?.setGemModalOpen(true);
  };

  const handleCloseGems = () => {
    engineRef.current?.setGemModalOpen(false);
  };

  const handleOpenRaces = () => {
    engineRef.current?.setRaceModalOpen(true);
  };

  const handleCloseRaces = () => {
    engineRef.current?.setRaceModalOpen(false);
  };

  const handleCloseBlueprints = () => {
    engineRef.current?.setBlueprintModalOpen(false);
  };

  const handleUnlockBlueprint = (id: FurnitureId) => {
    engineRef.current?.unlockBlueprint(id);
  };

  const handleBuildFurniture = (id: FurnitureId) => {
    engineRef.current?.buildFurniture(id);
  };

  const handleStartPlaceFurniture = (id: FurnitureId) => {
    engineRef.current?.startPlacingFurniture(id);
  };

  const handlePickUpFurniture = (instanceId: string) => {
    engineRef.current?.pickUpPlacedFurniture(instanceId);
  };

  const handleConfirmPlaceFurniture = () => {
    engineRef.current?.confirmPlaceFurniture();
  };

  const handleCancelPlaceFurniture = () => {
    engineRef.current?.cancelPlacingFurniture();
  };

  const handlePumpSwing = () => {
    engineRef.current?.pumpCurrentSwing();
  };

  const handleStopSwing = () => {
    engineRef.current?.stopSwinging();
  };

  const handleCloseMarshmallow = () => {
    engineRef.current?.setMarshmallowModalOpen(false);
  };

  const handleCompleteMarshmallow = (tierLabel: string, perfect: boolean) => {
    engineRef.current?.completeMarshmallowRoast(tierLabel, perfect);
  };

  const handleRollRace = () => {
    const res = engineRef.current?.rollNewRace();
    if (!res) {
      return { ok: false, message: 'Need 50 Monster Essences to roll a race!' };
    }
    setHasSave(true);
    return {
      ok: true,
      race: res.race,
      isNew: res.isNew,
      refund: res.refund,
      message: res.isNew
        ? `Unlocked ${res.race.name}!`
        : `Duplicate ${res.race.name} — refunded +${res.refund} Ess!`,
    };
  };

  const handleSellGem = (gemId: string) => {
    const res = engineRef.current?.sellGem(gemId);
    if (res?.ok) setHasSave(true);
  };

  const handleUpgradeCharStat = (stat: CharUpgradeStat) => {
    if (engineRef.current?.upgradeCharStat(stat)) {
      setHasSave(true);
    }
  };

  const handleToggleEquipRace = (raceId: RaceId) => {
    const res = engineRef.current?.toggleEquipRace(raceId) ?? {
      ok: false,
      message: 'Engine not ready.',
    };
    if (res.ok) setHasSave(true);
    return res;
  };

  const handleOpenBackpack = (initialTab: 'inventory' | 'upgrades' = 'inventory') => {
    setBackpackTab(initialTab);
    engineRef.current?.setBackpackOpen(true);
  };

  const handleCloseBackpack = () => {
    engineRef.current?.setBackpackOpen(false);
  };

  const handleStoreInBackpack = (item: ForgedGearItem) => {
    if (engineRef.current?.storeForgedInBackpack(item)) {
      setHasSave(true);
    }
  };

  const handleEquipBackpackGear = (index: number) => {
    if (engineRef.current?.equipBackpackGear(index)) {
      setHasSave(true);
    }
  };

  const handleSellOre = (oreId: OreId, amount: number) => {
    if (engineRef.current?.sellOre(oreId, amount)) {
      setHasSave(true);
    }
  };

  const handleSellBackpackGear = (index: number) => {
    if (engineRef.current?.sellBackpackGear(index)) {
      setHasSave(true);
    }
  };

  const handleUpgradeStation = (station: 'anvil' | 'hammer' | 'bellows') => {
    if (engineRef.current?.upgradeForgeStation(station)) {
      setHasSave(true);
    }
  };

  const handleUpgradeBagGem = (gemId: string) => {
    if (engineRef.current?.upgradeBagGem(gemId)) {
      setHasSave(true);
    }
  };

  const handleUpgradeWeaponGem = () => {
    if (engineRef.current?.upgradeWeaponGem()) {
      setHasSave(true);
    }
  };

  const handleFuseGem = (gemId: string) => {
    if (engineRef.current?.fuseGem(gemId)) {
      setHasSave(true);
    }
  };

  const handleEvolveBagGem = (gemId: string) => {
    if (engineRef.current?.evolveBagGem(gemId)) {
      setHasSave(true);
    }
  };

  const handleEvolveWeaponGem = () => {
    if (engineRef.current?.evolveWeaponGem()) {
      setHasSave(true);
    }
  };

  const handleSmeltAlloy = (selectedOres: OreId[]): ForgedAlloy | null => {
    const alloy = engineRef.current?.smeltAlloyAtFurnace(selectedOres) ?? null;
    if (alloy) setHasSave(true);
    return alloy;
  };

  const handleStartForge = (ingredients: CrucibleIngredient[]) => {
    const ok = engineRef.current?.startForgeSession(ingredients) ?? false;
    if (ok) setHasSave(true);
    return ok;
  };

  const handleCompleteForge = (item: ForgedGearItem) => {
    engineRef.current?.recordForgeComplete(item, false);
    setHasSave(true);
  };

  const handleOrbitLost = (lostBlueprint: ForgedGearItem) => {
    engineRef.current?.recordOrbitLost(lostBlueprint);
    setHasSave(true);
  };

  const handleOverheatForge = (salvagedAlloys: ForgedAlloy[]) => {
    engineRef.current?.recordForgeOverheat(salvagedAlloys);
    setHasSave(true);
  };

  const handleEquipForged = (item: ForgedGearItem) => {
    engineRef.current?.equipForgedItem(item, true);
    setHasSave(true);
  };

  const handleToggleMute = () => {
    engineRef.current?.toggleMute();
  };

  const handlePause = () => {
    engineRef.current?.setPaused(true);
  };

  const handleResume = () => {
    engineRef.current?.setPaused(false);
  };

  const handleTitle = () => {
    setHasSave(engineRef.current?.hasSavedProgress() ?? false);
    engineRef.current?.returnToTitle();
  };

  const handleWakeAtHearth = () => {
    engineRef.current?.wakeAtHearth();
  };

  const handleOpenSettings = () => {
    engineRef.current?.setSettingsOpen(true);
  };

  const handleCloseSettings = () => {
    engineRef.current?.setSettingsOpen(false);
  };

  const handleToggleScreenShake = (enabled: boolean) => {
    engineRef.current?.setScreenShake(enabled);
  };

  const handleToggleSound = (enabled: boolean) => {
    engineRef.current?.setSoundEnabled(enabled);
  };

  const handleToggleAutoGodHit = (enabled: boolean) => {
    engineRef.current?.setAutoGodHit(enabled);
  };

  const handleToggleAutoWhiteHot = (enabled: boolean) => {
    engineRef.current?.setAutoWhiteHot(enabled);
  };

  const handleToggleAutoBullseyeQuench = (enabled: boolean) => {
    engineRef.current?.setAutoBullseyeQuench(enabled);
  };

  const handleToggleUnbreakableGear = (enabled: boolean) => {
    engineRef.current?.setUnbreakableGear(enabled);
  };

  const handleToggleGuaranteedOrbitReturn = (enabled: boolean) => {
    engineRef.current?.setGuaranteedOrbitReturn(enabled);
  };

  const handleToggleSantaTheme = (enabled: boolean) => {
    engineRef.current?.setSantaTheme(enabled);
  };

  const handleCloseNeighborModal = () => {
    engineRef.current?.setNeighborModalOpen(false);
  };

  const handleFulfillNeighbor = (
    source: 'backpack' | 'weapon' | 'pickaxe' | 'armor' | 'alloy',
    index?: number,
  ) => {
    engineRef.current?.fulfillNeighborRequest(source, index);
  };

  const handleDismissNeighbor = () => {
    engineRef.current?.dismissNeighborRequest();
  };

  const handleSetEntryDepth = (depth: number) => {
    engineRef.current?.setEntryDepth(depth);
  };

  const handleRedeemCode = (code: string) => {
    const res = engineRef.current?.redeemCode(code) ?? {
      ok: false,
      code: '',
      nextStash: hud.stash,
      nextSettings: hud.settings,
      nextGems: hud.gems,
      nextEssences: hud.essences,
      nextMaxDepthReached: hud.stats.maxDepthReached,
      message: 'Engine not ready.',
    };
    if (res.ok) {
      setHasSave(engineRef.current?.hasSavedProgress() ?? false);
    }
    return res;
  };

  const handleTouchMove = (x: number, y: number) => {
    engineRef.current?.setTouchMove(x, y);
  };

  const handleTouchAttackHeld = (held: boolean) => {
    engineRef.current?.setTouchAttackHeld(held);
  };

  return (
    <main className="relative w-full h-full overflow-hidden bg-[#120e14]">
      <canvas
        ref={canvasRef}
        tabIndex={0}
        data-testid="game-canvas"
        aria-label="Hearth and Hollow 2D pixel game canvas"
        className="block w-full h-full pixel-canvas outline-none cursor-crosshair touch-none"
      />

      {hud.phase === 'title' && !pvpInMatch && (
        <TitleScreen
          hasSavedProgress={hasSave}
          maxDepthReached={hud.stats.maxDepthReached}
          saveSlotCount={(hud.saveSlots ?? []).length}
          isTouchDevice={isTouchDevice}
          onContinue={handleContinue}
          onNewGame={handleNewGame}
          onOpenPvp={handleOpenPvp}
          onOpenCoop={() => setCoopOpen(true)}
          onOpenSaveSlots={() => setSaveSlotsModalMode('manage')}
          onOpenSettings={handleOpenSettings}
        />
      )}

      {hud.phase === 'playing' && (
        <GameHud
          hud={hud}
          isTouchDevice={isTouchDevice}
          onSelectTool={handleSelectTool}
          onRoll={handleRoll}
          onAbility={handleAbility}
          onInteract={handleInteract}
          onRopeHome={handleRopeHome}
          onOpenForge={handleOpenForge}
          onOpenFurnace={handleOpenFurnace}
          onOpenGems={handleOpenGems}
          onOpenRaces={handleOpenRaces}
          onOpenTribes={() => engineRef.current?.setTribeModalOpen(true)}
          onOpenCoop={() => setCoopOpen(true)}
          onOpenSkins={() => engineRef.current?.setSkinsModalOpen(true)}
          onOpenCoalShop={() => engineRef.current?.setCoalShopOpen(true)}
          coopTeamSize={Math.max(1, coopMembers.length)}
          onOpenBackpack={() => handleOpenBackpack('inventory')}
          onOpenSettings={handleOpenSettings}
          onToggleMute={handleToggleMute}
          onPause={handlePause}
        />
      )}

      {hud.phase === 'playing' &&
        hud.tutorialSeen === false &&
        !hud.forgeOpen &&
        !hud.furnaceOpen &&
        !hud.gemModalOpen &&
        !hud.backpackOpen &&
        !hud.raceModalOpen &&
        !hud.tribeModalOpen &&
        !hud.coalShopOpen &&
        !hud.skinsModalOpen &&
        !hud.warResult &&
        !hud.settingsOpen &&
        !hud.neighborModalOpen && (
          <TutorialOverlay onDismiss={() => engineRef.current?.completeTutorial()} />
        )}

      {hud.phase === 'playing' &&
        !hud.forgeOpen &&
        !hud.furnaceOpen &&
        !hud.gemModalOpen &&
        !hud.backpackOpen &&
        !hud.raceModalOpen &&
        !hud.tribeModalOpen &&
        !hud.coalShopOpen &&
        !hud.skinsModalOpen &&
        !hud.warResult &&
        !hud.settingsOpen &&
        isTouchDevice && (
        <TouchControls
          hud={hud}
          onMove={handleTouchMove}
          onAttackHeld={handleTouchAttackHeld}
          onRoll={handleRoll}
          onAbility={handleAbility}
          onSelectTool={handleSelectTool}
          onInteract={handleInteract}
          onRopeHome={handleRopeHome}
        />
      )}

      {hud.phase === 'playing' && hud.furnaceOpen && (
        <FurnaceModal
          hud={hud}
          onSmeltAlloy={handleSmeltAlloy}
          onSwitchToAnvil={handleOpenForge}
          onOpenCoalShop={() => engineRef.current?.setCoalShopOpen(true)}
          onClose={handleCloseFurnace}
        />
      )}

      {hud.phase === 'playing' && hud.coalShopOpen && (
        <CoalShopModal
          hud={hud}
          onBuyFuel={(tier, qty) => engineRef.current?.buyFuelTier(tier, qty)}
          onOpenFurnace={() => engineRef.current?.setFurnaceOpen(true)}
          onClose={() => engineRef.current?.setCoalShopOpen(false)}
        />
      )}

      {hud.phase === 'playing' && hud.skinsModalOpen && (
        <SkinsGachaModal
          hud={hud}
          onEquipSkin={(skinId) => engineRef.current?.equipSkin(skinId)}
          onUnequipSlot={(slot) => engineRef.current?.unequipSkinSlot(slot)}
          onRedeemCoin={(method, qty) =>
            engineRef.current?.redeemGachaCoin(method, qty) ?? false
          }
          onRollGacha={(count) => engineRef.current?.rollSkinGacha(count) ?? []}
          onClose={() => engineRef.current?.setSkinsModalOpen(false)}
        />
      )}

      {hud.phase === 'playing' && hud.gemModalOpen && (
        <GemForgeModal
          hud={hud}
          onUpgradeBagGem={handleUpgradeBagGem}
          onUpgradeWeaponGem={handleUpgradeWeaponGem}
          onEvolveBagGem={handleEvolveBagGem}
          onEvolveWeaponGem={handleEvolveWeaponGem}
          onFuseGem={handleFuseGem}
          onSellGem={handleSellGem}
          onUpgradeCharStat={handleUpgradeCharStat}
          onSwitchToAnvil={handleOpenForge}
          onClose={handleCloseGems}
        />
      )}

      {hud.phase === 'playing' && hud.raceModalOpen && (
        <RaceModal
          hud={hud}
          onRollRace={handleRollRace}
          onToggleEquipRace={handleToggleEquipRace}
          onClose={handleCloseRaces}
        />
      )}

      {hud.phase === 'playing' && hud.tribeModalOpen && (
        <TribeModal
          hud={hud}
          onJoinTribe={(tribeId) => engineRef.current?.chooseTribe(tribeId)}
          onClaimMission={(id) => engineRef.current?.claimTribeMission(id)}
          onHandoverMission={(id, weaponIndex) =>
            engineRef.current?.handoverTribeMission(id, weaponIndex)
          }
          onClaimPassLevel={(lv) => engineRef.current?.claimTribePassLevel(lv)}
          onClaimAllPassLevels={() => engineRef.current?.claimAllTribePassLevels()}
          onEnterWar={() => engineRef.current?.enterTribeWar()}
          onClose={() => engineRef.current?.setTribeModalOpen(false)}
        />
      )}

      {hud.phase === 'playing' && hud.warResult && (
        <WarResultModal
          result={hud.warResult}
          onFightAgain={() => engineRef.current?.dismissWarResult('rematch')}
          onReturnGarden={() => engineRef.current?.dismissWarResult('garden')}
        />
      )}

      {hud.phase === 'playing' && hud.blueprintModalOpen && (
        <BlueprintModal
          hud={hud}
          onUnlock={handleUnlockBlueprint}
          onBuild={handleBuildFurniture}
          onStartPlace={handleStartPlaceFurniture}
          onPickUpPlaced={handlePickUpFurniture}
          onEditFurniture={() => engineRef.current?.setEditFurnitureMode(true)}
          onClose={handleCloseBlueprints}
        />
      )}

      {hud.phase === 'playing' && hud.pedestalModalInstanceId && (
        <PedestalModal
          instanceId={hud.pedestalModalInstanceId}
          displayedGear={
            hud.placedFurniture?.find((p) => p.instanceId === hud.pedestalModalInstanceId)
              ?.displayGear
          }
          backpackGear={hud.backpackGear}
          readOnly={coopRole === 'guest'}
          onSelectGear={(instanceId, gearId) =>
            engineRef.current?.setPedestalGear(instanceId, gearId)
          }
          onClose={() => engineRef.current?.setPedestalModalInstanceId(null)}
        />
      )}

      {hud.phase === 'playing' &&
        (hud.zone === 'surface' || hud.zone === 'house') &&
        !hud.forgeOpen &&
        !hud.furnaceOpen &&
        !hud.gemModalOpen &&
        !hud.backpackOpen &&
        !hud.raceModalOpen &&
        !hud.settingsOpen &&
        !hud.blueprintModalOpen &&
        !hud.tribeModalOpen &&
        !hud.coalShopOpen &&
        !hud.skinsModalOpen &&
        !hud.warResult &&
        !hud.marshmallowModalOpen &&
        !hud.pedestalModalInstanceId &&
        !hud.neighborModalOpen && (
          <FurnitureSidebar
            open={Boolean(hud.furnitureSidebarOpen)}
            editMode={Boolean(hud.editFurnitureMode)}
            currentZone={hud.zone}
            ownedFurniture={hud.ownedFurniture ?? {}}
            placedFurniture={(hud.placedFurniture ?? []) as PlacedFurniture[]}
            readOnly={coopRole === 'guest'}
            onToggleOpen={(open) => engineRef.current?.setFurnitureSidebarOpen(open)}
            onToggleEditMode={(enabled) => engineRef.current?.setEditFurnitureMode(enabled)}
            onOpenBlueprints={() => engineRef.current?.setBlueprintModalOpen(true)}
            onPlaceNew={handleStartPlaceFurniture}
            onMovePlaced={(instanceId) =>
              engineRef.current?.startMovingPlacedFurniture(instanceId)
            }
            onRotatePlaced={(instanceId) =>
              engineRef.current?.rotatePlacedFurnitureInPlace(instanceId)
            }
            onPickUpPlaced={handlePickUpFurniture}
            onMoveStation={(kind: StationKind) =>
              engineRef.current?.startMovingStation(kind)
            }
          />
        )}

      {hud.phase === 'playing' && hud.marshmallowModalOpen && (
        <MarshmallowModal
          roastingPeers={hud.roastingPeers ?? []}
          onRoastStateChange={(state) => engineRef.current?.updateLocalRoastState(state)}
          onComplete={handleCompleteMarshmallow}
          onClose={handleCloseMarshmallow}
        />
      )}

      {hud.phase === 'playing' && hud.seatActive && (
        <div
          data-testid="seat-controls"
          className="fixed bottom-24 left-1/2 -translate-x-1/2 z-20 hearth-panel px-4 py-2 flex items-center gap-3 border-[#fde68a]/80 bg-[#1f1510]/95"
        >
          <span className="font-pixel text-xs text-[#fde68a]">Relaxing...</span>
          <button
            type="button"
            data-testid="stand-up-btn"
            onClick={() => engineRef.current?.standUpFromSeat()}
            className="hearth-slot px-3 py-1.5 text-[10px] font-pixel text-[#fef3c7] hover:border-[#fde68a] cursor-pointer"
          >
            Stand Up [E]
          </button>
        </div>
      )}

      {hud.phase === 'playing' && hud.swingActive && (
        <div
          data-testid="swing-controls"
          className="fixed bottom-24 left-1/2 -translate-x-1/2 z-20 hearth-panel px-4 py-3 flex flex-wrap items-center justify-center gap-3 border-[#fde68a]/80 bg-[#1f1510]/95"
        >
          <div className="flex flex-col gap-1 min-w-[110px]">
            <div className="flex items-center justify-between text-[10px] font-pixel text-[#fde68a]">
              <span>Momentum</span>
              <span>{hud.swingSpeedPct ?? 0}%</span>
            </div>
            <div className="h-2 w-full bg-[#0e090a] border border-[#5c3a21] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#f59e0b] via-[#fde047] to-[#38bdf8] transition-all duration-75"
                style={{ width: `${hud.swingSpeedPct ?? 0}%` }}
              />
            </div>
          </div>
          {(hud.swingLoops ?? 0) > 0 && (
            <span
              data-testid="swing-loop-badge"
              className="px-2 py-1 text-[10px] font-pixel border border-[#38bdf8] bg-[#082f49] text-[#7dd3fc]"
            >
              360° ×{hud.swingLoops}
            </span>
          )}
          <button
            type="button"
            data-testid="swing-pump-btn"
            onClick={handlePumpSwing}
            className="px-4 py-2 font-pixel text-xs bg-[#d97706] hover:bg-[#f59e0b] active:scale-95 border-2 border-[#fef3c7] text-[#140e0a] font-bold cursor-pointer select-none"
          >
            PUMP! [Space]
          </button>
          <button
            type="button"
            data-testid="swing-exit-btn"
            onClick={handleStopSwing}
            className="hearth-slot px-3 py-2 text-[10px] font-pixel text-[#e7ded3] hover:border-[#fde68a] cursor-pointer"
          >
            Hop Off [Esc]
          </button>
        </div>
      )}

      {hud.phase === 'playing' && (hud.placingFurnitureId || hud.movingStationKind) && (
        <div
          data-testid="placement-banner"
          className="fixed bottom-24 left-1/2 -translate-x-1/2 z-20 hearth-panel px-4 py-2.5 flex flex-wrap items-center justify-center gap-2.5 border-[#4ade80]/80 bg-[#0f1c18]/95"
        >
          <span className="font-pixel text-xs text-[#86efac]">
            {hud.movingStationKind
              ? `Click or tap garden to move ${
                  hud.movingStationKind === 'raceAltar'
                    ? 'Race Table'
                    : hud.movingStationKind === 'furnace'
                      ? 'Furnace'
                      : 'Anvil'
                }`
              : hud.movingFurnitureId
                ? `Click or tap to move ${getFurnitureDef(hud.placingFurnitureId as FurnitureId).name}`
                : `Click or tap to place ${getFurnitureDef(hud.placingFurnitureId as FurnitureId).name}`}
          </span>
          {hud.placingFurnitureId && !hud.movingStationKind && (
            <button
              type="button"
              data-testid="rotate-place-btn"
              onClick={() => engineRef.current?.rotatePlacingFurniture()}
              className="hearth-slot px-2.5 py-1 text-[10px] font-pixel text-[#7dd3fc] border-[#38bdf8]/80 bg-[#0c4a6e]/60 hover:bg-[#075985] cursor-pointer"
            >
              Rotate [R]
            </button>
          )}
          <button
            type="button"
            data-testid="place-here-btn"
            onClick={handleConfirmPlaceFurniture}
            className="hearth-slot px-2.5 py-1 text-[10px] font-pixel text-[#86efac] border-[#4ade80]/80 bg-[#14532d]/70 hover:bg-[#166534] cursor-pointer"
          >
            Place Here [E]
          </button>
          <button
            type="button"
            onClick={handleCancelPlaceFurniture}
            className="hearth-slot px-2.5 py-1 text-[10px] font-pixel text-[#fca5a5] hover:border-[#ef4444] cursor-pointer"
          >
            Cancel (Esc)
          </button>
        </div>
      )}

      {hud.phase === 'playing' && hud.backpackOpen && (
        <BackpackModal
          hud={hud}
          initialTab={backpackTab}
          onEquipGear={handleEquipBackpackGear}
          onSellGear={handleSellBackpackGear}
          onSellOre={handleSellOre}
          onUpgradeStation={handleUpgradeStation}
          onOpenForge={handleOpenForge}
          onClose={handleCloseBackpack}
        />
      )}

      {hud.phase === 'playing' && hud.forgeOpen && (
        <ForgeModal
          hud={hud}
          onStartForge={handleStartForge}
          onCompleteForge={handleCompleteForge}
          onOrbitLost={handleOrbitLost}
          onOverheatForge={handleOverheatForge}
          onEquipItem={handleEquipForged}
          onStoreInBackpack={handleStoreInBackpack}
          onSwitchToFurnace={handleOpenFurnace}
          onSwitchToGems={handleOpenGems}
          onOpenUpgrades={() => handleOpenBackpack('upgrades')}
          onForgeEvent={handleForgeEvent}
          onClose={handleCloseForge}
        />
      )}

      {hud.neighborModalOpen && hud.activeNeighbor && (
        <NeighborModal
          neighbor={hud.activeNeighbor}
          hud={hud}
          onFulfill={handleFulfillNeighbor}
          onDismiss={handleDismissNeighbor}
          onClose={handleCloseNeighborModal}
        />
      )}

      {hud.phase === 'paused' && (
        <PauseModal
          saveSlotCount={(hud.saveSlots ?? []).length}
          onResume={handleResume}
          onOpenSaveSlots={() => setSaveSlotsModalMode('manage')}
          onOpenSettings={handleOpenSettings}
          onRestart={handleNewGame}
          onTitle={handleTitle}
        />
      )}

      {hud.phase === 'gameover' && (
        <GameOverModal
          hud={hud}
          onWakeAtHearth={handleWakeAtHearth}
          onNewRun={handleNewGame}
        />
      )}

      {hud.settingsOpen && (
        <SettingsModal
          settings={hud.settings}
          entryDepth={hud.entryDepth ?? 1}
          maxDepthReached={hud.stats.maxDepthReached}
          onToggleScreenShake={handleToggleScreenShake}
          onToggleSound={handleToggleSound}
          onToggleAutoGodHit={handleToggleAutoGodHit}
          onToggleAutoWhiteHot={handleToggleAutoWhiteHot}
          onToggleAutoBullseyeQuench={handleToggleAutoBullseyeQuench}
          onToggleUnbreakableGear={handleToggleUnbreakableGear}
          onToggleGuaranteedOrbitReturn={handleToggleGuaranteedOrbitReturn}
          onToggleSantaTheme={handleToggleSantaTheme}
          onSetEntryDepth={handleSetEntryDepth}
          onRedeemCode={handleRedeemCode}
          onClose={handleCloseSettings}
        />
      )}

      {saveSlotsModalMode && (
        <SaveSlotsModal
          mode={saveSlotsModalMode}
          saveSlots={hud.saveSlots ?? []}
          canSaveCurrentRun={hasSave || hud.phase === 'playing' || hud.phase === 'paused'}
          defaultArchiveName={`Depth ${hud.stats.maxDepthReached} Smithy`}
          onConfirmArchiveNewGame={handleConfirmArchiveNewGame}
          onSaveCurrentToSlot={handleSaveCurrentToSlot}
          onLoadSlot={handleLoadSaveSlot}
          onRenameSlot={handleRenameSaveSlot}
          onDeleteSlot={handleDeleteSaveSlot}
          onClose={() => setSaveSlotsModalMode(null)}
        />
      )}

      {pvpOpen && !pvpInMatch && (
        <PvpModal
          myLoadout={myPvpLoadout}
          role={pvpRole}
          status={pvpStatus}
          statusDetail={pvpStatusDetail}
          roomCode={pvpRoomCode}
          hostLoadout={pvpHostLoadout}
          guestLoadout={pvpGuestLoadout}
          noCheatsOnly={pvpNoCheatsOnly}
          onUpdatePlayerName={handleUpdatePvpName}
          nameError={nameError}
          onHostDuel={handleHostDuel}
          onJoinDuel={handleJoinDuel}
          onToggleNoCheatsOnly={handleToggleNoCheatsOnly}
          onStartMatch={handleStartPvpMatch}
          onLeaveRoom={handleLeavePvpRoom}
          onClose={handleClosePvp}
        />
      )}

      {pvpInMatch && pvpRole && pvpHostLoadout && pvpGuestLoadout && pvpNetRef.current && (
        <PvpArena
          role={pvpRole}
          hostLoadout={pvpHostLoadout}
          guestLoadout={pvpGuestLoadout}
          santaTheme={pvpMatchSanta}
          isTouchDevice={isTouchDevice}
          muted={hud.muted}
          screenShake={hud.settings.screenShake}
          net={pvpNetRef.current}
          roomCode={pvpRoomCode}
          onToggleMute={handleToggleMute}
          onBackToLobby={handlePvpBackToLobby}
          onExit={handlePvpExit}
        />
      )}

      <CoopModal
        open={coopOpen}
        playerName={pvpPlayerName}
        nameError={nameError}
        onChangePlayerName={handleUpdatePvpName}
        status={coopStatus}
        statusDetail={coopStatusDetail}
        roomCode={coopRoomCode}
        role={coopRole}
        selfId={coopSelfId}
        members={coopMembers}
        onHost={handleHostCoop}
        onJoin={handleJoinCoop}
        onLeave={handleLeaveCoop}
        onEnterMinesTogether={handleCoopEnterMines}
        onStartTrade={handleStartCoopTrade}
        onClose={() => setCoopOpen(false)}
      />

      <TradeModal
        open={Boolean(coopTrade)}
        session={coopTrade}
        selfId={coopSelfId}
        partnerName={coopTradePartnerName}
        inventory={
          engineRef.current?.getTradeInventorySnapshot() ?? {
            backpackGear: hud.backpackGear,
            ores: hud.stash,
            gems: hud.gems,
            gold: hud.gold,
            essences: hud.essences,
            gemFragments: hud.gemFragments ?? 0,
          }
        }
        onUpdateMyOffer={handleUpdateTradeOffer}
        onToggleReady={handleToggleTradeReady}
        onConfirm={handleConfirmTrade}
        onCancel={handleCancelTrade}
      />

      <CoopVoteBar
        vote={coopVote}
        selfId={coopSelfId}
        nowMs={coopNowMs}
        onVote={handleCoopVoteDecision}
      />
    </main>
  );
}
