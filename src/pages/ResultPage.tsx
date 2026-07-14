import { useRef, useState } from 'react'
import {
  ChevronLeft, RotateCcw, Save, Share2, AlertCircle, Lightbulb,
  Home, History, Edit3, X, Wallet, ShoppingCart, Landmark, Receipt,
  GitCompare, Download, FileImage, FileText, Trash2
} from 'lucide-react'
import type { SimulationResult, FamilyData, ScenarioConfig, ScenarioType, MoodLevel } from '../types.ts'
import { SCENARIO_PRESETS, MOOD_CONFIGS } from '../types.ts'
import { addToHistory } from '../store.ts'
import { formatCurrency, formatFullCurrency, runSimulation } from '../calculator.ts'
import SafeGauge from '../components/SafeGauge.tsx'
import CashFlowChart from '../components/CashFlowChart.tsx'
import CompareCashFlowChart from '../components/CompareCashFlowChart.tsx'
import AssetWaterfall from '../components/AssetWaterfall.tsx'
import { DisclaimerBanner } from '../components/Disclaimer.tsx'
import { exportToImage, exportToPDF } from '../utils/export.ts'

interface ResultPageProps {
  result: SimulationResult
  onBack: () => void
  onRestart: () => void
  onHome: () => void
  onHistory: () => void
  onEditData: (data: FamilyData) => void
}

// Number input component for quick edit
function QuickNumberInput({ label, value, onChange, suffix = '元/月' }: {
  label: string
  value: number
  onChange: (v: number) => void
  suffix?: string
}) {
  return (
    <div className="mb-3">
      <label className="block text-sm font-medium text-text mb-1">{label}</label>
      <div className="relative">
        <input
          type="number"
          value={value || ''}
          onChange={e => onChange(Number(e.target.value) || 0)}
          className="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl text-text focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
          placeholder="0"
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-text-secondary">
          {suffix}
        </span>
      </div>
    </div>
  )
}

