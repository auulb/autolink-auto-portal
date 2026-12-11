import { defineStore } from 'pinia'
import {
  localDB,
  pullProducts,
  pullNews,
  pullStats,
  pullCanRealtime,
  syncMutation,
} from '@/api'
import type { Product, NewsItem, DashboardStats, CanRealtime } from '@/types'

export const usePortalStore = defineStore('portal', {
  state: () => ({
    products: [] as Product[],
    news: [] as NewsItem[],
    stats: null as DashboardStats | null,
    canRealtime: null as CanRealtime | null,
    initialized: false,
    loadingStats: false,
    loadingCan: false,
  }),

  getters: {
    onlineProducts: (s): Product[] => s.products.filter((p) => p.status === 'online'),
    featuredProducts: (s): Product[] => s.products.filter((p) => p.featured && p.status === 'online'),
    sortedNews: (s): NewsItem[] =>
      [...s.news].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    productById: (s) => (id: string) => s.products.find((p) => p.id === id),
    newsById: (s) => (id: string) => s.news.find((n) => n.id === id),
  },

  actions: {
    /** 首屏立即用本地数据渲染，后台静默同步服务端数据 */
    init() {
      if (this.initialized) return
      this.products = localDB.products()
      this.news = localDB.news()
      this.initialized = true
      void this.refreshRemote()
    },

    async refreshRemote() {
      const [products, news] = await Promise.all([pullProducts(), pullNews()])
      if (products) {
        this.products = products
        localDB.saveProducts(products)
      }
      if (news) {
        this.news = news
        localDB.saveNews(news)
      }
    },

    saveProduct(product: Product) {
      const exists = this.products.some((p) => p.id === product.id)
      this.products = exists
        ? this.products.map((p) => (p.id === product.id ? product : p))
        : [product, ...this.products]
      localDB.saveProducts(this.products)
      syncMutation('/products', exists ? 'PUT' : 'POST', product)
    },

    deleteProduct(id: string) {
      this.products = this.products.filter((p) => p.id !== id)
      localDB.saveProducts(this.products)
      syncMutation(`/products?id=${encodeURIComponent(id)}`, 'DELETE')
    },

    saveNews(item: NewsItem) {
      const exists = this.news.some((n) => n.id === item.id)
      this.news = exists
        ? this.news.map((n) => (n.id === item.id ? item : n))
        : [item, ...this.news]
      localDB.saveNews(this.news)
      syncMutation('/news', exists ? 'PUT' : 'POST', item)
    },

    deleteNews(id: string) {
      this.news = this.news.filter((n) => n.id !== id)
      localDB.saveNews(this.news)
      syncMutation(`/news?id=${encodeURIComponent(id)}`, 'DELETE')
    },

    async loadStats() {
      this.loadingStats = true
      try {
        this.stats = await pullStats(this.products, this.news)
      } finally {
        this.loadingStats = false
      }
    },

    async loadCan() {
      this.loadingCan = true
      try {
        this.canRealtime = await pullCanRealtime(24)
      } finally {
        this.loadingCan = false
      }
    },

    resetLocalData() {
      localDB.reset()
      this.products = localDB.products()
      this.news = localDB.news()
      this.stats = null
    },
  },
})
