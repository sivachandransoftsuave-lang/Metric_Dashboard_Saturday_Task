import type { ReplMember } from '../types';

const stateColor: Record<string, string> = {
  PRIMARY: 'bg-green-700 text-green-100',
  SECONDARY: 'bg-blue-700 text-blue-100',
  ARBITER: 'bg-gray-600 text-gray-100',
  DOWN: 'bg-red-700 text-red-100',
  RECOVERING: 'bg-yellow-700 text-yellow-100',
};

interface Props {
  members: ReplMember[];
  setName: string;
}

export default function ReplicaSetTable({ members, setName }: Props) {
  return (
    <div className="bg-gray-800 rounded-xl p-5">
      <h2 className="text-gray-300 font-semibold mb-3 text-sm uppercase tracking-wide">
        Replica Set: <span className="text-white">{setName}</span>
      </h2>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-gray-400 text-left border-b border-gray-700">
            <th className="pb-2">Node</th>
            <th className="pb-2">State</th>
            <th className="pb-2">Health</th>
            <th className="pb-2">Lag (s)</th>
          </tr>
        </thead>
        <tbody>
          {members.map((m) => (
            <tr key={m.name} className="border-b border-gray-700 last:border-0">
              <td className="py-2 text-gray-200 font-mono text-xs">{m.name}</td>
              <td className="py-2">
                <span
                  className={`px-2 py-0.5 rounded text-xs font-semibold ${stateColor[m.stateStr] ?? 'bg-gray-600 text-gray-100'}`}
                >
                  {m.stateStr}
                </span>
              </td>
              <td className="py-2">
                <span className={m.health === 1 ? 'text-green-400' : 'text-red-400'}>
                  {m.health === 1 ? 'OK' : 'DOWN'}
                </span>
              </td>
              <td className="py-2 text-gray-300">
                {m.stateStr === 'PRIMARY' ? '—' : (m.lagSeconds ?? 0)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
