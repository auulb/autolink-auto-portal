<template>
  <router-link :to="`/products/${product.id}`" class="product-card card">
    <div class="card-cover" :style="{ background: `linear-gradient(135deg, ${product.color}, ${shade(product.color)})` }">
      <span class="cover-icon">{{ product.icon }}</span>
      <span class="cover-cat">{{ categoryLabel }}</span>
      <span class="cover-model">{{ product.model }}</span>
    </div>
    <div class="card-body">
      <h3>{{ product.name }}</h3>
      <p class="subtitle">{{ product.subtitle }}</p>
      <p class="desc">{{ product.description }}</p>
      <div class="tags">
        <span v-for="feature in product.features.slice(0, 3)" :key="feature">{{ feature }}</span>
      </div>
      <div class="card-foot">
        <span class="views"><el-icon><View /></el-icon> {{ product.views }} 次浏览</span>
        <span class="more">查看详情 <el-icon><ArrowRight /></el-icon></span>
      </div>
    </div>
  </router-link>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Product } from '@/types'
import { CATEGORY_LABEL } from '@/types'

const props = defineProps<{ product: Product }>()
const categoryLabel = computed(() => CATEGORY_LABEL[props.product.category] || '其他')

function shade(hex: string) {
  const c = hex.replace('#', '')
  const num = parseInt(c, 16)
  const r = Math.max(0, (num >> 16) - 45)
  const g = Math.max(0, ((num >> 8) & 0xff) - 45)
  const b = Math.max(0, (num & 0xff) - 45)
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`
}
</script>

<style scoped>
.product-card {
  display: flex; flex-direction: column; overflow: hidden;
  transition: transform .28s ease, box-shadow .28s ease, border-color .28s ease;
}
.product-card:hover { transform: translateY(-6px); box-shadow: var(--shadow-lg); border-color: #c9d9ef; }
.card-cover { height: 168px; position: relative; padding: 20px; color: #fff; overflow: hidden; }
.card-cover::after {
  content: ''; position: absolute; width: 200px; height: 200px; border-radius: 50%;
  right: -60px; top: -80px; background: rgba(255,255,255,.1);
}
.cover-icon { font-size: 52px; filter: drop-shadow(0 8px 12px rgba(0,0,0,.2)); }
.cover-cat {
  position: absolute; top: 18px; right: 18px; z-index: 1;
  font-size: 11px; padding: 4px 10px; border-radius: 20px;
  background: rgba(255,255,255,.2); border: 1px solid rgba(255,255,255,.3);
}
.cover-model {
  position: absolute; bottom: 16px; right: 18px; z-index: 1;
  font-size: 13px; font-weight: 700; letter-spacing: .5px; opacity: .9;
}
.card-body { padding: 20px; flex: 1; display: flex; flex-direction: column; }
.card-body h3 { font-size: 18px; margin: 0 0 6px; }
.subtitle { color: var(--blue); font-size: 13px; font-weight: 600; margin: 0 0 10px; }
.desc {
  color: var(--muted); font-size: 13px; margin: 0 0 14px; line-height: 1.7;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
.tags { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 16px; }
.tags span { font-size: 11px; background: var(--bg); color: #4a5b73; padding: 3px 8px; border-radius: 5px; }
.card-foot {
  margin-top: auto; padding-top: 14px; border-top: 1px solid var(--border);
  display: flex; align-items: center; justify-content: space-between; font-size: 12px;
}
.views { color: var(--muted); display: inline-flex; align-items: center; gap: 4px; }
.more { color: var(--blue); font-weight: 600; display: inline-flex; align-items: center; gap: 4px; }
</style>
