import { ErrorRecoveryAction } from '../types'

interface Props {
  error: string
  onAction: (action: string) => void
}

const ACTIONS: ErrorRecoveryAction[] = [
  { label: '检测 API', icon: '🔍', action: 'checkApi' },
  { label: '改用 Mock 生成', icon: '🎲', action: 'mock' },
  { label: '加载演示案例', icon: '📋', action: 'demo' },
]

const POSSIBLE_CAUSES = [
  '网络连接失败或超时',
  'API Key 未配置或已过期',
  '模型名称未正确配置',
  'API 额度不足或触发限制',
  '后端服务未启动 (npm run server)',
]

export default function ErrorRecoveryPanel({ error, onAction }: Props) {
  return (
    <div className="bg-red-900/20 border border-red-800/50 rounded-lg p-4 space-y-3">
      <div className="flex items-start gap-2">
        <span className="text-lg">⚠</span>
        <div className="flex-1">
          <h3 className="text-sm font-bold text-red-400 mb-1">AI 接口调用失败</h3>
          <p className="text-xs text-red-300/80 mb-2">{error}</p>
        </div>
      </div>

      <div className="bg-dark-800/50 rounded p-2.5">
        <p className="text-[10px] text-gray-500 mb-1.5">可能原因:</p>
        <ul className="space-y-0.5">
          {POSSIBLE_CAUSES.map((cause, i) => (
            <li key={i} className="text-[11px] text-gray-400">• {cause}</li>
          ))}
        </ul>
      </div>

      <div className="flex flex-wrap gap-2">
        {ACTIONS.map(a => (
          <button
            key={a.action}
            onClick={() => onAction(a.action)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs bg-dark-700 border border-dark-600 text-gray-300 hover:border-fire-500 hover:text-fire-400 transition-all"
          >
            <span>{a.icon}</span>
            {a.label}
          </button>
        ))}
      </div>
    </div>
  )
}
