import Peer, { type DataConnection } from 'peerjs';
import {
  MAX_COOP_PLAYERS,
  coopRoomCodeToPeerId,
  generateCoopRoomCode,
  type CoopForgeEvent,
  type CoopLootShare,
  type CoopMemberSummary,
  type CoopPoseSnapshot,
  type CoopRoastingPeer,
  type CoopSwingRiderState,
  type CoopTradeSession,
  type CoopVoteDecision,
  type CoopVoteKind,
  type CoopVoteState,
  type TradeOffer,
} from './coopLogic';
import type { PlacedFurniture, StationPositions } from './houseLogic';
import { isValidRoomCode, normalizeRoomCode } from './pvpLogic';
import { buildPeerOptions } from './pvpNet';

export type CoopNetRole = 'host' | 'guest';

export type CoopConnectionStatus =
  | 'idle'
  | 'creating'
  | 'waiting'
  | 'connecting'
  | 'connected'
  | 'error'
  | 'disconnected';

export type CoopWireMessage =
  | { type: 'coop:hello'; member: CoopMemberSummary }
  | { type: 'coop:roster'; members: CoopMemberSummary[]; roomCode: string }
  | { type: 'coop:room_full'; reason: string }
  | { type: 'coop:pose'; pose: CoopPoseSnapshot }
  | { type: 'coop:forge'; event: CoopForgeEvent }
  | { type: 'coop:loot'; eventId: string; shares: CoopLootShare[]; sourceLabel: string }
  | {
      type: 'coop:vote_start';
      kind: CoopVoteKind;
      targetDepth: number;
      seed: number;
      proposerId: string;
      proposerName: string;
    }
  | { type: 'coop:vote_sync'; vote: CoopVoteState | null }
  | { type: 'coop:vote_cast'; voteId: string; memberId: string; decision: CoopVoteDecision }
  | {
      type: 'coop:vote_exec';
      eventId: string;
      kind: CoopVoteKind;
      targetDepth: number;
      seed: number;
    }
  | {
      type: 'coop:trade_open';
      tradeId: string;
      fromId: string;
      fromName: string;
      toId: string;
      toName: string;
    }
  | { type: 'coop:trade_decline'; tradeId: string; byName: string }
  | { type: 'coop:trade_offer'; tradeId: string; fromId: string; offer: TradeOffer }
  | { type: 'coop:trade_ready'; tradeId: string; fromId: string; ready: boolean }
  | { type: 'coop:trade_confirm'; tradeId: string; fromId: string; confirmed: boolean }
  | { type: 'coop:trade_commit'; eventId: string; session: CoopTradeSession }
  | { type: 'coop:trade_cancel'; tradeId: string; reason: string }
  | {
      type: 'coop:garden_sync';
      placedFurniture: PlacedFurniture[];
      stationPositions: StationPositions;
      swingRider: CoopSwingRiderState | null;
    }
  | { type: 'coop:swing_req'; instanceId: string; peerId: string; peerName: string }
  | { type: 'coop:swing_state'; rider: CoopSwingRiderState | null }
  | { type: 'coop:swing_denied'; instanceId: string; occupiedBy: string }
  | { type: 'coop:swing_leave'; instanceId: string; peerId: string }
  | { type: 'coop:roast_state'; state: CoopRoastingPeer | null; peerId: string }
  | { type: 'coop:leave'; memberId: string };

export interface CoopNetCallbacks {
  onStatus: (status: CoopConnectionStatus, detail?: string) => void;
  onMessage: (msg: CoopWireMessage, fromPeerId: string) => void;
  onGuestJoin?: (peerId: string) => void;
  onPeerDisconnect: (peerId: string) => void;
}

interface HostPeerSlot {
  conn: DataConnection;
  fastConn: DataConnection | null;
}

/**
 * Serverless PeerJS star-topology network client for Team Co-op (max 4 players).
 * The Host accepts up to MAX_COOP_PLAYERS - 1 guests, enforces the room cap, and relays
 * reliable JSON events plus unreliable low-latency pose updates.
 */
