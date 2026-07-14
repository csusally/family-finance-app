import { useEffect, useState, useRef } from 'react'

interface SafeGaugeProps {
  score: number
  size?: number
}

export default function SafeGauge({ score, size = 200 }: SafeGaugeProps) {
  const [animatedScore, setAnimatedScore] = useState(0)
  const [isVisible, setIsVisible] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const strokeWidth = 14
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const halfCircumference = circumference / 2
  const progress = Math.min(Math.max(animatedScore / 100, 0), 1)
  const dashOffset = halfCircumference * (1 - progress)

  // Intersection Observer for scroll-triggered animation
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.3 }
    )
    if (containerRef.current) observer.observe(containerRef.current)
    return () => observer.disconnect()
  }, [])

  // Animate score number when visible
  useEffect(() => {
    if (!isVisible) return
    const duration = 1200
    const startTime = Date.now()
    const startValue = 0
    const animate = () => {
      const elapsed = Date.now() - startTime
      const p = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - p, 3)
      setAnimatedScore(Math.round(startValue + (score - startValue) * eased))
      if (p < 1) requestAnimationFrame(animate)
    }
    requestAnimationFrame(animate)
  }, [isVisible, score])

  const getColor = (s: number) => {
    if (s >= 70) return '#27AE60'
    if (s >= 40) return '#E8A838'
    return '#C0392B'
  }

  const getLabel = (s: number) => {
    if (s >= 80) return '非常安全'
    if (s >= 60) return '较为安全'
    if (s >= 40) return '需要关注'
    if (s >= 20) return '风险较高'
    return '极度危险'
  }

  const color = getColor(score)

  return (
    <div ref={containerRef} className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size / 2 + 20 }}>
        <svg
          width={size}
          height={size / 2 + 20}
          viewBox={`0 0 ${size} ${size / 2 + 20}`}
          className="overflow-visible"
        >
          {/* Background arc */}
          <path
            d={`M ${strokeWidth / 2} ${size / 2 + 20} A ${radius} ${radius} 0 0 1 ${size - strokeWidth / 2} ${size / 2 + 20}`}
            fill="none"
            stroke="#E2E8F0"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          {/* Progress arc with animation */}
          <path
            d={`M ${strokeWidth / 2} ${size / 2 + 20} A ${radius} ${radius} 0 0 1 ${size - strokeWidth / 2} ${size / 2 + 20}`}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={halfCircumference}
            strokeDashoffset={isVisible ? dashOffset : halfCircumference}
            style={{
              transformOrigin: 'center',
              transform: 'rotate(0deg)',
              transition: 'stroke-dashoffset 1.2s cubic-bezier(0.22, 1, 0.36, 1)'
            }}
          />
          {/* Ticks */}
          {[0, 25, 50, 75, 100].map((tick) => {
            const angle = (tick / 100) * Math.PI
            const x1 = size / 2 + (radius - 20) * Math.cos(Math.PI - angle)
            const y1 = size / 2 + 20 - (radius - 20) * Math.sin(angle)
            const x2 = size / 2 + (radius - 8) * Math.cos(Math.PI - angle)
            const y2 = size / 2 + 20 - (radius - 8) * Math.sin(angle)
            return (
              <line
                key={tick}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#94A3B8"
                strokeWidth={2}
              />
            )
          })}
        </svg>
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-2">
          <span
            className="text-4xl font-bold tabular-nums"
            style={{ color }}
          >
            {animatedScore}
          </span>
          <span className="text-xs text-text-secondary mt-0.5">安全指数</span>
        </div>
      </div>
      <div
        className="mt-3 px-4 py-1.5 rounded-full text-sm font-semibold"
        style={{ backgroundColor: `${color}15`, color }}
      >
        {getLabel(score)}
      </div>
    </div>
  )
}
