import { useState, useCallback } from 'react'
import type { FamilyData, ScenarioConfig, SimulationResult } from './types.ts'
import { loadFamilyData, loadScenario, loadHistory, saveFamilyData, setLastReviewDate } from './store.ts'
import { runSimulation } from './calculator.ts'
import { UserAgreementModal } from './components/Disclaimer.tsx'
import HomePage from './pages/HomePage.tsx'
import InputPage from './pages/InputPage.tsx'
import ScenarioPage from './pages/ScenarioPage.tsx'
import ResultPage from './pages/ResultPage.tsx'
import HistoryPage from './pages/HistoryPage.tsx'

type Page = 'home' | 'input' | 'scenario' | 'result' | 'history'

export default function App() {
  const hasHistory = loadHistory().length > 0
  const [pageStack, setPageStack] = useState<Page[]>(hasHistory ? ['history'] : ['home'])
  const [familyData, setFamilyData] = useState<FamilyData>(loadFamilyData())
  const [scenario, setScenario] = useState<ScenarioConfig>(loadScenario())
  const [result, setResult] = useState<SimulationResult | null>(null)
  const [viewingResult, setViewingResult] = useState<SimulationResult | null>(null)

  const page = pageStack[pageStack.length - 1]

  // 导航到新页面（push 栈）
  const goTo = useCallback((p: Page) => {
    setPageStack(prev => [...prev, p])
  }, [])

  // 返回上一页（pop 栈，保留至少一层）
  const goBack = useCallback(() => {
    setPageStack(prev => prev.length > 1 ? prev.slice(0, -1) : prev)
  }, [])

  // 替换当前页面（不推栈，用于同层切换）
  const replaceWith = useCallback((p: Page) => {
    setPageStack(prev => [...prev.slice(0, -1), p])
  }, [])

  const handleStart = () => goTo('input')

  const handleInputNext = (data: FamilyData) => {
    setFamilyData(data)
    goTo('scenario')
  }

  const handleScenarioNext = (s: ScenarioConfig) => {
    setScenario(s)
    const simResult = runSimulation(familyData, s)
    setResult(simResult)
    setViewingResult(simResult)
    setLastReviewDate(Date.now())
    goTo('result')
  }

  const handleRestart = () => {
    setResult(null)
    setViewingResult(null)
    goTo('input')
  }

  const handleEditData = (newData: FamilyData) => {
    setFamilyData(newData)
    saveFamilyData(newData)
    const currentScenario = viewingResult?.scenario || scenario
    const newResult = runSimulation(newData, currentScenario)
    setResult(newResult)
    setViewingResult(newResult)
  }

  const handleViewResult = (r: SimulationResult) => {
    setViewingResult(r)
    goTo('result')
  }

  const displayResult = viewingResult || result

  return (
    <div className="h-full">
      <UserAgreementModal onAgree={() => {}} />

      <div className="h-full">
        {page === 'home' && (
          <HomePage onStart={handleStart} />
        )}

        {page === 'input' && (
          <InputPage
            initialData={familyData}
            onNext={handleInputNext}
            onBack={goBack}
          />
        )}

        {page === 'scenario' && (
          <ScenarioPage
            initialScenario={scenario}
            onNext={handleScenarioNext}
            onBack={goBack}
          />
        )}

        {page === 'result' && displayResult && (
          <ResultPage
            result={displayResult}
            onRestart={handleRestart}
            onBack={goBack}
            onHome={() => replaceWith(loadHistory().length > 0 ? 'history' : 'home')}
            onHistory={() => replaceWith('history')}
            onEditData={handleEditData}
          />
        )}

        {page === 'history' && (
          <HistoryPage
            onBack={goBack}
            onViewResult={handleViewResult}
            onNewTest={handleStart}
          />
        )}
      </div>
    </div>
  )
}
