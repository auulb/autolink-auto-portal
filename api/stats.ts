import { products, news } from './_data.js'

/** 数据看板接口：聚合 KPI、访问趋势、分类占比、热门产品等 */
export default function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  if (req.method === 'OPTIONS') return res.status(204).end()
  if (req.method !== 'GET') return res.status(405).json({ code: 405, message: 'Method Not Allowed' })

  const today = new Date()
  const visitTrend = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today)
    d.setDate(today.getDate() - (6 - i))
    const date = d.toISOString().slice(5, 10)
    // 用稳定伪随机，保证每次请求数据一致，便于演示
    const seed = d.getDate() + d.getMonth() * 31
    return {
      date,
      views: 820 + ((seed * 137) % 900),
      visitors: 210 + ((seed * 53) % 360),
    }
  })

  const categoryMap = { hitch: '电动拖车钩', harness: '汽车线束', controller: '电控产品' }
  const categoryStats = (Object.keys(categoryMap) as (keyof typeof categoryMap)[]).map((key) => ({
    name: categoryMap[key],
    value: products.filter((p) => p.category === key).length,
  }))

  const kpi = {
    products: products.length,
    onlineProducts: products.filter((p) => p.status === 'online').length,
    news: news.length,
    totalViews: products.reduce((sum, p) => sum + p.views, 0) + news.reduce((sum, n) => sum + n.views, 0),
    conversionRate: '3.8%',
  }

  const topProducts = [...products]
    .sort((a, b) => b.views - a.views)
    .slice(0, 5)
    .map((p) => ({ name: p.model, title: p.name, views: p.views }))

  const recentNews = [...news]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5)
    .map(({ id, title, category, createdAt, views }) => ({ id, title, category, createdAt, views }))

  return res.status(200).json({
    code: 0,
    data: { kpi, visitTrend, categoryStats, topProducts, recentNews },
  })
}
