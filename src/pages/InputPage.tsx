import { useState } from 'react'
import { ChevronLeft, ChevronRight, Wallet, ShoppingCart, Landmark, Receipt, Users } from 'lucide-react'
import type { FamilyData, InputMode } from '../types.ts'
import { saveFamilyData } from '../store.ts'
import { DisclaimerBanner } from '../components/Disclaimer.tsx'
import { formatFullCurrency } from '../calculator.ts'

interface InputPageProps {
  initialData: FamilyData
  onNext: (data: FamilyData) => void
  onBack: () => void
}

export default function InputPage({ initialData, onNext, onBack }: InputPageProps) {
  const [mode, setMode] = useState<InputMode>('standard')
  const [data, setData] = useState<FamilyData>(initialData)
  const [activeTab, setActiveTab] = useState<'income' | 'expense' | 'assets' | 'liabilities'>('income')

  const handleSave = () => {
    saveFamilyData(data)
    onNext(data)
  }

  const updateIncome = (key: keyof FamilyData['income'], value: number) => {
    setData(prev => ({ ...prev, income: { ...prev.income, [key]: value } }))
  }

  const updateExpense = (key: keyof FamilyData['expense'], value: number) => {
    setData(prev => ({ ...prev, expense: { ...prev.expense, [key]: value } }))
  }

  const updateAssets = (key: keyof FamilyData['assets'], value: number) => {
    setData(prev => ({ ...prev, assets: { ...prev.assets, [key]: value } }))
  }

  const updateLiabilities = (key: keyof FamilyData['liabilities'], value: number) => {
    setData(prev => ({ ...prev, liabilities: { ...prev.liabilities, [key]: value } }))
  }

  const totalIncome = Object.values(data.income).reduce((a, b) => a + b, 0) - data.income.bonus + data.income.bonus / 12
  const totalExpense = Object.values(data.expense).reduce((a, b) => a + b, 0)
  const totalAssets = Object.values(data.assets).reduce((a, b) => a + b, 0)
  const totalLiabilities = Object.values(data.liabilities).reduce((a, b) => a + b, 0)

  const tabs = [
    { key: 'income', label: '收入', icon: Wallet, total: totalIncome },
    { key: 'expense', label: '支出', icon: ShoppingCart, total: totalExpense },
    { key: 'assets', label: '资产', icon: Landmark, total: totalAssets },
    { key: 'liabilities', label: '负债', icon: Receipt, total: totalLiabilities }
  ] as const

  const NumberInput = ({ label, value, onChange, suffix = '元/月' }: {
    label: string
    value: number
    onChange: (v: number) => void
    suffix?: string
  }) => (
    <div className="mb-4">
      <label className="block text-sm font-medium text-text mb-1.5">{label}</label>
      <div className="relative">
        <input
          type="number"
          value={value || ''}
          onChange={e => onChange(Number(e.target.value) || 0)}
          className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-text focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-200 hover:border-gray-300"
          placeholder="0"
        />
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-text-secondary">
          {suffix}
        </span>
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
            className="p-2 -ml-2 rounded-lg hover:bg-gray-100 transition-colors press-down"
          >
            <ChevronLeft className="w-5 h-5 text-text" />
          </button>
          <h1 className="text-lg font-bold text-text">填写家庭财务数据</h1>
        </div>
      </div>

      {/* Mode Selector */}
      <div className="px-5 py-4">
        <div className="flex gap-2 p-1 bg-card rounded-xl">
          {(['simple', 'standard', 'deep'] as InputMode[]).map(m => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all duration-200 press-down ${
                mode === m
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-text-secondary hover:text-text hover:bg-white/50'
              }`}
            >
              {m === 'simple' ? '极简' : m === 'standard' ? '标准' : '深度'}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="px-5 pb-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white p-4 rounded-xl">
            <p className="text-xs text-text-secondary mb-1">月净现金流</p>
            <p className={`text-lg font-bold tabular-nums ${totalIncome - totalExpense >= 0 ? 'text-success' : 'text-danger'}`}>
              {totalIncome - totalExpense >= 0 ? '+' : ''}{formatFullCurrency(totalIncome - totalExpense)}
            </p>
          </div>
          <div className="bg-white p-4 rounded-xl">
            <p className="text-xs text-text-secondary mb-1">净资产</p>
            <p className="text-lg font-bold text-primary tabular-nums">
              {formatFullCurrency(totalAssets - totalLiabilities)}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="px-5 pb-4">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {tabs.map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl whitespace-nowrap transition-all duration-200 press-down ${
                activeTab === tab.key
                  ? 'bg-primary text-white shadow-sm'
                  : 'bg-white text-text hover:bg-gray-50 hover:shadow-sm'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span className="text-sm font-medium">{tab.label}</span>
              <span className={`text-xs px-1.5 py-0.5 rounded transition-colors ${
                activeTab === tab.key ? 'bg-white/20' : 'bg-gray-100 text-text-secondary'
              }`}>
                {formatFullCurrency(tab.total).replace('¥', '')}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Form Content */}
      <div className="flex-1 px-5 pb-4 overflow-y-auto">
        <div className="bg-white rounded-2xl p-5">
          {activeTab === 'income' && (
            <>
              <NumberInput label="月工资" value={data.income.salary} onChange={v => updateIncome('salary', v)} />
              {mode !== 'simple' && (
                <NumberInput label="年终奖（全年）" value={data.income.bonus} onChange={v => updateIncome('bonus', v)} suffix="元/年" />
              )}
              {mode !== 'simple' && (
                <>
                  <NumberInput label="副业收入（兼职/自由职业）" value={data.income.sideIncome} onChange={v => updateIncome('sideIncome', v)} />
                  <NumberInput label="房屋租金收入" value={data.income.rentalIncome} onChange={v => updateIncome('rentalIncome', v)} />
                </>
              )}
              {mode === 'deep' && (
                <>
                  <NumberInput label="其他副业收入（网约车/代购/自媒体等）" value={data.income.sideIncome2} onChange={v => updateIncome('sideIncome2', v)} />
                  <NumberInput label="投资收益" value={data.income.investmentIncome} onChange={v => updateIncome('investmentIncome', v)} />
                  <NumberInput label="其他收入" value={data.income.otherIncome} onChange={v => updateIncome('otherIncome', v)} />
                </>
              )}
            </>
          )}

          {activeTab === 'expense' && (
            <>
              <NumberInput label="住房支出（房贷/房租）" value={data.expense.housing} onChange={v => updateExpense('housing', v)} />
              <NumberInput label="餐饮食品" value={data.expense.food} onChange={v => updateExpense('food', v)} />
              {mode !== 'simple' && (
                <>
                  <NumberInput label="交通出行" value={data.expense.transport} onChange={v => updateExpense('transport', v)} />
                  <NumberInput label="水电煤物业" value={data.expense.utilities} onChange={v => updateExpense('utilities', v)} />
                  <NumberInput label="保险费用" value={data.expense.insurance} onChange={v => updateExpense('insurance', v)} />
                </>
              )}
              {mode === 'deep' && (
                <>
                  <NumberInput label="子女教育" value={data.expense.education} onChange={v => updateExpense('education', v)} />
                  <NumberInput label="娱乐休闲" value={data.expense.entertainment} onChange={v => updateExpense('entertainment', v)} />
                  <NumberInput label="医疗保健" value={data.expense.healthcare} onChange={v => updateExpense('healthcare', v)} />
                  <NumberInput label="其他支出" value={data.expense.otherExpense} onChange={v => updateExpense('otherExpense', v)} />
                </>
              )}
            </>
          )}

          {activeTab === 'assets' && (
            <>
              <NumberInput label="现金" value={data.assets.cash} onChange={v => updateAssets('cash', v)} suffix="元" />
              <NumberInput label="银行存款" value={data.assets.deposits} onChange={v => updateAssets('deposits', v)} suffix="元" />
              {mode !== 'simple' && (
                <>
                  <NumberInput label="股票" value={data.assets.stocks} onChange={v => updateAssets('stocks', v)} suffix="元" />
                  <NumberInput label="基金" value={data.assets.funds} onChange={v => updateAssets('funds', v)} suffix="元" />
                </>
              )}
              {mode === 'deep' && (
                <>
                  <NumberInput label="债券" value={data.assets.bonds} onChange={v => updateAssets('bonds', v)} suffix="元" />
                  <NumberInput label="房产市值" value={data.assets.realEstate} onChange={v => updateAssets('realEstate', v)} suffix="元" />
                  <NumberInput label="养老金账户" value={data.assets.pension} onChange={v => updateAssets('pension', v)} suffix="元" />
                  <NumberInput label="其他资产" value={data.assets.otherAssets} onChange={v => updateAssets('otherAssets', v)} suffix="元" />
                </>
              )}
            </>
          )}

          {activeTab === 'liabilities' && (
            <>
              <NumberInput label="房贷余额" value={data.liabilities.mortgage} onChange={v => updateLiabilities('mortgage', v)} suffix="元" />
              {mode !== 'simple' && (
                <>
                  <NumberInput label="车贷余额" value={data.liabilities.carLoan} onChange={v => updateLiabilities('carLoan', v)} suffix="元" />
                  <NumberInput label="信用卡欠款" value={data.liabilities.creditCard} onChange={v => updateLiabilities('creditCard', v)} suffix="元" />
                </>
              )}
              {mode === 'deep' && (
                <>
                  <NumberInput label="学生贷款" value={data.liabilities.studentLoan} onChange={v => updateLiabilities('studentLoan', v)} suffix="元" />
                  <NumberInput label="其他负债" value={data.liabilities.otherLoans} onChange={v => updateLiabilities('otherLoans', v)} suffix="元" />
                </>
              )}
            </>
          )}

          {mode === 'deep' && (
            <div className="mt-4 pt-4 border-t border-gray-100">
              <label className="block text-sm font-medium text-text mb-2">抚养人数</label>
              <div className="flex items-center gap-3">
                <Users className="w-5 h-5 text-text-secondary" />
                <input
                  type="number"
                  min={0}
                  max={10}
                  value={data.dependents}
                  onChange={e => setData(prev => ({ ...prev, dependents: Number(e.target.value) || 0 }))}
                  className="w-24 px-4 py-2 bg-white border border-gray-200 rounded-xl text-text focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-200 hover:border-gray-300"
                />
                <span className="text-sm text-text-secondary">人</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="bg-white px-5 py-4 border-t border-gray-100">
        <button
          onClick={handleSave}
          className="w-full bg-primary text-white font-semibold py-3.5 rounded-xl press-down transition-all duration-200 flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-primary/25 hover:-translate-y-0.5 group"
        >
          下一步：选择测试场景
          <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-200" />
        </button>
      </div>

      <DisclaimerBanner />
    </div>
  )
}
