import type {
  FamilyData,
  ScenarioConfig,
  SimulationResult,
  MonthlyCashFlow,
  AssetWaterfallItem,
  RiskWarning,
  ScenarioType,
  MoodLevel,
  MedicalParams,
  UnemploymentParams,
  InterestRateParams,
  CombinedParams
} from './types.ts'
import { MOOD_CONFIGS, SCENARIO_PRESETS } from './types.ts'

function sumIncome(income: FamilyData['income']): number {
  // 防御性编程：确保所有字段有数值，防止旧数据缺失字段导致 NaN
  return (
    (income.salary || 0) +
    (income.bonus || 0) / 12 +
    (income.sideIncome || 0) +
    (income.sideIncome2 || 0) +
    (income.rentalIncome || 0) +
    (income.investmentIncome || 0) +
    (income.otherIncome || 0)
  )
}

function sumExpense(expense: FamilyData['expense']): number {
  return (
    (expense.housing || 0) +
    (expense.food || 0) +
    (expense.transport || 0) +
    (expense.utilities || 0) +
    (expense.insurance || 0) +
    (expense.education || 0) +
    (expense.entertainment || 0) +
    (expense.healthcare || 0) +
    (expense.otherExpense || 0)
  )
}

function sumAssets(assets: FamilyData['assets']): number {
  return (
    (assets.cash || 0) +
    (assets.deposits || 0) +
    (assets.stocks || 0) +
    (assets.funds || 0) +
    (assets.bonds || 0) +
    (assets.realEstate || 0) +
    (assets.pension || 0) +
    (assets.otherAssets || 0)
  )
}

function sumLiabilities(liabilities: FamilyData['liabilities']): number {
  return (
    (liabilities.mortgage || 0) +
    (liabilities.carLoan || 0) +
    (liabilities.creditCard || 0) +
    (liabilities.studentLoan || 0) +
    (liabilities.otherLoans || 0)
  )
}

// 计算等额本息月供
function calculateMonthlyPayment(principal: number, annualRate: number, years: number): number {
  if (principal <= 0 || years <= 0) return 0
  const monthlyRate = annualRate / 100 / 12
  const months = years * 12
  if (monthlyRate === 0) return principal / months
  return principal * (monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1)
}

