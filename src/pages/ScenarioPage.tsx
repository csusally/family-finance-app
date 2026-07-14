import { useState } from 'react'
import { ChevronLeft, ChevronRight, Briefcase, HeartPulse, TrendingUp, AlertTriangle, Snowflake, Sun, Cloud } from 'lucide-react'
import type { ScenarioConfig, ScenarioType, MoodLevel, MedicalParams, UnemploymentParams, InterestRateParams, CombinedParams } from '../types.ts'
import { SCENARIO_PRESETS, MOOD_CONFIGS, DEFAULT_MEDICAL_PARAMS, DEFAULT_UNEMPLOYMENT_PARAMS, DEFAULT_INTEREST_RATE_PARAMS, DEFAULT_COMBINED_PARAMS } from '../types.ts'
import { saveScenario } from '../store.ts'
import { DisclaimerBanner } from '../components/Disclaimer.tsx'

interface ScenarioPageProps {
  initialScenario: ScenarioConfig
  onNext: (scenario: ScenarioConfig) => void
  onBack: () => void
}

export default function ScenarioPage({ initialScenario, onNext, onBack }: ScenarioPageProps) {
  const [scenario, setScenario] = useState<ScenarioConfig>({
    ...initialScenario,
    medicalParams: initialScenario.medicalParams || { ...DEFAULT_MEDICAL_PARAMS },
    unemploymentParams: initialScenario.unemploymentParams || { ...DEFAULT_UNEMPLOYMENT_PARAMS },
    interestRateParams: initialScenario.interestRateParams || { ...DEFAULT_INTEREST_RATE_PARAMS },
    combinedParams: initialScenario.combinedParams || { ...DEFAULT_COMBINED_PARAMS }
  })

  const handleSave = () => {
    saveScenario(scenario)
    onNext(scenario)
  }

  const selectScenario = (type: ScenarioType) => {
    setScenario(prev => ({
      ...prev,
      type,
      duration: SCENARIO_PRESETS[type].defaultDuration,
      medicalParams: type === 'medical' ? (prev.medicalParams || { ...DEFAULT_MEDICAL_PARAMS }) : undefined,
      unemploymentParams: type === 'unemployment' ? (prev.unemploymentParams || { ...DEFAULT_UNEMPLOYMENT_PARAMS }) : undefined,
      interestRateParams: type === 'interestRate' ? (prev.interestRateParams || { ...DEFAULT_INTEREST_RATE_PARAMS }) : undefined,
      combinedParams: type === 'combined' ? (prev.combinedParams || { ...DEFAULT_COMBINED_PARAMS }) : undefined
    }))
  }

  const selectMood = (mood: MoodLevel) => {
    setScenario(prev => ({ ...prev, mood }))
  }

  const updateMedicalParam = <K extends keyof MedicalParams>(key: K, value: MedicalParams[K]) => {
    setScenario(prev => ({
      ...prev,
      medicalParams: {
        ...(prev.medicalParams || { ...DEFAULT_MEDICAL_PARAMS }),
        [key]: value
      }
    }))
  }

  const updateUnemploymentParam = <K extends keyof UnemploymentParams>(key: K, value: UnemploymentParams[K]) => {
    setScenario(prev => ({
      ...prev,
      unemploymentParams: {
        ...(prev.unemploymentParams || { ...DEFAULT_UNEMPLOYMENT_PARAMS }),
        [key]: value
      }
    }))
  }

  const updateInterestRateParam = <K extends keyof InterestRateParams>(key: K, value: InterestRateParams[K]) => {
    setScenario(prev => ({
      ...prev,
      interestRateParams: {
        ...(prev.interestRateParams || { ...DEFAULT_INTEREST_RATE_PARAMS }),
        [key]: value
      }
    }))
  }

  const updateCombinedParam = <K extends keyof CombinedParams>(key: K, value: CombinedParams[K]) => {
    setScenario(prev => ({
      ...prev,
      combinedParams: {
        ...(prev.combinedParams || { ...DEFAULT_COMBINED_PARAMS }),
        [key]: value
      }
    }))
  }

  const scenarioIcons: Record<ScenarioType, typeof Briefcase> = {
    unemployment: Briefcase,
    medical: HeartPulse,
    interestRate: TrendingUp,
    combined: AlertTriangle
  }

  const moodIcons: Record<MoodLevel, typeof Snowflake> = {
    winter: Snowflake,
    normal: Cloud,
    sunny: Sun
  }

  const renderSlider = (label: string, value: string | number, min: number, max: number, step: number, onChange: (v: number) => void, description: string, unit: string, displayValue: string) => (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="text-sm text-text">{label}</label>
        <span className="text-sm font-bold text-primary">{displayValue}</span>
      </div>
      <p className="text-xs text-text-secondary mb-2">{description}</p>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={typeof value === 'string' ? Number(value) : value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full"
      />
      <div className="flex justify-between text-xs text-text-secondary mt-1">
        <span>{min}{unit}</span>
        <span>{max}{unit}</span>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen flex flex-col bg-bg">
      {/* Header */}
      <div className="bg-white px-5 py-4 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 -ml-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-text" />
          </button>
          <h1 className="text-lg font-bold text-text">选择压力测试场景</h1>
        </div>
      </div>

      {/* Scenario Cards */}
      <div className="px-5 py-5">
        <h2 className="text-sm font-semibold text-text-secondary mb-3 uppercase tracking-wide">
          预设场景
        </h2>
        {/* Mobile: evenly distributed row with icon+title only; selected shows description below */}
        <div className="md:hidden">
          <div className="flex gap-2 pb-2">
            {(Object.keys(SCENARIO_PRESETS) as ScenarioType[]).map((type) => {
              const preset = SCENARIO_PRESETS[type]
              const Icon = scenarioIcons[type]
              const isSelected = scenario.type === type
              return (
                <button
                  key={type}
                  onClick={() => selectScenario(type)}
                  className={`flex-1 flex flex-col items-center gap-1.5 p-3 rounded-xl text-center transition-all duration-200 border-2 press-down ${
                    isSelected
                      ? 'bg-primary/5 border-primary shadow-sm animate-selected-pulse'
                      : 'bg-white border-transparent hover:border-gray-200 hover:shadow-sm'
                  }`}
                >
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors duration-200 ${
                    isSelected ? 'bg-primary/10' : 'bg-card'
                  }`}>
                    <Icon className={`w-5 h-5 transition-colors duration-200 ${isSelected ? 'text-primary' : 'text-text-secondary'}`} />
                  </div>
                  <span className={`text-xs font-medium transition-colors duration-200 ${isSelected ? 'text-primary' : 'text-text'}`}>
                    {preset.name}
                  </span>
                </button>
              )
            })}
          </div>
          {/* Selected scenario description on mobile */}
          {(() => {
            const preset = SCENARIO_PRESETS[scenario.type]
            return (
              <div className="mt-3 bg-white rounded-xl p-3 border border-primary/20">
                <p className="text-sm text-text-secondary leading-relaxed">
                  {preset.description}
                </p>
                <p className="text-xs text-text-secondary mt-1.5">
                  默认时长: {preset.defaultDuration} 个月
                </p>
              </div>
            )
          })()}
        </div>
        {/* Desktop: existing full cards in a row */}
        <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-3">
          {(Object.keys(SCENARIO_PRESETS) as ScenarioType[]).map((type) => {
            const preset = SCENARIO_PRESETS[type]
            const Icon = scenarioIcons[type]
            const isSelected = scenario.type === type
            return (
              <button
                key={type}
                onClick={() => selectScenario(type)}
                className={`flex flex-col items-center gap-3 p-4 rounded-xl text-center transition-all duration-200 border-2 press-down ${
                  isSelected
                    ? 'bg-primary/5 border-primary shadow-sm animate-selected-pulse'
                    : 'bg-white border-transparent hover:border-gray-200'
                }`}
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors duration-200 ${
                  isSelected ? 'bg-primary/10' : 'bg-card'
                }`}>
                  <Icon className={`w-6 h-6 transition-colors duration-200 ${isSelected ? 'text-primary' : 'text-text-secondary'}`} />
                </div>
                <div>
                  <div className="flex items-center justify-center gap-2">
                    <h3 className={`font-semibold transition-colors duration-200 ${isSelected ? 'text-primary' : 'text-text'}`}>
                      {preset.name}
                    </h3>
                    {isSelected && (
                      <span className="text-xs bg-primary text-white px-2 py-0.5 rounded-full">
                        已选
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-text-secondary mt-1 leading-relaxed">
                    {preset.description}
                  </p>
                  <p className="text-xs text-text-secondary mt-2">
                    默认时长: {preset.defaultDuration} 个月
                  </p>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Unemployment Scenario Detail Options */}
      {scenario.type === 'unemployment' && scenario.unemploymentParams && (
        <div className="px-5 pb-5">
          <div className="bg-white rounded-2xl p-5">
            <h2 className="text-sm font-semibold text-text-secondary mb-4 uppercase tracking-wide flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-primary" />
              失业场景详细设置
            </h2>
            <div className="space-y-5">
              {renderSlider(
                '失业金金额',
                scenario.unemploymentParams.unemploymentBenefit,
                0, 5000, 100,
                v => updateUnemploymentParam('unemploymentBenefit', v),
                '每月可领取的失业金金额',
                '元', `${scenario.unemploymentParams.unemploymentBenefit}元/月`
              )}
              {renderSlider(
                '失业期间副业收入',
                scenario.unemploymentParams.sideIncomeDuring,
                0, 10000, 500,
                v => updateUnemploymentParam('sideIncomeDuring', v),
                '失业期间通过副业、兼职等获得的月收入',
                '元', `${scenario.unemploymentParams.sideIncomeDuring}元/月`
              )}
              {renderSlider(
                '预计找到工作时长',
                scenario.unemploymentParams.findJobMonths,
                1, 24, 1,
                v => updateUnemploymentParam('findJobMonths', v),
                '预计多久能找到新工作，期间收入按设定计算',
                '个月', `${scenario.unemploymentParams.findJobMonths}个月`
              )}
              {renderSlider(
                '新工作薪资变化',
                Math.round(scenario.unemploymentParams.newJobSalaryChange * 100),
                -50, 20, 5,
                v => updateUnemploymentParam('newJobSalaryChange', v / 100),
                '找到新工作后，薪资相比原工作的变化（负数为降薪）',
                '%', `${Math.round(scenario.unemploymentParams.newJobSalaryChange * 100)}%`
              )}
            </div>
          </div>
        </div>
      )}

      {/* Medical Scenario Detail Options */}
      {scenario.type === 'medical' && scenario.medicalParams && (
        <div className="px-5 pb-5">
          <div className="bg-white rounded-2xl p-5">
            <h2 className="text-sm font-semibold text-text-secondary mb-4 uppercase tracking-wide flex items-center gap-2">
              <HeartPulse className="w-4 h-4 text-primary" />
              医疗场景详细设置
            </h2>
            <div className="space-y-5">
              {renderSlider(
                '一次性支出',
                scenario.medicalParams.oneTimeCost,
                0, 200000, 5000,
                v => updateMedicalParam('oneTimeCost', v),
                '手术费、住院押金等一次性大额支出',
                '元', `${(scenario.medicalParams.oneTimeCost / 10000).toFixed(1)}万`
              )}
              {renderSlider(
                '每月额外支出',
                scenario.medicalParams.monthlyExtra,
                0, 20000, 500,
                v => updateMedicalParam('monthlyExtra', v),
                '康复费、药费、护理费等持续性支出',
                '元', `${scenario.medicalParams.monthlyExtra.toLocaleString()}元/月`
              )}
              {renderSlider(
                '误工期',
                scenario.medicalParams.incomeDropMonths,
                0, 24, 1,
                v => updateMedicalParam('incomeDropMonths', v),
                '因伤病无法正常工作导致收入下降的持续月数',
                '个月', `${scenario.medicalParams.incomeDropMonths}个月`
              )}
              {renderSlider(
                '收入下降比例',
                Math.round(scenario.medicalParams.incomeDropRate * 100),
                0, 100, 5,
                v => updateMedicalParam('incomeDropRate', v / 100),
                '误工期间收入相比正常水平的下降幅度',
                '%', `${Math.round(scenario.medicalParams.incomeDropRate * 100)}%`
              )}
            </div>
          </div>
        </div>
      )}

      {/* Interest Rate Scenario Detail Options */}
      {scenario.type === 'interestRate' && scenario.interestRateParams && (
        <div className="px-5 pb-5">
          <div className="bg-white rounded-2xl p-5">
            <h2 className="text-sm font-semibold text-text-secondary mb-4 uppercase tracking-wide flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" />
              利率波动场景详细设置
            </h2>
            <div className="space-y-5">
              {/* Loan Type */}
              <div>
                <label className="text-sm text-text mb-2 block">贷款类型</label>
                <div className="grid grid-cols-2 gap-2">
                  {([
                    { value: 'mortgage', label: '房贷' },
                    { value: 'car', label: '车贷' },
                    { value: 'consumer', label: '消费贷' },
                    { value: 'other', label: '其他' }
                  ] as const).map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => updateInterestRateParam('loanType', opt.value)}
                      className={`py-2 px-3 rounded-lg text-sm font-medium border-2 transition-all ${
                        scenario.interestRateParams!.loanType === opt.value
                          ? 'border-primary bg-primary/5 text-primary'
                          : 'border-gray-100 bg-white text-text-secondary hover:border-gray-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              {renderSlider(
                '当前年利率',
                scenario.interestRateParams.currentRate,
                2, 8, 0.1,
                v => updateInterestRateParam('currentRate', Math.round(v * 10) / 10),
                '当前贷款的年利率',
                '%', `${scenario.interestRateParams.currentRate}%`
              )}
              {renderSlider(
                '利率上调幅度',
                scenario.interestRateParams.rateIncrease,
                0, 3, 0.1,
                v => updateInterestRateParam('rateIncrease', Math.round(v * 10) / 10),
                '预计利率会上调多少个百分点',
                '%', `+${scenario.interestRateParams.rateIncrease}%`
              )}
              {renderSlider(
                '剩余贷款本金',
                scenario.interestRateParams.remainingPrincipal,
                0, 5000000, 50000,
                v => updateInterestRateParam('remainingPrincipal', v),
                '当前剩余未还的贷款本金总额',
                '元', `${(scenario.interestRateParams.remainingPrincipal / 10000).toFixed(0)}万`
              )}
              {renderSlider(
                '剩余还款年限',
                scenario.interestRateParams.remainingYears,
                1, 30, 1,
                v => updateInterestRateParam('remainingYears', v),
                '贷款还有多少年需要还清',
                '年', `${scenario.interestRateParams.remainingYears}年`
              )}
            </div>
          </div>
        </div>
      )}

      {/* Combined Scenario Detail Options */}
      {scenario.type === 'combined' && scenario.combinedParams && (
        <div className="px-5 pb-5">
          <div className="bg-white rounded-2xl p-5">
            <h2 className="text-sm font-semibold text-text-secondary mb-4 uppercase tracking-wide flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-primary" />
              组合危机场景详细设置
            </h2>
            <div className="space-y-5">
              {/* Income Drop */}
              <div className="border border-gray-100 rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-medium text-text">收入下降</label>
                  <button
                    onClick={() => updateCombinedParam('incomeDropEnabled', !scenario.combinedParams!.incomeDropEnabled)}
                    className={`w-12 h-6 rounded-full transition-colors relative ${
                      scenario.combinedParams!.incomeDropEnabled ? 'bg-primary' : 'bg-gray-200'
                    }`}
                  >
                    <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                      scenario.combinedParams!.incomeDropEnabled ? 'translate-x-6' : 'translate-x-0.5'
                    }`} />
                  </button>
                </div>
                {scenario.combinedParams!.incomeDropEnabled && (
                  <div className="space-y-3 pt-2 border-t border-gray-50">
                    {renderSlider(
                      '收入下降比例',
                      Math.round(scenario.combinedParams!.incomeDropRate * 100),
                      0, 100, 5,
                      v => updateCombinedParam('incomeDropRate', v / 100),
                      '收入相比正常水平的下降幅度',
                      '%', `${Math.round(scenario.combinedParams!.incomeDropRate * 100)}%`
                    )}
                    {renderSlider(
                      '收入下降持续月数',
                      scenario.combinedParams!.incomeDropMonths,
                      1, 24, 1,
                      v => updateCombinedParam('incomeDropMonths', v),
                      '收入下降会持续多少个月',
                      '个月', `${scenario.combinedParams!.incomeDropMonths}个月`
                    )}
                  </div>
                )}
              </div>

              {/* Expense Increase */}
              <div className="border border-gray-100 rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-medium text-text">支出增加</label>
                  <button
                    onClick={() => updateCombinedParam('expenseIncreaseEnabled', !scenario.combinedParams!.expenseIncreaseEnabled)}
                    className={`w-12 h-6 rounded-full transition-colors relative ${
                      scenario.combinedParams!.expenseIncreaseEnabled ? 'bg-primary' : 'bg-gray-200'
                    }`}
                  >
                    <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                      scenario.combinedParams!.expenseIncreaseEnabled ? 'translate-x-6' : 'translate-x-0.5'
                    }`} />
                  </button>
                </div>
                {scenario.combinedParams!.expenseIncreaseEnabled && (
                  <div className="space-y-3 pt-2 border-t border-gray-50">
                    {renderSlider(
                      '支出增加比例',
                      Math.round(scenario.combinedParams!.expenseIncreaseRate * 100),
                      0, 50, 5,
                      v => updateCombinedParam('expenseIncreaseRate', v / 100),
                      '支出相比正常水平的增加幅度',
                      '%', `${Math.round(scenario.combinedParams!.expenseIncreaseRate * 100)}%`
                    )}
                    {renderSlider(
                      '支出增加持续月数',
                      scenario.combinedParams!.expenseIncreaseMonths,
                      1, 24, 1,
                      v => updateCombinedParam('expenseIncreaseMonths', v),
                      '支出增加会持续多少个月',
                      '个月', `${scenario.combinedParams!.expenseIncreaseMonths}个月`
                    )}
                  </div>
                )}
              </div>

              {/* Asset Depreciation */}
              <div className="border border-gray-100 rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-medium text-text">资产贬值</label>
                  <button
                    onClick={() => updateCombinedParam('assetDepreciationEnabled', !scenario.combinedParams!.assetDepreciationEnabled)}
                    className={`w-12 h-6 rounded-full transition-colors relative ${
                      scenario.combinedParams!.assetDepreciationEnabled ? 'bg-primary' : 'bg-gray-200'
                    }`}
                  >
                    <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                      scenario.combinedParams!.assetDepreciationEnabled ? 'translate-x-6' : 'translate-x-0.5'
                    }`} />
                  </button>
                </div>
                {scenario.combinedParams!.assetDepreciationEnabled && (
                  <div className="space-y-3 pt-2 border-t border-gray-50">
                    {renderSlider(
                      '资产贬值比例',
                      Math.round(scenario.combinedParams!.assetDepreciationRate * 100),
                      0, 50, 5,
                      v => updateCombinedParam('assetDepreciationRate', v / 100),
                      '投资类资产（股票、基金等）的价值下跌幅度',
                      '%', `${Math.round(scenario.combinedParams!.assetDepreciationRate * 100)}%`
                    )}
                  </div>
                )}
              </div>

              {/* Sudden Expense */}
              <div className="border border-gray-100 rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-medium text-text">突发大额支出</label>
                  <button
                    onClick={() => updateCombinedParam('suddenExpenseEnabled', !scenario.combinedParams!.suddenExpenseEnabled)}
                    className={`w-12 h-6 rounded-full transition-colors relative ${
                      scenario.combinedParams!.suddenExpenseEnabled ? 'bg-primary' : 'bg-gray-200'
                    }`}
                  >
                    <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                      scenario.combinedParams!.suddenExpenseEnabled ? 'translate-x-6' : 'translate-x-0.5'
                    }`} />
                  </button>
                </div>
                {scenario.combinedParams!.suddenExpenseEnabled && (
                  <div className="space-y-3 pt-2 border-t border-gray-50">
                    {renderSlider(
                      '突发支出金额',
                      scenario.combinedParams!.suddenExpenseAmount,
                      0, 500000, 10000,
                      v => updateCombinedParam('suddenExpenseAmount', v),
                      '一次性的大额意外支出',
                      '元', `${(scenario.combinedParams!.suddenExpenseAmount / 10000).toFixed(0)}万`
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Duration Setting */}
      <div className="px-5 pb-5">
        <div className="bg-white rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-text-secondary uppercase tracking-wide">
              模拟时长
            </h2>
            <span className="text-lg font-bold text-primary">{scenario.duration} 个月</span>
          </div>
          <input
            type="range"
            min={3}
            max={36}
            step={1}
            value={scenario.duration}
            onChange={e => setScenario(prev => ({ ...prev, duration: Number(e.target.value) }))}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-text-secondary mt-2">
            <span>3个月</span>
            <span>36个月</span>
          </div>
        </div>
      </div>

      {/* Mood Slider */}
      <div className="px-5 pb-5">
        <h2 className="text-sm font-semibold text-text-secondary mb-3 uppercase tracking-wide">
          体感调节
        </h2>
        <div className="bg-white rounded-2xl p-5">
          <p className="text-sm text-text-secondary mb-4">
            调整危机严重程度，影响收入和支出的变化幅度
          </p>
          <div className="grid grid-cols-3 gap-3">
            {(Object.keys(MOOD_CONFIGS) as MoodLevel[]).map(mood => {
              const config = MOOD_CONFIGS[mood]
              const Icon = moodIcons[mood]
              const isSelected = scenario.mood === mood
              return (
                <button
                  key={mood}
                  onClick={() => selectMood(mood)}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl transition-all border-2 ${
                    isSelected
                      ? 'border-primary bg-primary/5'
                      : 'border-transparent bg-card hover:border-gray-200'
                  }`}
                >
                  <Icon
                    className="w-6 h-6"
                    style={{ color: isSelected ? config.color : '#6B7A8D' }}
                  />
                  <span
                    className="text-sm font-semibold"
                    style={{ color: isSelected ? config.color : '#1A2332' }}
                  >
                    {config.name}
                  </span>
                  <span className="text-xs text-text-secondary">
                    x{config.multiplier}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex-1" />
      <div className="bg-white px-5 py-4 border-t border-gray-100">
        <button
          onClick={handleSave}
          className="w-full bg-primary text-white font-semibold py-3.5 rounded-xl active:scale-[0.98] transition-transform flex items-center justify-center gap-2"
        >
          开始模拟
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <DisclaimerBanner />
    </div>
  )
}
