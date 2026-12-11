import type {
  Product,
  NewsItem,
  DashboardStats,
  CanRealtime,
  CanFrame,
  CanSignal,
} from '@/types'
import { products as seedProducts, news as seedNews } from '../../api/_data'

/**
 * 数据访问层
 * - 本地开发：零配置，数据持久化在浏览器 localStorage（种子数据来自 api/_data.ts）
 * - 部署到 Vercel：自动请求 /api/* Serverless 接口，实现真实前后端联调
 * - 如需多端/多人共享：按 README 接入 Supabase 免费层即可
 */

const KEY_PRODUCTS = 'autolink:products:v1'
const KEY_NEWS = 'autolink:news:v1'

function readLocal<T>(key: string, seed: T[]): T[] {
  try {
    const raw = localStorage.getItem(key)
    if (raw) {
      const parsed = JSON.parse(raw) as T[]
      if (Array.isArray(parsed) && parsed.length) return parsed
    }
  } catch {
    /* ignore corrupted cache */
  }
  const cloned = JSON.parse(JSON.stringify(seed)) as T[]
  try {
    localStorage.setItem(key, JSON.stringify(cloned))
  } catch {
    /* storage unavailable */
  }
  return cloned
}

export const localDB = {
  products: () => readLocal<Product>(KEY_PRODUCTS, seedProducts as unknown as Product[]),
  news: () => readLocal<NewsItem>(KEY_NEWS, seedNews as unknown as NewsItem[]),
  saveProducts(list: Product[]) {
    try { localStorage.setItem(KEY_PRODUCTS, JSON.stringify(list)) } catch { /* noop */ }
  },
  saveNews(list: NewsItem[]) {
    try { localStorage.setItem(KEY_NEWS, JSON.stringify(list)) } catch { /* noop */ }
  },
  reset() {
    try {
      localStorage.removeItem(KEY_PRODUCTS)
      localStorage.removeItem(KEY_NEWS)
    } catch { /* noop */ }
  },
}

/** 请求后端接口，失败自动返回 null（前端降级到本地数据） */
async function apiFetch<T>(path: string, init?: RequestInit): Promise<T | null> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 2200)
  try {
    const res = await fetch(`/api${path}`, {
      ...init,
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
    })
    clearTimeout(timer)
    if (!res.ok) return null
    const json = await res.json()
    return json?.code === 0 ? (json.data as T) : null
  } catch {
    clearTimeout(timer)
    return null
  }
}

interface ListResult<T> {
  data: T[]
  total: number
}

/** 从后端拉取产品，与本地数据合并（本地新增项保留） */
export async function pullProducts(): Promise<Product[] | null> {
  const remote = await apiFetch<ListResult<Product>>('/products?pageSize=50')
  if (!remote?.data?.length) return null
  const local = localDB.products()
  const ids = new Set(remote.data.map((p) => p.id))
  const merged = [...remote.data, ...local.filter((p) => !ids.has(p.id))]
  localDB.saveProducts(merged)
  return merged
}

/** 从后端拉取资讯，与本地数据合并 */
export async function pullNews(): Promise<NewsItem[] | null> {
  const remote = await apiFetch<ListResult<NewsItem>>('/news?pageSize=50')
  if (!remote?.data?.length) return null
  const local = localDB.news()
  const ids = new Set(remote.data.map((n) => n.id))
  const merged = [...remote.data, ...local.filter((n) => !ids.has(n.id))]
  localDB.saveNews(merged)
  return merged
}

/** 变更同步：写操作先落本地，再异步通知后端（联调演示，不阻塞 UI） */
export function syncMutation(path: string, method: 'POST' | 'PUT' | 'DELETE', body?: unknown) {
  void apiFetch(path, { method, body: body ? JSON.stringify(body) : undefined })
}

export async function pullStats(products: Product[], news: NewsItem[]): Promise<DashboardStats> {
  const remote = await apiFetch<DashboardStats>('/stats')
  if (remote) return remote
  // 本地兜底：与服务端同样的聚合逻辑
  const today = new Date()
  const visitTrend = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today)
    d.setDate(today.getDate() - (6 - i))
    const seed = d.getDate() + d.getMonth() * 31
    return {
      date: d.toISOString().slice(5, 10),
      views: 820 + ((seed * 137) % 900),
      visitors: 210 + ((seed * 53) % 360),
    }
  })
  return {
    kpi: {
      products: products.length,
      onlineProducts: products.filter((p) => p.status === 'online').length,
      news: news.length,
      totalViews: products.reduce((s, p) => s + p.views, 0) + news.reduce((s, n) => s + n.views, 0),
      conversionRate: '3.8%',
    },
    visitTrend,
    categoryStats: [
      { name: '电动拖车钩', value: products.filter((p) => p.category === 'hitch').length },
      { name: '汽车线束', value: products.filter((p) => p.category === 'harness').length },
      { name: '电控产品', value: products.filter((p) => p.category === 'controller').length },
    ],
    topProducts: [...products]
      .sort((a, b) => b.views - a.views)
      .slice(0, 5)
      .map((p) => ({ name: p.model, title: p.name, views: p.views })),
    recentNews: [...news]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 5)
      .map((n) => ({ id: n.id, title: n.title, category: n.category, createdAt: n.createdAt, views: n.views })),
  }
}

