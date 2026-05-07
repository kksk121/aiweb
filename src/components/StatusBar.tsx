import { GenerationMode, ThemeMode } from '../types'

interface Props {
  mode: GenerationMode | null
  apiStatus: 'untested' | 'ok' | 'fail'
  heroName: string | null
  lastGenerated: string | null
  onCheckAPI: () => void
  isChecking: boolean
  theme: ThemeMode
  onToggleTheme: () => void
  onQuickDemo: () => void
  onClearCurrent: () => void
  hasResult: boolean
}

export default function StatusBar({
  mode, apiStatus, heroName, lastGenerated, onCheckAPI, isChecking,
  theme, onToggleTheme, onQuickDemo, onClearCurrent, hasResult,
}: Props) {
  return (
    <div className="bg-dark-800/80 border-b border-dark-600/50 px-4 py-1.5 flex flex-wrap items-center gap-2 text-[10px]">
      {/* 模式 */}
      <span className={`px-2 py-0.5 rounded-full border ${
        mode === 'ai' ? 'bg-fire-600/15 border-fire-600/30 text-fire-400' :
        mode === 'mock' ? 'bg-blue-600/15 border-blue-600/30 text-blue-400' :
        mode === 'demo' ? 'bg-purple-600/15 border-purple-600/30 text-purple-400' :
        'bg-dark-700 border-dark-600 text-gray-600'
      }`}>
        {mode === 'ai' ? '⚡ AI' : mode === 'mock' ? '🎲 Mock' : mode === 'demo' ? '📋 Demo' : '— 未生成'}
      </span>

      {/* API */}
      <span className={`px-2 py-0.5 rounded-full border ${
        apiStatus === 'ok' ? 'bg-green-600/15 border-green-600/30 text-green-400' :
        apiStatus === 'fail' ? 'bg-red-600/15 border-red-600/30 text-red-400' :
        'bg-dark-700 border-dark-600 text-gray-600'
      }`}>
        API: {apiStatus === 'ok' ? '可用' : apiStatus === 'fail' ? '不可用' : '未检测'}
      </span>

      {/* 英雄名 */}
      {heroName && (
        <span className="px-2 py-0.5 rounded-full border bg-gold-600/15 border-gold-600/30 text-gold-400">
          ★ {heroName}
        </span>
      )}

      {/* 生成时间 */}
      {lastGenerated && (
        <span className="text-gray-600 ml-auto hidden md:inline">
          {lastGenerated}
        </span>
      )}

      <button
        onClick={onQuickDemo}
        className={`px-2 py-0.5 rounded-full border border-purple-600/40 text-purple-400 hover:bg-purple-600/15 transition-colors ${lastGenerated ? '' : 'ml-auto'}`}
      >
        一键演示
      </button>

      <button
        onClick={onClearCurrent}
        disabled={!hasResult}
        className="px-2 py-0.5 rounded-full border border-dark-600 text-gray-500 hover:border-red-700 hover:text-red-400 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
      >
        清空当前方案
      </button>

      <button
        onClick={onToggleTheme}
        className="px-2 py-0.5 rounded-full border border-dark-600 text-gray-500 hover:border-fire-500 hover:text-fire-400 transition-colors"
      >
        {theme === 'dark' ? '切换浅色' : '切换暗色'}
      </button>

      {/* 检测按钮 */}
      <button
        onClick={onCheckAPI}
        disabled={isChecking}
        className="px-2 py-0.5 rounded-full border border-dark-600 text-gray-500 hover:border-fire-500 hover:text-fire-400 transition-colors disabled:opacity-40"
      >
        {isChecking ? '...' : '检测 API'}
      </button>
    </div>
  )
}
