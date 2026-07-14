import { useState, useEffect } from 'react'
import { Shield, X } from 'lucide-react'
import { saveHasAgreed, loadHasAgreed } from '../store.ts'

export function DisclaimerBanner() {
  return (
    <div className="bg-card border-t border-gray-200 px-4 py-3 text-center">
      <p className="text-xs text-text-secondary leading-relaxed">
        <Shield className="inline w-3 h-3 mr-1 -mt-0.5" />
        免责声明：本工具仅供个人财务规划参考，不构成任何投资或理财建议。
        模拟结果基于您输入的数据和预设假设，实际情况可能存在差异。
        请结合自身情况谨慎决策，必要时咨询专业财务顾问。
      </p>
    </div>
  )
}

export function UserAgreementModal({ onAgree }: { onAgree: () => void }) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!loadHasAgreed()) {
      setVisible(true)
    }
  }, [])

  if (!visible) return null

  const handleAgree = () => {
    saveHasAgreed(true)
    setVisible(false)
    onAgree()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
      <div className="bg-white rounded-2xl max-w-md w-full max-h-[80vh] flex flex-col shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-text">用户协议</h2>
          <button
            onClick={() => setVisible(false)}
            className="p-1 rounded-lg hover:bg-gray-100 transition-colors press-down"
          >
            <X className="w-5 h-5 text-text-secondary" />
          </button>
        </div>
        <div className="px-5 py-4 overflow-y-auto flex-1">
          <div className="space-y-3 text-sm text-text-secondary leading-relaxed">
            <p>
              欢迎使用「家庭财务压力测试仪」。在使用本工具前，请您仔细阅读以下条款：
            </p>
            <div className="space-y-2">
              <p className="font-medium text-text">1. 数据隐私</p>
              <p>您输入的所有财务数据仅存储在您的本地设备中（通过浏览器 localStorage），我们不会收集、上传或分享您的任何个人信息。</p>
            </div>
            <div className="space-y-2">
              <p className="font-medium text-text">2. 结果性质</p>
              <p>本工具生成的模拟结果仅供参考，基于简化的财务模型和假设场景，不代表对未来财务状况的预测或保证。</p>
            </div>
            <div className="space-y-2">
              <p className="font-medium text-text">3. 不构成建议</p>
              <p>本工具不构成任何投资、理财、税务或法律建议。在做出重大财务决策前，请咨询持牌专业人士。</p>
            </div>
            <div className="space-y-2">
              <p className="font-medium text-text">4. 使用风险</p>
              <p>使用本工具的风险由您自行承担。开发者不对因使用本工具而产生的任何直接或间接损失承担责任。</p>
            </div>
          </div>
        </div>
        <div className="px-5 py-4 border-t border-gray-100">
          <button
            onClick={handleAgree}
            className="w-full bg-primary text-white font-semibold py-3 rounded-xl press-down transition-all duration-200 hover:shadow-lg hover:shadow-primary/25 hover:-translate-y-0.5"
          >
            我已阅读并同意以上条款
          </button>
        </div>
      </div>
    </div>
  )
}
