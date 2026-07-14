export type InputMode = 'simple' | 'standard' | 'deep'

export type ScenarioType = 'unemployment' | 'medical' | 'interestRate' | 'combined'

export type MoodLevel = 'winter' | 'normal' | 'sunny'

export interface IncomeData {
  salary: number
  bonus: number
  sideIncome: number          // 副业收入（兼职、自由职业等）
  sideIncome2: number         // 其他副业收入（网约车、代购、自媒体等）
  rentalIncome: number        // 房屋租金收入
  investmentIncome: number
  otherIncome: number
}

export interface ExpenseData {
  housing: number
  food: number
  transport: number
  utilities: number
  insurance: number
  education: number
  entertainment: number
  healthcare: number
  otherExpense: number
}

export interface AssetData {
  cash: number
  deposits: number
  stocks: number
  funds: number
  bonds: number
  realEstate: number
  pension: number
  otherAssets: number
}

export interface LiabilityData {
  mortgage: number
  carLoan: number
  creditCard: number
  studentLoan: number
  otherLoans: number
}

export interface FamilyData {
  income: IncomeData
  expense: ExpenseData
  assets: AssetData
  liabilities: LiabilityData
  dependents: number
}

export interface MedicalParams {
  oneTimeCost: number      // 一次性支出（手术费、住院押金等）
  monthlyExtra: number     // 每月额外支出（康复费、药费、护理费等）
  incomeDropMonths: number // 收入下降持续月数（误工期）
  incomeDropRate: number   // 收入下降比例（0-1，如 0.5 表示下降50%）
}

export interface UnemploymentParams {
  unemploymentBenefit: number // 失业金金额（元/月）
  sideIncomeDuring: number    // 失业期间副业收入（元/月）
  findJobMonths: number       // 预计找到工作时长（月）
  newJobSalaryChange: number  // 新工作薪资变化比例（-0.5~0.2，如-0.2表示降薪20%）
}

export interface InterestRateParams {
  loanType: 'mortgage' | 'car' | 'consumer' | 'other' // 贷款类型
  currentRate: number        // 当前年利率（%）
  rateIncrease: number       // 利率上调幅度（%）
  remainingPrincipal: number // 剩余贷款本金（元）
  remainingYears: number     // 剩余还款年限（年）
}

export interface CombinedParams {
  incomeDropEnabled: boolean   // 是否启用收入下降
  incomeDropRate: number       // 收入下降比例（0-1）
  incomeDropMonths: number     // 收入下降持续月数
  expenseIncreaseEnabled: boolean // 是否启用支出增加
  expenseIncreaseRate: number  // 支出增加比例（0-1）
  expenseIncreaseMonths: number // 支出增加持续月数
  assetDepreciationEnabled: boolean // 是否启用资产贬值
  assetDepreciationRate: number // 资产贬值比例（0-1）
  suddenExpenseEnabled: boolean // 是否启用突发大额支出
  suddenExpenseAmount: number  // 突发大额支出金额（元）
}

export interface ScenarioConfig {
  type: ScenarioType
  mood: MoodLevel
  duration: number
  customParams?: Record<string, number>
  medicalParams?: MedicalParams    // 医疗场景细化参数
  unemploymentParams?: UnemploymentParams  // 失业场景细化参数
  interestRateParams?: InterestRateParams  // 利率波动场景细化参数
  combinedParams?: CombinedParams  // 组合危机场景细化参数
}

export interface MonthlyCashFlow {
  month: number
  income: number
  expense: number
  net: number
  cumulative: number
}

export interface AssetWaterfallItem {
  name: string
  value: number
  type: 'asset' | 'liability' | 'net'
}

export interface RiskWarning {
  level: 'high' | 'medium' | 'low'
  title: string
  description: string
  suggestion: string
}

