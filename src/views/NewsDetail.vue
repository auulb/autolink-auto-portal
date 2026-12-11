<template>
  <div class="page" v-if="item">
    <div class="container breadcrumb">
      <router-link to="/">首页</router-link><span>/</span>
      <router-link to="/news">资讯中心</router-link><span>/</span>
      <span>正文</span>
    </div>

    <article class="container-narrow article">
      <span class="cat">{{ newsLabel(item.category) }}</span>
      <h1>{{ item.title }}</h1>
      <div class="article-meta">
        <span>AutoLink 编辑部</span><span>{{ item.createdAt }}</span><span>{{ item.views }} 阅读</span>
      </div>
      <div class="article-cover" :style="{ background: `linear-gradient(135deg, ${item.color}, #0b1f3a)` }">
        <el-icon><Document /></el-icon>
      </div>
      <p class="lead">{{ item.summary }}</p>
      <div class="content">
        <p>{{ item.content }}</p>
        <p>
          作为专注于汽车电子与线束领域的企业，我们持续在 CAN 总线通信、车规级可靠性设计与智能制造环节投入研发资源，
          致力于为客户提供更稳定、更易集成的产品与解决方案。
        </p>
        <p>如需了解产品详情或获取技术支持，欢迎通过官网留言或致电商务咨询热线，我们将第一时间为您服务。</p>
      </div>
      <div class="article-foot">
        <router-link to="/news" class="btn btn-outline">返回资讯列表</router-link>
        <a href="mailto:business@autolink.demo" class="btn btn-primary">联系我们</a>
      </div>
    </article>

    <div class="section section-tint">
      <div class="container-narrow">
        <h2 class="section-title related-title">相关资讯</h2>
        <div class="related-list">
          <router-link v-for="n in related" :key="n.id" :to="`/news/${n.id}`" class="related-item card">
            <span class="dot" :style="{ background: n.color }"></span>
            <div>
              <h3>{{ n.title }}</h3>
              <p>{{ n.createdAt }} · {{ n.views }} 阅读</p>
            </div>
            <el-icon><ArrowRight /></el-icon>
          </router-link>
        </div>
      </div>
    </div>
  </div>

  <div v-else class="container section">
    <el-empty description="资讯不存在或已被删除">
      <router-link to="/news" class="btn btn-primary">返回资讯中心</router-link>
    </el-empty>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { usePortalStore } from '@/stores'
import { NEWS_LABEL } from '@/types'

const store = usePortalStore()
const route = useRoute()
const item = computed(() => store.newsById(route.params.id as string))
const related = computed(() =>
  store.sortedNews.filter((n) => n.id !== route.params.id).slice(0, 4),
)
const newsLabel = (key: string) => NEWS_LABEL[key] || '资讯'
</script>

<style scoped>
.breadcrumb { font-size: 13px; color: var(--muted); padding-top: 28px; }
.breadcrumb a:hover { color: var(--blue); }
.breadcrumb span { margin: 0 8px; }
.article { padding-top: 44px; }
.cat { color: var(--blue); font-size: 13px; font-weight: 700; }
.article h1 { font-size: clamp(28px, 4vw, 40px); line-height: 1.35; margin: 14px 0 16px; }
.article-meta { display: flex; gap: 20px; color: #96a4b7; font-size: 13px; margin-bottom: 28px; }
.article-cover { height: 260px; border-radius: 16px; display: grid; place-items: center; color: rgba(255,255,255,.8); font-size: 64px; }
.lead { font-size: 17px; font-weight: 600; line-height: 1.8; margin: 30px 0 18px; }
.content p { color: #4a5b73; line-height: 2; font-size: 15px; margin: 0 0 18px; }
.article-foot { display: flex; gap: 12px; margin: 36px 0 0; padding-top: 26px; border-top: 1px solid var(--border); }
.related-title { font-size: 24px; margin-bottom: 24px; }
.related-list { display: flex; flex-direction: column; gap: 12px; }
.related-item { display: flex; align-items: center; gap: 14px; padding: 16px 20px; transition: transform .2s, box-shadow .2s; }
.related-item:hover { transform: translateX(4px); box-shadow: var(--shadow); }
.related-item .dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
.related-item div { flex: 1; }
.related-item h3 { font-size: 15px; margin: 0 0 4px; }
.related-item p { font-size: 12px; color: var(--muted); margin: 0; }
.related-item .el-icon { color: var(--blue); }
</style>