export class CoopNetworkClient {
  private peer: Peer | null = null;
  private hostSlots = new Map<string, HostPeerSlot>();
  private hostConn: DataConnection | null = null;
  private hostFastConn: DataConnection | null = null;
  private connectTimeoutTimer: number | null = null;
  private iceCheckTimer: number | null = null;
  private callbacks: CoopNetCallbacks;
  private destroyed = false;

  public role: CoopNetRole | null = null;
  public roomCode = '';
  public selfId = '';
  public statusDetail = '';

  constructor(callbacks: CoopNetCallbacks) {
    this.callbacks = callbacks;
  }

  private emitStatus(status: CoopConnectionStatus, detail = ''): void {
    this.statusDetail = detail;
    this.callbacks.onStatus(status, detail);
  }

  private clearTimers(): void {
    if (this.iceCheckTimer !== null) {
      window.clearInterval(this.iceCheckTimer);
      this.iceCheckTimer = null;
    }
    if (this.connectTimeoutTimer !== null) {
      window.clearTimeout(this.connectTimeoutTimer);
      this.connectTimeoutTimer = null;
    }
  }

  private watchIceState(conn: DataConnection): void {
    this.clearTimers();
    let lastState = '';
    this.connectTimeoutTimer = window.setTimeout(() => {
      if (this.destroyed || (this.role === 'guest' && this.hostConn?.open)) return;
      const state = conn.peerConnection?.iceConnectionState ?? 'unknown';
      if (state === 'checking' || state === 'new' || state === 'disconnected') {
        this.emitStatus(
          'error',
          'Connection blocked by network firewall (ICE timed out). Try hotspot or same Wi-Fi.',
        );
      }
    }, 15000);

    this.iceCheckTimer = window.setInterval(() => {
      if (this.destroyed) {
        this.clearTimers();
        return;
      }
      const pc = conn.peerConnection;
      if (!pc) return;
      const ice = pc.iceConnectionState;
      if (ice === lastState) return;
      lastState = ice;
      if (ice === 'checking' && this.role === 'guest' && !this.hostConn?.open) {
        this.emitStatus('connecting', 'Negotiating team connection (STUN)...');
      } else if (ice === 'failed') {
        this.clearTimers();
        this.emitStatus(
          'error',
          'Connection blocked by network firewall (NAT traversal failed).',
        );
      } else if (ice === 'connected' || ice === 'completed') {
        this.clearTimers();
      }
    }, 250);
  }

