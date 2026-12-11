<template>
  <div class="dashboard" v-loading="store.loadingStats">
    <div class="page-head">
      <div>
        <h1>数据看板</h1>
        <p>官网访问趋势、产品结构与内容运营数据概览</p>
      </div>
      <el-button plain :icon="Refresh" @click="store.loadStats()">刷新数据</el-button>
    </div>

    <template v-if="store.stats">
      <div class="kpi-grid">
        <div v-for="k in kpis" :key="k.label" class="kpi-card card">
          <div class="kpi-icon" :style="{ background: k.bg }">{{ k.icon }}</div>
          <div class="kpi-info">
            <span>{{ k.label }}</span>
            <strong>{{ k.value }}</strong>
            <em :class="k.trend.startsWith('+') ? 'up' : 'flat'">{{ k.trend }} 较上周</em>
          </div>
        </div>
      </div>

      <div class="chart-row">
        <div class="card chart-card">
          <div class="card-head">
            <div><h3>官网访问趋势</h3><p>近 7 天浏览量与访客数</p></div>
            <el-tag size="small" type="success">实时</el-tag>
          </div>
          <EChart :option="trendOption" height="300px" />
        </div>
        <div class="card chart-card">
          <div class="card-head">
            <div><h3>产品分类占比</h3><p>在售产品结构分布</p></div>
          </div>
          <EChart :option="categoryOption" height="300px" />
        </div>
      </div>

      <div class="chart-row bottom">
        <div class="card chart-card">
          <div class="card-head"><div><h3>热门产品</h3><p>按浏览量排序 Top 5</p></div></div>
          <EChart :option="topOption" height="290px" />
        </div>
        <div class="card chart-card">
          <div class="card-head"><div><h3>最近资讯</h3><p>最新发布内容</p></div>
            <router-link to="/admin/news" class="more-link">管理 <el-icon><ArrowRight /></el-icon></router-link>
          </div>
          <div class="news-list">
            <div v-for="n in store.stats.recentNews" :key="n.id" class="news-row">
              <span class="news-dot"></span>
              <div class="news-text">
                <strong>{{ n.title }}</strong>
                <span>{{ n.createdAt }} · {{ n.views }} 阅读</span>
              </div>
              <el-tag size="small" :type="tagType(n.category)">{{ newsLabel(n.category) }}</el-tag>
            </div>
          </div>
        </div>
      </div>

      <div class="hint card">
        <el-icon><InfoFilled /></el-icon>
        数据来源：本地部署时为前端聚合统计与 localStorage；部署到 Vercel 后自动请求 <code>/api/stats</code> 服务端接口。
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { Refresh } from '@element-plus/icons-vue'
import type { EChartsOption } from 'echarts'
import EChart from '@/components/EChart.vue'
import { usePortalStore } from '@/stores'
import { NEWS_LABEL } from '@/types'

const store = usePortalStore()
onMounted(() => { if (!store.stats) void store.loadStats() })

const kpis = computed(() => {
  const k = store.stats?.kpi
  return [
    { label: '产品总数', value: k?.products ?? 0, icon: '📦', bg: '#e8f1ff', trend: '+2' },
    { label: '在售产品', value: k?.onlineProducts ?? 0, icon: '✅', bg: '#e6f8f1', trend: '+1' },
    { label: '资讯文章', value: k?.news ?? 0, icon: '📰', bg: '#f3ecff', trend: '+3' },
    { label: '累计浏览量', value: (k?.totalViews ?? 0).toLocaleString(), icon: '👀', bg: '#fff2e5', trend: '+12.6%' },
  ]
})

const trendOption = computed<EChartsOption>(() => {
  const rows = store.stats?.visitTrend ?? []
  return {
    tooltip: { trigger: 'axis', backgroundColor: '#0b1f3a', borderWidth: 0, textStyle: { color: '#fff' } },
    legend: { data: ['浏览量', '访客数'], bottom: 0, textStyle: { color: '#6b7a90' } },
    grid: { left: 8, right: 16, top: 24, bottom: 44, containLabel: true },
    xAxis: { type: 'category', data: rows.map((r) => r.date), axisLine: { lineStyle: { color: '#dce3ed' } }, axisLabel: { color: '#8b98ab' } },
    yAxis: { type: 'value', splitLine: { lineStyle: { color: '#eef2f7' } }, axisLabel: { color: '#8b98ab' } },
    series: [
      {
        name: '浏览量', type: 'line', smooth: true, symbolSize: 7,
        data: rows.map((r) => r.views),
        lineStyle: { width: 3, color: '#1d6fe0' },
        itemStyle: { color: '#1d6fe0' },
        areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: 'rgba(29,111,224,.28)' }, { offset: 1, color: 'rgba(29,111,224,.02)' }] } },
      },
      {
        name: '访客数', type: 'line', smooth: true, symbolSize: 7,
        data: rows.map((r) => r.visitors),
        lineStyle: { width: 3, color: '#19b3a6' },
        itemStyle: { color: '#19b3a6' },
      },
    ],
  }
})

