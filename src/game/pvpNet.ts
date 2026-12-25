import Peer, { type DataConnection } from 'peerjs';
import {
  generateRoomCode,
  isValidRoomCode,
  normalizeRoomCode,
  roomCodeToPeerId,
  type PvpInputState,
  type PvpLoadout,
  type PvpMatchState,
} from './pvpLogic';

export type PvpNetRole = 'host' | 'guest';

export type PvpConnectionStatus =
  | 'idle'
  | 'creating'
  | 'waiting'
  | 'connecting'
  | 'connected'
  | 'error'
  | 'disconnected';

export interface PvpPredictedPose {
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  walkDist: number;
}

export type PvpWireMessage =
  | { type: 'lobby:hello'; loadout: PvpLoadout }
  | { type: 'lobby:state'; hostLoadout: PvpLoadout; guestLoadout: PvpLoadout | null; noCheatsOnly: boolean }
  | { type: 'match:start'; hostLoadout: PvpLoadout; guestLoadout: PvpLoadout; santaTheme: boolean }
  | { type: 'match:input'; input: PvpInputState; pose?: PvpPredictedPose; seq?: number }
  | { type: 'match:action'; action: 'roll' | 'ability'; input: PvpInputState; pose?: PvpPredictedPose }
  | { type: 'match:snapshot'; state: PvpMatchState; fast?: boolean }
  | { type: 'match:ping'; t: number }
  | { type: 'match:pong'; t: number }
  | { type: 'match:rematch_ready'; side: 'host' | 'guest' }
  | { type: 'lobby:return' };

export interface PvpNetCallbacks {
  onStatus: (status: PvpConnectionStatus, detail?: string) => void;
  onMessage: (msg: PvpWireMessage) => void;
  onPeerClose: () => void;
}

export const PVP_ICE_SERVERS: RTCIceServer[] = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
  { urls: 'stun:stun2.l.google.com:19302' },
  { urls: 'stun:stun3.l.google.com:19302' },
  { urls: 'stun:stun4.l.google.com:19302' },
];

export function buildPeerOptions() {
  return {
    config: {
      iceServers: PVP_ICE_SERVERS,
      iceCandidatePoolSize: 6,
    },
  };
}

export class PvpNetworkClient {
  private peer: Peer | null = null;
  private conn: DataConnection | null = null;
  private fastConn: DataConnection | null = null;
  private iceCheckTimer: number | null = null;
  private connectTimeoutTimer: number | null = null;
  public role: PvpNetRole | null = null;
  public roomCode = '';
  public statusDetail = '';
  private callbacks: PvpNetCallbacks;
  private destroyed = false;

  constructor(callbacks: PvpNetCallbacks) {
    this.callbacks = callbacks;
  }