  public host(attempt = 0): void {
    this.cleanup();
    this.destroyed = false;
    this.role = 'host';
    const code = generateCoopRoomCode();
    this.roomCode = code;
    this.emitStatus('creating', 'Connecting to signaling server...');

    const peerId = coopRoomCodeToPeerId(code);
    const peer = new Peer(peerId, buildPeerOptions());
    this.peer = peer;

    peer.on('open', (id) => {
      if (this.destroyed) return;
      this.selfId = id;
      this.emitStatus('waiting', `Team room "${code}" ready (1/${MAX_COOP_PLAYERS}).`);
    });

    peer.on('connection', (incoming) => {
      if (this.destroyed) {
        incoming.close();
        return;
      }
      const remoteId = incoming.peer;
      const meta = (incoming.metadata ?? {}) as { channel?: string };
      if (meta.channel === 'fast') {
        const slot = this.hostSlots.get(remoteId);
        if (slot) {
          slot.fastConn = incoming;
          incoming.on('data', (data) => {
            if (this.destroyed) return;
            if (data && typeof data === 'object' && 'type' in data) {
              this.handleIncomingHostMessage(data as CoopWireMessage, remoteId, true);
            }
          });
          incoming.on('close', () => {
            const cur = this.hostSlots.get(remoteId);
            if (cur && cur.fastConn === incoming) cur.fastConn = null;
          });
        } else {
          incoming.close();
        }
        return;
      }

      if (this.hostSlots.size >= MAX_COOP_PLAYERS - 1 && !this.hostSlots.has(remoteId)) {
        incoming.on('open', () => {
          try {
            incoming.send({
              type: 'coop:room_full',
              reason: `Team is full (max ${MAX_COOP_PLAYERS} players).`,
            } satisfies CoopWireMessage);
          } catch {
            // ignore
          }
          window.setTimeout(() => incoming.close(), 120);
        });
        return;
      }

      const slot: HostPeerSlot = { conn: incoming, fastConn: null };
      this.hostSlots.set(remoteId, slot);

      incoming.on('open', () => {
        if (this.destroyed) return;
        this.emitStatus(
          'connected',
          `Team active (${this.hostSlots.size + 1}/${MAX_COOP_PLAYERS}).`,
        );
        this.callbacks.onGuestJoin?.(remoteId);
      });

      incoming.on('data', (data) => {
        if (this.destroyed) return;
        if (data && typeof data === 'object' && 'type' in data) {
          this.handleIncomingHostMessage(data as CoopWireMessage, remoteId, false);
        }
      });

      incoming.on('close', () => {
        if (this.destroyed) return;
        this.hostSlots.delete(remoteId);
        this.callbacks.onPeerDisconnect(remoteId);
        this.emitStatus(
          this.hostSlots.size > 0 ? 'connected' : 'waiting',
          `Team room "${this.roomCode}" (${this.hostSlots.size + 1}/${MAX_COOP_PLAYERS}).`,
        );
      });

      incoming.on('error', () => {
        if (this.destroyed) return;
        this.hostSlots.delete(remoteId);
        this.callbacks.onPeerDisconnect(remoteId);
      });
    });

    peer.on('error', (err) => {
      if (this.destroyed) return;
      const errType = (err as { type?: string }).type;
      if (errType === 'unavailable-id' && attempt < 4) {
        this.host(attempt + 1);
        return;
      }
      if (errType === 'network' || errType === 'server-error' || errType === 'socket-error') {
        this.emitStatus('error', 'Could not reach signaling server. Check internet or firewall.');
        return;
      }
      if (errType === 'webrtc') {
        this.emitStatus('error', 'Connection blocked by network firewall (WebRTC error).');
        return;
      }
      this.emitStatus('error', err.message || 'Could not create team room.');
    });

    peer.on('disconnected', () => {
      if (this.destroyed) return;
      try {
        if (this.peer && !this.peer.destroyed) this.peer.reconnect();
      } catch {
        // ignore
      }
    });
  }

  private handleIncomingHostMessage(
    msg: CoopWireMessage,
    fromPeerId: string,
    fast: boolean,
  ): void {
    // Relay peer-to-peer poses, forge popups, and live roasting sticks to all other guests.
    if (msg.type === 'coop:pose') {
      this.broadcastExcept(msg, fromPeerId, fast);
    } else if (msg.type === 'coop:forge' || msg.type === 'coop:roast_state') {
      this.broadcastExcept(msg, fromPeerId, false);
    }
    this.callbacks.onMessage(msg, fromPeerId);
  }

  public join(rawCode: string): void {
    const code = normalizeRoomCode(rawCode);
    if (!isValidRoomCode(code)) {
      this.emitStatus('error', 'Enter a 4-letter team room code.');
      return;
    }
    this.cleanup();
    this.destroyed = false;
    this.role = 'guest';
    this.roomCode = code;
    this.emitStatus('connecting', 'Connecting to signaling server...');

    const peer = new Peer(buildPeerOptions());
    this.peer = peer;

    peer.on('open', (id) => {
      if (this.destroyed) return;
      this.selfId = id;
      this.emitStatus('connecting', `Finding team room ${code}...`);
      const targetId = coopRoomCodeToPeerId(code);

      const conn = peer.connect(targetId, {
        reliable: true,
        serialization: 'json',
        metadata: { channel: 'reliable' },
      });
      this.hostConn = conn;
      this.watchIceState(conn);

      conn.on('open', () => {
        if (this.destroyed) return;
        this.clearTimers();
        this.emitStatus('connected', `Joined team "${code}"!`);

        try {
          const fast = peer.connect(targetId, {
            reliable: false,
            serialization: 'json',
            metadata: { channel: 'fast' },
          });
          this.hostFastConn = fast;
          fast.on('data', (data) => {
            if (this.destroyed) return;
            if (data && typeof data === 'object' && 'type' in data) {
              this.callbacks.onMessage(data as CoopWireMessage, targetId);
            }
          });
          fast.on('close', () => {
            if (this.hostFastConn === fast) this.hostFastConn = null;
          });
        } catch {
          // Optional fast channel
        }
      });

      conn.on('data', (data) => {
        if (this.destroyed) return;
        if (data && typeof data === 'object' && 'type' in data) {
          const msg = data as CoopWireMessage;
          if (msg.type === 'coop:room_full') {
            this.emitStatus('error', msg.reason);
            this.cleanup();
            return;
          }
          this.callbacks.onMessage(msg, targetId);
        }
      });

      conn.on('close', () => {
        if (this.destroyed) return;
        this.clearTimers();
        this.hostConn = null;
        this.emitStatus('disconnected', 'Disconnected from team host.');
        this.callbacks.onPeerDisconnect(targetId);
      });

      conn.on('error', () => {
        if (this.destroyed) return;
        this.clearTimers();
        this.emitStatus('error', 'Connection blocked by network firewall.');
      });
    });

    peer.on('error', (err) => {
      if (this.destroyed) return;
      const errType = (err as { type?: string }).type;
      if (errType === 'peer-unavailable') {
        this.emitStatus('error', `Team room "${code}" not found. Check the code and host.`);
      } else if (errType === 'network' || errType === 'server-error' || errType === 'socket-error') {
        this.emitStatus('error', 'Could not reach signaling server. Check internet or firewall.');
      } else if (errType === 'webrtc') {
        this.emitStatus('error', 'Connection blocked by network firewall (WebRTC error).');
      } else {
        this.emitStatus('error', err.message || 'Connection failed.');
      }
    });
  }

