import { OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Connection } from 'mongoose';
import { MetricsPayload } from './metrics.types';
export declare class MetricsService implements OnModuleInit, OnModuleDestroy {
    private readonly connection;
    private readonly logger;
    private interval;
    private lastKnown;
    private listeners;
    constructor(connection: Connection);
    onModuleInit(): void;
    onModuleDestroy(): void;
    subscribe(fn: (payload: MetricsPayload) => void): () => void;
    private emit;
    private poll;
}
