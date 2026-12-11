import { products, type Product } from './_data.js'

/** 产品接口：列表 / 详情 / 新增 / 更新 / 删除（内存数据源，生产请接 Supabase） */
export default function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') return res.status(204).end()

  const { method, query, body } = req

  if (method === 'GET') {
    if (query?.id) {
      const item = products.find((p) => p.id === query.id)
      if (!item) return res.status(404).json({ code: 404, message: '产品不存在' })
      item.views += 1
      return res.status(200).json({ code: 0, data: item })
    }
    let list = [...products]
    if (query?.category && query.category !== 'all') {
      list = list.filter((p) => p.category === query.category)
    }
    if (query?.status && query.status !== 'all') {
      list = list.filter((p) => p.status === query.status)
    }
    if (query?.featured === 'true') {
      list = list.filter((p) => p.featured)
    }
    if (query?.keyword) {
      const kw = String(query.keyword).toLowerCase()
      list = list.filter((p) =>
        [p.name, p.model, p.subtitle, p.description].some((v) => v.toLowerCase().includes(kw)),
      )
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
    const item: Product = {
      ...body,
      id: body?.id || `P-${Date.now().toString().slice(-6)}`,
      views: 0,
      createdAt: new Date().toISOString().slice(0, 10),
    }
    products.unshift(item)
    return res.status(201).json({ code: 0, data: item, message: '创建成功' })
  }

  if (method === 'PUT') {
    const index = products.findIndex((p) => p.id === body?.id)
    if (index === -1) return res.status(404).json({ code: 404, message: '产品不存在' })
    products[index] = { ...products[index], ...body }
    return res.status(200).json({ code: 0, data: products[index], message: '更新成功' })
  }

  if (method === 'DELETE') {
    const id = query?.id || body?.id
    const index = products.findIndex((p) => p.id === id)
    if (index === -1) return res.status(404).json({ code: 404, message: '产品不存在' })
    products.splice(index, 1)
    return res.status(200).json({ code: 0, message: '删除成功' })
  }

  return res.status(405).json({ code: 405, message: 'Method Not Allowed' })
}
