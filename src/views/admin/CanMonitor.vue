<template>
  <div class="can-monitor" v-loading="!store.canRealtime && store.loadingCan">
    <div class="page-head">
      <div>
        <h1>CAN 总线实时监控</h1>
        <p>模拟 CAN 报文采集、DBC 信号解析与故障码（DTC）监测 —— 对应岗位「电控技术辅助」加分项</p>
      </div>
      <div class="head-actions">
        <el-button :type="running ? 'warning' : 'primary'" :icon="running ? VideoPause : VideoPlay" @click="toggleRunning">
          {{ running ? '暂停采集' : '开始采集' }}
        </el-button>
        <el-button plain :icon="Refresh" @click="store.loadCan()">刷新一帧</el-button>
      </div>
    </div>

    <template v-if="store.canRealtime">
      <div class="status-bar card">
        <div><span>接口设备</span><strong>{{ store.canRealtime.interface }}</strong></div>
        <div><span>采样速率</span><strong>{{ store.canRealtime.sampleRate }}</strong></div>
        <div><span>累计帧数</span><strong>{{ store.canRealtime.dashboard.frameCount.toLocaleString() }}</strong></div>
        <div><span>总线负载</span><strong>{{ store.canRealtime.dashboard.busLoad }}%</strong></div>
        <div>
          <span>连接状态</span>
          <strong :class="running ? 'state-on' : 'state-off'">
            <i class="pulse"></i>{{ running ? '采集中' : '已暂停' }}
          </strong>
        </div>
      </div>

      <div class="gauge-grid">
        <div v-for="g in gauges" :key="g.label" class="card gauge-card">
          <el-progress
            type="dashboard"
            :percentage="g.percent"
            :color="g.color"
            :width="104"
            :stroke-width="8"
          >
            <template #default="{ percentage }">
              <div class="gauge-value">
                <strong>{{ g.value }}</strong>
                <small>{{ g.unit }}</small>
              </div>
            </template>
          </el-progress>
          <div class="gauge-label">{{ g.label }}</div>
          <div class="gauge-percent">{{ g.percent }}% 量程</div>
        </div>
      </div>

      <div class="chart-row">
        <div class="card chart-card">
          <div class="card-head">
            <div><h3>车速信号实时曲线</h3><p>VehicleSpeed · 来自 0x1F0 报文，按 DBC 因子 0.01 解析</p></div>
            <el-tag size="small" type="success">RX</el-tag>
          </div>
          <EChart :option="waveOption" height="240px" />
        </div>
        <div class="card dtc-card">
          <div class="card-head"><div><h3>故障码监测</h3><p>OBD-II / UDS 诊断响应</p></div></div>
          <div v-if="store.canRealtime.dashboard.dtc.length" class="dtc-list">
            <div v-for="code in store.canRealtime.dashboard.dtc" :key="code" class="dtc-item">
              <el-icon><WarningFilled /></el-icon>
              <div><strong>{{ code }}</strong><span>{{ dtcName(code) }}</span></div>
              <el-tag size="small" type="danger">活动</el-tag>
            </div>
          </div>
          <el-empty v-else description="无故障码" :image-size="70" />
          <div class="dtc-foot">
            最近更新：{{ store.canRealtime.timestamp.slice(11, 19) }}
          </div>
        </div>
      </div>

      <div class="card frame-card">
        <div class="card-head">
          <div><h3>报文实时列表</h3><p>最新 {{ store.canRealtime.frames.length }} 帧 · 点击行可查看信号解析</p></div>
          <el-input v-model="frameFilter" placeholder="筛选 CAN ID" clearable size="small" style="width: 170px">
            <template #prefix><el-icon><Search /></el-icon></template>
          </el-input>
        </div>
        <el-table :data="filteredFrames" size="small" stripe height="380" @row-click="selectFrame">
          <el-table-column prop="seq" label="#" width="56" />
          <el-table-column prop="timestamp" label="时间戳" width="130" />
          <el-table-column label="CAN ID" width="110">
            <template #default="{ row }"><code>0x{{ row.canId }}</code></template>
          </el-table-column>
          <el-table-column label="方向" width="80">
            <template #default="{ row }">
              <el-tag size="small" :type="row.direction === 'RX' ? 'primary' : 'success'">{{ row.direction }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="name" label="报文名称" width="150" />
          <el-table-column label="数据域 (DLC=8)" min-width="250">
            <template #default="{ row }">
              <span class="bytes">{{ row.data.join(' ') }}</span>
            </template>
          </el-table-column>
          <el-table-column label="信号解析" min-width="220">
            <template #default="{ row }">
              <span v-if="row.fault" class="fault">⚠ {{ row.fault }}</span>
              <span v-else class="signals">
                {{ row.signals.map((s: any) => `${s.name}=${s.value}${s.unit === 'bit' || s.unit === 'active' ? '' : s.unit}`).join('  ') }}
              </span>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <el-drawer v-model="drawerVisible" title="报文信号解析详情" size="420px">
        <template v-if="selectedFrame">
          <div class="drawer-meta">
            <div><span>CAN ID</span><strong>0x{{ selectedFrame.canId }}</strong></div>
            <div><span>报文名称</span><strong>{{ selectedFrame.name }}</strong></div>
            <div><span>时间戳</span><strong>{{ selectedFrame.timestamp }}</strong></div>
            <div><span>方向 / DLC</span><strong>{{ selectedFrame.direction }} / {{ selectedFrame.dlc }}</strong></div>
          </div>
          <h4>原始数据字节</h4>
          <div class="drawer-bytes">
            <span v-for="(b, i) in selectedFrame.data" :key="i" class="byte">{{ b }}</span>
          </div>
          <h4>信号解析结果</h4>
          <div v-for="s in selectedFrame.signals" :key="s.name" class="signal-row">
            <div><strong>{{ s.name }}</strong><span>原始值 {{ s.raw }}</span></div>
            <b>{{ s.value }} {{ s.unit }}</b>
          </div>
          <div class="drawer-note">
            <el-icon><InfoFilled /></el-icon>
            演示数据由前端 / Serverless 模拟生成，按 DBC 信号因子完成编码与解析；真实项目中替换为 socketcan 或设备采集数据即可。
          </div>
        </template>
      </el-drawer>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { Refresh, VideoPlay, VideoPause, Search, WarningFilled, InfoFilled } from '@element-plus/icons-vue'
import type { EChartsOption } from 'echarts'
import EChart from '@/components/EChart.vue'
import { usePortalStore } from '@/stores'
import type { CanFrame } from '@/types'

const store = usePortalStore()
const running = ref(true)
const frameFilter = ref('')
const drawerVisible = ref(false)
const selectedFrame = ref<CanFrame | null>(null)
const speedHistory = ref<number[]>([])
const timeHistory = ref<string[]>([])

let timer: number | undefined

onMounted(() => {
  void store.loadCan()
  timer = window.setInterval(() => {
    if (running.value) void store.loadCan()
  }, 2500)
})
onUnmounted(() => { if (timer) window.clearInterval(timer) })

function toggleRunning() {
  running.value = !running.value
  if (running.value) void store.loadCan()
}

watch(
  () => store.canRealtime,
  (data) => {
    if (!data) return
    speedHistory.value = [...speedHistory.value, data.dashboard.speed].slice(-40)
    timeHistory.value = [...timeHistory.value, data.timestamp.slice(11, 19)].slice(-40)
  },
)

const gauges = computed(() => {
  const d = store.canRealtime?.dashboard
  if (!d) return []
  return [
    { label: '车速', value: d.speed.toFixed(1), unit: 'km/h', percent: Math.min(100, Math.round((d.speed / 120) * 100)), color: '#1d6fe0' },
    { label: '发动机转速', value: d.rpm, unit: 'rpm', percent: Math.min(100, Math.round((d.rpm / 6000) * 100)), color: '#7b48d6' },
    { label: '电池电压', value: d.voltage.toFixed(2), unit: 'V', percent: Math.min(100, Math.round(((d.voltage - 10) / 6) * 100)), color: '#19b3a6' },
    { label: 'SOC 电量', value: d.soc.toFixed(1), unit: '%', percent: Math.round(d.soc), color: '#0f9d78' },
    { label: '电机温度', value: d.temperature, unit: '℃', percent: Math.min(100, Math.round((d.temperature / 120) * 100)), color: '#ff8a3d' },
    { label: '总线负载', value: d.busLoad, unit: '%', percent: Math.round(d.busLoad), color: '#e07a1f' },
  ]
})

const filteredFrames = computed(() => {
  const frames = store.canRealtime?.frames ?? []
  const kw = frameFilter.value.trim().toLowerCase().replace('0x', '')
  const list = kw ? frames.filter((f) => f.canId.toLowerCase().includes(kw)) : frames
  return [...list].reverse()
})

const waveOption = computed<EChartsOption>(() => ({
  tooltip: { trigger: 'axis', backgroundColor: '#0b1f3a', borderWidth: 0, textStyle: { color: '#fff' }, valueFormatter: (v: any) => `${v} km/h` },
  grid: { left: 8, right: 20, top: 24, bottom: 28, containLabel: true },
  xAxis: { type: 'category', boundaryGap: false, data: timeHistory.value, axisLabel: { color: '#8b98ab', fontSize: 10 }, axisLine: { lineStyle: { color: '#dce3ed' } } },
  yAxis: { type: 'value', name: 'km/h', min: 0, max: 120, splitLine: { lineStyle: { color: '#eef2f7' } }, axisLabel: { color: '#8b98ab' } },
  series: [{
    type: 'line', smooth: true, showSymbol: false, data: speedHistory.value,
    lineStyle: { width: 3, color: '#1d6fe0' },
    areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: 'rgba(29,111,224,.3)' }, { offset: 1, color: 'rgba(29,111,224,.02)' }] } },
    markLine: { silent: true, symbol: 'none', data: [{ yAxis: 90, lineStyle: { color: '#f56c6c', type: 'dashed' }, label: { formatter: '高速阈值 90' } }] },
  }],
}))