/** 本地 CAN 模拟（与 api/can.ts 逻辑一致），保证本地开发无需后端也能演示 */
function localCanRealtime(count = 24): CanRealtime {
  const t = Date.now()
  const pad = (n: number) => n.toString(16).toUpperCase().padStart(2, '0')
  const speed = Math.max(0, 58 + 24 * Math.sin(t / 2600))
  const rpm = Math.round(760 + speed * 17.6)
  const voltage = 13.6 + 0.35 * Math.sin(t / 5200)
  const soc = 76 + 3 * Math.sin(t / 9000)
  const temperature = 46 + 4 * Math.sin(t / 7000)
  const torque = Math.round(40 + 30 * Math.sin(t / 3100))
  const codes = ['P0562', 'U0100', 'P0500', 'B1328', 'C0035']
  const faultCode = codes[Math.floor(t / 12000) % codes.length]

  const frames: CanFrame[] = Array.from({ length: count }, (_, i) => {
    const seq = i + 1
    const ts = new Date(t - (count - i) * 6).toISOString().slice(11, 23)
    let canId = '1F0'
    let name = '车辆动态报文'
    let direction: 'RX' | 'TX' = 'RX'
    let data: string[] = []
    let signals: CanSignal[] = []
    let fault: string | undefined
    const pick = seq % 5

    if (pick === 0) {
      const sv = Math.round(speed * 100)
      const rv = Math.round(rpm / 0.25)
      data = [pad(sv & 0xff), pad((sv >> 8) & 0xff), pad(rv & 0xff), pad((rv >> 8) & 0xff), '00', '00', '00', '00']
      signals = [
        { name: 'VehicleSpeed', value: Number((sv * 0.01).toFixed(2)), unit: 'km/h', raw: data[0] + data[1] },
        { name: 'EngineSpeed', value: Number((rv * 0.25).toFixed(2)), unit: 'rpm', raw: data[2] + data[3] },
      ]
    } else if (pick === 1) {
      const vv = Math.round(voltage * 100)
      data = [pad(vv & 0xff), pad((vv >> 8) & 0xff), pad(Math.round(soc * 2)), pad(Math.round(temperature + 40)), '00', '00', '00', '00']
      signals = [
        { name: 'BatteryVoltage', value: Number((vv * 0.01).toFixed(2)), unit: 'V', raw: data[0] + data[1] },
        { name: 'SOC', value: Number((parseInt(data[2], 16) * 0.5).toFixed(1)), unit: '%', raw: data[2] },
        { name: 'MotorTemp', value: parseInt(data[3], 16) - 40, unit: '℃', raw: data[3] },
      ]
    } else if (pick === 2) {
      data = ['5A', '02', '01', '00', '00', '00', '00', '00']
      signals = [
        { name: 'DoorFrontLeft', value: 1, unit: 'bit', raw: '5A' },
        { name: 'HeadLamp', value: 0, unit: 'bit', raw: '5A' },
        { name: 'Wiper', value: 1, unit: 'bit', raw: '5A' },
      ]
    } else if (pick === 3) {
      data = [pad(torque & 0xff), pad((torque >> 8) & 0xff), pad(Math.round(temperature)), '00', '00', '00', '00', '00']
      signals = [
        { name: 'MotorTorque', value: torque, unit: 'N·m', raw: data[0] + data[1] },
        { name: 'CoolantTemp', value: parseInt(data[2], 16), unit: '℃', raw: data[2] },
      ]
    } else {
      canId = '7E8'
      name = 'OBD 诊断响应'
      direction = 'TX'
      data = ['43', '01', pad(faultCode.charCodeAt(0) & 0xff), pad(parseInt(faultCode.slice(1), 16) & 0xff), '00', '00', '00', '00']
      signals = [{ name: 'DTC', value: 1, unit: 'active', raw: faultCode }]
      fault = faultCode
    }
    return { seq, canId, name, dlc: 8, data, direction, timestamp: ts, signals, fault }
  })

  return {
    frames,
    dashboard: {
      speed: Number(speed.toFixed(2)),
      rpm,
      voltage: Number(voltage.toFixed(2)),
      soc: Number(soc.toFixed(1)),
      temperature: Math.round(temperature),
      busLoad: Number((28 + 12 * Math.sin(t / 4000)).toFixed(1)),
      frameCount: 128493 + (t % 1000),
      dtc: [faultCode],
    },
    sampleRate: '500 kbps',
    interface: '虚拟 CAN 适配器（VCI）',
    timestamp: new Date(t).toISOString(),
  }
}

export async function pullCanRealtime(count = 24): Promise<CanRealtime> {
  const remote = await apiFetch<CanRealtime>(`/can?count=${count}`)
  return remote ?? localCanRealtime(count)
}
