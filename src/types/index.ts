export type ProductCategory = 'hitch' | 'harness' | 'controller'
export type NewsCategory = 'company' | 'industry' | 'tech'

export interface Product {
  id: string
  name: string
  category: ProductCategory
  model: string
  subtitle: string
  description: string
  specs: { label: string; value: string }[]
  features: string[]
  applications: string[]
  color: string
  icon: string
  status: 'online' | 'offline'
  featured: boolean
  views: number
  createdAt: string
}

export interface NewsItem {
  id: string
  title: string
  category: NewsCategory
  summary: string
  content: string
  color: string
  views: number
  createdAt: string
}

export interface CanSignal {
  name: string
  value: number
  unit: string
  raw: string
}

export interface CanFrame {
  seq: number
  canId: string
  name: string
  dlc: number
  data: string[]
  direction: 'RX' | 'TX'
  timestamp: string
  signals: CanSignal[]
  fault?: string
}

export interface CanDashboard {
  speed: number
  rpm: number
  voltage: number
  soc: number
  temperature: number
  busLoad: number
  frameCount: number
  dtc: string[]
}

export interface CanRealtime {
  frames: CanFrame[]
  dashboard: CanRealtimeDashboard
  sampleRate: string
  interface: string
  timestamp: string
}

export interface CanRealtimeDashboard extends CanDashboard {}

export interface DashboardStats {
  kpi: {
    products: number
    onlineProducts: number
    news: number
    totalViews: number
    conversionRate: string
  }
  visitTrend: { date: string; views: number; visitors: number }[]
  categoryStats: { name: string; value: number }[]
  topProducts: { name: string; title: string; views: number }[]
  recentNews: { id: string; title: string; category: string; createdAt: string; views: number }[]
}

export const CATEGORY_LABEL: Record<string, string> = {
  hitch: '电动拖车钩',
  harness: '汽车线束',
  controller: '电控产品',
}

export const NEWS_LABEL: Record<string, string> = {
  company: '公司新闻',
  industry: '行业动态',
  tech: '技术文章',
}
