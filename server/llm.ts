// @ts-ignore - node-fetch v2 类型声明在 node-fetch.d.ts 中
import fetch from 'node-fetch'
import { GenerationResult } from './schema.js'

interface LLMResponse {
  choices: Array<{
    message: {
      content: string
    }
  }>
}

export async function callLLM(systemPrompt: string, userPrompt: string): Promise<string> {
  const baseUrl = process.env.LLM_BASE_URL || 'https://token-plan-cn.xiaomimimo.com/v1'
  const apiKey = process.env.LLM_API_KEY || ''
  const model = process.env.LLM_MODEL || ''

  if (!apiKey) {
    throw new Error('LLM_API_KEY 未配置，请在 .env 文件中设置')
  }
  if (!model) {
    throw new Error('LLM_MODEL 未配置，请在 .env 文件中设置')
  }

  const url = `${baseUrl.replace(/\/+$/, '')}/chat/completions`

  const body = {
    model,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.8,
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`LLM API 调用失败 (${res.status}): ${text}`)
  }

  const data = (await res.json()) as LLMResponse

  if (!data.choices || !data.choices[0] || !data.choices[0].message) {
    throw new Error('LLM API 返回格式异常：缺少 choices')
  }

  return data.choices[0].message.content
}

export function parseLLMJson(raw: string): unknown {
  // 去除 markdown code block
  let cleaned = raw.trim()
  if (cleaned.startsWith('```')) {
    // 去掉首行 ```json 或 ```
    cleaned = cleaned.replace(/^```(?:json)?\s*\n?/, '')
    // 去掉末尾 ```
    cleaned = cleaned.replace(/\n?```\s*$/, '')
    cleaned = cleaned.trim()
  }

  return JSON.parse(cleaned)
}
