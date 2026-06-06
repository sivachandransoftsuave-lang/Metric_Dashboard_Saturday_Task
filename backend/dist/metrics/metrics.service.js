"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var MetricsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MetricsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
let MetricsService = MetricsService_1 = class MetricsService {
    connection;
    logger = new common_1.Logger(MetricsService_1.name);
    interval = null;
    lastKnown = null;
    listeners = [];
    constructor(connection) {
        this.connection = connection;
    }
    onModuleInit() {
        this.interval = setInterval(() => this.poll(), 2000);
    }
    onModuleDestroy() {
        if (this.interval)
            clearInterval(this.interval);
    }
    subscribe(fn) {
        this.listeners.push(fn);
        return () => {
            this.listeners = this.listeners.filter((l) => l !== fn);
        };
    }
    emit(payload) {
        this.lastKnown = payload;
        this.listeners.forEach((fn) => fn(payload));
    }
    async poll() {
        try {
            const db = this.connection.db;
            if (!db)
                throw new Error('No DB connection');
            const [serverStatus, replStatus] = await Promise.all([
                db.admin().command({ serverStatus: 1 }),
                db.admin().command({ replSetGetStatus: 1 }).catch(() => null),
            ]);
            let replicaSet = null;
            if (replStatus && replStatus.members) {
                const primaryOptime = replStatus.members.find((m) => m.stateStr === 'PRIMARY')?.optimeDate;
                const members = replStatus.members.map((m) => {
                    const lagSeconds = primaryOptime && m.optimeDate && m.stateStr !== 'PRIMARY'
                        ? Math.max(0, Math.round((primaryOptime.getTime() - new Date(m.optimeDate).getTime()) / 1000))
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
            const payload = {
                timestamp: Date.now(),
                stale: false,
                connections: serverStatus.connections,
                opCounters: serverStatus.opcounters,
                replicaSet,
                host: serverStatus.host,
                version: serverStatus.version,
            };
            this.emit(payload);
        }
        catch (err) {
            this.logger.warn(`Poll failed: ${err.message}`);
            if (this.lastKnown) {
                this.emit({ ...this.lastKnown, stale: true, timestamp: Date.now() });
            }
        }
    }
};
exports.MetricsService = MetricsService;
exports.MetricsService = MetricsService = MetricsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectConnection)()),
    __metadata("design:paramtypes", [mongoose_2.Connection])
], MetricsService);
//# sourceMappingURL=metrics.service.js.map