  private emitStatus(status: PvpConnectionStatus, detail = ''): void {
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
    let lastIceState = '';

    this.connectTimeoutTimer = window.setTimeout(() => {
      if (this.destroyed || this.isConnected()) return;
      const pc = conn.peerConnection;
      const state = pc?.iceConnectionState ?? 'unknown';
      if (state === 'checking' || state === 'new' || state === 'disconnected') {
        this.emitStatus(
          'error',
          'Connection blocked by network firewall (ICE timed out). Try mobile hotspot or same Wi-Fi.',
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
      if (ice === lastIceState) return;
      lastIceState = ice;

      if (ice === 'checking' && !this.isConnected()) {
        this.emitStatus('connecting', 'Negotiating peer-to-peer connection (STUN)...');
      } else if (ice === 'failed') {
        this.clearTimers();
        this.emitStatus(
          'error',
          'Connection blocked by network firewall (NAT traversal failed).',
        );
      } else if (ice === 'disconnected' && !this.isConnected()) {
        this.emitStatus('connecting', 'Connection interrupted — checking firewall/NAT...');
      } else if (ice === 'connected' || ice === 'completed') {
        this.clearTimers();
      }
    }, 250);
  }

  public host(attempt = 0): void {
    this.cleanup();
    this.destroyed = false;
    this.role = 'host';
    const code = generateRoomCode();
    this.roomCode = code;
    this.emitStatus('creating', 'Connecting to signaling server...');

    const peerId = roomCodeToPeerId(code);
    const peer = new Peer(peerId, buildPeerOptions());
    this.peer = peer;

    peer.on('open', () => {
      if (this.destroyed) return;
      this.emitStatus('waiting', `Waiting for opponent... Share code "${code}".`);
    });

    peer.on('connection', (incoming) => {
      if (this.destroyed) {
        incoming.close();
        return;
      }
      const meta = (incoming.metadata ?? {}) as { channel?: string };
      if (meta.channel === 'fast') {
        if (this.fastConn && this.fastConn.open) {
          incoming.close();
          return;
        }
        this.attachFastConnection(incoming);
        return;
      }
      if (this.conn && this.conn.open) {
        incoming.close();
        return;
      }
      this.emitStatus('connecting', 'Opponent found! Opening peer-to-peer channel...');
      this.attachConnection(incoming);
    });

    peer.on('error', (err) => {
      if (this.destroyed) return;
      const errType = (err as { type?: string }).type;
      if (errType === 'unavailable-id' && attempt < 4) {
        this.host(attempt + 1);
        return;
      }
      if (errType === 'network' || errType === 'server-error' || errType === 'socket-error') {
        this.emitStatus(
          'error',
          'Could not reach signaling server. Check internet or firewall.',
        );
        return;
      }
      if (errType === 'webrtc') {
        this.emitStatus('error', 'Connection blocked by network firewall (WebRTC error).');
        return;
      }
      this.emitStatus('error', err.message || 'Could not create room.');
    });

    peer.on('disconnected', () => {
      if (this.destroyed) return;
      if (!this.isConnected()) {
        this.emitStatus('connecting', 'Reconnecting to signaling server...');
      }
      try {
        if (this.peer && !this.peer.destroyed) this.peer.reconnect();
      } catch {
        // ignore
      }
    });
  }

  public join(rawCode: string): void {
    const code = normalizeRoomCode(rawCode);
    if (!isValidRoomCode(code)) {
      this.emitStatus('error', 'Enter a 4-letter room code.');
      return;
    }
    this.cleanup();
    this.destroyed = false;
    this.role = 'guest';
    this.roomCode = code;
    this.emitStatus('connecting', 'Connecting to signaling server...');

    const peer = new Peer(buildPeerOptions());
    this.peer = peer;

    peer.on('open', () => {
      if (this.destroyed) return;
      this.emitStatus('connecting', `Signaling connected — finding room ${code}...`);
      const targetId = roomCodeToPeerId(code);

      // Reliable JSON channel for lobby state, hits, actions, round transitions
      const conn = peer.connect(targetId, {
        reliable: true,
        serialization: 'json',
        metadata: { channel: 'reliable' },
      });
      this.attachConnection(conn);

      // Secondary unreliable JSON channel for high-frequency position updates
      try {
        const fast = peer.connect(targetId, {
          reliable: false,
          serialization: 'json',
          metadata: { channel: 'fast' },
        });
        this.attachFastConnection(fast);
      } catch {
        // Fast channel is optional; sendFast falls back to primary channel
      }
    });

    peer.on('error', (err) => {
      if (this.destroyed) return;
      const errType = (err as { type?: string }).type;
      if (errType === 'peer-unavailable') {
        this.emitStatus('error', `Room "${code}" not found. Check the code and host status.`);
      } else if (errType === 'network' || errType === 'server-error' || errType === 'socket-error') {
        this.emitStatus(
          'error',
          'Could not reach signaling server. Check internet or firewall.',
        );
      } else if (errType === 'webrtc') {
        this.emitStatus('error', 'Connection blocked by network firewall (WebRTC error).');
      } else {
        this.emitStatus('error', err.message || 'Connection failed.');
      }
    });
  }

  private attachConnection(conn: DataConnection): void {
    this.conn = conn;
    this.watchIceState(conn);
    conn.on('open', () => {
      if (this.destroyed) return;
      this.clearTimers();
      this.emitStatus('connected', 'Connected peer-to-peer!');
    });
    conn.on('data', (data) => {
      if (this.destroyed) return;
      if (data && typeof data === 'object' && 'type' in data) {
        this.callbacks.onMessage(data as PvpWireMessage);
      }
    });
    conn.on('close', () => {
      if (this.destroyed) return;
      this.clearTimers();
      this.conn = null;
      this.emitStatus('disconnected', 'Opponent left the duel.');
      this.callbacks.onPeerClose();
    });
    conn.on('error', () => {
      if (this.destroyed) return;
      this.clearTimers();
      this.emitStatus('error', 'Connection blocked by network firewall.');
    });
  }

  private attachFastConnection(conn: DataConnection): void {
    this.fastConn = conn;
    conn.on('data', (data) => {
      if (this.destroyed) return;
      if (data && typeof data === 'object' && 'type' in data) {
        this.callbacks.onMessage(data as PvpWireMessage);
      }
    });
    conn.on('close', () => {
      if (this.fastConn === conn) this.fastConn = null;
    });
    conn.on('error', () => {
      if (this.fastConn === conn) this.fastConn = null;
    });
  }

  /** Reliable JSON send (lobby, actions, round/match state). */
  public send(msg: PvpWireMessage): void {
    if (this.conn && this.conn.open) {
      try {
        this.conn.send(msg);
      } catch {
        // Ignore transient WebRTC send errors on close
      }
    }
  }

  /**
   * Unreliable low-latency JSON send for frequent position/input updates.
   * Falls back to the primary channel if the fast channel is still opening.
   */
  public sendFast(msg: PvpWireMessage): void {
    const channel = this.fastConn && this.fastConn.open ? this.fastConn : this.conn;
    if (channel && channel.open) {
      try {
        channel.send(msg);
      } catch {
        // Ignore dropped fast packets
      }
    }
  }

  public isConnected(): boolean {
    return Boolean(this.conn && this.conn.open);
  }

  public cleanup(): void {
    this.destroyed = true;
    this.clearTimers();
    try {
      this.fastConn?.close();
    } catch {
      // ignore
    }
    this.fastConn = null;
    try {
      this.conn?.close();
    } catch {
      // ignore
    }
    this.conn = null;
    try {
      this.peer?.destroy();
    } catch {
      // ignore
    }
    this.peer = null;
  }
}
