declare module 'node-fetch' {
  interface FetchOptions {
    method?: string
    headers?: Record<string, string>
    body?: string
    redirect?: string
  }
  interface FetchResponse {
    ok: boolean
    status: number
    text(): Promise<string>
    json(): Promise<unknown>
  }
  export default function fetch(url: string, options?: FetchOptions): Promise<FetchResponse>
}
