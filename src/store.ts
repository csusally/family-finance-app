import type { FamilyData, ScenarioConfig, SimulationResult, AppState } from './types.ts'
import { DEFAULT_FAMILY_DATA, DEFAULT_SCENARIO } from './types.ts'

const STORAGE_KEYS = {
  familyData: 'ff_family_data',
  scenario: 'ff_scenario',
  history: 'ff_history',
  hasAgreed: 'ff_has_agreed',
  lastReviewDate: 'ff_last_review_date',
  reviewSnoozeUntil: 'ff_review_snooze_until'
}

function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function saveJSON<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // ignore storage errors
  }
}

export function loadFamilyData(): FamilyData {
  const raw = loadJSON<Partial<FamilyData>>(STORAGE_KEYS.familyData, {})
  // 数据迁移：确保新增字段有默认值，防止旧数据缺少字段导致 NaN
  return {
    income: {
      salary: raw.income?.salary ?? DEFAULT_FAMILY_DATA.income.salary,
      bonus: raw.income?.bonus ?? DEFAULT_FAMILY_DATA.income.bonus,
      sideIncome: raw.income?.sideIncome ?? DEFAULT_FAMILY_DATA.income.sideIncome,
      sideIncome2: raw.income?.sideIncome2 ?? DEFAULT_FAMILY_DATA.income.sideIncome2,
      rentalIncome: raw.income?.rentalIncome ?? DEFAULT_FAMILY_DATA.income.rentalIncome,
      investmentIncome: raw.income?.investmentIncome ?? DEFAULT_FAMILY_DATA.income.investmentIncome,
      otherIncome: raw.income?.otherIncome ?? DEFAULT_FAMILY_DATA.income.otherIncome,
    },
    expense: {
      housing: raw.expense?.housing ?? DEFAULT_FAMILY_DATA.expense.housing,
      food: raw.expense?.food ?? DEFAULT_FAMILY_DATA.expense.food,
      transport: raw.expense?.transport ?? DEFAULT_FAMILY_DATA.expense.transport,
      utilities: raw.expense?.utilities ?? DEFAULT_FAMILY_DATA.expense.utilities,
      insurance: raw.expense?.insurance ?? DEFAULT_FAMILY_DATA.expense.insurance,
      education: raw.expense?.education ?? DEFAULT_FAMILY_DATA.expense.education,
      entertainment: raw.expense?.entertainment ?? DEFAULT_FAMILY_DATA.expense.entertainment,
      healthcare: raw.expense?.healthcare ?? DEFAULT_FAMILY_DATA.expense.healthcare,
      otherExpense: raw.expense?.otherExpense ?? DEFAULT_FAMILY_DATA.expense.otherExpense,
    },
    assets: {
      cash: raw.assets?.cash ?? DEFAULT_FAMILY_DATA.assets.cash,
      deposits: raw.assets?.deposits ?? DEFAULT_FAMILY_DATA.assets.deposits,
      stocks: raw.assets?.stocks ?? DEFAULT_FAMILY_DATA.assets.stocks,
      funds: raw.assets?.funds ?? DEFAULT_FAMILY_DATA.assets.funds,
      bonds: raw.assets?.bonds ?? DEFAULT_FAMILY_DATA.assets.bonds,
      realEstate: raw.assets?.realEstate ?? DEFAULT_FAMILY_DATA.assets.realEstate,
      pension: raw.assets?.pension ?? DEFAULT_FAMILY_DATA.assets.pension,
      otherAssets: raw.assets?.otherAssets ?? DEFAULT_FAMILY_DATA.assets.otherAssets,
    },
    liabilities: {
      mortgage: raw.liabilities?.mortgage ?? DEFAULT_FAMILY_DATA.liabilities.mortgage,
      carLoan: raw.liabilities?.carLoan ?? DEFAULT_FAMILY_DATA.liabilities.carLoan,
      creditCard: raw.liabilities?.creditCard ?? DEFAULT_FAMILY_DATA.liabilities.creditCard,
      studentLoan: raw.liabilities?.studentLoan ?? DEFAULT_FAMILY_DATA.liabilities.studentLoan,
      otherLoans: raw.liabilities?.otherLoans ?? DEFAULT_FAMILY_DATA.liabilities.otherLoans,
    },
    dependents: raw.dependents ?? DEFAULT_FAMILY_DATA.dependents,
  }
}

