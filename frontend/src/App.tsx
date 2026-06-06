import { useMetrics } from './useMetrics';
import StatCard from './components/StatCard';
import ReplicaSetTable from './components/ReplicaSetTable';
import OpCountersChart from './components/OpCountersChart';
import ConnectionsChart from './components/ConnectionsChart';

export default function App() {
  const { latest, history, connected, updateCount } = useMetrics();

  const lagAccent = !latest?.replicaSet
    ? 'blue'
    : latest.replicaSet.maxLagSeconds > 5
      ? 'red'
      : latest.replicaSet.maxLagSeconds > 1
        ? 'yellow'
        : 'green';

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-gray-700">
        <div>
          <h1 className="text-xl font-bold text-white">MongoDB Metrics Dashboard</h1>
          {latest && (
            <p className="text-gray-400 text-xs mt-0.5">
              {latest.host} &nbsp;·&nbsp; v{latest.version}
            </p>
          )}
        </div>
        <div className="flex items-center gap-3">
          {/* Live update counter — flashes on every push */}
          {connected && (
            <span
              key={updateCount}
              className="px-2 py-0.5 bg-blue-900 text-blue-300 text-xs rounded font-mono animate-pulse"
            >
              #{updateCount} updates
            </span>
          )}
          <div className="flex items-center gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-full ${connected ? 'bg-green-400 animate-pulse' : 'bg-red-500'}`}
            />
            <span className="text-sm text-gray-400">{connected ? 'Live' : 'Disconnected'}</span>
          </div>
          {latest?.stale && (
            <span className="px-2 py-0.5 bg-yellow-700 text-yellow-200 text-xs rounded">
              STALE
            </span>
          )}
        </div>
      </header>

      {!latest ? (
        <div className="flex items-center justify-center h-64 text-gray-500 text-lg">
          Waiting for data…
        </div>
      ) : (
        <main className="p-6 space-y-6">
          {/* Stat cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard
              label="Active Connections"
              value={latest.connections.current}
              sub={`${latest.connections.available} available`}
              accent="blue"
            />
            <StatCard
              label="Max Replication Lag"
              value={latest.replicaSet ? `${latest.replicaSet.maxLagSeconds}s` : 'N/A'}
              sub={latest.replicaSet?.set ?? 'No replica set'}
              accent={lagAccent}
            />
            <StatCard
              label="Inserts"
              value={latest.opCounters.insert.toLocaleString()}
              accent="green"
            />
            <StatCard
              label="Queries"
              value={latest.opCounters.query.toLocaleString()}
              accent="blue"
            />
            <StatCard
              label="Updates"
              value={latest.opCounters.update.toLocaleString()}
              accent="yellow"
            />
            <StatCard
              label="Deletes"
              value={latest.opCounters.delete.toLocaleString()}
              accent="red"
            />
            <StatCard
              label="Total Connections"
              value={latest.connections.totalCreated.toLocaleString()}
              sub="since start"
              accent="blue"
            />
            <StatCard
              label="RS Members"
              value={latest.replicaSet?.members.length ?? 'N/A'}
              sub={
                latest.replicaSet
                  ? `${latest.replicaSet.members.filter((m) => m.health === 1).length} healthy`
                  : 'standalone'
              }
              accent="green"
            />
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ConnectionsChart history={history} />
            <OpCountersChart history={history} />
          </div>

          {/* Replica set table */}
          {latest.replicaSet && (
            <ReplicaSetTable
              members={latest.replicaSet.members}
              setName={latest.replicaSet.set}
            />
          )}

          <p className="text-gray-600 text-xs text-right">
            Last update: {new Date(latest.timestamp).toLocaleTimeString()}
          </p>
        </main>
      )}
    </div>
  );
}