function getScenarioImpact(
  type: ScenarioType,
  mood: MoodLevel,
  familyData: FamilyData,
  medicalParams?: MedicalParams,
  unemploymentParams?: UnemploymentParams,
  interestRateParams?: InterestRateParams,
  combinedParams?: CombinedParams
): {
  incomeMultiplier: number
  expenseMultiplier: number
  oneTimeCost: number
  assetDepreciation: number
  monthlyExtraExpense: number
  incomeDropRateDynamic: number
  incomeDropMonthsDynamic: number
  expenseIncreaseMonthsDynamic: number
  newJobSalaryChange: number
  findJobMonths: number
  unemploymentBenefit: number
  sideIncomeDuring: number
  rateExtraMonthly: number
} {
  const moodMult = MOOD_CONFIGS[mood].multiplier

  switch (type) {
    case 'unemployment': {
      const up = unemploymentParams
      if (up) {
        // mood 系数对失业场景的影响：
        // 寒冬(1.3): 求职更久、薪资降幅更大、失业金更少、副业收入更少、支出增加更多
        // 暖阳(0.7): 求职更快、薪资降幅更小/甚至涨薪、失业金更多、副业收入更多、支出增加更少
        const adjustedFindJobMonths = Math.round(up.findJobMonths * moodMult)
        const adjustedNewJobSalaryChange = up.newJobSalaryChange * moodMult
        const adjustedUnemploymentBenefit = Math.round(up.unemploymentBenefit * (2 - moodMult))
        const adjustedSideIncome = Math.round(up.sideIncomeDuring * (2 - moodMult))
        const adjustedExpenseMultiplier = 1.0 + (moodMult - 1) * 0.3
        return {
          incomeMultiplier: 0,
          expenseMultiplier: adjustedExpenseMultiplier,
          oneTimeCost: 0,
          assetDepreciation: 0,
          monthlyExtraExpense: 0,
          incomeDropRateDynamic: 0,
          incomeDropMonthsDynamic: adjustedFindJobMonths,
          expenseIncreaseMonthsDynamic: 0,
          newJobSalaryChange: adjustedNewJobSalaryChange,
          findJobMonths: adjustedFindJobMonths,
          unemploymentBenefit: adjustedUnemploymentBenefit,
          sideIncomeDuring: adjustedSideIncome,
          rateExtraMonthly: 0
        }
      }
      return {
        incomeMultiplier: 0.2 * moodMult,
        expenseMultiplier: 1.0 + (moodMult - 1) * 0.3,
        oneTimeCost: 0,
        assetDepreciation: 0,
        monthlyExtraExpense: 0,
        incomeDropRateDynamic: 0,
        incomeDropMonthsDynamic: Math.round(6 * moodMult),
        expenseIncreaseMonthsDynamic: 0,
        newJobSalaryChange: -0.2 * moodMult,
        findJobMonths: Math.round(6 * moodMult),
        unemploymentBenefit: Math.round(2000 * (2 - moodMult)),
        sideIncomeDuring: Math.round(0 * (2 - moodMult)),
        rateExtraMonthly: 0
      }
    }
    case 'medical': {
      const mp = medicalParams
      if (mp) {
        // 收入下降比例：误工期内收入 = 原收入 * (1 - incomeDropRate)
        // 所以 incomeMultiplier 表示误工期内的收入倍数
        const effectiveIncomeDropRate = mp.incomeDropRate * moodMult
        const incomeMult = 1.0 - effectiveIncomeDropRate
        return {
          incomeMultiplier: incomeMult,
          expenseMultiplier: 1.0 + ((mp.monthlyExtra / 5000) * 0.1 * moodMult),
          oneTimeCost: mp.oneTimeCost * moodMult,
          assetDepreciation: 0,
          monthlyExtraExpense: mp.monthlyExtra * moodMult,
          incomeDropRateDynamic: effectiveIncomeDropRate,
          incomeDropMonthsDynamic: mp.incomeDropMonths,
          expenseIncreaseMonthsDynamic: 0,
          newJobSalaryChange: 0,
          findJobMonths: 0,
          unemploymentBenefit: 0,
          sideIncomeDuring: 0,
          rateExtraMonthly: 0
        }
      }
      return {
        incomeMultiplier: 0.6 * moodMult,
        expenseMultiplier: 1.0 + (moodMult - 1) * 0.5,
        oneTimeCost: 50000 * moodMult,
        assetDepreciation: 0,
        monthlyExtraExpense: 3000 * moodMult,
        incomeDropRateDynamic: 0.5 * moodMult,
        incomeDropMonthsDynamic: 3,
        expenseIncreaseMonthsDynamic: 0,
        newJobSalaryChange: 0,
        findJobMonths: 0,
        unemploymentBenefit: 0,
        sideIncomeDuring: 0,
        rateExtraMonthly: 0
      }
    }
    case 'interestRate': {
      const ip = interestRateParams
      let extraMonthly = 0
      if (ip) {
        // mood 系数只影响利率上调幅度，不重复乘算月供差额
        // 寒冬(1.3): 利率上调更多 → 月供增加更多
        // 暖阳(0.7): 利率上调更少 → 月供增加更少
        const oldPayment = calculateMonthlyPayment(ip.remainingPrincipal, ip.currentRate, ip.remainingYears)
        const newPayment = calculateMonthlyPayment(ip.remainingPrincipal, ip.currentRate + ip.rateIncrease * moodMult, ip.remainingYears)
        extraMonthly = newPayment - oldPayment
      } else {
        extraMonthly = familyData.liabilities.mortgage * 0.02 * moodMult
      }
      return {
        incomeMultiplier: 1.0,
        expenseMultiplier: 1.0 + extraMonthly / Math.max(sumExpense(familyData.expense), 1),
        oneTimeCost: 0,
        assetDepreciation: 0,
        monthlyExtraExpense: extraMonthly,
        incomeDropRateDynamic: 0,
        incomeDropMonthsDynamic: 0,
        expenseIncreaseMonthsDynamic: 0,
        newJobSalaryChange: 0,
        findJobMonths: 0,
        unemploymentBenefit: 0,
        sideIncomeDuring: 0,
        rateExtraMonthly: extraMonthly
      }
    }
    case 'combined': {
      const cp = combinedParams
      let incDropRate = 0
      let incDropMonths = 0
      let expIncRate = 0
      let assetDepr = 0
      let suddenCost = 0

      let expIncMonths = 0

      if (cp) {
        if (cp.incomeDropEnabled) {
          incDropRate = cp.incomeDropRate * moodMult
          incDropMonths = cp.incomeDropMonths
        }
        if (cp.expenseIncreaseEnabled) {
          expIncRate = cp.expenseIncreaseRate * moodMult
          expIncMonths = cp.expenseIncreaseMonths
        }
        if (cp.assetDepreciationEnabled) {
          assetDepr = cp.assetDepreciationRate * moodMult
        }
        if (cp.suddenExpenseEnabled) {
          suddenCost = cp.suddenExpenseAmount * moodMult
        }
      } else {
        incDropRate = 0.3 * moodMult
        incDropMonths = 6
        expIncRate = 0.2 * moodMult
        expIncMonths = 6
        assetDepr = 0.05 * moodMult
        suddenCost = 30000 * moodMult
      }

      return {
        incomeMultiplier: 1.0 - incDropRate,
        expenseMultiplier: 1.0 + expIncRate,
        oneTimeCost: suddenCost,
        assetDepreciation: assetDepr,
        monthlyExtraExpense: 0,
        incomeDropRateDynamic: incDropRate,
        incomeDropMonthsDynamic: incDropMonths,
        expenseIncreaseMonthsDynamic: expIncMonths,
        newJobSalaryChange: 0,
        findJobMonths: 0,
        unemploymentBenefit: 0,
        sideIncomeDuring: 0,
        rateExtraMonthly: 0
      }
    }
    default:
      return {
        incomeMultiplier: 1,
        expenseMultiplier: 1,
        oneTimeCost: 0,
        assetDepreciation: 0,
        monthlyExtraExpense: 0,
        incomeDropRateDynamic: 0,
        incomeDropMonthsDynamic: 0,
        expenseIncreaseMonthsDynamic: 0,
        newJobSalaryChange: 0,
        findJobMonths: 0,
        unemploymentBenefit: 0,
        sideIncomeDuring: 0,
        rateExtraMonthly: 0
      }
  }
}

