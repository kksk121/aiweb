import { useState } from 'react'

export interface Tab {
  key: string
  label: string
  icon?: string
}

interface Props {
  tabs: Tab[]
  children: React.ReactNode[]
  activeKey?: string
  onChange?: (key: string) => void
}

export default function TabView({ tabs, children, activeKey, onChange }: Props) {
  const [internal, setInternal] = useState(tabs[0]?.key || '')
  const current = activeKey ?? internal

  const handleChange = (key: string) => {
    if (onChange) onChange(key)
    else setInternal(key)
  }

  const activeIndex = tabs.findIndex(t => t.key === current)

  return (
    <div className="flex flex-col h-full">
      {/* Tab bar */}
      <div className="flex gap-1 border-b border-dark-600 mb-3 overflow-x-auto scrollbar-thin">
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => handleChange(tab.key)}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium whitespace-nowrap transition-all border-b-2 ${
              current === tab.key
                ? 'text-fire-400 border-fire-500 bg-dark-700/50'
                : 'text-gray-500 border-transparent hover:text-gray-300 hover:border-dark-600'
            }`}
          >
            {tab.icon && <span>{tab.icon}</span>}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="flex-1 min-h-0">
        {children[activeIndex] || null}
      </div>
    </div>
  )
}
