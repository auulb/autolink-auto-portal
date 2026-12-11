<template>
  <div class="page">
    <div class="page-banner">
      <div class="container">
        <span class="eyebrow">News & Insights</span>
        <h1>资讯中心</h1>
        <p>公司动态、行业趋势与技术实践，持续更新。</p>
      </div>
    </div>

    <div class="container section">
      <div class="tabs">
        <button v-for="tab in tabs" :key="tab.key" :class="{ active: active === tab.key }" @click="active = tab.key">
          {{ tab.label }}
        </button>
      </div>

      <div class="news-list">
        <router-link v-for="item in filtered" :key="item.id" :to="`/news/${item.id}`" class="news-item card">
          <div class="item-cover" :style="{ background: `linear-gradient(135deg, ${item.color}, #0b1f3a)` }">
            <el-icon><Document /></el-icon>
          </div>
          <div class="item-body">
            <div class="item-top">
              <span class="cat">{{ newsLabel(item.category) }}</span>
              <span class="date">{{ item.createdAt }}</span>
            </div>
            <h3>{{ item.title }}</h3>
            <p>{{ item.summary }}</p>
            <div class="item-foot">
              <span><el-icon><View /></el-icon> {{ item.views }} 阅读</span>
              <span class="read">阅读全文 <el-icon><ArrowRight /></el-icon></span>
            </div>
          </div>
        </router-link>
      </div>

      <el-empty v-if="!filtered.length" description="该分类暂无资讯" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { usePortalStore } from '@/stores'
import { NEWS_LABEL } from '@/types'

const store = usePortalStore()
const active = ref('all')
const tabs = [
  { key: 'all', label: '全部资讯' },
  { key: 'company', label: '公司新闻' },
  { key: 'industry', label: '行业动态' },
  { key: 'tech', label: '技术文章' },
]

const filtered = computed(() =>
  store.sortedNews.filter((n) => active.value === 'all' || n.category === active.value),
)
const newsLabel = (key: string) => NEWS_LABEL[key] || '资讯'
</script>

<style scoped>
.page-banner { background: linear-gradient(120deg, #0b1f3a, #1a4f86); color: #fff; padding: 56px 0 60px; }
.page-banner h1 { font-size: 38px; margin: 12px 0 8px; }
.page-banner p { margin: 0; color: rgba(255,255,255,.7); }
.tabs { display: flex; gap: 8px; margin-bottom: 28px; flex-wrap: wrap; }
.tabs button { border: 1px solid var(--border); background: #fff; color: var(--muted); padding: 9px 18px; border-radius: 8px; font-size: 14px; }
.tabs button.active { background: var(--blue); border-color: var(--blue); color: #fff; font-weight: 600; }
.news-list { display: flex; flex-direction: column; gap: 18px; }
.news-item { display: flex; overflow: hidden; transition: transform .25s, box-shadow .25s; }
.news-item:hover { transform: translateY(-3px); box-shadow: var(--shadow-lg); }
.item-cover { width: 220px; min-height: 170px; flex-shrink: 0; display: grid; place-items: center; color: rgba(255,255,255,.85); font-size: 42px; }
.item-body { padding: 22px 26px; flex: 1; }
.item-top { display: flex; justify-content: space-between; align-items: center; }
.cat { color: var(--blue); font-size: 12px; font-weight: 700; }
.date { color: #96a4b7; font-size: 12px; }
.item-body h3 { font-size: 19px; margin: 10px 0; }
.item-body p { color: var(--muted); font-size: 14px; line-height: 1.7; margin: 0 0 16px; }
.item-foot { display: flex; justify-content: space-between; font-size: 12px; color: #96a4b7; }
.item-foot span { display: inline-flex; align-items: center; gap: 5px; }
.item-foot .read { color: var(--blue); font-weight: 600; }

@media (max-width: 640px) {
  .news-item { flex-direction: column; }
  .item-cover { width: 100%; min-height: 110px; }
  .item-body { padding: 18px; }
}
</style>