  /** Reliable send to host (if guest) or all guests (if host). */
  public broadcast(msg: CoopWireMessage): void {
    if (this.role === 'host') {
      for (const slot of this.hostSlots.values()) {
        if (slot.conn.open) {
          try {
            slot.conn.send(msg);
          } catch {
            // ignore
          }
        }
      }
    } else if (this.hostConn?.open) {
      try {
        this.hostConn.send(msg);
      } catch {
        // ignore
      }
    }
  }

  /** Unreliable fast JSON send for frequent teammate position updates. */
  public broadcastFast(msg: CoopWireMessage): void {
    if (this.role === 'host') {
      for (const slot of this.hostSlots.values()) {
        const ch = slot.fastConn && slot.fastConn.open ? slot.fastConn : slot.conn;
        if (ch.open) {
          try {
            ch.send(msg);
          } catch {
            // ignore
          }
        }
      }
    } else {
      const ch = this.hostFastConn && this.hostFastConn.open ? this.hostFastConn : this.hostConn;
      if (ch?.open) {
        try {
          ch.send(msg);
        } catch {
          // ignore
        }
      }
    }
  }

  public sendTo(peerId: string, msg: CoopWireMessage): void {
    if (this.role === 'host') {
      const slot = this.hostSlots.get(peerId);
      if (slot?.conn.open) {
        try {
          slot.conn.send(msg);
        } catch {
          // ignore
        }
      }
    } else if (this.hostConn?.open) {
      try {
        this.hostConn.send(msg);
      } catch {
        // ignore
      }
    }
  }

  public broadcastExcept(msg: CoopWireMessage, excludePeerId: string, fast = false): void {
    if (this.role !== 'host') return;
    for (const [id, slot] of this.hostSlots.entries()) {
      if (id === excludePeerId) continue;
      const ch = fast && slot.fastConn && slot.fastConn.open ? slot.fastConn : slot.conn;
      if (ch.open) {
        try {
          ch.send(msg);
        } catch {
          // ignore
        }
      }
    }
  }

  public cleanup(): void {
    this.destroyed = true;
    this.clearTimers();
    for (const slot of this.hostSlots.values()) {
      try {
        slot.fastConn?.close();
      } catch {
        // ignore
      }
      try {
        slot.conn.close();
      } catch {
        // ignore
      }
    }
    this.hostSlots.clear();
    try {
      this.hostFastConn?.close();
    } catch {
      // ignore
    }
    this.hostFastConn = null;
    try {
      this.hostConn?.close();
    } catch {
      // ignore
    }
    this.hostConn = null;
    try {
      this.peer?.destroy();
    } catch {
      // ignore
    }
    this.peer = null;
    this.role = null;
    this.roomCode = '';
    this.selfId = '';
  }
}