function selectFrame(row: CanFrame) {
  selectedFrame.value = row
  drawerVisible.value = true
}

const DTC_MAP: Record<string, string> = {
  P0562: '系统电压低', P0500: '车速传感器故障', U0100: '与 ECM 通讯丢失',
  B1328: '灯光控制执行器故障', C0035: '左前轮速传感器故障',
}
const dtcName = (code: string) => DTC_MAP[code.split(' ')[0]] || '未知故障'
</script>

<style scoped>
.page-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; gap: 16px; }
.page-head h1 { font-size: 24px; margin: 0 0 4px; }
.page-head p { color: var(--muted); margin: 0; font-size: 13px; }
.head-actions { display: flex; gap: 10px; flex-shrink: 0; }
.status-bar { display: flex; flex-wrap: wrap; gap: 36px; padding: 16px 22px; margin-bottom: 20px; }
.status-bar > div { display: flex; flex-direction: column; }
.status-bar span { font-size: 11px; color: var(--muted); }
.status-bar strong { font-size: 14px; }
.state-on { color: #12a579; display: inline-flex; align-items: center; gap: 6px; }
.state-off { color: #96a4b7; display: inline-flex; align-items: center; gap: 6px; }
.pulse { width: 7px; height: 7px; border-radius: 50%; background: currentColor; box-shadow: 0 0 0 4px rgba(18,165,121,.15); }

.gauge-grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 14px; margin-bottom: 20px; }
.gauge-card { padding: 16px 8px; display: flex; flex-direction: column; align-items: center; }
.gauge-value { display: flex; flex-direction: column; align-items: center; }
.gauge-value strong { font-size: 20px; line-height: 1; }
.gauge-value small { font-size: 10px; color: var(--muted); }
.gauge-label { font-size: 13px; font-weight: 600; margin-top: 8px; }
.gauge-percent { font-size: 10px; color: #96a4b7; }
.chart-row { display: grid; grid-template-columns: 1.6fr 1fr; gap: 20px; margin-bottom: 20px; }
.chart-card, .dtc-card, .frame-card { padding: 20px; }
.card-head { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px; gap: 12px; }
.card-head h3 { margin: 0; font-size: 16px; }
.card-head p { margin: 4px 0 0; font-size: 12px; color: var(--muted); }
.dtc-list { display: flex; flex-direction: column; gap: 10px; padding-top: 6px; }
.dtc-item { display: flex; align-items: center; gap: 10px; padding: 12px; border-radius: 8px; background: #fff5f5; border: 1px solid #fde2e2; }
.dtc-item > .el-icon { color: #f56c6c; font-size: 18px; }
.dtc-item div { flex: 1; display: flex; flex-direction: column; }
.dtc-item strong { font-size: 14px; }
.dtc-item span { font-size: 11px; color: var(--muted); }
.dtc-foot { margin-top: 14px; font-size: 11px; color: #96a4b7; text-align: right; }

.bytes { font-family: 'SFMono-Regular', Consolas, monospace; font-size: 12px; color: #1a4f86; letter-spacing: 1px; }
.signals { font-size: 12px; color: #4a5b73; }
.fault { color: #f56c6c; font-weight: 600; font-size: 12px; }
code { background: var(--bg); padding: 2px 6px; border-radius: 4px; font-size: 12px; }
.drawer-meta { display: flex; flex-direction: column; gap: 12px; margin-bottom: 24px; }
.drawer-meta > div { display: flex; justify-content: space-between; border-bottom: 1px dashed var(--border); padding-bottom: 8px; }
.drawer-meta span { color: var(--muted); font-size: 13px; }
.drawer-meta strong { font-size: 13px; }
h4 { font-size: 14px; margin: 20px 0 10px; }
.drawer-bytes { display: flex; gap: 6px; flex-wrap: wrap; }
.byte { font-family: monospace; background: var(--bg); border: 1px solid var(--border); border-radius: 6px; padding: 6px 9px; font-size: 13px; }
.signal-row { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px dashed var(--border); }
.signal-row div { display: flex; flex-direction: column; }
.signal-row strong { font-size: 13px; }
.signal-row span { font-size: 11px; color: var(--muted); }
.signal-row b { color: var(--blue); }
.drawer-note { margin-top: 24px; padding: 14px; border-radius: 8px; background: #f8fbff; color: var(--muted); font-size: 12px; line-height: 1.7; display: flex; gap: 8px; }
.drawer-note .el-icon { color: var(--blue); flex-shrink: 0; margin-top: 3px; }

@media (max-width: 1200px) { .gauge-grid { grid-template-columns: repeat(3, 1fr); } .chart-row { grid-template-columns: 1fr; } }
@media (max-width: 640px) {
  .page-head { flex-direction: column; align-items: flex-start; }
  .gauge-grid { grid-template-columns: repeat(2, 1fr); }
  .status-bar { gap: 18px; }
}
</style>