export default function ResultPage({ result, onBack, onRestart, onHome, onHistory, onEditData }: ResultPageProps) {
  const reportRef = useRef<HTMLDivElement>(null)
  const [saved, setSaved] = useState(false)
  const [showEditPanel, setShowEditPanel] = useState(false)
  const [editData, setEditData] = useState<FamilyData>(result.familyData)
  const [editTab, setEditTab] = useState<'income' | 'expense' | 'assets' | 'liabilities'>('income')
  const [selectedMetric, setSelectedMetric] = useState<string | null>('survive')
  const [compareResult, setCompareResult] = useState<SimulationResult | null>(null)
  const [showComparePanel, setShowComparePanel] = useState(false)
  const [showExportMenu, setShowExportMenu] = useState(false)
  const [compareScenario, setCompareScenario] = useState<ScenarioConfig>({
    type: 'medical',
    mood: 'normal',
    duration: SCENARIO_PRESETS.medical.defaultDuration,
  })

  const handleSave = () => {
    addToHistory(result)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleShare = () => {
    const monthsText = result.isLongTermSustainable ? '120+个月（长期可持续）' : `${result.monthsSurvive}个月`
    const text = `家庭财务压力测试结果\n安全指数: ${result.safetyScore}\n可维持: ${monthsText}\n净资产: ${formatFullCurrency(result.netWorth)}\n\n（仅供参考）`
    if (navigator.share) {
      navigator.share({ title: '家庭财务压力测试结果', text })
    } else {
      navigator.clipboard.writeText(text)
      alert('报告内容已复制到剪贴板')
    }
  }

  const handleEditSave = () => {
    onEditData(editData)
    setShowEditPanel(false)
  }

  const updateIncome = (key: keyof FamilyData['income'], value: number) => {
    setEditData(prev => ({ ...prev, income: { ...prev.income, [key]: value } }))
  }

  const updateExpense = (key: keyof FamilyData['expense'], value: number) => {
    setEditData(prev => ({ ...prev, expense: { ...prev.expense, [key]: value } }))
  }

  const updateAssets = (key: keyof FamilyData['assets'], value: number) => {
    setEditData(prev => ({ ...prev, assets: { ...prev.assets, [key]: value } }))
  }

  const updateLiabilities = (key: keyof FamilyData['liabilities'], value: number) => {
    setEditData(prev => ({ ...prev, liabilities: { ...prev.liabilities, [key]: value } }))
  }

  const handleRunCompare = () => {
    const simResult = runSimulation(result.familyData, compareScenario)
    setCompareResult(simResult)
    setShowComparePanel(false)
  }

  const handleRemoveCompare = () => {
    setCompareResult(null)
  }

  const handleExportImage = async () => {
    if (!reportRef.current) return
    setShowExportMenu(false)
    const scenarioName = SCENARIO_PRESETS[result.scenario.type].name
    await exportToImage(reportRef.current, `财务压力测试_${scenarioName}_${new Date().toISOString().slice(0, 10)}`)
  }

  const handleExportPDF = async () => {
    if (!reportRef.current) return
    setShowExportMenu(false)
    const scenarioName = SCENARIO_PRESETS[result.scenario.type].name
    await exportToPDF(reportRef.current, `财务压力测试_${scenarioName}_${new Date().toISOString().slice(0, 10)}`)
  }

  const selectCompareScenario = (type: ScenarioType) => {
    setCompareScenario(prev => ({
      ...prev,
      type,
      duration: SCENARIO_PRESETS[type].defaultDuration,
    }))
  }

  const selectCompareMood = (mood: MoodLevel) => {
    setCompareScenario(prev => ({ ...prev, mood }))
  }

  const scenarioName = SCENARIO_PRESETS[result.scenario.type].name
  const moodName = MOOD_CONFIGS[result.scenario.mood].name

  const getWarningColor = (level: string) => {
    if (level === 'high') return 'bg-danger/10 text-danger border-danger/20'
    if (level === 'medium') return 'bg-secondary/10 text-secondary border-secondary/20'
    return 'bg-success/10 text-success border-success/20'
  }

  const editTabs = [
    { key: 'income', label: '收入', icon: Wallet },
    { key: 'expense', label: '支出', icon: ShoppingCart },
    { key: 'assets', label: '资产', icon: Landmark },
    { key: 'liabilities', label: '负债', icon: Receipt },
  ] as const

  return (
    <div className="h-screen flex flex-col bg-bg">
      {/* Header */}
      <div className="bg-white px-5 py-4 border-b border-gray-100">
        <div className="flex items-center justify-between max-w-4xl mx-auto">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="p-2 -ml-2 rounded-lg hover:bg-gray-100 transition-colors press-down"
            >
              <ChevronLeft className="w-5 h-5 text-text" />
            </button>
            <h1 className="text-lg font-bold text-text">模拟结果</h1>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => { setEditData(result.familyData); setShowEditPanel(true) }}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors press-down"
              title="编辑数据"
            >
              <Edit3 className="w-5 h-5 text-text-secondary" />
            </button>
            <button
              onClick={handleSave}
              className={`p-2 rounded-lg transition-all duration-200 press-down ${saved ? 'bg-success/10 text-success' : 'hover:bg-gray-100'}`}
              title="保存"
            >
              <Save className={`w-5 h-5 ${saved ? 'text-success' : 'text-text-secondary'}`} />
            </button>
            <button
              onClick={handleShare}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors press-down"
              title="分享"
            >
              <Share2 className="w-5 h-5 text-text-secondary" />
            </button>
            <div className="relative">
              <button
                onClick={() => setShowExportMenu(v => !v)}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors press-down"
                title="导出报告"
              >
                <Download className="w-5 h-5 text-text-secondary" />
              </button>
              {showExportMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowExportMenu(false)} />
                  <div className="absolute right-0 top-full mt-2 w-40 bg-white rounded-xl shadow-lg border border-gray-100 z-50 py-1">
                    <button
                      onClick={handleExportImage}
                      className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-text hover:bg-gray-50 transition-colors"
                    >
                      <FileImage className="w-4 h-4 text-text-secondary" />
                      导出长图
                    </button>
                    <button
                      onClick={handleExportPDF}
                      className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-text hover:bg-gray-50 transition-colors"
                    >
                      <FileText className="w-4 h-4 text-text-secondary" />
                      导出 PDF
                    </button>
                  </div>
                </>
              )}
            </div>
            {!compareResult && (
              <button
                onClick={() => setShowComparePanel(true)}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors press-down"
                title="添加对比"
              >
                <GitCompare className="w-5 h-5 text-text-secondary" />
              </button>
            )}
            {compareResult && (
              <button
                onClick={handleRemoveCompare}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors press-down"
                title="移除对比"
              >
                <Trash2 className="w-5 h-5 text-danger" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Report Content */}
      <div ref={reportRef} className="flex-1 overflow-y-auto">
        <div className="watermark max-w-4xl mx-auto">
          {/* Scenario Info — mobile only (shown in right column card on lg) */}
          <div className="px-5 pt-5 pb-3 lg:hidden">
            <div className="flex items-center gap-2 text-sm text-text-secondary">
              <span className="font-medium text-text">{scenarioName}</span>
              <span>·</span>
              <span>{moodName}</span>
              <span>·</span>
              <span>{result.scenario.duration}个月</span>
            </div>
          </div>

          {/* Compare Bar */}
          {compareResult && (
            <div className="px-5 pb-3">
              <div className="bg-primary/5 rounded-xl p-3 border border-primary/20">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-primary">场景对比</span>
                  <span className="text-xs text-text-secondary">
                    {SCENARIO_PRESETS[compareResult.scenario.type].name} · {MOOD_CONFIGS[compareResult.scenario.mood].name} · {compareResult.scenario.duration}个月
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div>
                    <p className="text-xs text-text-secondary">安全指数</p>
                    <p className="text-sm font-bold">
                      <span className={result.safetyScore >= compareResult.safetyScore ? 'text-success' : 'text-danger'}>{result.safetyScore}</span>
                      <span className="text-text-secondary mx-1">vs</span>
                      <span className={compareResult.safetyScore > result.safetyScore ? 'text-success' : 'text-danger'}>{compareResult.safetyScore}</span>
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-text-secondary">可维持月数</p>
                    <p className="text-sm font-bold text-text">
                      {result.isLongTermSustainable ? '120+' : result.monthsSurvive}
                      <span className="text-text-secondary mx-1">vs</span>
                      {compareResult.isLongTermSustainable ? '120+' : compareResult.monthsSurvive}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-text-secondary">净资产</p>
                    <p className="text-sm font-bold text-text">
                      {formatCurrency(result.netWorth)}
                      <span className="text-text-secondary mx-1">vs</span>
                      {formatCurrency(compareResult.netWorth)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Safety Gauge */}
          <div className="px-5 pb-5">
            <div className="bg-white rounded-2xl p-6 flex flex-col items-center">
              {compareResult ? (
                <div className="flex items-start justify-center gap-6 w-full">
                  <div className="flex flex-col items-center">
                    <SafeGauge score={result.safetyScore} size={160} />
                    <p className="text-xs text-text-secondary mt-2">{scenarioName}</p>
                  </div>
                  <div className="flex flex-col items-center">
                    <SafeGauge score={compareResult.safetyScore} size={160} />
                    <p className="text-xs text-text-secondary mt-2">{SCENARIO_PRESETS[compareResult.scenario.type].name}</p>
                  </div>
                </div>
              ) : (
                <SafeGauge score={result.safetyScore} size={220} />
              )}
              <div className="grid grid-cols-3 gap-4 w-full mt-6 pt-6 border-t border-gray-100">
                {/* 可维持月数 */}
                <button
                  onClick={() => setSelectedMetric(selectedMetric === 'survive' ? null : 'survive')}
                  className={`text-center transition-all duration-200 rounded-xl p-2 -m-2 ${
                    selectedMetric === 'survive' ? 'bg-primary/5 ring-1 ring-primary/20' : 'hover:bg-gray-50'
                  }`}
                >
                  <p className="text-2xl font-bold text-success tabular-nums">
                    {result.isLongTermSustainable ? '120+' : result.monthsSurvive}
                    <span className="text-xs font-normal text-text-secondary ml-0.5">个月</span>
                  </p>
                  <p className="text-xs text-text-secondary mt-1">
                    {result.isLongTermSustainable ? '长期可持续' : '可维持月数'}
                  </p>
                </button>
                {/* 净资产 */}
                <button
                  onClick={() => setSelectedMetric(selectedMetric === 'networth' ? null : 'networth')}
                  className={`text-center transition-all duration-200 rounded-xl p-2 -m-2 ${
                    selectedMetric === 'networth' ? 'bg-primary/5 ring-1 ring-primary/20' : 'hover:bg-gray-50'
                  }`}
                >
                  <p className="text-2xl font-bold text-primary tabular-nums">
                    {formatCurrency(result.netWorth)}
                    <span className="text-xs font-normal text-text-secondary ml-0.5">元</span>
                  </p>
                  <p className="text-xs text-text-secondary mt-1">净资产</p>
                </button>
                {/* 月净现金流 */}
                <button
                  onClick={() => setSelectedMetric(selectedMetric === 'cashflow' ? null : 'cashflow')}
                  className={`text-center transition-all duration-200 rounded-xl p-2 -m-2 ${
                    selectedMetric === 'cashflow' ? 'bg-primary/5 ring-1 ring-primary/20' : 'hover:bg-gray-50'
                  }`}
                >
                  <p className={`text-2xl font-bold tabular-nums ${result.monthlyNet >= 0 ? 'text-success' : 'text-danger'}`}>
                    {result.monthlyNet >= 0 ? '+' : ''}{formatCurrency(result.monthlyNet)}
                    <span className="text-xs font-normal text-text-secondary ml-0.5">元/月</span>
                  </p>
                  <p className="text-xs text-text-secondary mt-1">月净现金流</p>
                </button>
              </div>
              {/* 指标说明区域 */}
              <div className="w-full mt-4 pt-4 border-t border-gray-100">
                {selectedMetric === 'survive' && (
                  <div className="bg-primary/5 rounded-xl p-3 text-left">
                    {result.isLongTermSustainable ? (
                      <>
                        <p className="text-xs text-text-secondary leading-relaxed">
                          <span className="font-semibold text-success">长期可持续（10年+）</span>
                          ：在当前危机场景下，家庭的
                          <span className="font-medium text-text">流动资产</span>
                          在模拟的10年周期内始终未耗尽，表明财务韧性较强，能够较好地应对此类风险。
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="text-xs text-text-secondary leading-relaxed">
                          <span className="font-semibold text-primary">可维持月数</span>
                          是指在当前危机场景下，家庭的
                          <span className="font-medium text-text">流动资产</span>
                          （现金、存款、可快速变现的投资）能够支撑生活的月数。计算已考虑场景中的收入下降、支出增加等因素。
                        </p>
                        {result.monthsSurvive < 24 && (
                          <div className="mt-2 pt-2 border-t border-primary/10">
                            <p className="text-xs text-danger font-medium flex items-start gap-1.5">
                              <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                              可维持月数不足 24 个月（2年），建议积极开源节流：拓展收入来源、削减非必要支出、增加应急储蓄，提升财务安全边际。
                            </p>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
                {selectedMetric === 'networth' && (
                  <div className="bg-primary/5 rounded-xl p-3 text-left">
                    <p className="text-xs text-text-secondary leading-relaxed">
                      <span className="font-semibold text-primary">净资产</span>
                      = 家庭总资产 - 总负债。反映家庭的真实财富积累水平。
                      净资产越高，家庭的财务安全垫越厚。
                    </p>
                    {result.netWorth < result.totalAssets * 0.3 && (
                      <div className="mt-2 pt-2 border-t border-primary/10">
                        <p className="text-xs text-secondary font-medium flex items-start gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                          净资产占总资产比例较低，建议关注负债结构，适当降低杠杆。
                        </p>
                      </div>
                    )}
                  </div>
                )}
                {selectedMetric === 'cashflow' && (
                  <div className="bg-primary/5 rounded-xl p-3 text-left">
                    <p className="text-xs text-text-secondary leading-relaxed">
                      <span className="font-semibold text-primary">月净现金流</span>
                      = 月总收入 - 月总支出。反映家庭每月的资金盈余或缺口。
                      正值表示每月有结余，负值表示每月入不敷出。
                    </p>
                    {result.monthlyNet < 0 && (
                      <div className="mt-2 pt-2 border-t border-primary/10">
                        <p className="text-xs text-danger font-medium flex items-start gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                          当前月净现金流为负，意味着每月支出超过收入，需要消耗储蓄或借债维持，建议尽快调整收支结构。
                        </p>
                      </div>
                    )}
                  </div>
                )}
                {!selectedMetric && (
                  <p className="text-xs text-text-secondary text-center py-1">
                    点击上方指标查看详细说明
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Key Metrics: responsive grid — 4 stat cards + scenario info on lg */}
          <div className="px-5 pb-5 grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-white p-4 rounded-xl">
              <p className="text-xs text-text-secondary mb-1">总资产</p>
              <p className="text-lg font-bold text-text">{formatFullCurrency(result.totalAssets)}</p>
            </div>
            <div className="bg-white p-4 rounded-xl">
              <p className="text-xs text-text-secondary mb-1">总负债</p>
              <p className="text-lg font-bold text-danger">{formatFullCurrency(result.totalLiabilities)}</p>
            </div>
            <div className="bg-white p-4 rounded-xl">
              <p className="text-xs text-text-secondary mb-1">月收入</p>
              <p className="text-lg font-bold text-success tabular-nums">{formatCurrency(result.cashFlow[0]?.income ?? 0)}</p>
            </div>
            <div className="bg-white p-4 rounded-xl">
              <p className="text-xs text-text-secondary mb-1">月支出</p>
              <p className="text-lg font-bold text-danger tabular-nums">{formatCurrency(result.cashFlow[0]?.expense ?? 0)}</p>
            </div>
          </div>

          {/* Scenario info card — always visible, full width */}
          <div className="px-5 pb-5">
            <div className="bg-white rounded-2xl p-5">
              <h3 className="text-base font-bold text-text mb-3">测试场景</h3>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="flex flex-col">
                  <span className="text-xs text-text-secondary">场景类型</span>
                  <span className="font-medium text-text text-sm">{scenarioName}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs text-text-secondary">心情模式</span>
                  <span className="font-medium text-text text-sm">{moodName}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs text-text-secondary">模拟时长</span>
                  <span className="font-medium text-text text-sm">{result.scenario.duration} 个月</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs text-text-secondary">安全指数</span>
                  <span className={`font-bold text-lg ${result.safetyScore >= 70 ? 'text-success' : result.safetyScore >= 40 ? 'text-secondary' : 'text-danger'}`}>{result.safetyScore}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Charts: side by side on large screens */}
          <div className="px-5 pb-5 grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Cash Flow Chart */}
            <div className="bg-white rounded-2xl p-5">
              <h2 className="text-base font-bold text-text mb-4">
                {compareResult ? '现金流对比' : '现金流时间线'}
              </h2>
              {compareResult ? (
                <CompareCashFlowChart
                  primaryData={result.cashFlow}
                  compareData={compareResult.cashFlow}
                  primaryName={scenarioName}
                  compareName={SCENARIO_PRESETS[compareResult.scenario.type].name}
                />
              ) : (
                <CashFlowChart data={result.cashFlow} />
              )}
            </div>

            {/* Asset Waterfall */}
            <div className="bg-white rounded-2xl p-5">
              <h2 className="text-base font-bold text-text mb-4">资产负债瀑布图</h2>
              <AssetWaterfall data={result.assetWaterfall} />
            </div>
          </div>

          {/* Risk Warnings */}
          <div className="px-5 pb-5">
            <div className="bg-white rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <AlertCircle className="w-5 h-5 text-danger" />
                <h2 className="text-base font-bold text-text">
                  {compareResult ? '风险预警对比' : '风险预警'}
                </h2>
              </div>
              {(() => {
                // 严格的无风险条件：每月净现金流为正 + 可持续时间大于120个月 + 无warnings
                const hasAllPositiveCashFlow = result.cashFlow.every(c => c.net >= 0)
                const isTrulySafe = result.isLongTermSustainable && hasAllPositiveCashFlow && result.warnings.length === 0

                if (isTrulySafe) {
                  return (
                    <div className="flex items-center gap-3 p-4 bg-success/10 rounded-xl">
                      <Lightbulb className="w-5 h-5 text-success" />
                      <p className="text-sm text-success">恭喜！当前未发现明显风险点</p>
                    </div>
                  )
                }

                if (result.warnings.length === 0) {
                  return (
                    <div className="space-y-3">
                      <div className="p-4 rounded-xl border bg-primary/5 text-primary border-primary/20">
                        <div className="flex items-start gap-3">
                          <Lightbulb className="w-5 h-5 flex-shrink-0 mt-0.5" />
                          <div>
                            <h3 className="font-semibold text-sm">财务结构基本稳健</h3>
                            <p className="text-sm mt-1 opacity-80">
                              当前未发现结构性风险，但在所选危机场景下，
                              {!hasAllPositiveCashFlow && '部分月份可能出现负现金流，'}
                              {!result.isLongTermSustainable && '资产无法长期支撑（10年+），'}
                              建议持续关注现金流管理并适当增加应急储备。
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                }

                return (
                  <div className="space-y-3">
                    {result.warnings.map((warning, idx) => (
                      <div
                        key={idx}
                        className={`p-4 rounded-xl border ${getWarningColor(warning.level)}`}
                      >
                        <div className="flex items-start gap-3">
                          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                          <div>
                            <h3 className="font-semibold text-sm">{warning.title}</h3>
                            <p className="text-sm mt-1 opacity-80">{warning.description}</p>
                            <div className="flex items-start gap-2 mt-2 pt-2 border-t border-current/10">
                              <Lightbulb className="w-4 h-4 flex-shrink-0 mt-0.5 opacity-60" />
                              <p className="text-xs opacity-70">{warning.suggestion}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )
              })()}

              {/* 对比场景的风险预警 */}
              {compareResult && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <p className="text-xs font-semibold text-text-secondary mb-3">
                    {SCENARIO_PRESETS[compareResult.scenario.type].name} 的风险预警
                  </p>
                  {(() => {
                    const hasAllPositiveCashFlow = compareResult.cashFlow.every(c => c.net >= 0)
                    const isTrulySafe = compareResult.isLongTermSustainable && hasAllPositiveCashFlow && compareResult.warnings.length === 0

                    if (isTrulySafe) {
                      return (
                        <div className="flex items-center gap-3 p-4 bg-success/10 rounded-xl">
                          <Lightbulb className="w-5 h-5 text-success" />
                          <p className="text-sm text-success">恭喜！当前未发现明显风险点</p>
                        </div>
                      )
                    }

                    if (compareResult.warnings.length === 0) {
                      return (
                        <div className="p-4 rounded-xl border bg-primary/5 text-primary border-primary/20">
                          <div className="flex items-start gap-3">
                            <Lightbulb className="w-5 h-5 flex-shrink-0 mt-0.5" />
                            <div>
                              <h3 className="font-semibold text-sm">财务结构基本稳健</h3>
                              <p className="text-sm mt-1 opacity-80">
                                当前未发现结构性风险，但在所选危机场景下，
                                {!hasAllPositiveCashFlow && '部分月份可能出现负现金流，'}
                                {!compareResult.isLongTermSustainable && '资产无法长期支撑（10年+），'}
                                建议持续关注现金流管理并适当增加应急储备。
                              </p>
                            </div>
                          </div>
                        </div>
                      )
                    }

                    return (
                      <div className="space-y-3">
                        {compareResult.warnings.map((warning, idx) => (
                          <div
                            key={idx}
                            className={`p-4 rounded-xl border ${getWarningColor(warning.level)}`}
                          >
                            <div className="flex items-start gap-3">
                              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                              <div>
                                <h3 className="font-semibold text-sm">{warning.title}</h3>
                                <p className="text-sm mt-1 opacity-80">{warning.description}</p>
                                <div className="flex items-start gap-2 mt-2 pt-2 border-t border-current/10">
                                  <Lightbulb className="w-4 h-4 flex-shrink-0 mt-0.5 opacity-60" />
                                  <p className="text-xs opacity-70">{warning.suggestion}</p>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )
                  })()}
                </div>
              )}
            </div>
          </div>

          {/* Bottom padding */}
          <div className="h-8" />
        </div>
      </div>

      {/* Footer Actions */}
      <div className="bg-white px-5 py-4 border-t border-gray-100">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-4xl mx-auto">
          <button
            onClick={onRestart}
            className="flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-primary text-primary font-semibold press-down transition-all duration-200 hover:bg-primary/5"
          >
            <RotateCcw className="w-4 h-4" />
            重新测试
          </button>
          <button
            onClick={onHome}
            className="flex items-center justify-center gap-2 py-3 rounded-xl bg-card text-text font-semibold press-down transition-all duration-200 hover:bg-gray-100"
          >
            <Home className="w-4 h-4" />
            首页
          </button>
          <button
            onClick={onHistory}
            className="flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-white font-semibold press-down transition-all duration-200 hover:shadow-lg hover:shadow-primary/25 hover:-translate-y-0.5"
          >
            <History className="w-4 h-4" />
            历史记录
          </button>
        </div>
      </div>

      {/* Quick Edit Panel */}
      {showEditPanel && (
        <div className="fixed inset-0 z-50 flex flex-col">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setShowEditPanel(false)}
          />
          {/* Panel */}
          <div className="relative mt-auto bg-bg rounded-t-3xl max-h-[85vh] flex flex-col max-w-2xl mx-auto sm:rounded-2xl">
            {/* Panel Header */}
            <div className="bg-white px-5 py-4 border-b border-gray-100 rounded-t-3xl sm:rounded-t-2xl flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <Edit3 className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-bold text-text">快速编辑数据</h2>
              </div>
              <button
                onClick={() => setShowEditPanel(false)}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <X className="w-5 h-5 text-text-secondary" />
              </button>
            </div>

            {/* Edit Tabs */}
            <div className="px-5 pt-4 pb-2 bg-white shrink-0">
              <div className="flex gap-2 overflow-x-auto scrollbar-hide">
                {editTabs.map(tab => (
                  <button
                    key={tab.key}
                    onClick={() => setEditTab(tab.key)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl whitespace-nowrap text-sm font-medium transition-all ${
                      editTab === tab.key
                        ? 'bg-primary text-white'
                        : 'bg-card text-text-secondary hover:text-text'
                    }`}
                  >
                    <tab.icon className="w-4 h-4" />
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Edit Form */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {editTab === 'income' && (
                <div>
                  <QuickNumberInput label="月工资" value={editData.income.salary} onChange={v => updateIncome('salary', v)} />
                  <QuickNumberInput label="年终奖（全年）" value={editData.income.bonus} onChange={v => updateIncome('bonus', v)} suffix="元/年" />
                  <QuickNumberInput label="副业收入" value={editData.income.sideIncome} onChange={v => updateIncome('sideIncome', v)} />
                  <QuickNumberInput label="房屋租金收入" value={editData.income.rentalIncome} onChange={v => updateIncome('rentalIncome', v)} />
                  <QuickNumberInput label="其他副业收入" value={editData.income.sideIncome2} onChange={v => updateIncome('sideIncome2', v)} />
                  <QuickNumberInput label="投资收益" value={editData.income.investmentIncome} onChange={v => updateIncome('investmentIncome', v)} />
                  <QuickNumberInput label="其他收入" value={editData.income.otherIncome} onChange={v => updateIncome('otherIncome', v)} />
                </div>
              )}
              {editTab === 'expense' && (
                <div>
                  <QuickNumberInput label="住房支出（房贷/房租）" value={editData.expense.housing} onChange={v => updateExpense('housing', v)} />
                  <QuickNumberInput label="餐饮食品" value={editData.expense.food} onChange={v => updateExpense('food', v)} />
                  <QuickNumberInput label="交通出行" value={editData.expense.transport} onChange={v => updateExpense('transport', v)} />
                  <QuickNumberInput label="水电煤物业" value={editData.expense.utilities} onChange={v => updateExpense('utilities', v)} />
                  <QuickNumberInput label="保险费用" value={editData.expense.insurance} onChange={v => updateExpense('insurance', v)} />
                  <QuickNumberInput label="子女教育" value={editData.expense.education} onChange={v => updateExpense('education', v)} />
                  <QuickNumberInput label="娱乐休闲" value={editData.expense.entertainment} onChange={v => updateExpense('entertainment', v)} />
                  <QuickNumberInput label="医疗保健" value={editData.expense.healthcare} onChange={v => updateExpense('healthcare', v)} />
                  <QuickNumberInput label="其他支出" value={editData.expense.otherExpense} onChange={v => updateExpense('otherExpense', v)} />
                </div>
              )}
              {editTab === 'assets' && (
                <div>
                  <QuickNumberInput label="现金" value={editData.assets.cash} onChange={v => updateAssets('cash', v)} suffix="元" />
                  <QuickNumberInput label="银行存款" value={editData.assets.deposits} onChange={v => updateAssets('deposits', v)} suffix="元" />
                  <QuickNumberInput label="股票" value={editData.assets.stocks} onChange={v => updateAssets('stocks', v)} suffix="元" />
                  <QuickNumberInput label="基金" value={editData.assets.funds} onChange={v => updateAssets('funds', v)} suffix="元" />
                  <QuickNumberInput label="债券" value={editData.assets.bonds} onChange={v => updateAssets('bonds', v)} suffix="元" />
                  <QuickNumberInput label="房产市值" value={editData.assets.realEstate} onChange={v => updateAssets('realEstate', v)} suffix="元" />
                  <QuickNumberInput label="养老金账户" value={editData.assets.pension} onChange={v => updateAssets('pension', v)} suffix="元" />
                  <QuickNumberInput label="其他资产" value={editData.assets.otherAssets} onChange={v => updateAssets('otherAssets', v)} suffix="元" />
                </div>
              )}
              {editTab === 'liabilities' && (
                <div>
                  <QuickNumberInput label="房贷余额" value={editData.liabilities.mortgage} onChange={v => updateLiabilities('mortgage', v)} suffix="元" />
                  <QuickNumberInput label="车贷余额" value={editData.liabilities.carLoan} onChange={v => updateLiabilities('carLoan', v)} suffix="元" />
                  <QuickNumberInput label="信用卡欠款" value={editData.liabilities.creditCard} onChange={v => updateLiabilities('creditCard', v)} suffix="元" />
                  <QuickNumberInput label="学生贷款" value={editData.liabilities.studentLoan} onChange={v => updateLiabilities('studentLoan', v)} suffix="元" />
                  <QuickNumberInput label="其他负债" value={editData.liabilities.otherLoans} onChange={v => updateLiabilities('otherLoans', v)} suffix="元" />
                </div>
              )}
            </div>

            {/* Panel Footer */}
            <div className="bg-white px-5 py-4 border-t border-gray-100 shrink-0">
              <button
                onClick={handleEditSave}
                className="w-full bg-primary text-white font-semibold py-3.5 rounded-xl press-down transition-all duration-200 hover:shadow-lg hover:shadow-primary/25 hover:-translate-y-0.5"
              >
                保存并重新模拟
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Compare Panel */}
      {showComparePanel && (
        <div className="fixed inset-0 z-50 flex flex-col">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setShowComparePanel(false)}
          />
          <div className="relative mt-auto bg-bg rounded-t-3xl max-h-[85vh] flex flex-col max-w-2xl mx-auto sm:rounded-2xl">
            <div className="bg-white px-5 py-4 border-b border-gray-100 rounded-t-3xl sm:rounded-t-2xl flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <GitCompare className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-bold text-text">添加场景对比</h2>
              </div>
              <button
                onClick={() => setShowComparePanel(false)}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <X className="w-5 h-5 text-text-secondary" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5">
              {/* 场景类型选择 */}
              <div className="mb-5">
                <label className="block text-sm font-medium text-text mb-2">选择对比场景</label>
                <div className="grid grid-cols-2 gap-2">
                  {(Object.keys(SCENARIO_PRESETS) as ScenarioType[]).map(type => {
                    const preset = SCENARIO_PRESETS[type]
                    const isSelected = compareScenario.type === type
                    return (
                      <button
                        key={type}
                        onClick={() => selectCompareScenario(type)}
                        className={`flex items-center gap-2 p-3 rounded-xl border-2 text-left transition-all ${
                          isSelected
                            ? 'bg-primary/5 border-primary'
                            : 'bg-white border-transparent hover:border-gray-200'
                        }`}
                      >
                        <span className={`text-sm font-medium ${isSelected ? 'text-primary' : 'text-text'}`}>
                          {preset.name}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* 心情选择 */}
              <div className="mb-5">
                <label className="block text-sm font-medium text-text mb-2">选择心情模式</label>
                <div className="flex gap-2">
                  {(Object.keys(MOOD_CONFIGS) as MoodLevel[]).map(mood => {
                    const config = MOOD_CONFIGS[mood]
                    const isSelected = compareScenario.mood === mood
                    return (
                      <button
                        key={mood}
                        onClick={() => selectCompareMood(mood)}
                        className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all ${
                          isSelected
                            ? 'text-white shadow-sm'
                            : 'bg-white text-text-secondary hover:text-text border border-gray-100'
                        }`}
                        style={isSelected ? { backgroundColor: config.color } : undefined}
                      >
                        {config.name}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* 时长滑块 */}
              <div className="mb-5">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-text">模拟时长</label>
                  <span className="text-sm font-bold text-primary">{compareScenario.duration} 个月</span>
                </div>
                <input
                  type="range"
                  min={3}
                  max={60}
                  step={1}
                  value={compareScenario.duration}
                  onChange={e => setCompareScenario(prev => ({ ...prev, duration: Number(e.target.value) }))}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-text-secondary mt-1">
                  <span>3个月</span>
                  <span>60个月</span>
                </div>
              </div>
            </div>

            <div className="bg-white px-5 py-4 border-t border-gray-100 shrink-0">
              <button
                onClick={handleRunCompare}
                className="w-full bg-primary text-white font-semibold py-3.5 rounded-xl press-down transition-all duration-200 hover:shadow-lg hover:shadow-primary/25 hover:-translate-y-0.5"
              >
                运行对比
              </button>
            </div>
          </div>
        </div>
      )}

      <DisclaimerBanner />
    </div>
  )
}
