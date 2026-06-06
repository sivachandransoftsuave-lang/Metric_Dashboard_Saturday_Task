export interface ReplMember {
    name: string;
    health: number;
    state: number;
    stateStr: string;
    optimeDate?: Date;
    lagSeconds?: number;
}
export interface OpCounters {
    insert: number;
    query: number;
    update: number;
    delete: number;
    getmore: number;
    command: number;
}
export interface MetricsPayload {
    timestamp: number;
    stale: boolean;
    connections: {
        current: number;
        available: number;
        totalCreated: number;
    };
    opCounters: OpCounters;
    replicaSet: {
        set: string;
        myState: number;
        members: ReplMember[];
        maxLagSeconds: number;
    } | null;
    host: string;
    version: string;
}
