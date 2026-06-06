import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import type { MetricsPayload } from "../types";

interface Props {
  history: MetricsPayload[];
}

const OPS = ["insert", "query", "update", "delete"] as const;
const COLORS = {
  insert: "#34d399",
  query: "#60a5fa",
  update: "#fbbf24",
  delete: "#f87171",
};

export default function OpCountersChart({ history }: Props) {
  const data = history.map((h, i) => ({
    t: i,
    insert: h.opCounters.insert,
    query: h.opCounters.query,
    update: h.opCounters.update,
    delete: h.opCounters.delete,
  }));

  return (
    <div className="bg-gray-800 rounded-xl p-5">
      <h2 className="text-gray-300 font-semibold mb-3 text-sm uppercase tracking-wide">
        Op Counters (cumulative)
      </h2>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart
          data={data}
          margin={{ top: 4, right: 8, bottom: 0, left: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis dataKey="t" hide />
          <YAxis tick={{ fill: "#9ca3af", fontSize: 11 }} width={50} />
          <Tooltip
            contentStyle={{
              background: "#1f2937",
              border: "none",
              borderRadius: 8,
            }}
            labelFormatter={() => ""}
          />
          <Legend wrapperStyle={{ color: "#9ca3af", fontSize: 12 }} />
          {OPS.map((op) => (
            <Line
              key={op}
              type="monotone"
              dataKey={op}
              stroke={COLORS[op]}
              dot={false}
              strokeWidth={2}
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
