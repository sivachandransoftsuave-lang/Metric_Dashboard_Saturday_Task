import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import type { MetricsPayload } from '../types';

interface Props {
  history: MetricsPayload[];
}

export default function ConnectionsChart({ history }: Props) {
  const data = history.map((h, i) => ({
    t: i,
    current: h.connections.current,
    available: h.connections.available,
  }));

  return (
    <div className="bg-gray-800 rounded-xl p-5">
      <h2 className="text-gray-300 font-semibold mb-3 text-sm uppercase tracking-wide">
        Connections Over Time
      </h2>
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="current" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.4} />
              <stop offset="95%" stopColor="#60a5fa" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis dataKey="t" hide />
          <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} width={40} />
          <Tooltip
            contentStyle={{ background: '#1f2937', border: 'none', borderRadius: 8 }}
            labelFormatter={() => ''}
          />
          <Area
            type="monotone"
            dataKey="current"
            stroke="#60a5fa"
            fill="url(#current)"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
