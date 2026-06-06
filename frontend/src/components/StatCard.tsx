interface Props {
  label: string;
  value: string | number;
  sub?: string;
  accent?: 'green' | 'yellow' | 'red' | 'blue';
}

const accentMap = {
  green: 'border-green-500 text-green-400',
  yellow: 'border-yellow-400 text-yellow-400',
  red: 'border-red-500 text-red-400',
  blue: 'border-blue-500 text-blue-400',
};

export default function StatCard({ label, value, sub, accent = 'blue' }: Props) {
  return (
    <div className={`bg-gray-800 rounded-xl p-5 border-l-4 ${accentMap[accent]}`}>
      <p className="text-gray-400 text-sm uppercase tracking-wide">{label}</p>
      <p className={`text-3xl font-bold mt-1 ${accentMap[accent].split(' ')[1]}`}>{value}</p>
      {sub && <p className="text-gray-500 text-xs mt-1">{sub}</p>}
    </div>
  );
}