const categoryOption = computed<EChartsOption>(() => ({
  tooltip: { trigger: 'item', backgroundColor: '#0b1f3a', borderWidth: 0, textStyle: { color: '#fff' } },
  legend: { bottom: 0, textStyle: { color: '#6b7a90' } },
  color: ['#1d6fe0', '#19b3a6', '#ff8a3d'],
  series: [
    {
      type: 'pie', radius: ['42%', '68%'], center: ['50%', '44%'],
      avoidLabelOverlap: true,
      itemStyle: { borderColor: '#fff', borderWidth: 3, borderRadius: 6 },
      label: { formatter: '{b}\n{c} 款', color: '#4a5b73', fontSize: 12 },
      data: store.stats?.categoryStats ?? [],
    },
  ],
}))

const topOption = computed<EChartsOption>(() => {
  const rows = [...(store.stats?.topProducts ?? [])].reverse()
  return {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, backgroundColor: '#0b1f3a', borderWidth: 0, textStyle: { color: '#fff' } },
    grid: { left: 8, right: 30, top: 12, bottom: 12, containLabel: true },
    xAxis: { type: 'value', splitLine: { lineStyle: { color: '#eef2f7' } }, axisLabel: { color: '#8b98ab' } },
    yAxis: { type: 'category', data: rows.map((r) => r.name), axisLine: { lineStyle: { color: '#dce3ed' } }, axisLabel: { color: '#6b7a90' } },
    series: [
      {
        type: 'bar', data: rows.map((r) => r.views), barWidth: 16,
        itemStyle: { borderRadius: [0, 8, 8, 0], color: { type: 'linear', x: 0, y: 0, x2: 1, y2: 0, colorStops: [{ offset: 0, color: '#4a95ff' }, { offset: 1, color: '#1d6fe0' }] } },
      },
    ],
  }
})

const newsLabel = (key: string) => NEWS_LABEL[key] || '资讯'
const tagType = (key: string) => (key === 'company' ? 'primary' : key === 'tech' ? 'success' : 'warning')
</script>

<style scoped>
.page-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 22px; }
.page-head h1 { font-size: 24px; margin: 0 0 4px; }
.page-head p { color: var(--muted); margin: 0; font-size: 13px; }
.kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 18px; margin-bottom: 20px; }
.kpi-card { padding: 20px; display: flex; gap: 16px; align-items: center; }
.kpi-icon { width: 50px; height: 50px; border-radius: 12px; display: grid; place-items: center; font-size: 24px; flex-shrink: 0; }
.kpi-info { display: flex; flex-direction: column; }
.kpi-info span { font-size: 13px; color: var(--muted); }
.kpi-info strong { font-size: 28px; line-height: 1.3; }
.kpi-info em { font-size: 11px; font-style: normal; color: #8b98ab; }
.kpi-info em.up { color: #12a579; }
.chart-row { display: grid; grid-template-columns: 1.5fr 1fr; gap: 20px; margin-bottom: 20px; }
.chart-card { padding: 20px; }
.card-head { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px; }
.card-head h3 { margin: 0; font-size: 16px; }
.card-head p { margin: 4px 0 0; font-size: 12px; color: var(--muted); }
.more-link { color: var(--blue); font-size: 12px; display: inline-flex; align-items: center; gap: 4px; }
.news-list { padding-top: 6px; }
.news-row { display: flex; align-items: center; gap: 12px; padding: 11px 0; border-bottom: 1px dashed var(--border); }
.news-row:last-child { border-bottom: 0; }
.news-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--blue); flex-shrink: 0; }
.news-text { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.news-text strong { font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.news-text span { font-size: 11px; color: #96a4b7; }
.hint { padding: 14px 18px; font-size: 12px; color: var(--muted); display: flex; align-items: center; gap: 8px; }
.hint .el-icon { color: var(--blue); }
.hint code { background: var(--bg); padding: 2px 6px; border-radius: 4px; }

@media (max-width: 1100px) { .kpi-grid { grid-template-columns: repeat(2, 1fr); } .chart-row { grid-template-columns: 1fr; } }
@media (max-width: 560px) { .kpi-grid { grid-template-columns: 1fr; } }
</style>