function generateCashFlow(
  familyData: FamilyData,
  scenario: ScenarioConfig,
  impact: ReturnType<typeof getScenarioImpact>,
  duration: number
): { cashFlow: MonthlyCashFlow[]; isLongTermSustainable: boolean } {
  const baseIncome = sumIncome(familyData.income)
  const baseExpense = sumExpense(familyData.expense)
  const liquidAssets =
    familyData.assets.cash +
    familyData.assets.deposits +
    familyData.assets.stocks * 0.8 +
    familyData.assets.funds * 0.8 +
    familyData.assets.bonds * 0.9

  const cashFlow: MonthlyCashFlow[] = []
  let cumulative = liquidAssets - impact.oneTimeCost

  // 资产贬值：组合场景下投资类资产缩水
  if (scenario.type === 'combined' && impact.assetDepreciation > 0) {
    const investAssets = familyData.assets.stocks + familyData.assets.funds + familyData.assets.bonds
    cumulative -= investAssets * impact.assetDepreciation
  }

  // 辅助函数：计算指定月份的收入和支出
  function calcMonthCashFlow(month: number): { income: number; expense: number } {
    let income = baseIncome
    let expense = baseExpense

    switch (scenario.type) {
      case 'unemployment': {
        // 失业场景：分阶段收入
        if (month <= impact.findJobMonths) {
          // 失业期：失业金 + 副业收入
          income = impact.unemploymentBenefit + impact.sideIncomeDuring
        } else {
          // 再就业后：新工作薪资（基于原收入）
          income = baseIncome * (1 + impact.newJobSalaryChange)
        }
        // 失业期间支出可能增加（焦虑消费、社保自缴等）
        expense = baseExpense * impact.expenseMultiplier
        break
      }
      case 'medical': {
        // 医疗场景：误工期内收入下降，误工期后恢复
        if (month <= impact.incomeDropMonthsDynamic) {
          // 误工期：收入按下降比例计算
          income = baseIncome * (1 - impact.incomeDropRateDynamic)
        } else {
          // 误工期后：收入恢复正常
          income = baseIncome
        }
        // 每月额外医疗支出（康复费、药费等）
        expense = baseExpense + impact.monthlyExtraExpense
        break
      }
      case 'interestRate': {
        // 利率场景：收入不变，支出增加（额外月供）
        income = baseIncome
        expense = baseExpense + impact.rateExtraMonthly
        break
      }
      case 'combined': {
        // 组合场景：各项影响独立计算，各自有持续月数
        // 收入下降
        if (impact.incomeDropMonthsDynamic > 0 && month <= impact.incomeDropMonthsDynamic) {
          income = baseIncome * (1 - impact.incomeDropRateDynamic)
        }
        // 支出增加
        if (impact.expenseIncreaseMonthsDynamic > 0 && month <= impact.expenseIncreaseMonthsDynamic) {
          expense = baseExpense * impact.expenseMultiplier
        }
        break
      }
    }

    return { income, expense }
  }

  // 先计算资产能撑多少个月（用于确定图表展示范围）
  let actualMonthsSurvive = 0
  let tempCumulative = cumulative
  for (let month = 1; month <= 120; month++) {
    const { income, expense } = calcMonthCashFlow(month)
    tempCumulative += income - expense
    if (tempCumulative > 0) {
      actualMonthsSurvive = month
    } else {
      break
    }
  }

  // 是否达到模拟上限（120个月仍未耗尽）
  const isLongTermSustainable = actualMonthsSurvive >= 120

  // 图表展示范围：撑到资产耗尽后多展示3个月，或至少展示duration个月
  const maxMonth = Math.max(actualMonthsSurvive + 3, duration)

  for (let month = 1; month <= maxMonth; month++) {
    const { income, expense } = calcMonthCashFlow(month)
    const net = income - expense
    cumulative += net

    cashFlow.push({
      month,
      income: Math.round(income),
      expense: Math.round(expense),
      net: Math.round(net),
      cumulative: Math.round(cumulative)
    })
  }

  return { cashFlow, isLongTermSustainable }
}

