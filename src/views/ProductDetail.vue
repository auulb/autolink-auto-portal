<template>
  <div class="page" v-if="product">
    <div class="container breadcrumb">
      <router-link to="/">首页</router-link><span>/</span>
      <router-link to="/products">产品中心</router-link><span>/</span>
      <span>{{ product.model }}</span>
    </div>

    <div class="container detail-grid section">
      <div class="detail-left">
        <div class="cover" :style="{ background: `linear-gradient(135deg, ${product.color}, #0b1f3a)` }">
          <span class="cover-icon">{{ product.icon }}</span>
          <span class="cover-model">{{ product.model }}</span>
        </div>
        <div class="thumbs">
          <div class="thumb active" :style="{ background: product.color }">{{ product.icon }}</div>
          <div class="thumb" :style="{ background: '#122c4f' }">⚙️</div>
          <div class="thumb" :style="{ background: '#1d5696' }">🔧</div>
          <div class="thumb" :style="{ background: '#0f8a6b' }">📐</div>
        </div>
        <div class="spec-card card">
          <h3>技术参数</h3>
          <div class="spec-row" v-for="spec in product.specs" :key="spec.label">
            <span>{{ spec.label }}</span><strong>{{ spec.value }}</strong>
          </div>
        </div>
      </div>

      <div class="detail-right">
        <span class="category">{{ categoryLabel }}</span>
        <h1>{{ product.name }}</h1>
        <p class="model">型号 {{ product.model }}</p>
        <p class="subtitle">{{ product.subtitle }}</p>
        <p class="description">{{ product.description }}</p>

        <div class="block">
          <h3>产品特性</h3>
          <div class="feature-list">
            <div v-for="f in product.features" :key="f"><el-icon><Select /></el-icon>{{ f }}</div>
          </div>
        </div>

        <div class="block">
          <h3>应用场景</h3>
          <div class="app-tags">
            <span v-for="a in product.applications" :key="a">{{ a }}</span>
          </div>
        </div>

        <div class="action-row">
          <a href="mailto:business@autolink.demo?subject=产品咨询" class="btn btn-primary">
            产品咨询 <el-icon><ArrowRight /></el-icon>
          </a>
          <router-link to="/products" class="btn btn-outline">返回列表</router-link>
        </div>

        <div class="meta">更新时间：{{ product.createdAt }} · {{ product.views }} 次浏览</div>
      </div>
    </div>

    <div class="section section-tint">
      <div class="container">
        <h2 class="section-title related-title">相关产品</h2>
        <div class="product-grid">
          <ProductCard
            v-for="p in related"
            :key="p.id"
            :product="p"
          />
        </div>
      </div>
    </div>
  </div>

  <div v-else class="container section">
    <el-empty description="产品不存在或已被删除">
      <router-link to="/products" class="btn btn-primary">返回产品中心</router-link>
    </el-empty>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { usePortalStore } from '@/stores'
import ProductCard from '@/components/ProductCard.vue'
import { CATEGORY_LABEL } from '@/types'

const store = usePortalStore()
const route = useRoute()

const product = computed(() => store.productById(route.params.id as string))
const categoryLabel = computed(() => (product.value ? CATEGORY_LABEL[product.value.category] : ''))
const related = computed(() =>
  store.onlineProducts.filter((p) => p.id !== route.params.id).slice(0, 3),
)
</script>

<style scoped>
.breadcrumb { font-size: 13px; color: var(--muted); padding-top: 28px; }
.breadcrumb a:hover { color: var(--blue); }
.breadcrumb span { margin: 0 8px; }
.detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 56px; }
.cover {
  height: 380px; border-radius: 18px; display: flex; flex-direction: column;
  align-items: center; justify-content: center; color: #fff; position: relative; overflow: hidden;
}
.cover::before {
  content: ''; position: absolute; width: 300px; height: 300px; border-radius: 50%;
  border: 1px solid rgba(255,255,255,.18);
}
.cover::after { content: ''; position: absolute; width: 420px; height: 420px; border-radius: 50%; border: 1px dashed rgba(255,255,255,.12); }
.cover-icon { font-size: 96px; z-index: 1; filter: drop-shadow(0 16px 24px rgba(0,0,0,.25)); }
.cover-model { position: absolute; bottom: 24px; right: 28px; font-size: 15px; font-weight: 700; letter-spacing: 1px; }
.thumbs { display: flex; gap: 10px; margin: 14px 0 24px; }
.thumb {
  width: 66px; height: 58px; border-radius: 9px; display: grid; place-items: center;
  font-size: 24px; color: #fff; cursor: pointer; opacity: .6; border: 2px solid transparent;
}
.thumb.active, .thumb:hover { opacity: 1; border-color: var(--blue); }
.spec-card { padding: 24px; }
.spec-card h3 { font-size: 17px; margin: 0 0 16px; }
.spec-row {
  display: flex; justify-content: space-between; gap: 16px; padding: 11px 0;
  border-bottom: 1px dashed var(--border); font-size: 13px;
}
.spec-row:last-child { border-bottom: 0; }
.spec-row span { color: var(--muted); }
.spec-row strong { font-weight: 600; text-align: right; }

.detail-right .category { color: var(--blue); font-size: 12px; font-weight: 700; }
.detail-right h1 { font-size: 36px; line-height: 1.3; margin: 12px 0 6px; }
.detail-right .model { color: var(--muted); font-size: 13px; margin: 0 0 20px; }
.detail-right .subtitle { color: var(--cyan); font-weight: 600; font-size: 15px; }
.detail-right .description { color: var(--muted); line-height: 1.9; font-size: 14px; }
.block { margin-top: 30px; }
.block h3 { font-size: 17px; margin: 0 0 14px; }
.feature-list { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.feature-list div { display: flex; align-items: center; gap: 8px; font-size: 14px; }
.feature-list .el-icon { color: var(--cyan); }
.app-tags { display: flex; gap: 8px; flex-wrap: wrap; }
.app-tags span { background: var(--bg); border: 1px solid var(--border); padding: 6px 14px; border-radius: 20px; font-size: 13px; }
.action-row { display: flex; gap: 12px; margin-top: 34px; flex-wrap: wrap; }
.meta { margin-top: 18px; font-size: 12px; color: #96a4b7; }
.related-title { font-size: 26px; margin-bottom: 28px; }
.product-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }

@media (max-width: 980px) {
  .detail-grid { grid-template-columns: 1fr; gap: 36px; }
  .cover { height: 300px; }
  .product-grid { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 640px) {
  .feature-list { grid-template-columns: 1fr; }
  .product-grid { grid-template-columns: 1fr; }
  .detail-right h1 { font-size: 28px; }
}
</style>
