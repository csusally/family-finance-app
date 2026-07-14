import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine
} from 'recharts'
import type { AssetWaterfallItem } from '../types.ts'
import { formatCurrency } from '../calculator.ts'

interface AssetWaterfallProps {
  data: AssetWaterfallItem[]
}

export default function AssetWaterfall({ data }: AssetWaterfallProps) {
  const CustomTooltip = ({ active, payload }: {
    active?: boolean
    payload?: Array<{ payload: AssetWaterfallItem }>
  }) => {
    if (!active || !payload?.length) return null
    const item = payload[0].payload
    return (
      <div className="bg-white rounded-lg shadow-lg border border-gray-100 px-3 py-2 text-xs">
        <p className="font-semibold text-text">{item.name}</p>
        <p className="text-text-secondary">
          {item.type === 'liability' ? '-' : ''}¥{formatCurrency(Math.abs(item.value))}
        </p>
      </div>
    )
  }

  const getColor = (item: AssetWaterfallItem) => {
    if (item.type === 'asset') return '#0D7377'
    if (item.type === 'liability') return '#C0392B'
    return '#E8A838'
  }

  return (
    <div className="w-full">
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#F0F4F8" />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 10, fill: '#6B7A8D' }}
            tickLine={false}
            axisLine={{ stroke: '#E2E8F0' }}
            interval={0}
            angle={-30}
            textAnchor="end"
            height={60}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#6B7A8D' }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v: number) => formatCurrency(v)}
          />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine y={0} stroke="#94A3B8" />
          <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={50}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={getColor(entry)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <div className="flex justify-center gap-4 mt-2">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-primary" />
          <span className="text-xs text-text-secondary">资产</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-danger" />
          <span className="text-xs text-text-secondary">负债</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-secondary" />
          <span className="text-xs text-text-secondary">净资产</span>
        </div>
      </div>
    </div>
  )
}
