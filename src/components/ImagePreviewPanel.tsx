import { useState, useRef } from 'react'

interface Props {
  imagePreviewUrl: string | null
  onImageChange: (url: string | null) => void
  heroName?: string
  imagePrompt?: string
}

export default function ImagePreviewPanel({ imagePreviewUrl, onImageChange, heroName, imagePrompt }: Props) {
  const [imageUrl, setImageUrl] = useState('')
  const [copied, setCopied] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => onImageChange(reader.result as string)
    reader.readAsDataURL(file)
  }

  const handleUrlLoad = () => {
    if (imageUrl.trim()) onImageChange(imageUrl.trim())
  }

  const handleClear = () => {
    onImageChange(null)
    setImageUrl('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleCopyPrompt = async () => {
    if (imagePrompt) {
      await navigator.clipboard.writeText(imagePrompt)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const isLocalUpload = imagePreviewUrl?.startsWith('data:')

  return (
    <div className="space-y-2.5">
      {/* Workflow */}
      <div className="bg-dark-700 rounded-lg border border-dark-600 p-2.5">
        <div className="flex items-center gap-2 text-[10px] text-gray-500 flex-wrap">
          <span className="px-1.5 py-0.5 bg-fire-600/15 text-fire-400 rounded">1</span>
          <span>复制提示词到 MJ/SD</span>
          <span className="text-gray-700">→</span>
          <span className="px-1.5 py-0.5 bg-fire-600/15 text-fire-400 rounded">2</span>
          <span>生成图片</span>
          <span className="text-gray-700">→</span>
          <span className="px-1.5 py-0.5 bg-fire-600/15 text-fire-400 rounded">3</span>
          <span>上传预览</span>
          <button
            onClick={handleCopyPrompt}
            className={`ml-auto px-2 py-0.5 rounded text-[10px] border transition-all ${
              copied ? 'bg-green-600 text-white border-green-600' : 'border-dark-600 text-gray-400 hover:border-fire-500 hover:text-fire-400'
            }`}
          >
            {copied ? '✓ 已复制' : '📋 复制提示词去生图'}
          </button>
        </div>
      </div>

      {/* Upload controls */}
      <div className="flex flex-wrap gap-1.5">
        <button
          onClick={() => fileInputRef.current?.click()}
          className="px-2.5 py-1.5 bg-dark-600 border border-dark-600 rounded text-[11px] text-gray-300 hover:border-fire-500 hover:text-fire-400 transition-colors"
        >
          📎 上传图片
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileUpload}
          className="hidden"
        />

        <div className="flex gap-1 flex-1 min-w-[180px]">
          <input
            type="text"
            value={imageUrl}
            onChange={e => setImageUrl(e.target.value)}
            placeholder="粘贴图片 URL..."
            className="flex-1 bg-dark-800 border border-dark-600 rounded px-2 py-1.5 text-[11px] text-gray-200 focus:outline-none focus:border-fire-500 transition-colors"
          />
          <button
            onClick={handleUrlLoad}
            disabled={!imageUrl.trim()}
            className="px-2.5 py-1.5 bg-dark-600 border border-dark-600 rounded text-[11px] text-gray-300 hover:border-fire-500 hover:text-fire-400 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            加载
          </button>
        </div>

        {imagePreviewUrl && (
          <button
            onClick={handleClear}
            className="px-2.5 py-1.5 bg-red-900/30 border border-red-800 rounded text-[11px] text-red-400 hover:bg-red-900/50 transition-colors"
          >
            ✕ 清除
          </button>
        )}
      </div>

      {/* Local upload warning */}
      {isLocalUpload && (
        <div className="bg-yellow-900/15 border border-yellow-700/30 rounded px-2.5 py-1.5 text-[10px] text-yellow-400">
          ⚠ 本地上传图片刷新后可能失效，建议使用 URL 方式
        </div>
      )}

      {/* Image display */}
      <div
        className="relative w-full max-w-md mx-auto rounded-lg overflow-hidden"
        style={{
          maxHeight: '500px',
          aspectRatio: imagePreviewUrl ? 'auto' : '3/4',
          background: 'var(--preview-gradient)',
          border: '3px solid color-mix(in srgb, var(--color-accent) 45%, transparent)',
          boxShadow: '0 0 20px color-mix(in srgb, var(--color-accent) 18%, transparent), inset 0 0 40px color-mix(in srgb, var(--color-danger) 10%, transparent)',
        }}
      >
        {imagePreviewUrl ? (
          <img
            src={imagePreviewUrl}
            alt="参考图预览"
            className="w-full h-full object-contain max-h-[500px]"
            onError={() => onImageChange(null)}
          />
        ) : (
          <div className="aspect-[3/4] flex flex-col items-center justify-center">
            <div className="pixel-text text-fire-400/60 text-center px-4 flicker">
              <div className="text-3xl mb-2">🔥</div>
              <div className="text-xs mb-1">参考图预览区</div>
              <div className="text-[10px] text-gray-600">上传图片或粘贴 URL</div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
