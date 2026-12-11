import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('@/layouts/SiteLayout.vue'),
    children: [
      { path: '', name: 'home', component: () => import('@/views/Home.vue'), meta: { title: '首页' } },
      { path: 'products', name: 'products', component: () => import('@/views/Products.vue'), meta: { title: '产品中心' } },
      { path: 'products/:id', name: 'product-detail', component: () => import('@/views/ProductDetail.vue'), meta: { title: '产品详情' } },
      { path: 'news', name: 'news', component: () => import('@/views/News.vue'), meta: { title: '资讯中心' } },
      { path: 'news/:id', name: 'news-detail', component: () => import('@/views/NewsDetail.vue'), meta: { title: '资讯详情' } },
    ],
  },
  {
    path: '/admin',
    component: () => import('@/layouts/AdminLayout.vue'),
    redirect: '/admin/dashboard',
    children: [
      { path: 'dashboard', name: 'admin-dashboard', component: () => import('@/views/admin/Dashboard.vue'), meta: { title: '数据看板' } },
      { path: 'products', name: 'admin-products', component: () => import('@/views/admin/ProductManage.vue'), meta: { title: '产品管理' } },
      { path: 'news', name: 'admin-news', component: () => import('@/views/admin/NewsManage.vue'), meta: { title: '资讯管理' } },
      { path: 'can', name: 'admin-can', component: () => import('@/views/admin/CanMonitor.vue'), meta: { title: 'CAN 总线监控' } },
    ],
  },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, _from, savedPosition) {
    if (to.hash) return { el: to.hash, behavior: 'smooth' as const }
    return savedPosition ?? { top: 0 }
  },
})

router.afterEach((to) => {
  document.title = `${(to.meta.title as string) || '首页'} · AutoLink 汽车电控产品中心`
})

export default router
