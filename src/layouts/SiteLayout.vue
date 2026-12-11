<template>
  <div class="site-shell">
    <header class="site-header" :class="{ scrolled }">
      <div class="container header-inner">
        <router-link to="/" class="brand" @click="menuOpen = false">
          <span class="brand-mark">AL</span>
          <span class="brand-text">
            <strong>AutoLink</strong>
            <small>汽车电控产品中心</small>
          </span>
        </router-link>

        <nav class="nav" :class="{ open: menuOpen }">
          <router-link to="/" @click="menuOpen = false">首页</router-link>
          <router-link to="/products" @click="menuOpen = false">产品中心</router-link>
          <router-link to="/news" @click="menuOpen = false">资讯中心</router-link>
          <a href="/#about" @click="menuOpen = false">关于我们</a>
          <router-link to="/admin" class="nav-admin" @click="menuOpen = false">
            管理后台 <el-icon><ArrowRight /></el-icon>
          </router-link>
        </nav>

        <button class="menu-toggle" aria-label="菜单" @click="menuOpen = !menuOpen">
          <el-icon><Menu /></el-icon>
        </button>
      </div>
    </header>

    <main class="site-main">
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>

    <footer class="site-footer">
      <div class="container footer-grid">
        <div class="footer-brand">
          <div class="brand">
            <span class="brand-mark">AL</span>
            <span class="brand-text"><strong>AutoLink</strong></span>
          </div>
          <p>专注电动拖车钩、汽车线束与车身电控产品的研发与制造，为整车厂与售后市场提供可靠解决方案。</p>
          <div class="footer-tags">
            <span>IATF 16949</span><span>ISO 14001</span><span>CAN FD</span>
          </div>
        </div>
        <div>
          <h4>产品中心</h4>
          <router-link to="/products?category=hitch">电动拖车钩</router-link>
          <router-link to="/products?category=harness">汽车线束</router-link>
          <router-link to="/products?category=controller">电控产品</router-link>
        </div>
        <div>
          <h4>快速入口</h4>
          <router-link to="/">企业首页</router-link>
          <router-link to="/news">新闻资讯</router-link>
          <router-link to="/admin">数据看板</router-link>
          <router-link to="/admin/can">CAN 监控</router-link>
        </div>
        <div>
          <h4>联系我们</h4>
          <p>浙江 · 金华</p>
          <p>商务咨询：business@autolink.demo</p>
          <p>技术支持：support@autolink.demo</p>
        </div>
      </div>
      <div class="container footer-bottom">
        <span>© 2026 AutoLink 汽车电控产品中心 · 全栈实战演示项目</span>
        <span>本站数据为演示用途，非真实商业信息</span>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

const scrolled = ref(false)
const menuOpen = ref(false)
const onScroll = () => { scrolled.value = window.scrollY > 24 }

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})
onUnmounted(() => window.removeEventListener('scroll', onScroll))
</script>

<style scoped>
.site-shell { min-height: 100vh; display: flex; flex-direction: column; }
.site-header {
  position: sticky; top: 0; z-index: 50; height: 72px;
  background: rgba(11, 31, 58, 0.92); backdrop-filter: blur(14px);
  border-bottom: 1px solid rgba(255,255,255,0.08);
  transition: box-shadow .25s ease, background .25s ease;
}
.site-header.scrolled { background: rgba(11, 31, 58, 0.98); box-shadow: 0 8px 30px rgba(0,0,0,.18); }
.header-inner { height: 100%; display: flex; align-items: center; justify-content: space-between; }
.brand { display: inline-flex; align-items: center; gap: 10px; color: #fff; }
.brand-mark {
  width: 38px; height: 38px; border-radius: 10px; display: grid; place-items: center;
  background: linear-gradient(135deg, var(--blue-light), var(--cyan));
  font-weight: 800; font-size: 15px; letter-spacing: -1px;
}
.brand-text { display: flex; flex-direction: column; line-height: 1.1; }
.brand-text strong { font-size: 18px; letter-spacing: .3px; }
.brand-text small { font-size: 10px; color: rgba(255,255,255,.6); margin-top: 3px; letter-spacing: .5px; }

.nav { display: flex; align-items: center; gap: 30px; }
.nav a { color: rgba(255,255,255,.82); font-size: 14px; font-weight: 500; transition: color .2s; }
.nav a:hover, .nav a.router-link-exact-active { color: #fff; }
.nav .nav-admin {
  display: inline-flex; align-items: center; gap: 6px;
  border: 1px solid rgba(255,255,255,.3); padding: 8px 14px; border-radius: 8px;
}
.nav .nav-admin:hover { background: rgba(255,255,255,.12); }
.menu-toggle { display: none; background: none; border: 0; color: #fff; font-size: 22px; }
.site-main { flex: 1; }

.site-footer { background: var(--navy); color: rgba(255,255,255,.7); padding: 64px 0 0; }
.footer-grid { display: grid; grid-template-columns: 2fr 1fr 1fr 1.3fr; gap: 40px; padding-bottom: 48px; }
.footer-brand p { margin: 18px 0; font-size: 14px; line-height: 1.8; }
.footer-tags { display: flex; gap: 8px; flex-wrap: wrap; }
.footer-tags span { font-size: 11px; border: 1px solid rgba(255,255,255,.2); padding: 3px 9px; border-radius: 20px; }
.site-footer h4 { color: #fff; font-size: 15px; margin: 0 0 18px; }
.site-footer h4 + a, .site-footer h4 + p { display: block; }
.footer-grid > div:not(.footer-brand) a, .footer-grid > div:not(.footer-brand) p { font-size: 13px; margin: 0 0 11px; transition: color .2s; }
.footer-grid > div:not(.footer-brand) a:hover { color: #fff; }
.footer-bottom {
  border-top: 1px solid rgba(255,255,255,.1); padding: 20px 0;
  display: flex; justify-content: space-between; font-size: 12px; color: rgba(255,255,255,.45);
}

@media (max-width: 900px) {
  .footer-grid { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 768px) {
  .menu-toggle { display: block; }
  .nav {
    display: none; position: absolute; top: 72px; left: 0; right: 0;
    flex-direction: column; align-items: stretch; gap: 0; padding: 12px 24px 20px;
    background: var(--navy-2); border-bottom: 1px solid rgba(255,255,255,.1);
  }
  .nav.open { display: flex; }
  .nav a { padding: 12px 0; border-bottom: 1px solid rgba(255,255,255,.08); }
  .nav .nav-admin { margin-top: 12px; justify-content: center; }
  .footer-grid { grid-template-columns: 1fr; gap: 28px; }
  .footer-bottom { flex-direction: column; gap: 8px; }
}
</style>