function generateAssetWaterfall(familyData: FamilyData, scenario?: ScenarioConfig, impact?: ReturnType<typeof getScenarioImpact>): AssetWaterfallItem[] {
  const items: AssetWaterfallItem[] = []

  // 组合场景下资产贬值
  let stockValue = familyData.assets.stocks
  let fundValue = familyData.assets.funds
  let bondValue = familyData.assets.bonds

  if (scenario?.type === 'combined' && impact?.assetDepreciation && impact.assetDepreciation > 0) {
    stockValue *= (1 - impact.assetDepreciation)
    fundValue *= (1 - impact.assetDepreciation)
    bondValue *= (1 - impact.assetDepreciation)
  }

  const assetMap: [string, number][] = [
    ['现金', familyData.assets.cash],
    ['存款', familyData.assets.deposits],
    ['股票', stockValue],
    ['基金', fundValue],
    ['债券', bondValue],
    ['房产', familyData.assets.realEstate],
    ['养老金', familyData.assets.pension],
    ['其他资产', familyData.assets.otherAssets]
  ]

  for (const [name, value] of assetMap) {
    if (value > 0) {
      items.push({ name, value, type: 'asset' })
    }
  }

  const liabilityMap: [string, number][] = [
    ['房贷', familyData.liabilities.mortgage],
    ['车贷', familyData.liabilities.carLoan],
    ['信用卡', familyData.liabilities.creditCard],
    ['学贷', familyData.liabilities.studentLoan],
    ['其他负债', familyData.liabilities.otherLoans]
  ]

  for (const [name, value] of liabilityMap) {
    if (value > 0) {
      items.push({ name, value: -value, type: 'liability' })
    }
  }

  const netWorth = sumAssets(familyData.assets) - sumLiabilities(familyData.liabilities)
  items.push({ name: '净资产', value: netWorth, type: 'net' })

  return items
}

