import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { validateInput, validateLLMResult } from './schema.js'
import { buildSystemPrompt, buildUserPrompt, buildImagePromptOnlyPrompt } from './prompt.js'
import { callLLM, parseLLMJson } from './llm.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json({ limit: '2mb' }))

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true })
})

// Generate hero
app.post('/api/generate-hero', async (req, res) => {
  try {
    const validation = validateInput(req.body)
    if (!validation.ok) {
      res.status(400).json({ error: validation.error })
      return
    }

    const input = validation.data
    const systemPrompt = buildSystemPrompt()
    const userPrompt = buildUserPrompt(input)

    const rawResponse = await callLLM(systemPrompt, userPrompt)

    let parsed: unknown
    try {
      parsed = parseLLMJson(rawResponse)
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e)
      res.status(502).json({
        error: `LLM 返回的 JSON 解析失败: ${msg}`,
        rawResponse: rawResponse.substring(0, 500),
      })
      return
    }

    const resultValidation = validateLLMResult(parsed)
    if (!resultValidation.ok) {
      res.status(502).json({
        error: `LLM 返回数据校验失败: ${resultValidation.error}`,
        rawResponse: rawResponse.substring(0, 500),
      })
      return
    }

    res.json(resultValidation.data)
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    console.error('[generate-hero error]', msg)
    res.status(500).json({ error: msg })
  }
})

// Regenerate prompt only
app.post('/api/regenerate-prompt', async (req, res) => {
  try {
    const { formInput, hero, skills } = req.body

    if (!formInput || !hero || !skills || !Array.isArray(skills)) {
      res.status(400).json({ error: '请求体缺少 formInput、hero 或 skills' })
      return
    }

    const systemPrompt = buildSystemPrompt()
    const userPrompt = buildImagePromptOnlyPrompt(hero, skills, formInput)

    const rawResponse = await callLLM(systemPrompt, userPrompt)

    let parsed: unknown
    try {
      parsed = parseLLMJson(rawResponse)
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e)
      res.status(502).json({
        error: `LLM 返回的 JSON 解析失败: ${msg}`,
        rawResponse: rawResponse.substring(0, 500),
      })
      return
    }

    if (typeof parsed === 'object' && parsed !== null && 'imagePrompt' in parsed) {
      const result = parsed as { imagePrompt: string }
      if (typeof result.imagePrompt === 'string' && result.imagePrompt.length > 100) {
        res.json({ imagePrompt: result.imagePrompt })
        return
      }
    }

    res.status(502).json({
      error: 'LLM 返回的提示词格式异常',
      rawResponse: rawResponse.substring(0, 500),
    })
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    console.error('[regenerate-prompt error]', msg)
    res.status(500).json({ error: msg })
  }
})

app.listen(PORT, () => {
  console.log(`[server] 后端服务已启动: http://localhost:${PORT}`)
  console.log(`[server] LLM_BASE_URL: ${process.env.LLM_BASE_URL || '(未配置)'}`)
  console.log(`[server] LLM_MODEL: ${process.env.LLM_MODEL || '(未配置)'}`)
  console.log(`[server] LLM_API_KEY: ${process.env.LLM_API_KEY ? '已配置' : '未配置'}`)
})