export function saveFamilyData(data: FamilyData): void {
  saveJSON(STORAGE_KEYS.familyData, data)
}

export function loadScenario(): ScenarioConfig {
  return loadJSON(STORAGE_KEYS.scenario, DEFAULT_SCENARIO)
}

export function saveScenario(scenario: ScenarioConfig): void {
  saveJSON(STORAGE_KEYS.scenario, scenario)
}

export function loadHistory(): SimulationResult[] {
  return loadJSON(STORAGE_KEYS.history, [])
}

export function saveHistory(history: SimulationResult[]): void {
  saveJSON(STORAGE_KEYS.history, history)
}

export function addToHistory(result: SimulationResult): void {
  const history = loadHistory()
  history.unshift(result)
  if (history.length > 50) history.pop()
  saveHistory(history)
}

export function deleteHistoryItem(id: string): void {
  const history = loadHistory().filter(h => h.id !== id)
  saveHistory(history)
}

export function clearHistory(): void {
  saveJSON(STORAGE_KEYS.history, [])
}

export function loadHasAgreed(): boolean {
  return loadJSON(STORAGE_KEYS.hasAgreed, false)
}

export function saveHasAgreed(value: boolean): void {
  saveJSON(STORAGE_KEYS.hasAgreed, value)
}

export function loadAppState(): AppState {
  return {
    currentPage: 'home',
    familyData: loadFamilyData(),
    scenario: loadScenario(),
    result: null,
    history: loadHistory(),
    hasAgreed: loadHasAgreed()
  }
}

export function exportData(): string {
  const data = {
    familyData: loadFamilyData(),
    scenario: loadScenario(),
    history: loadHistory(),
    exportTime: new Date().toISOString()
  }
  return JSON.stringify(data, null, 2)
}

export function importData(json: string): boolean {
  try {
    const data = JSON.parse(json)
    if (data.familyData) saveFamilyData(data.familyData as FamilyData)
    if (data.scenario) saveScenario(data.scenario as ScenarioConfig)
    if (data.history) saveHistory(data.history as SimulationResult[])
    return true
  } catch {
    return false
  }
}

// ---------- 定期复盘提醒 ----------

const REVIEW_INTERVAL_DAYS = 30

export function getLastReviewDate(): number | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.lastReviewDate)
    return raw ? parseInt(raw, 10) : null
  } catch {
    return null
  }
}

export function setLastReviewDate(timestamp: number): void {
  try {
    localStorage.setItem(STORAGE_KEYS.lastReviewDate, timestamp.toString())
  } catch {
    // ignore
  }
}

export function getReviewSnoozeUntil(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.reviewSnoozeUntil)
    return raw ? parseInt(raw, 10) : 0
  } catch {
    return 0
  }
}

export function setReviewSnoozeUntil(timestamp: number): void {
  try {
    localStorage.setItem(STORAGE_KEYS.reviewSnoozeUntil, timestamp.toString())
  } catch {
    // ignore
  }
}

export function shouldShowReviewReminder(): boolean {
  const lastReview = getLastReviewDate()
  const snoozeUntil = getReviewSnoozeUntil()
  const now = Date.now()

  if (snoozeUntil > now) return false

  if (!lastReview) {
    // 从未复盘过：如果有历史记录则提醒，否则不提醒（新用户）
    const history = loadHistory()
    return history.length > 0
  }

  const daysSince = (now - lastReview) / (1000 * 60 * 60 * 24)
  return daysSince >= REVIEW_INTERVAL_DAYS
}

export function getDaysSinceLastReview(): number {
  const lastReview = getLastReviewDate()
  if (!lastReview) return -1
  return Math.floor((Date.now() - lastReview) / (1000 * 60 * 60 * 24))
}

export function snoozeReviewReminder(days: number): void {
  setReviewSnoozeUntil(Date.now() + days * 24 * 60 * 60 * 1000)
}