/* ============================================================
   安全指数计算逻辑 (Safety Score Calculation)
   ============================================================
   安全指数范围：0-100，综合评估家庭财务在压力场景下的韧性。

   计算公式：
   safetyScore = survivalScore * 0.40 + liquidityScore * 0.25
               + debtScore * 0.20 + diversityScore * 0.15

   1. 生存韧性分 (survivalScore) - 权重 40%
      基于场景下可维持月数：
      - >= 36个月 → 100分
      - 24-36个月 → 80分
      - 12-24个月 → 60分
      - 6-12个月 → 40分
      - 3-6个月 → 20分
      - < 3个月 → 0分

   2. 流动性分 (liquidityScore) - 权重 25%
      基于流动资产占总资产比例：
      - 流动资产 = 现金 + 存款 + 股票*0.8 + 基金*0.8 + 债券*0.9
      - 比例 >= 30% → 100分
      - 比例 < 30% → 按比例线性计算

   3. 负债健康分 (debtScore) - 权重 20%
      基于资产负债率：
      - 负债率 <= 30% → 100分
      - 30%-50% → 80分
      - 50%-70% → 50分
      - > 70% → 0分

   4. 收入多元分 (diversityScore) - 权重 15%
      基于非工资收入占比：
      - 占比 >= 30% → 100分
      - 占比 < 30% → 按比例线性计算

   安全指数等级：
   - 90-100：非常安全（绿色）
   - 70-89：较为安全（浅绿）
   - 50-69：需要关注（黄色）
   - 30-49：风险较高（橙色）
   - 0-29：极度危险（红色）
   ============================================================ */
function calculateSafetyScore(
  familyData: FamilyData,
  monthsSurvive: number
): number {
  const totalAssets = sumAssets(familyData.assets)
  const totalLiabilities = sumLiabilities(familyData.liabilities)
  const totalIncome = sumIncome(familyData.income)

  // 1. 生存韧性分 (40%)
  let survivalScore: number
  if (monthsSurvive >= 36) survivalScore = 100
  else if (monthsSurvive >= 24) survivalScore = 80
  else if (monthsSurvive >= 12) survivalScore = 60
  else if (monthsSurvive >= 6) survivalScore = 40
  else if (monthsSurvive >= 3) survivalScore = 20
  else survivalScore = 0

  // 2. 流动性分 (25%)
  const liquidAssets =
    familyData.assets.cash +
    familyData.assets.deposits +
    familyData.assets.stocks * 0.8 +
    familyData.assets.funds * 0.8 +
    familyData.assets.bonds * 0.9
  const liquidityRatio = totalAssets > 0 ? liquidAssets / totalAssets : 0
  const liquidityScore = Math.min(liquidityRatio / 0.3, 1) * 100

  // 3. 负债健康分 (20%)
  const debtRatio = totalAssets > 0 ? totalLiabilities / totalAssets : 0
  let debtScore: number
  if (debtRatio <= 0.3) debtScore = 100
  else if (debtRatio <= 0.5) debtScore = 80
  else if (debtRatio <= 0.7) debtScore = 50
  else debtScore = 0

  // 4. 收入多元分 (15%)
  const nonSalaryIncome = totalIncome - familyData.income.salary
  const diversityRatio = totalIncome > 0 ? nonSalaryIncome / totalIncome : 0
  const diversityScore = Math.min(diversityRatio / 0.3, 1) * 100

  // 加权总分
  const safetyScore = Math.round(
    survivalScore * 0.40 +
    liquidityScore * 0.25 +
    debtScore * 0.20 +
    diversityScore * 0.15
  )

  return Math.min(100, Math.max(0, safetyScore))
}