export interface SimulationResult {
  id: string
  timestamp: number
  familyData: FamilyData
  scenario: ScenarioConfig
  safetyScore: number
  monthsSurvive: number
  isLongTermSustainable: boolean
  totalAssets: number
  totalLiabilities: number
  netWorth: number
  monthlyNet: number
  cashFlow: MonthlyCashFlow[]
  assetWaterfall: AssetWaterfallItem[]
  warnings: RiskWarning[]
}

export interface AppState {
  currentPage: string
  familyData: FamilyData
  scenario: ScenarioConfig
  result: SimulationResult | null
  history: SimulationResult[]
  hasAgreed: boolean
}

export const DEFAULT_FAMILY_DATA: FamilyData = {
  income: {
    salary: 15000,
    bonus: 20000,
    sideIncome: 0,
    sideIncome2: 0,
    rentalIncome: 0,
    investmentIncome: 500,
    otherIncome: 0
  },
  expense: {
    housing: 4000,
    food: 2500,
    transport: 800,
    utilities: 500,
    insurance: 800,
    education: 0,
    entertainment: 1000,
    healthcare: 300,
    otherExpense: 500
  },
  assets: {
    cash: 50000,
    deposits: 100000,
    stocks: 50000,
    funds: 30000,
    bonds: 20000,
    realEstate: 0,
    pension: 0,
    otherAssets: 0
  },
  liabilities: {
    mortgage: 0,
    carLoan: 0,
    creditCard: 0,
    studentLoan: 0,
    otherLoans: 0
  },
  dependents: 0
}

export const DEFAULT_SCENARIO: ScenarioConfig = {
  type: 'unemployment',
  mood: 'normal',
  duration: 12
}

export const DEFAULT_MEDICAL_PARAMS: MedicalParams = {
  oneTimeCost: 50000,
  monthlyExtra: 3000,
  incomeDropMonths: 3,
  incomeDropRate: 0.5
}

export const DEFAULT_UNEMPLOYMENT_PARAMS: UnemploymentParams = {
  unemploymentBenefit: 2000,
  sideIncomeDuring: 0,
  findJobMonths: 6,
  newJobSalaryChange: -0.2
}

export const DEFAULT_INTEREST_RATE_PARAMS: InterestRateParams = {
  loanType: 'mortgage',
  currentRate: 4.2,
  rateIncrease: 1.0,
  remainingPrincipal: 1000000,
  remainingYears: 20
}

export const DEFAULT_COMBINED_PARAMS: CombinedParams = {
  incomeDropEnabled: true,
  incomeDropRate: 0.3,
  incomeDropMonths: 6,
  expenseIncreaseEnabled: true,
  expenseIncreaseRate: 0.2,
  expenseIncreaseMonths: 6,
  assetDepreciationEnabled: false,
  assetDepreciationRate: 0.2,
  suddenExpenseEnabled: false,
  suddenExpenseAmount: 50000
}

export const SCENARIO_PRESETS: Record<ScenarioType, { name: string; description: string; icon: string; defaultDuration: number }> = {
  unemployment: {
    name: '失业危机',
    description: '主要收入来源中断，需依靠储蓄和其他收入维持生活',
    icon: 'briefcase',
    defaultDuration: 12
  },
  medical: {
    name: '医疗意外',
    description: '突发重大疾病，产生高额医疗费用并可能影响收入',
    icon: 'heart-pulse',
    defaultDuration: 6
  },
  interestRate: {
    name: '利率波动',
    description: '贷款利率大幅上升，月供压力显著增加',
    icon: 'trending-up',
    defaultDuration: 24
  },
  combined: {
    name: '组合危机',
    description: '多重风险同时发生，全面考验家庭财务韧性',
    icon: 'alert-triangle',
    defaultDuration: 18
  }
}

export const MOOD_CONFIGS: Record<MoodLevel, { name: string; multiplier: number; color: string }> = {
  winter: { name: '寒冬', multiplier: 1.3, color: '#C0392B' },
  normal: { name: '常态', multiplier: 1.0, color: '#E8A838' },
  sunny: { name: '暖阳', multiplier: 0.7, color: '#27AE60' }
}
