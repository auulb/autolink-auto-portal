<template>
  <div class="home">
    <!-- Hero -->
    <section class="hero">
      <div class="hero-grid"></div>
      <div class="container hero-inner">
        <div class="hero-copy">
          <span class="hero-badge"><el-icon><Cpu /></el-icon> 汽车电控 · 线束 · 电动拖车钩</span>
          <h1>让每一次连接<br /><span class="gradient-text">都更可靠</span></h1>
          <p class="hero-lead">
            聚焦电动拖车钩、汽车线束与车身域控制器的研发与制造，以 CAN 总线通信与车规级可靠性设计，为整车厂与售后市场提供稳定可靠的系统级解决方案。
          </p>
          <div class="hero-actions">
            <router-link to="/products" class="btn btn-primary">探索产品中心 <el-icon><ArrowRight /></el-icon></router-link>
            <router-link to="/admin/can" class="btn btn-ghost">
              <el-icon><Monitor /></el-icon> 查看 CAN 实时监控
            </router-link>
          </div>
          <div class="hero-metrics">
            <div><strong>18<sup>年</sup></strong><span>行业深耕</span></div>
            <div><strong>120<sup>+</sup></strong><span>配套车型</span></div>
            <div><strong>50<sup>万+</sup></strong><span>累计交付</span></div>
          </div>
        </div>

        <div class="hero-visual">
          <div class="visual-card">
            <div class="visual-head">
              <span><i class="live-dot"></i> BCM 车身域控制器 · 实时状态</span>
              <span class="visual-tag">CAN FD 500 kbps</span>
            </div>
            <div class="visual-metrics">
              <div v-for="m in liveMetrics" :key="m.label" class="visual-metric">
                <span>{{ m.label }}</span>
                <strong>{{ m.value }}<small>{{ m.unit }}</small></strong>
                <div class="mini-bar"><i :style="{ width: m.percent + '%' }"></i></div>
              </div>
            </div>
            <div class="visual-footer">
              <span>报文计数 128,493</span>
              <span>总线负载 28.6%</span>
              <span class="ok">● 系统正常</span>
            </div>
          </div>
          <div class="float-chip chip-1"><el-icon><Connection /></el-icon> CAN 报文解析</div>
          <div class="float-chip chip-2"><el-icon><Setting /></el-icon> IATF 16949</div>
        </div>
      </div>
    </section>

    <!-- 核心能力 -->
    <section class="section capabilities">
      <div class="container">
        <div class="cap-grid">
          <div v-for="c in capabilities" :key="c.title" class="cap-item">
            <div class="cap-icon" :style="{ background: c.bg }">{{ c.icon }}</div>
            <h3>{{ c.title }}</h3>
            <p>{{ c.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 精选产品 -->
    <section class="section section-tint">
      <div class="container">
        <div class="section-head">
          <div>
            <span class="eyebrow">Featured Products</span>
            <h2 class="section-title">核心产品矩阵</h2>
            <p class="section-desc">覆盖拖挂系统、高压/高速线束与车身电控，满足乘用车、商用车与新能源车型需求。</p>
          </div>
          <router-link to="/products" class="btn btn-outline">查看全部产品 <el-icon><ArrowRight /></el-icon></router-link>
        </div>
        <div class="product-grid">
          <ProductCard v-for="p in store.featuredProducts.slice(0, 3)" :key="p.id" :product="p" />
        </div>
      </div>
    </section>

    <!-- 关于我们 -->
    <section id="about" class="section about">
      <div class="container about-inner">
        <div class="about-visual">
          <div class="about-panel">
            <div class="panel-ring"><span>AL</span></div>
            <div class="panel-lines">
              <div v-for="n in 5" :key="n"><i :style="{ width: 40 + n * 11 + '%' }"></i></div>
            </div>
            <div class="panel-caption">研发 · 制造 · 测试 一体化</div>
          </div>
        </div>
        <div class="about-copy">
          <span class="eyebrow">About AutoLink</span>
          <h2 class="section-title">以车规级标准<br />打造每一处细节</h2>
          <p>
            公司深耕汽车电子与线束领域多年，建有独立的研发中心与可靠性实验室，具备从需求分析、方案设计、样件试制到批量交付的完整能力。
          </p>
          <ul class="about-list">
            <li><el-icon><Select /></el-icon> 通过 IATF 16949 质量管理体系认证</li>
            <li><el-icon><Select /></el-icon> 具备 CAN / CAN FD 通信开发与 UDS 诊断能力</li>
            <li><el-icon><Select /></el-icon> 产品覆盖高低温、盐雾、振动与耐久验证</li>
            <li><el-icon><Select /></el-icon> 支持主机厂定制化配套与联合开发</li>
          </ul>
          <router-link to="/news" class="link-arrow">了解公司动态 <el-icon><ArrowRight /></el-icon></router-link>
        </div>
      </div>
    </section>

    <!-- 应用场景 -->
    <section class="section section-tint scenarios">
      <div class="container">
        <div class="section-head center">
          <div>
            <span class="eyebrow">Solutions</span>
            <h2 class="section-title">典型应用场景</h2>
            <p class="section-desc">从乘用车拖挂到智能驾驶域控，提供针对性产品组合。</p>
          </div>
        </div>
        <div class="scenario-grid">
          <div v-for="s in scenarios" :key="s.title" class="scenario-card card">
            <span class="scenario-emoji">{{ s.icon }}</span>
            <h3>{{ s.title }}</h3>
            <p>{{ s.desc }}</p>
            <span class="scenario-link">相关产品：{{ s.products }}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- 最新资讯 -->
    <section class="section news-section">
      <div class="container">
        <div class="section-head">
          <div>
            <span class="eyebrow">Latest News</span>
            <h2 class="section-title">资讯动态</h2>
          </div>
          <router-link to="/news" class="link-arrow">更多资讯 <el-icon><ArrowRight /></el-icon></router-link>
        </div>
        <div class="news-grid">
          <router-link v-for="n in store.sortedNews.slice(0, 3)" :key="n.id" :to="`/news/${n.id}`" class="news-card card">
            <div class="news-cover" :style="{ background: `linear-gradient(135deg, ${n.color}, #0b1f3a)` }">
              <el-icon><Document /></el-icon>
            </div>
            <div class="news-body">
              <span class="news-cat">{{ newsLabel(n.category) }}</span>
              <h3>{{ n.title }}</h3>
              <p>{{ n.summary }}</p>
              <div class="news-meta"><span>{{ n.createdAt }}</span><span>{{ n.views }} 阅读</span></div>
            </div>
          </router-link>
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section class="cta">
      <div class="container cta-inner">
        <div>
          <h2>需要为您的车型定制解决方案？</h2>
          <p>从产品选型到批量配套，我们的工程团队随时为您提供支持。</p>
        </div>
        <router-link to="/products" class="btn btn-ghost">进入产品中心 <el-icon><ArrowRight /></el-icon></router-link>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { usePortalStore } from '@/stores'
import ProductCard from '@/components/ProductCard.vue'
import { NEWS_LABEL } from '@/types'

const store = usePortalStore()

const liveMetrics = [
  { label: '车速 VehicleSpeed', value: '62.4', unit: 'km/h', percent: 62 },
  { label: '转速 EngineSpeed', value: '1,860', unit: 'rpm', percent: 48 },
  { label: '电池电压', value: '13.8', unit: 'V', percent: 86 },
  { label: 'SOC 电量', value: '76.0', unit: '%', percent: 76 },
]

const capabilities = [
  { icon: '🔗', title: '电动拖车钩', desc: '隐藏式结构、电机自锁与 CAN 状态回传，覆盖乘用车与重载场景。', bg: 'linear-gradient(135deg,#dbeafe,#bfdbfe)' },
  { icon: '🔌', title: '汽车线束', desc: '800V 高压线束与千兆以太网线束，兼顾屏蔽、耐压与低延迟。', bg: 'linear-gradient(135deg,#dcfce7,#bbf7d0)' },
  { icon: '🧠', title: '车身电控', desc: 'CAN FD 域控制器与采集网关，支持 UDS 诊断、OTA 与实时可视化。', bg: 'linear-gradient(135deg,#fae8ff,#f5d0fe)' },
  { icon: '🛠️', title: '研发验证', desc: '完整的台架与环境可靠性验证体系，保障车规级稳定交付。', bg: 'linear-gradient(135deg,#ffedd5,#fed7aa)' },
]

const scenarios = [
  { icon: '🏕️', title: '房车与户外拖挂', desc: '隐藏式电动拖车钩与稳定控制信号，兼顾美观与承载。', products: 'AT-200 / AT-300Pro' },
  { icon: '⚡', title: '新能源汽车高压系统', desc: '800V 高压线束与高压互锁设计，保障快充与驱动安全。', products: 'WH-HV800' },
  { icon: '🚗', title: '智能驾驶域控通信', desc: '千兆车载以太网与低延迟线束，连接摄像头、雷达与域控。', products: 'WH-ETH1000' },
  { icon: '🔬', title: '研发测试与售后诊断', desc: '多通道 CAN 采集网关，支持报文录制、DBC 解析与故障定位。', products: 'CGW-CAN8' },
]

const newsLabel = (key: string) => NEWS_LABEL[key] || '资讯'
</script>

<style scoped>
.hero { position: relative; background: linear-gradient(135deg, #0b1f3a 0%, #122c4f 55%, #103a63 100%); color: #fff; overflow: hidden; }
.hero-grid {
  position: absolute; inset: 0;
  background-image: linear-gradient(rgba(255,255,255,.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.04) 1px, transparent 1px);
  background-size: 48px 48px;
  mask-image: linear-gradient(to bottom, #000 0%, transparent 85%);
}
.hero-inner { position: relative; display: grid; grid-template-columns: 1.05fr .95fr; gap: 60px; align-items: center; padding: 96px 0 104px; }
.hero-badge {
  display: inline-flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 600;
  padding: 7px 14px; border-radius: 30px; background: rgba(74,149,255,.15);
  border: 1px solid rgba(74,149,255,.35); color: #a7ccff;
}
.hero h1 { font-size: clamp(42px, 6vw, 68px); line-height: 1.14; margin: 22px 0 20px; letter-spacing: -2px; }
.hero-lead { color: rgba(255,255,255,.72); font-size: 16px; line-height: 1.9; max-width: 560px; }
.hero-actions { display: flex; flex-wrap: wrap; gap: 14px; margin: 32px 0 42px; }
.hero-metrics { display: flex; gap: 40px; }
.hero-metrics strong { display: block; font-size: 30px; line-height: 1; }
.hero-metrics sup { font-size: 13px; margin-left: 2px; color: var(--cyan); }
.hero-metrics span { font-size: 12px; color: rgba(255,255,255,.55); }

.hero-visual { position: relative; }
.visual-card {
  background: rgba(255,255,255,.07); border: 1px solid rgba(255,255,255,.16);
  border-radius: 18px; padding: 22px; backdrop-filter: blur(20px);
  box-shadow: 0 30px 70px rgba(0,0,0,.3);
}
.visual-head { display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: rgba(255,255,255,.75); margin-bottom: 24px; }
.live-dot { display: inline-block; width: 7px; height: 7px; border-radius: 50%; background: #38e0a0; margin-right: 7px; box-shadow: 0 0 0 4px rgba(56,224,160,.15); }
.visual-tag { font-size: 10px; border: 1px solid rgba(255,255,255,.25); padding: 3px 8px; border-radius: 20px; }
.visual-metrics { display: grid; grid-template-columns: 1fr 1fr; gap: 20px 22px; }
.visual-metric span { font-size: 11px; color: rgba(255,255,255,.55); }
.visual-metric strong { display: block; font-size: 24px; margin: 4px 0 8px; }
.visual-metric small { font-size: 11px; color: rgba(255,255,255,.5); margin-left: 4px; font-weight: 400; }
.mini-bar { height: 4px; background: rgba(255,255,255,.12); border-radius: 4px; overflow: hidden; }
.mini-bar i { display: block; height: 100%; background: linear-gradient(90deg, var(--cyan), var(--blue-light)); border-radius: 4px; }
.visual-footer { display: flex; justify-content: space-between; gap: 8px; font-size: 10px; color: rgba(255,255,255,.45); margin-top: 26px; padding-top: 16px; border-top: 1px solid rgba(255,255,255,.12); }
.visual-footer .ok { color: #38e0a0; }
.float-chip {
  position: absolute; display: inline-flex; align-items: center; gap: 6px;
  background: #fff; color: var(--navy); font-size: 12px; font-weight: 600;
  padding: 9px 14px; border-radius: 10px; box-shadow: var(--shadow-lg);
}
.chip-1 { left: -26px; bottom: 46px; }
.chip-2 { right: -16px; top: -22px; }

.capabilities { padding: 0 0 60px; background: linear-gradient(to bottom, #0d2747, #fff 78%); }
.cap-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; transform: translateY(-30px); }
.cap-item { background: #fff; border: 1px solid var(--border); border-radius: var(--radius); padding: 26px 22px; box-shadow: var(--shadow); }
.cap-icon { width: 48px; height: 48px; border-radius: 12px; display: grid; place-items: center; font-size: 24px; margin-bottom: 18px; }
.cap-item h3 { font-size: 16px; margin: 0 0 8px; }
.cap-item p { font-size: 13px; color: var(--muted); margin: 0; line-height: 1.7; }

.section-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 24px; margin-bottom: 36px; }
.section-head.center { justify-content: center; text-align: center; }
.product-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }

.about-inner { display: grid; grid-template-columns: 1fr 1fr; gap: 70px; align-items: center; }
.about-panel {
  position: relative; height: 380px; border-radius: 20px; overflow: hidden;
  background: linear-gradient(140deg, #0b1f3a, #1a4f86);
  display: flex; flex-direction: column; align-items: center; justify-content: center; color: #fff;
}
.about-panel::before {
  content: ''; position: absolute; inset: 0;
  background-image: radial-gradient(rgba(255,255,255,.12) 1px, transparent 1px);
  background-size: 22px 22px;
}
.panel-ring { width: 130px; height: 130px; border-radius: 50%; border: 2px solid rgba(255,255,255,.4); display: grid; place-items: center; position: relative; z-index: 1; }
.panel-ring::before, .panel-ring::after { content: ''; position: absolute; inset: -18px; border-radius: 50%; border: 1px dashed rgba(255,255,255,.25); }
.panel-ring::after { inset: -36px; border-style: solid; opacity: .4; }
.panel-ring span { font-size: 36px; font-weight: 800; letter-spacing: -2px; }
.panel-lines { width: 180px; margin-top: 42px; display: flex; flex-direction: column; gap: 8px; position: relative; z-index: 1; }
.panel-lines i { height: 4px; border-radius: 4px; background: rgba(255,255,255,.45); }
.panel-caption { position: absolute; bottom: 24px; font-size: 12px; letter-spacing: 3px; color: rgba(255,255,255,.6); }
.about-copy p { color: var(--muted); line-height: 1.9; margin: 18px 0 22px; }
.about-list { list-style: none; padding: 0; margin: 0 0 26px; }
.about-list li { display: flex; align-items: center; gap: 10px; font-size: 14px; margin-bottom: 12px; }
.about-list .el-icon { color: var(--cyan); font-size: 17px; }
.link-arrow { color: var(--blue); font-weight: 600; display: inline-flex; align-items: center; gap: 6px; font-size: 14px; }
.link-arrow:hover { gap: 10px; }

.scenario-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; }
.scenario-card { padding: 26px 22px; transition: transform .25s, box-shadow .25s; }
.scenario-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-lg); }
.scenario-emoji { font-size: 32px; }
.scenario-card h3 { font-size: 16px; margin: 14px 0 8px; }
.scenario-card p { color: var(--muted); font-size: 13px; line-height: 1.7; }
.scenario-link { display: block; margin-top: 14px; font-size: 11px; color: var(--blue); }

.news-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
.news-card { overflow: hidden; transition: transform .25s, box-shadow .25s; }
.news-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-lg); }
.news-cover { height: 120px; display: grid; place-items: center; color: rgba(255,255,255,.85); font-size: 34px; }
.news-body { padding: 20px; }
.news-cat { font-size: 11px; color: var(--blue); font-weight: 700; }
.news-body h3 { font-size: 16px; line-height: 1.5; margin: 8px 0; }
.news-body p { font-size: 13px; color: var(--muted); line-height: 1.7; margin: 0 0 14px; }
.news-meta { display: flex; justify-content: space-between; font-size: 11px; color: #93a1b5; }

.cta { background: linear-gradient(120deg, #0b1f3a, #1d5696); color: #fff; padding: 52px 0; }
.cta-inner { display: flex; align-items: center; justify-content: space-between; gap: 24px; }
.cta h2 { font-size: 26px; margin: 0 0 8px; }
.cta p { color: rgba(255,255,255,.7); margin: 0; font-size: 14px; }

@media (max-width: 980px) {
  .hero-inner { grid-template-columns: 1fr; gap: 48px; padding: 64px 0 76px; }
  .hero-visual { max-width: 520px; }
  .cap-grid, .scenario-grid { grid-template-columns: repeat(2, 1fr); transform: none; }
  .capabilities { padding-top: 40px; }
  .product-grid, .news-grid { grid-template-columns: repeat(2, 1fr); }
  .about-inner { grid-template-columns: 1fr; gap: 40px; }
}
@media (max-width: 640px) {
  .hero-metrics { gap: 22px; }
  .hero-metrics strong { font-size: 24px; }
  .cap-grid, .scenario-grid, .product-grid, .news-grid { grid-template-columns: 1fr; }
  .section-head { flex-direction: column; align-items: flex-start; }
  .cta-inner { flex-direction: column; align-items: flex-start; }
  .float-chip { display: none; }
}
</style>