/* ============================================================
   风险预警生成规则 (Risk Warning Generation Rules)
   ============================================================
   风险预警分为三个等级：high（高风险）、medium（中风险）、low（低风险/提示）

   预警与场景关联性：
   - 结构性风险（与具体场景无关）：负债率、应急储备、收入集中度、住房支出占比
   - 场景特定风险：根据当前选择的场景动态生成

   预警等级与安全指数的关联：
   - 安全指数 >= 70：只显示 medium/low 级别预警，不显示 high
   - 安全指数 50-69：可以显示 high 级别预警，但限制数量（最多2条）
   - 安全指数 < 50：所有预警正常显示

   预警去重与排序：
   - 同类型预警只显示最严重的一条
   - 按等级排序：high > medium > low
   - 同等级按影响程度排序
   ============================================================ */
function generateWarnings(
  familyData: FamilyData,
  scenario: ScenarioConfig,
  cashFlow: MonthlyCashFlow[],
  monthsSurvive: number,
  safetyScore: number
): RiskWarning[] {
  const warnings: RiskWarning[] = []
  const totalAssets = sumAssets(familyData.assets)
  const totalLiabilities = sumLiabilities(familyData.liabilities)
  const monthlyExpense = sumExpense(familyData.expense)
  const monthlyIncome = sumIncome(familyData.income)

  // DEBUG: 输出关键计算值
  console.log('[DEBUG generateWarnings]', {
    housing: familyData.expense.housing,
    monthlyIncome,
    housingRatio: monthlyIncome > 0 ? familyData.expense.housing / monthlyIncome : 0,
    salary: familyData.income.salary,
    bonus: familyData.income.bonus,
    totalAssets,
    totalLiabilities,
    monthlyExpense,
    monthsSurvive,
    safetyScore,
    scenarioType: scenario.type
  })

  // ========== 结构性风险预警（与场景无关）==========

  // 1. 负债率预警
  const debtRatio = totalAssets > 0 ? totalLiabilities / totalAssets : 0
  if (debtRatio > 0.7) {
    warnings.push({
      level: 'high',
      title: '负债率过高',
      description: `负债占资产比例达 ${(debtRatio * 100).toFixed(1)}%，财务杠杆风险较大`,
      suggestion: '优先偿还高息负债，降低财务杠杆'
    })
  } else if (debtRatio > 0.5) {
    warnings.push({
      level: 'medium',
      title: '负债率偏高',
      description: `负债占资产比例为 ${(debtRatio * 100).toFixed(1)}%`,
      suggestion: '关注利率变化对月供的影响，适当控制新增负债'
    })
  }

  // 2. 应急储备预警
  const emergencyMonths = monthlyExpense > 0 ? familyData.assets.cash / monthlyExpense : 999
  if (emergencyMonths < 3) {
    warnings.push({
      level: 'high',
      title: '应急储备严重不足',
      description: `现金仅够维持 ${emergencyMonths.toFixed(1)} 个月支出，远低于 3-6 个月安全线`,
      suggestion: '紧急建立 3-6 个月支出的现金储备'
    })
  } else if (emergencyMonths < 6) {
    warnings.push({
      level: 'medium',
      title: '应急储备偏少',
      description: `现金可维持 ${emergencyMonths.toFixed(1)} 个月支出`,
      suggestion: '逐步增加现金储备至 6 个月支出水平'
    })
  }

  // 3. 收入集中度预警
  const salaryRatio = monthlyIncome > 0 ? familyData.income.salary / monthlyIncome : 0
  if (salaryRatio > 0.9) {
    warnings.push({
      level: 'medium',
      title: '收入过于集中',
      description: '工资收入占比超过 90%，收入来源单一',
      suggestion: '拓展副业或投资收入，分散收入来源风险'
    })
  }

  // 4. 住房支出预警
  const housingRatio = monthlyIncome > 0 ? familyData.expense.housing / monthlyIncome : 0
  if (housingRatio > 0.5) {
    warnings.push({
      level: 'high',
      title: '住房支出占比过高',
      description: `住房支出占收入 ${(housingRatio * 100).toFixed(1)}%，挤压其他支出空间`,
      suggestion: '考虑降低居住成本或增加收入来源'
    })
  } else if (housingRatio > 0.35) {
    warnings.push({
      level: 'medium',
      title: '住房支出占比较高',
      description: `住房支出占收入 ${(housingRatio * 100).toFixed(1)}%`,
      suggestion: '关注住房支出对储蓄率的影响'
    })
  }

  // ========== 场景韧性预警（与当前场景相关）==========

  // 5. 可维持月数预警
  if (monthsSurvive < 3) {
    warnings.push({
      level: 'high',
      title: '财务韧性极弱',
      description: `在${SCENARIO_PRESETS[scenario.type].name}场景下，仅能维持 ${monthsSurvive} 个月`,
      suggestion: '紧急削减非必要支出，增加收入来源，建立应急基金'
    })
  } else if (monthsSurvive < 6) {
    warnings.push({
      level: 'high',
      title: '财务韧性较弱',
      description: `在${SCENARIO_PRESETS[scenario.type].name}场景下可维持 ${monthsSurvive} 个月`,
      suggestion: '优化支出结构，增加储蓄率，提升抗风险能力'
    })
  } else if (monthsSurvive < 12) {
    warnings.push({
      level: 'medium',
      title: '财务韧性一般',
      description: `在${SCENARIO_PRESETS[scenario.type].name}场景下可维持 ${monthsSurvive} 个月`,
      suggestion: '适当增加流动资产储备，提升财务安全边际'
    })
  }

  // 6. 持续负现金流预警
  const negativeMonths = cashFlow.filter(c => c.net < 0).length
  const totalSimMonths = cashFlow.length
  if (totalSimMonths > 0 && negativeMonths > totalSimMonths * 0.5) {
    warnings.push({
      level: 'high',
      title: '持续负现金流',
      description: `模拟期间 ${negativeMonths}/${totalSimMonths} 个月出现入不敷出`,
      suggestion: '立即审视支出结构，寻找增收或节支空间'
    })
  }

  // ========== 场景特定预警 ==========

  if (scenario.type === 'unemployment' && scenario.unemploymentParams) {
    const up = scenario.unemploymentParams
    if (up.findJobMonths > 12) {
      warnings.push({
        level: 'medium',
        title: '预期失业期较长',
        description: `预计 ${up.findJobMonths} 个月才能找到工作，需做好长期准备`,
        suggestion: '考虑提升技能、拓展人脉，缩短求职周期'
      })
    }
    if (up.newJobSalaryChange < -0.3) {
      warnings.push({
        level: 'high',
        title: '新工作薪资大幅下降',
        description: `预期新工作薪资下降 ${Math.round(-up.newJobSalaryChange * 100)}%，长期收入将受显著影响`,
        suggestion: '评估是否需要接受降薪，或继续寻找更匹配的机会'
      })
    }
  }

  if (scenario.type === 'interestRate' && scenario.interestRateParams) {
    const ip = scenario.interestRateParams
    const oldPayment = calculateMonthlyPayment(ip.remainingPrincipal, ip.currentRate, ip.remainingYears)
    const newPayment = calculateMonthlyPayment(ip.remainingPrincipal, ip.currentRate + ip.rateIncrease * MOOD_CONFIGS[scenario.mood].multiplier, ip.remainingYears)
    const extra = (newPayment - oldPayment) * MOOD_CONFIGS[scenario.mood].multiplier
    if (extra > monthlyIncome * 0.3) {
      warnings.push({
        level: 'high',
        title: '利率上涨压力巨大',
        description: `月供增加 ${Math.round(extra)} 元，占收入比例过高`,
        suggestion: '考虑提前还贷或转贷，降低利率风险敞口'
      })
    } else if (extra > monthlyIncome * 0.15) {
      warnings.push({
        level: 'medium',
        title: '利率上涨压力较大',
        description: `月供增加 ${Math.round(extra)} 元，需关注还款能力`,
        suggestion: '评估是否需要调整还款计划'
      })
    }
  }

  if (scenario.type === 'combined') {
    warnings.push({
      level: 'high',
      title: '多重风险叠加',
      description: '组合危机场景下多种不利因素同时发生，财务压力显著放大',
      suggestion: '优先保障现金流安全，审慎评估各项支出必要性'
    })
  }

  // ========== 根据安全指数过滤和排序预警 ==========

  // 按等级排序：high > medium > low
  const levelOrder = { high: 0, medium: 1, low: 2 }
  warnings.sort((a, b) => levelOrder[a.level] - levelOrder[b.level])

  // 安全指数 >= 70 时，过滤掉部分 high 级别预警（保留住房支出相关）
  if (safetyScore >= 70) {
    return warnings.filter(w => w.level !== 'high' || w.title.includes('住房支出'))
  }

  // 安全指数 50-69 时，最多显示 3 条 high 级别预警
  if (safetyScore >= 50) {
    let highCount = 0
    return warnings.filter(w => {
      if (w.level === 'high') {
        highCount++
        return highCount <= 3
      }
      return true
    })
  }

  // 安全指数 < 50 时，显示所有预警
  return warnings
}

