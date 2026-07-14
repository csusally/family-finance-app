import { useState, useEffect } from 'react'
import { Shield, TrendingUp, PieChart, ArrowRight, Bell, X, RotateCcw } from 'lucide-react'
import { DisclaimerBanner } from '../components/Disclaimer.tsx'
import { shouldShowReviewReminder, getDaysSinceLastReview, snoozeReviewReminder } from '../store.ts'

interface HomePageProps {
  onStart: () => void
}

export default function HomePage({ onStart }: HomePageProps) {
  const [showReminder, setShowReminder] = useState(false)
  const [daysSince, setDaysSince] = useState(0)

  useEffect(() => {
    if (shouldShowReviewReminder()) {
      const days = getDaysSinceLastReview()
      setDaysSince(days > 0 ? days : 30)
      setShowReminder(true)
    }
  }, [])

  const handleSnooze = () => {
    snoozeReviewReminder(7)
    setShowReminder(false)
  }

  const features = [
    {
      icon: Shield,
      title: '压力测试',
      desc: '模拟失业、医疗、利率波动等多种风险场景'
    },
    {
      icon: TrendingUp,
      title: '现金流预测',
      desc: '可视化展示未来数月收支变化趋势'
    },
    {
      icon: PieChart,
      title: '资产负债分析',
      desc: '全面梳理家庭财务状况与风险敞口'
    }
  ]

  return (
    <div className="min-h-screen flex flex-col bg-bg">
      {/* Hero Section */}
      <div className="flex-1 px-5 pt-12 pb-8">
        <div className="max-w-md mx-auto text-center">
          {/* Logo */}
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-primary/10 mb-6">
            <Shield className="w-10 h-10 text-primary" />
          </div>

          {/* Title */}
          <h1 className="text-3xl font-bold text-text mb-3">
            家庭财务压力测试仪
          </h1>
          <p className="text-text-secondary text-base leading-relaxed mb-8">
            在不确定性中寻找确定性<br />
            为您的家庭财务健康保驾护航
          </p>

          {/* Review Reminder Card */}
          {showReminder && (
            <div className="bg-white rounded-xl p-4 mb-6 shadow-sm text-left">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-9 h-9 rounded-lg bg-secondary/10 flex items-center justify-center">
                  <Bell className="w-5 h-5 text-secondary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-text">
                    定期复盘提醒
                  </p>
                  <p className="text-xs text-text-secondary mt-1 leading-relaxed">
                    距离上次财务复盘已 <span className="font-bold text-secondary">{daysSince}</span> 天，建议更新收支数据重新测试，及时掌握家庭财务健康度变化。
                  </p>
                  <div className="flex items-center gap-2 mt-3">
                    <button
                      onClick={onStart}
                      className="flex-1 bg-secondary text-white text-sm font-medium py-2 rounded-lg active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-1.5"
                    >
                      <RotateCcw className="w-4 h-4" />
                      立即复盘
                    </button>
                    <button
                      onClick={handleSnooze}
                      className="px-4 py-2 text-sm text-text-secondary bg-gray-50 rounded-lg active:scale-[0.98] transition-all duration-200 flex items-center gap-1"
                    >
                      <X className="w-3.5 h-3.5" />
                      稍后提醒
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* CTA Button */}
          <button
            onClick={onStart}
            className="group w-full bg-primary text-white font-semibold py-4 rounded-2xl shadow-lg shadow-primary/25 active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5"
          >
            开始测试
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-200" />
          </button>

          <p className="text-xs text-text-secondary mt-4">
            数据仅存储在本地，保护您的隐私安全
          </p>
        </div>

        {/* Features */}
        <div className="max-w-md mx-auto mt-12 space-y-4">
          {features.map((f, i) => (
            <div
              key={i}
              className="flex items-start gap-4 p-4 bg-white rounded-xl shadow-sm"
            >
              <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center transition-transform duration-200 group-hover:scale-110">
                <f.icon className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-text">{f.title}</h3>
                <p className="text-sm text-text-secondary mt-0.5">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <DisclaimerBanner />
    </div>
  )
}
