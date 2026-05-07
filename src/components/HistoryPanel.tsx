import { useState, useMemo } from 'react'
import { HistoryItem, GenerationMode } from '../types'
import { DEMO_CASES } from '../data/demoCases'
import { normalizeFormInput } from '../utils/formDefaults'

interface Props {
  items: HistoryItem[]
  onLoad: (item: HistoryItem) => void
  onDelete: (id: string) => void
  onClear: () => void
  onLoadDemo: (demo: typeof DEMO_CASES[0]) => void
}

type FilterMode = 'all' | 'ai' | 'mock' | 'demo'

export default function HistoryPanel({ items, onLoad, onDelete, onClear, onLoadDemo }: Props) {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<FilterMode>('all')

  const filteredItems = useMemo(() => {
    let result = items
    if (filter !== 'all') {
      result = result.filter(item => item.mode === filter)
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase()
      result = result.filter(item =>
        item.hero.name.toLowerCase().includes(q) ||
        item.formInput.theme.toLowerCase().includes(q) ||
        normalizeFormInput(item.formInput).entityType.toLowerCase().includes(q) ||
        normalizeFormInput(item.formInput).gameType.toLowerCase().includes(q)
      )
    }
    return result
  }, [items, filter, search])

  const handleLoad = (item: HistoryItem) => {
    if (items.length > 0) {
      onLoad(item)
    }
  }

  const FILTER_OPTIONS: { key: FilterMode; label: string }[] = [
    { key: 'all', label: '全部' },
    { key: 'ai', label: 'AI' },
    { key: 'mock', label: 'Mock' },
    { key: 'demo', label: 'Demo' },
  ]

  return (
    <div className="space-y-2.5">
      {/* Demo cases */}
      <div>
        <h3 className="pixel-text text-fire-400 mb-1.5 text-xs">📋 演示案例库</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-1.5">
          {DEMO_CASES.map(demo => (
            <button
              key={demo.name}
              onClick={() => onLoadDemo(demo)}
              className="bg-dark-700 rounded border border-dark-600 px-2 py-2 text-left hover:border-purple-500/50 transition-all group"
            >
              <div className="flex items-center gap-1.5">
                <span className="text-base">{demo.icon}</span>
                <span className="text-[10px] text-gray-300 group-hover:text-purple-400 transition-colors truncate">{demo.name.split('·')[0].trim()}</span>
              </div>
              <div className="text-[9px] text-gray-600 mt-1 truncate">
                {normalizeFormInput(demo.formInput).entityType} · {normalizeFormInput(demo.formInput).gameType} · {demo.formInput.theme}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-dark-600/50" />

      {/* History */}
      <div className="flex items-center justify-between">
        <h3 className="pixel-text text-fire-400 text-xs">
          🕐 历史记录 ({filteredItems.length}/{items.length})
        </h3>
        {items.length > 0 && (
          <button
            onClick={() => { if (confirm('确定清空所有历史记录？')) onClear() }}
            className="px-2 py-0.5 rounded text-[10px] border border-red-800 text-red-400 hover:bg-red-900/30 transition-colors"
          >
            清空
          </button>
        )}
      </div>

      {/* Search & filter */}
      <div className="flex gap-1.5">
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="搜索英雄名或主题..."
          className="flex-1 bg-dark-800 border border-dark-600 rounded px-2 py-1 text-[11px] text-gray-200 focus:outline-none focus:border-fire-500 transition-colors"
        />
        <div className="flex bg-dark-800 rounded border border-dark-600 overflow-hidden">
          {FILTER_OPTIONS.map(opt => (
            <button
              key={opt.key}
              onClick={() => setFilter(opt.key)}
              className={`px-2 py-1 text-[10px] transition-all ${
                filter === opt.key ? 'bg-fire-600 text-white' : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      {filteredItems.length === 0 ? (
        <div className="bg-dark-700 rounded-lg pixel-border p-4 text-center">
          <div className="text-2xl mb-1 opacity-30">🕐</div>
          <p className="text-gray-500 text-xs">{items.length === 0 ? '暂无历史记录' : '无匹配结果'}</p>
        </div>
      ) : (
        <div className="space-y-1 max-h-[360px] overflow-y-auto pr-1 scrollbar-thin">
          {filteredItems.map(item => (
            <div
              key={item.id}
              className="bg-dark-700 rounded border border-dark-600 px-2.5 py-1.5 flex items-center gap-2 hover:border-dark-500 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-gold-400 font-bold text-xs truncate">{item.hero.name}</span>
                  <span className="text-gray-600 text-[10px]">·</span>
                  <span className="text-gray-400 text-[10px] truncate">{normalizeFormInput(item.formInput).entityType}</span>
                  <span className="text-gray-600 text-[10px]">·</span>
                  <span className="text-gray-400 text-[10px] truncate">{normalizeFormInput(item.formInput).gameType}</span>
                  <span className={`px-1 py-0.5 rounded text-[9px] flex-shrink-0 ${
                    item.mode === 'ai' ? 'bg-fire-600/20 text-fire-400' :
                    item.mode === 'demo' ? 'bg-purple-600/20 text-purple-400' :
                    'bg-blue-600/20 text-blue-400'
                  }`}>
                    {item.mode === 'ai' ? 'AI' : item.mode === 'demo' ? 'Demo' : 'Mock'}
                  </span>
                </div>
                <div className="text-[9px] text-gray-600 mt-0.5 truncate">
                  {item.formInput.theme} · {item.hero.role} · {new Date(item.generatedAt).toLocaleString('zh-CN')}
                </div>
              </div>

              <div className="flex gap-1 flex-shrink-0">
                <button
                  onClick={() => {
                    if (!confirm('加载历史记录会覆盖当前结果，是否继续？')) return
                    handleLoad(item)
                  }}
                  className="px-2 py-0.5 rounded text-[10px] border border-fire-600 text-fire-400 hover:bg-fire-600/20 transition-colors"
                >
                  加载
                </button>
                <button
                  onClick={() => onDelete(item.id)}
                  className="px-2 py-0.5 rounded text-[10px] border border-dark-600 text-gray-500 hover:border-red-700 hover:text-red-400 transition-colors"
                >
                  删除
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
