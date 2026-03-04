import WebSocket from 'ws';
import type {
  EventSubscription,
  SwapEvent,
  LoanEvent,
  RebalanceEvent,
  TradeEvent,
  SpotPrice,
  Address,
} from '../types.js';

type EventCallback<T> = (event: T) => void;

interface Subscription {
  id: string;
  type: string;
  poolAddress?: string;
  vaultAddress?: string;
  callback: EventCallback<any>;
}

export class EventsModule {
  private wsUrl: string;
  private ws: WebSocket | null = null;
  private subscriptions: Map<string, Subscription> = new Map();
  private subIdCounter = 0;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private connected = false;
  private subscribedPools = new Set<string>();

  constructor(wsUrl: string) {
    this.wsUrl = wsUrl;
  }

  async connect(): Promise<void> {
    if (this.ws && this.connected) return;

    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(this.wsUrl);

        this.ws.on('open', () => {
          this.connected = true;
          this.reconnectAttempts = 0;

          // Re-subscribe to previously subscribed pools
          for (const pool of this.subscribedPools) {
            this.sendMessage({ type: 'subscribe', poolAddress: pool });
          }

          resolve();
        });

        this.ws.on('message', (data: WebSocket.Data) => {
          try {
            const message = JSON.parse(data.toString());
            this.handleMessage(message);
          } catch {
            // Ignore malformed messages
          }
        });

        this.ws.on('close', () => {
          this.connected = false;
          this.attemptReconnect();
        });

        this.ws.on('error', (error) => {
          if (!this.connected) {
            reject(error);
          }
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.connected = false;
    this.subscriptions.clear();
    this.subscribedPools.clear();
  }

  isConnected(): boolean {
    return this.connected;
  }

  async reconnect(): Promise<void> {
    this.disconnect();
    await this.connect();
  }

  onSwap(poolAddress: Address, callback: EventCallback<SwapEvent>): EventSubscription {
    this.ensurePoolSubscribed(poolAddress);
    return this.addSubscription('swap', callback, { poolAddress });
  }

  onLoanEvent(vaultAddress: Address, callback: EventCallback<LoanEvent>): EventSubscription {
    return this.addSubscription('loan', callback, { vaultAddress });
  }

  onRebalance(vaultAddress: Address, callback: EventCallback<RebalanceEvent>): EventSubscription {
    return this.addSubscription('rebalance', callback, { vaultAddress });
  }

  onGlobalTrades(callback: EventCallback<TradeEvent>): EventSubscription {
    this.sendMessage({ type: 'getGlobalTrades' });
    return this.addSubscription('trade', callback);
  }

  onPrice(poolAddress: Address, callback: EventCallback<SpotPrice>): EventSubscription {
    this.ensurePoolSubscribed(poolAddress);
    return this.addSubscription('price', callback, { poolAddress });
  }

  onNewVault(callback: EventCallback<any>): EventSubscription {
    return this.addSubscription('newVault', callback);
  }

  onAny(callback: EventCallback<any>): EventSubscription {
    return this.addSubscription('*', callback);
  }

  private ensurePoolSubscribed(poolAddress: string): void {
    if (!this.subscribedPools.has(poolAddress)) {
      this.subscribedPools.add(poolAddress);
      if (this.connected) {
        this.sendMessage({ type: 'subscribe', poolAddress });
      }
    }
  }

  private addSubscription(
    type: string,
    callback: EventCallback<any>,
    filter?: { poolAddress?: string; vaultAddress?: string },
  ): EventSubscription {
    const id = `sub_${++this.subIdCounter}`;
    this.subscriptions.set(id, {
      id,
      type,
      poolAddress: filter?.poolAddress,
      vaultAddress: filter?.vaultAddress,
      callback,
    });

    return {
      unsubscribe: () => {
        this.subscriptions.delete(id);
      },
    };
  }

  private handleMessage(message: any): void {
    const eventType = message.type || message.eventName || '';

    for (const sub of this.subscriptions.values()) {
      // Wildcard subscriber
      if (sub.type === '*') {
        sub.callback(message);
        continue;
      }

      // Match by event type
      if (sub.type === 'swap' && this.isSwapEvent(message)) {
        if (!sub.poolAddress || message.poolAddress?.toLowerCase() === sub.poolAddress.toLowerCase()) {
          sub.callback(this.normalizeSwapEvent(message));
        }
      } else if (sub.type === 'loan' && this.isLoanEvent(message)) {
        if (!sub.vaultAddress || message.vaultAddress?.toLowerCase() === sub.vaultAddress.toLowerCase()) {
          sub.callback(message);
        }
      } else if (sub.type === 'rebalance' && this.isRebalanceEvent(message)) {
        if (!sub.vaultAddress || message.vaultAddress?.toLowerCase() === sub.vaultAddress.toLowerCase()) {
          sub.callback(message);
        }
      } else if (sub.type === 'trade' && this.isTradeEvent(message)) {
        sub.callback(message);
      } else if (sub.type === 'price' && message.type === 'priceUpdate') {
        if (!sub.poolAddress || message.poolAddress?.toLowerCase() === sub.poolAddress.toLowerCase()) {
          sub.callback(message);
        }
      } else if (sub.type === 'newVault' && message.type === 'vaultsChanged') {
        sub.callback(message);
      }
    }
  }

  private isSwapEvent(msg: any): boolean {
    return msg.eventName === 'Swap' || msg.type === 'poolEvent';
  }

  private isLoanEvent(msg: any): boolean {
    return ['Borrow', 'Payback', 'RollLoan', 'DefaultLoans'].includes(msg.eventName);
  }

  private isRebalanceEvent(msg: any): boolean {
    return msg.eventName === 'Shift' || msg.eventName === 'Slide';
  }

  private isTradeEvent(msg: any): boolean {
    return msg.type === 'exchangeHelperEvent' || msg.type === 'globalTrade';
  }

  private normalizeSwapEvent(msg: any): SwapEvent {
    const args = msg.args || {};
    return {
      poolAddress: msg.poolAddress || '',
      sender: args.sender || '',
      recipient: args.recipient || '',
      amount0: (args.amount0 || '0').toString(),
      amount1: (args.amount1 || '0').toString(),
      sqrtPriceX96: (args.sqrtPriceX96 || '0').toString(),
      liquidity: (args.liquidity || '0').toString(),
      tick: Number(args.tick || 0),
      transactionHash: msg.transactionHash || '',
      blockNumber: msg.blockNumber || 0,
      timestamp: msg.timestamp || Date.now(),
    };
  }

  private sendMessage(message: any): void {
    if (this.ws && this.connected) {
      this.ws.send(JSON.stringify(message));
    }
  }

  private attemptReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) return;

    this.reconnectAttempts++;
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);

    setTimeout(async () => {
      try {
        await this.connect();
      } catch {
        // Will retry on next close event
      }
    }, delay);
  }
}
