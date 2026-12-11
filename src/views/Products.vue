<template>
  <div class="page">
    <div class="page-banner">
      <div class="container">
        <span class="eyebrow">Products</span>
        <h1>产品中心</h1>
        <p>从拖挂系统到车身电控，提供车规级可靠产品与系统化解决方案。</p>
      </div>
    </div>

    <div class="container section">
      <div class="toolbar">
        <div class="tabs">
          <button
            v-for="tab in tabs"
            :key="tab.key"
            :class="{ active: activeCategory === tab.key }"
            @click="setCategory(tab.key)"
          >
            {{ tab.label }}
          </button>
        </div>
        <el-input
          v-model="keyword"
          placeholder="搜索产品名称 / 型号"
          clearable
          style="width: 260px"
        >
          <template #prefix><el-icon><Search /></el-icon></template>
        </el-input>
      </div>

      <div class="result-count">共 <strong>{{ filtered.length }}</strong> 款产品</div>

      <div v-if="filtered.length" class="product-grid">
        <ProductCard v-for="p in filtered" :key="p.id" :product="p" />
      </div>
      <el-empty v-else description="没有找到匹配的产品，换个关键词试试" />

      <div class="tip card">
        <el-icon><InfoFilled /></el-icon>
        <span>
          后台可维护产品数据（<router-link to="/admin/products">产品管理</router-link>），
          修改后官网实时同步；数据默认保存在浏览器本地，也可接入免费云数据库。
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePortalStore } from '@/stores'
import ProductCard from '@/components/ProductCard.vue'

const store = usePortalStore()
const route = useRoute()
const router = useRouter()

const tabs = [
  { key: 'all', label: '全部产品' },
  { key: 'hitch', label: '电动拖车钩' },
  { key: 'harness', label: '汽车线束' },
  { key: 'controller', label: '电控产品' },
]

const activeCategory = ref((route.query.category as string) || 'all')
const keyword = ref('')

watch(
  () => route.query.category,
  (value) => { activeCategory.value = (value as string) || 'all' },
)

function setCategory(key: string) {
  activeCategory.value = key
  void router.replace({ query: key === 'all' ? {} : { category: key } })
}

const filtered = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  return store.onlineProducts.filter((p) => {
    const matchCategory = activeCategory.value === 'all' || p.category === activeCategory.value
    const matchKeyword =
      !kw ||
      [p.name, p.model, p.subtitle, p.description].some((v) => v.toLowerCase().includes(kw))
    return matchCategory && matchKeyword
  })
})
</script>

<style scoped>
.page-banner {
  background: linear-gradient(120deg, #0b1f3a, #1a4f86);
  color: #fff; padding: 56px 0 60px;
}
.page-banner h1 { font-size: 38px; margin: 12px 0 8px; }
.page-banner p { margin: 0; color: rgba(255,255,255,.7); }
.toolbar { display: flex; align-items: center; justify-content: space-between; gap: 20px; flex-wrap: wrap; }
.tabs { display: flex; gap: 8px; flex-wrap: wrap; }
.tabs button {
  border: 1px solid var(--border); background: #fff; color: var(--muted);
  padding: 9px 18px; border-radius: 8px; font-size: 14px; transition: all .2s;
}
.tabs button:hover { border-color: var(--blue); color: var(--blue); }
.tabs button.active { background: var(--blue); border-color: var(--blue); color: #fff; font-weight: 600; }
.result-count { color: var(--muted); font-size: 13px; margin: 24px 0 18px; }
.result-count strong { color: var(--text); }
.product-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
.tip {
  margin-top: 32px; padding: 16px 20px; display: flex; align-items: center; gap: 10px;
  font-size: 13px; color: var(--muted); background: #f8fbff;
}
.tip .el-icon { color: var(--blue); font-size: 17px; flex-shrink: 0; }
.tip a { color: var(--blue); font-weight: 600; }

@media (max-width: 980px) { .product-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 640px) { .product-grid { grid-template-columns: 1fr; } .toolbar { align-items: stretch; } }
</style>
