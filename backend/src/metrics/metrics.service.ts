import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { MetricsPayload, ReplMember } from './metrics.types';

@Injectable()
export class MetricsService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(MetricsService.name);
  private interval: NodeJS.Timeout | null = null;
  private lastKnown: MetricsPayload | null = null;
  private listeners: ((payload: MetricsPayload) => void)[] = [];

  constructor(@InjectConnection() private readonly connection: Connection) {}

  onModuleInit() {
    this.interval = setInterval(() => this.poll(), 2000);
  }

  onModuleDestroy() {
    if (this.interval) clearInterval(this.interval);
  }

  subscribe(fn: (payload: MetricsPayload) => void) {
    this.listeners.push(fn);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== fn);
    };
  }

  private emit(payload: MetricsPayload) {
    this.lastKnown = payload;
    this.listeners.forEach((fn) => fn(payload));
  }

  private async poll() {
    try {
      const db = this.connection.db;
      if (!db) throw new Error('No DB connection');

      const [serverStatus, replStatus] = await Promise.all([
        db.admin().command({ serverStatus: 1 }),
        db.admin().command({ replSetGetStatus: 1 }).catch(() => null),
      ]);

      let replicaSet: MetricsPayload['replicaSet'] = null;

      if (replStatus && replStatus.members) {
        const primaryOptime = replStatus.members.find(
          (m: any) => m.stateStr === 'PRIMARY',
        )?.optimeDate as Date | undefined;

        const members: ReplMember[] = replStatus.members.map((m: any) => {
          const lagSeconds =
            primaryOptime && m.optimeDate && m.stateStr !== 'PRIMARY'
              ? Math.max(
                  0,
                  Math.round(
                    (primaryOptime.getTime() - new Date(m.optimeDate).getTime()) / 1000,
                  ),
                )
              : 0;
          return {
            name: m.name,
            health: m.health,
            state: m.state,
            stateStr: m.stateStr,
            optimeDate: m.optimeDate,
            lagSeconds,
          };
        });

        const maxLagSeconds = Math.max(...members.map((m) => m.lagSeconds ?? 0));

        replicaSet = {
          set: replStatus.set,
          myState: replStatus.myState,
          members,
          maxLagSeconds,
        };
      }

      const payload: MetricsPayload = {
        timestamp: Date.now(),
        stale: false,
        connections: serverStatus.connections,
        opCounters: serverStatus.opcounters,
        replicaSet,
        host: serverStatus.host,
        version: serverStatus.version,
      };

      this.emit(payload);
    } catch (err) {
      this.logger.warn(`Poll failed: ${(err as Error).message}`);
      if (this.lastKnown) {
        this.emit({ ...this.lastKnown, stale: true, timestamp: Date.now() });
      }
    }
  }
}
