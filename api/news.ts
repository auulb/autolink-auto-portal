import { news, type NewsItem } from './_data.js'

/** 资讯接口：列表 / 详情 / 新增 / 更新 / 删除 */
export default function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') return res.status(204).end()

  const { method, query, body } = req

  if (method === 'GET') {
    if (query?.id) {
      const item = news.find((n) => n.id === query.id)
      if (!item) return res.status(404).json({ code: 404, message: '资讯不存在' })
      item.views += 1
      return res.status(200).json({ code: 0, data: item })
    }
    let list = [...news]
    if (query?.category && query.category !== 'all') {
      list = list.filter((n) => n.category === query.category)
    }
    if (query?.keyword) {
      const kw = String(query.keyword).toLowerCase()
      list = list.filter((n) => [n.title, n.summary].some((v) => v.toLowerCase().includes(kw)))
    }
    list.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    const page = Math.max(1, Number(query?.page) || 1)
    const pageSize = Math.min(50, Number(query?.pageSize) || 20)
    return res.status(200).json({
      code: 0,
      data: list.slice((page - 1) * pageSize, page * pageSize),
      total: list.length,
      page,
      pageSize,
    })
  }

  if (method === 'POST') {
    const item: NewsItem = {
      ...body,
      id: body?.id || `N-${Date.now().toString().slice(-6)}`,
      views: 0,
      createdAt: new Date().toISOString().slice(0, 10),
    }
    news.unshift(item)
    return res.status(201).json({ code: 0, data: item, message: '创建成功' })
  }

  if (method === 'PUT') {
    const index = news.findIndex((n) => n.id === body?.id)
    if (index === -1) return res.status(404).json({ code: 404, message: '资讯不存在' })
    news[index] = { ...news[index], ...body }
    return res.status(200).json({ code: 0, data: news[index], message: '更新成功' })
  }

  if (method === 'DELETE') {
    const id = query?.id || body?.id
    const index = news.findIndex((n) => n.id === id)
    if (index === -1) return res.status(404).json({ code: 404, message: '资讯不存在' })
    news.splice(index, 1)
    return res.status(200).json({ code: 0, message: '删除成功' })
  }

  return res.status(405).json({ code: 405, message: 'Method Not Allowed' })
}