export function runSimulation(
  familyData: FamilyData,
  scenario: ScenarioConfig
): SimulationResult {
  const impact = getScenarioImpact(
    scenario.type,
    scenario.mood,
    familyData,
    scenario.medicalParams,
    scenario.unemploymentParams,
    scenario.interestRateParams,
    scenario.combinedParams
  )
  const duration = scenario.duration

  const totalAssets = sumAssets(familyData.assets)
  const totalLiabilities = sumLiabilities(familyData.liabilities)
  const netWorth = totalAssets - totalLiabilities
  const monthlyNet = sumIncome(familyData.income) - sumExpense(familyData.expense)

  const { cashFlow, isLongTermSustainable } = generateCashFlow(familyData, scenario, impact, duration)
  const assetWaterfall = generateAssetWaterfall(familyData, scenario, impact)

  // Calculate months survive from the generated cash flow
  let monthsSurvive = 0
  for (const cf of cashFlow) {
    if (cf.cumulative > 0) {
      monthsSurvive = cf.month
    }
  }

  // Calculate safety score using the new logic
  const safetyScore = calculateSafetyScore(familyData, monthsSurvive)

  // Generate warnings with safety score context
  const warnings = generateWarnings(familyData, scenario, cashFlow, monthsSurvive, safetyScore)

  return {
    id: `sim_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    timestamp: Date.now(),
    familyData,
    scenario,
    safetyScore,
    monthsSurvive,
    isLongTermSustainable,
    totalAssets,
    totalLiabilities,
    netWorth,
    monthlyNet,
    cashFlow,
    assetWaterfall,
    warnings
  }
}

export function formatCurrency(value: number): string {
  if (Math.abs(value) >= 10000) {
    return `${(value / 10000).toFixed(1)}万`
  }
  return `${Math.round(value)}`
}

export function formatFullCurrency(value: number): string {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value)
}
