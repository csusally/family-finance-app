import { useState } from 'react'
import { ChevronLeft, Trash2, TrendingDown, TrendingUp, Minus, BarChart3 } from 'lucide-react'
import type { SimulationResult } from '../types.ts'
import { SCENARIO_PRESETS, MOOD_CONFIGS } from '../types.ts'
import { loadHistory, deleteHistoryItem, clearHistory } from '../store.ts'
import { formatCurrency } from '../calculator.ts'
import { DisclaimerBanner } from '../components/Disclaimer.tsx'

interface HistoryPageProps {
  onBack: () => void
  onViewResult: (result: SimulationResult) => void
  onNewTest: () => void
}

export default function HistoryPage({ onBack, onViewResult, onNewTest }: HistoryPageProps) {
  const [history, setHistory] = useState<SimulationResult[]>(loadHistory())
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

  const refresh = () => setHistory(loadHistory())

  const handleDelete = (id: string) => {
    if (confirm('确定删除这条记录吗？')) {
      deleteHistoryItem(id)
      refresh()
    }
  }

  const handleClearAll = () => {
    if (confirm('确定清空所有历史记录吗？此操作不可恢复。')) {
      clearHistory()
      refresh()
    }
  }

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const selectedResults = history.filter(h => selectedIds.has(h.id))

  const getTrendIcon = (current: number, previous: number) => {
    if (current > previous) return <TrendingUp className="w-4 h-4 text-success" />
    if (current < previous) return <TrendingDown className="w-4 h-4 text-danger" />
    return <Minus className="w-4 h-4 text-text-secondary" />
  }

  return (
    <div className="min-h-screen flex flex-col bg-bg">
      {/* Header */}
      <div className="bg-white px-5 py-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="p-2 -ml-2 rounded-lg hover:bg-gray-100 transition-colors press-down"
            >
              <ChevronLeft className="w-5 h-5 text-text" />
            </button>
            <h1 className="text-lg font-bold text-text">历史记录</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onNewTest}
              className="text-sm bg-primary text-white font-medium px-4 py-1.5 rounded-lg hover:bg-primary/90 transition-all duration-200 press-down hover:shadow-md"
            >
              新建测试
            </button>
            {history.length > 0 && (
              <button
                onClick={handleClearAll}
                className="text-sm text-danger font-medium px-3 py-1.5 rounded-lg hover:bg-danger/10 transition-colors press-down"
              >
                清空
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Comparison Section */}
      {selectedResults.length >= 2 && (
        <div className="px-5 pt-5 pb-3">
          <div className="bg-white rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="w-5 h-5 text-primary" />
              <h2 className="text-base font-bold text-text">趋势对比</h2>
            </div>
            <div className="space-y-3">
              {selectedResults.map((r, idx) => {
                const prev = idx > 0 ? selectedResults[idx - 1] : null
                return (
                  <div key={r.id} className="flex items-center gap-3 text-sm">
                    <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-text-secondary truncate">
                        {new Date(r.timestamp).toLocaleDateString('zh-CN')} · {SCENARIO_PRESETS[r.scenario.type].name}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-text tabular-nums">{r.safetyScore}</span>
                      {prev && getTrendIcon(r.safetyScore, prev.safetyScore)}
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-3 gap-3 text-center">
              <div>
                <p className="text-xs text-text-secondary">平均安全指数</p>
                <p className="text-lg font-bold text-primary tabular-nums">
                  {Math.round(selectedResults.reduce((a, b) => a + b.safetyScore, 0) / selectedResults.length)}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-secondary">平均维持月数</p>
                <p className="text-lg font-bold text-text tabular-nums">
                  {Math.round(selectedResults.reduce((a, b) => a + b.monthsSurvive, 0) / selectedResults.length)}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-secondary">记录数</p>
                <p className="text-lg font-bold text-text tabular-nums">{selectedResults.length}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* History List */}
      <div className="flex-1 px-5 py-5 overflow-y-auto">
        {history.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-text-secondary">
            <BarChart3 className="w-12 h-12 mb-4 opacity-30" />
            <p className="text-base">暂无历史记录</p>
            <p className="text-sm mt-1">完成一次模拟后结果将保存在这里</p>
          </div>
        ) : (
          <div className="space-y-3">
            {history.map((item) => {
              const scenario = SCENARIO_PRESETS[item.scenario.type]
              const mood = MOOD_CONFIGS[item.scenario.mood]
              const isSelected = selectedIds.has(item.id)
              return (
                <div
                  key={item.id}
                  className={`bg-white rounded-2xl p-4 transition-all duration-200 border-2 ${
                    isSelected ? 'border-primary shadow-sm' : 'border-transparent'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => toggleSelect(item.id)}
                      className={`mt-1 w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all duration-200 press-down ${
                        isSelected
                          ? 'bg-primary border-primary'
                          : 'border-gray-300 hover:border-primary'
                      }`}
                    >
                      {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                    </button>
                    <div className="flex-1 min-w-0" onClick={() => onViewResult(item)}>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-text">{scenario.name}</h3>
                        <span
                          className="text-xs px-2 py-0.5 rounded-full"
                          style={{ backgroundColor: `${mood.color}15`, color: mood.color }}
                        >
                          {mood.name}
                        </span>
                      </div>
                      <p className="text-xs text-text-secondary">
                        {new Date(item.timestamp).toLocaleString('zh-CN', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                        · {item.scenario.duration}个月
                      </p>
                      <div className="flex items-center gap-4 mt-3">
                        <div>
                          <p className="text-xs text-text-secondary">安全指数</p>
                          <p className={`text-lg font-bold tabular-nums ${
                            item.safetyScore >= 70 ? 'text-success' :
                            item.safetyScore >= 40 ? 'text-secondary' : 'text-danger'
                          }`}>
                            {item.safetyScore}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-text-secondary">可维持</p>
                          <p className="text-lg font-bold text-text tabular-nums">
                            {item.isLongTermSustainable ? '120+' : item.monthsSurvive}月
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-text-secondary">净资产</p>
                          <p className="text-lg font-bold text-primary tabular-nums">{formatCurrency(item.netWorth)}</p>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="p-2 rounded-lg hover:bg-danger/10 transition-colors flex-shrink-0 press-down"
                    >
                      <Trash2 className="w-4 h-4 text-text-secondary hover:text-danger transition-colors" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Selection hint */}
      {history.length > 0 && (
        <div className="bg-white px-5 py-3 border-t border-gray-100 text-center">
          <p className="text-xs text-text-secondary">
            勾选多条记录可进行趋势对比（已选 {selectedIds.size} 条）
          </p>
        </div>
      )}

      <DisclaimerBanner />
    </div>
  )
}
