<template>
  <el-container class="admin-shell">
    <el-aside :width="isMobile ? '64px' : '224px'" class="admin-aside">
      <div class="aside-brand">
        <span class="mini-logo">AL</span>
        <strong v-if="!isMobile">AutoLink 管理后台</strong>
      </div>

      <el-menu
        :default-active="route.path"
        :collapse="isMobile"
        router
        class="aside-menu"
        background-color="#0b1f3a"
        text-color="#9fb0c8"
        active-text-color="#ffffff"
      >
        <el-menu-item index="/admin/dashboard">
          <el-icon><DataAnalysis /></el-icon><template #title>数据看板</template>
        </el-menu-item>
        <el-menu-item index="/admin/products">
          <el-icon><Box /></el-icon><template #title>产品管理</template>
        </el-menu-item>
        <el-menu-item index="/admin/news">
          <el-icon><Document /></el-icon><template #title>资讯管理</template>
        </el-menu-item>
        <el-menu-item index="/admin/can">
          <el-icon><Connection /></el-icon><template #title>CAN 总线监控</template>
        </el-menu-item>
      </el-menu>

      <div class="aside-bottom">
        <el-button v-if="!isMobile" text class="reset-btn" @click="resetData">
          <el-icon><RefreshRight /></el-icon> 重置演示数据
        </el-button>
        <router-link to="/" class="back-link" :title="isMobile ? '返回官网' : ''">
          <el-icon><HomeFilled /></el-icon><span v-if="!isMobile">返回官网</span>
        </router-link>
      </div>
    </el-aside>

    <el-container class="admin-content">
      <el-header class="admin-header">
        <div class="crumb">后台管理 <span>/</span> {{ route.meta.title }}</div>
        <div class="header-right">
          <span class="storage-badge" :class="{ online: apiOnline }">
            <el-icon><Connection /></el-icon>
            {{ apiOnline ? 'API 服务已连接' : '本地存储模式' }}
          </span>
          <el-avatar :size="30" style="background: #1d6fe0">管</el-avatar>
          <span class="admin-name">管理员</span>
        </div>
      </el-header>

      <el-main class="admin-main">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { usePortalStore } from '@/stores'

const route = useRoute()
const router = useRouter()
const store = usePortalStore()
const isMobile = ref(false)
const apiOnline = ref(false)

const onResize = () => { isMobile.value = window.innerWidth < 900 }

onMounted(() => {
  onResize()
  window.addEventListener('resize', onResize)
  // 探测后端接口是否可用，仅用于顶栏状态提示
  fetch('/api/stats')
    .then((r) => { apiOnline.value = r.ok })
    .catch(() => {})
})

onUnmounted(() => window.removeEventListener('resize', onResize))

async function resetData() {
  try {
    await ElMessageBox.confirm('将清除本地修改并恢复演示数据，确定继续？', '提示', { type: 'warning' })
    store.resetLocalData()
    ElMessage.success('演示数据已重置')
  } catch {
    /* cancelled */
  }
}
</script>

<style scoped>
.admin-shell { min-height: 100vh; }
.admin-aside {
  background: var(--navy);
  display: flex; flex-direction: column;
  transition: width .25s ease;
  overflow: hidden;
}
.aside-brand {
  height: 64px; display: flex; align-items: center; gap: 10px; padding: 0 18px;
  color: #fff; border-bottom: 1px solid rgba(255,255,255,.08); white-space: nowrap;
}
.aside-brand strong { font-size: 15px; }
.mini-logo {
  width: 32px; height: 32px; flex: none; border-radius: 8px; display: grid; place-items: center;
  background: linear-gradient(135deg, var(--blue-light), var(--cyan)); font-size: 12px; font-weight: 800;
}
.aside-menu { flex: 1; border-right: 0 !important; padding-top: 10px; }
.aside-menu .el-menu-item.is-active { background: rgba(29,111,224,.28) !important; }
.aside-bottom { padding: 14px 12px; border-top: 1px solid rgba(255,255,255,.08); }
.reset-btn { color: #9fb0c8 !important; width: 100%; justify-content: flex-start; font-size: 12px; }
.back-link {
  display: flex; align-items: center; gap: 8px; color: #9fb0c8;
  padding: 10px 8px; font-size: 13px; white-space: nowrap;
}
.back-link:hover { color: #fff; }

.admin-content { background: var(--bg); }
.admin-header {
  height: 64px; background: #fff; border-bottom: 1px solid var(--border);
  display: flex; align-items: center; justify-content: space-between; padding: 0 26px;
}
.crumb { font-size: 14px; color: var(--muted); }
.crumb span { margin: 0 8px; color: #c7d0dd; }
.header-right { display: flex; align-items: center; gap: 14px; }
.admin-name { font-size: 13px; color: var(--text); }
.storage-badge {
  display: inline-flex; align-items: center; gap: 6px; font-size: 12px;
  padding: 5px 10px; border-radius: 20px; background: #fff4e8; color: #b5711d;
}
.storage-badge.online { background: #e7f7f2; color: #0f8a6b; }
.admin-main { padding: 24px 26px 40px; }

@media (max-width: 768px) {
  .admin-header { padding: 0 14px; }
  .admin-name { display: none; }
  .admin-main { padding: 16px 12px 32px; }
}
</style>
