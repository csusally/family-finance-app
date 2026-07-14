import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import type { MonthlyCashFlow } from '../types.ts'
import { formatCurrency } from '../calculator.ts'

interface CompareCashFlowChartProps {
  primaryData: MonthlyCashFlow[]
  compareData: MonthlyCashFlow[]
  primaryName: string
  compareName: string
}

export default function CompareCashFlowChart({ primaryData, compareData, primaryName, compareName }: CompareCashFlowChartProps) {
  const mergedData = primaryData.map((d, i) => ({
    month: d.month,
    primaryNet: d.net,
    compareNet: compareData[i]?.net ?? 0,
  }))

  const CustomTooltip = ({ active, payload, label }: {
    active?: boolean
    payload?: Array<{ value: number; dataKey: string; color: string; name: string }>
    label?: number
  }) => {
    if (!active || !payload) return null
    return (
      <div className="bg-white rounded-lg shadow-lg border border-gray-100 px-3 py-2 text-xs">
        <p className="font-semibold text-text mb-1">第 {label} 个月</p>
        {payload.map(p => (
          <p key={p.dataKey} className="flex items-center gap-1" style={{ color: p.color }}>
            <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: p.color }} />
            {p.name}: {p.value >= 0 ? '+' : ''}¥{formatCurrency(p.value)}
          </p>
        ))}
      </div>
    )
  }

  return (
    <div className="w-full">
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={mergedData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#F0F4F8" />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 11, fill: '#6B7A8D' }}
            tickLine={false}
            axisLine={{ stroke: '#E2E8F0' }}
            tickFormatter={(v: number) => `${v}月`}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#6B7A8D' }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v: number) => formatCurrency(v)}
          />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine y={0} stroke="#94A3B8" />
          <Line
            type="monotone"
            dataKey="primaryNet"
            stroke="#0D7377"
            strokeWidth={2.5}
            dot={false}
            name={primaryName}
            activeDot={{ r: 4, fill: '#0D7377', stroke: '#fff', strokeWidth: 2 }}
          />
          <Line
            type="monotone"
            dataKey="compareNet"
            stroke="#C0392B"
            strokeWidth={2.5}
            strokeDasharray="6 4"
            dot={false}
            name={compareName}
            activeDot={{ r: 4, fill: '#C0392B', stroke: '#fff', strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
      <div className="flex justify-center gap-4 mt-2">
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-1 rounded bg-primary" />
          <span className="text-xs text-text-secondary">{primaryName}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-1 rounded bg-danger" style={{ background: 'repeating-linear-gradient(90deg, #C0392B, #C0392B 4px, transparent 4px, transparent 8px)' }} />
          <span className="text-xs text-text-secondary">{compareName}</span>
        </div>
      </div>
    </div>
  )
}
