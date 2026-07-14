import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  BarChart,
  Bar
} from 'recharts'
import { useState, useMemo } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { MonthlyCashFlow } from '../types.ts'
import { formatCurrency } from '../calculator.ts'

interface CashFlowChartProps {
  data: MonthlyCashFlow[]
}

type ChartView = 'trend' | 'compare'

const VISIBLE_MONTHS = 12

export default function CashFlowChart({ data }: CashFlowChartProps) {
  const [view, setView] = useState<ChartView>('compare')
  const [startIndex, setStartIndex] = useState(0)

  // 计算可滑动的范围（仅收支对比使用）
  const maxStartIndex = Math.max(0, data.length - VISIBLE_MONTHS)

  // 收支对比：当前展示的数据切片
  const visibleData = useMemo(() => {
    return data.slice(startIndex, startIndex + VISIBLE_MONTHS)
  }, [data, startIndex])

  // 收支对比：拆分为盈余（正）和超额（负）两个独立柱体，实现蝴蝶图效果
  // surplus >= 0 显示在零线上方，deficit < 0 显示在零线下方
  const compareData = useMemo(() => {
    return visibleData.map(d => {
      const net = d.income - d.expense
      return {
        ...d,
        net,
        surplus: net >= 0 ? net : 0,   // 盈余：正值，柱体向上
        deficit: net < 0 ? net : 0,      // 超额：负值，柱体向下
      }
    })
  }, [visibleData])

  // 计算Y轴对称范围，使上下刻度对称
  const yDomain = useMemo(() => {
    if (compareData.length === 0) return [-10000, 10000]
    let maxPositive = 0
    let maxNegative = 0
    for (const d of compareData) {
      maxPositive = Math.max(maxPositive, d.surplus)
      maxNegative = Math.max(maxNegative, Math.abs(d.deficit))
    }
    // 取正负最大值中较大的一个，留10%余量，至少1000
    const range = Math.max(maxPositive, maxNegative) * 1.1
    const finalRange = Math.max(range, 1000)
    return [-finalRange, finalRange]
  }, [compareData])

  // 滑动控制
  const canSlideLeft = startIndex > 0
  const canSlideRight = startIndex < maxStartIndex

  const slideLeft = () => {
    if (canSlideLeft) {
      setStartIndex(prev => Math.max(0, prev - VISIBLE_MONTHS))
    }
  }

  const slideRight = () => {
    if (canSlideRight) {
      setStartIndex(prev => Math.min(maxStartIndex, prev + VISIBLE_MONTHS))
    }
  }

  const CustomTooltip = ({ active, payload, label }: {
    active?: boolean
    payload?: Array<{ value: number; dataKey: string; color: string; payload?: Record<string, unknown> }>
    label?: number
  }) => {
    if (!active || !payload || payload.length === 0) return null
    const raw = payload[0].payload as unknown as MonthlyCashFlow
    return (
      <div className="bg-white rounded-lg shadow-lg border border-gray-100 px-3 py-2 text-xs">
        <p className="font-semibold text-text mb-1">第 {label} 个月</p>
        <p className="text-text-secondary flex items-center gap-1">
          <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: '#0D7377' }} />
          收入: ¥{formatCurrency(raw.income)}
        </p>
        <p className="text-text-secondary flex items-center gap-1">
          <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: '#C0392B' }} />
          支出: ¥{formatCurrency(raw.expense)}
        </p>
        <div className="border-t border-gray-100 my-1" />
        <p className="flex items-center gap-1" style={{ color: raw.net >= 0 ? '#0D7377' : '#C0392B' }}>
          <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: raw.net >= 0 ? '#0D7377' : '#C0392B' }} />
          净现金流: {raw.net >= 0 ? '+' : ''}¥{formatCurrency(raw.net)}
        </p>
        <p className="text-text-secondary flex items-center gap-1">
          <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: '#E8A838' }} />
          累计结余: ¥{formatCurrency(raw.cumulative)}
        </p>
      </div>
    )
  }

  return (
    <div className="w-full">
      {/* View Toggle */}
      <div className="flex gap-2 mb-3">
        <button
          onClick={() => setView('compare')}
          className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all ${
            view === 'compare'
              ? 'bg-primary text-white'
              : 'bg-card text-text-secondary hover:text-text'
          }`}
        >
          收支对比
        </button>
        <button
          onClick={() => setView('trend')}
          className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all ${
            view === 'trend'
              ? 'bg-primary text-white'
              : 'bg-card text-text-secondary hover:text-text'
          }`}
        >
          累计趋势
        </button>
      </div>

      {/* 收支对比：滑动控制栏（仅当数据超过12个月时显示） */}
      {view === 'compare' && data.length > VISIBLE_MONTHS && (
        <div className="flex items-center justify-between mb-2 px-1">
          <button
            onClick={slideLeft}
            disabled={!canSlideLeft}
            className={`flex items-center gap-1 text-xs px-2 py-1 rounded-lg transition-all ${
              canSlideLeft
                ? 'bg-primary/10 text-primary hover:bg-primary/20'
                : 'bg-gray-100 text-gray-300 cursor-not-allowed'
            }`}
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            前{VISIBLE_MONTHS}个月
          </button>
          <span className="text-xs text-text-secondary">
            第 {startIndex + 1} - {Math.min(startIndex + VISIBLE_MONTHS, data.length)} 个月 / 共 {data.length} 个月
          </span>
          <button
            onClick={slideRight}
            disabled={!canSlideRight}
            className={`flex items-center gap-1 text-xs px-2 py-1 rounded-lg transition-all ${
              canSlideRight
                ? 'bg-primary/10 text-primary hover:bg-primary/20'
                : 'bg-gray-100 text-gray-300 cursor-not-allowed'
            }`}
          >
            后{VISIBLE_MONTHS}个月
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {view === 'compare' ? (
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={compareData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F0F4F8" vertical={false} />
            <XAxis
              dataKey="month"
              tick={{ fontSize: 11, fill: '#6B7A8D' }}
              tickLine={false}
              axisLine={{ stroke: '#E2E8F0' }}
              tickFormatter={(v: number) => `${v}月`}
            />
            <YAxis
              domain={yDomain}
              tick={{ fontSize: 11, fill: '#6B7A8D' }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v: number) => {
                if (v === 0) return '0'
                return formatCurrency(v)
              }}
            />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine y={0} stroke="#94A3B8" strokeWidth={1.5} />
            {/* 盈余柱体：向上（正值） */}
            <Bar
              dataKey="surplus"
              stackId="a"
              fill="#0D7377"
              maxBarSize={32}
              name="盈余"
              radius={[4, 4, 0, 0]}
            />
            {/* 超额柱体：向下（负值） */}
            <Bar
              dataKey="deficit"
              stackId="b"
              fill="#C0392B"
              maxBarSize={32}
              name="超额"
              radius={[0, 0, 4, 4]}
            />
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="colorNet" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0D7377" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#0D7377" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorCumulative" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#E8A838" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#E8A838" stopOpacity={0} />
              </linearGradient>
            </defs>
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
            <ReferenceLine y={0} stroke="#94A3B8" strokeDasharray="3 3" />
            <Area
              type="monotone"
              dataKey="net"
              stroke="#0D7377"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorNet)"
              name="净现金流"
            />
            <Area
              type="monotone"
              dataKey="cumulative"
              stroke="#E8A838"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorCumulative)"
              name="累计结余"
            />
          </AreaChart>
        </ResponsiveContainer>
      )}

      <div className="flex justify-center gap-4 mt-2">
        {view === 'compare' ? (
          <>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded bg-primary" />
              <span className="text-xs text-text-secondary">盈余（收入 &gt; 支出）</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded bg-danger" />
              <span className="text-xs text-text-secondary">超额（支出 &gt; 收入）</span>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-primary" />
              <span className="text-xs text-text-secondary">净现金流</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-secondary" />
              <span className="text-xs text-text-secondary">累计结余</span>
            </div>
          </>
        )}
      </div>
    </div>
  )
}