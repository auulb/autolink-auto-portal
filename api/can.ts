// CAN 总线数据模拟接口（项目亮点：对应 JD 中的「CAN 总线数据采集 / 报文解析」加分项）
// 真实项目中将此处替换为 socketcan / CANoe 采集数据，并按 DBC 文件解析信号。

interface Signal {
  name: string
  value: number
  unit: string
  raw: string
}

interface CanFrame {
  seq: number
  canId: string
  name: string
  dlc: number
  data: string[]
  direction: 'RX' | 'TX'
  timestamp: string
  signals: Signal[]
  fault?: string
}

function hex(value: number): string {
  return value.toString(16).toUpperCase().padStart(2, '0')
}

/** 将物理值按因子编码为小端字节，模拟真实 CAN 信号编码 */
function encode(value: number, factor: number, byteLength: number): number[] {
  const max = 2 ** (byteLength * 8) - 1
  const raw = Math.max(0, Math.min(max, Math.round(value / factor))) >>> 0
  return Array.from({ length: byteLength }, (_, i) => (raw >> (i * 8)) & 0xff)
}

function decode(bytes: number[], factor: number): number {
  const raw = bytes.reduce((sum, b, i) => sum + b * 2 ** (8 * i), 0)
  return Number((raw * factor).toFixed(2))
}

const DTC_POOL: Record<string, string> = {
  'P0562': '系统电压低',
  'P0500': '车速传感器故障',
  'U0100': '与 ECM 通讯丢失',
  'B1328': '灯光控制执行器故障',
  'C0035': '左前轮速传感器故障',
}

/** 生成一帧 CAN 报文并解析出信号 */
function buildFrame(seq: number, ts: number, t: number): CanFrame {
  const speed = Math.max(0, 58 + 24 * Math.sin(t / 2600) + (Math.random() * 4 - 2))
  const rpm = Math.round(760 + speed * 17.6 + (Math.random() * 60 - 30))
  const voltage = 13.6 + 0.35 * Math.sin(t / 5200) + (Math.random() * 0.06 - 0.03)
  const soc = 76 + 3 * Math.sin(t / 9000)
  const temperature = 46 + 4 * Math.sin(t / 7000)
  const torque = Math.round(40 + 30 * Math.sin(t / 3100))

  const pick = seq % 5
  let canId = '1F0'
  let name = '车辆动态报文'
  let direction: 'RX' | 'TX' = 'RX'
  let data: number[] = []
  let signals: Signal[] = []
  let fault: string | undefined

  if (pick === 0) {
    const bytes = [...encode(speed, 0.01, 2), ...encode(rpm, 0.25, 2), 0, 0, 0, 0]
    data = bytes
    signals = [
      { name: 'VehicleSpeed', value: decode(bytes.slice(0, 2), 0.01), unit: 'km/h', raw: hex(bytes[0]) + hex(bytes[1]) },
      { name: 'EngineSpeed', value: decode(bytes.slice(2, 4), 0.25), unit: 'rpm', raw: hex(bytes[2]) + hex(bytes[3]) },
    ]
  } else if (pick === 1) {
    const bytes = [...encode(voltage, 0.01, 2), Math.round(soc * 2), Math.round(temperature + 40), 0, 0, 0]
    data = bytes
    signals = [
      { name: 'BatteryVoltage', value: decode(bytes.slice(0, 2), 0.01), unit: 'V', raw: hex(bytes[0]) + hex(bytes[1]) },
      { name: 'SOC', value: Number((bytes[2] * 0.5).toFixed(1)), unit: '%', raw: hex(bytes[2]) },
      { name: 'MotorTemp', value: bytes[3] - 40, unit: '℃', raw: hex(bytes[3]) },
    ]
  } else if (pick === 2) {
    const bytes = [0x5A, 0x02, 0x01, 0x00, 0x00, 0x00, 0x00, 0x00]
    data = bytes
    signals = [
      { name: 'DoorFrontLeft', value: (bytes[0] >> 0) & 1 ? 1 : 0, unit: 'bit', raw: hex(bytes[0]) },
      { name: 'HeadLamp', value: (bytes[0] >> 2) & 1 ? 1 : 0, unit: 'bit', raw: hex(bytes[0]) },
      { name: 'Wiper', value: (bytes[0] >> 4) & 1 ? 1 : 0, unit: 'bit', raw: hex(bytes[0]) },
    ]
  } else if (pick === 3) {
    const bytes = [...encode(torque, 1, 2), ...encode(temperature, 1, 1), 0, 0, 0, 0, 0]
    data = bytes
    signals = [
      { name: 'MotorTorque', value: decode(bytes.slice(0, 2), 1), unit: 'N·m', raw: hex(bytes[0]) + hex(bytes[1]) },
      { name: 'CoolantTemp', value: bytes[2], unit: '℃', raw: hex(bytes[2]) },
    ]
  } else {
    // 每 21 帧插入一条 OBD 故障响应，模拟诊断报文
    canId = '7E8'
    name = 'OBD 诊断响应'
    direction = 'TX'
    const codes = Object.keys(DTC_POOL)
    const code = codes[Math.floor(t / 12000) % codes.length]
    const hi = code.charCodeAt(0) & 0xff
    const lo = parseInt(code.slice(1), 16) & 0xff
    data = [0x43, 0x01, hi, lo, 0, 0, 0, 0]
    signals = [{ name: 'DTC', value: 1, unit: 'active', raw: code }]
    fault = `${code} ${DTC_POOL[code]}`
  }

  return {
    seq,
    canId,
    name,
    dlc: 8,
    data: data.map(hex),
    direction,
    timestamp: new Date(ts).toISOString().slice(11, 23),
    signals,
    fault,
  }
}

/** CAN 实时监控：返回报文帧 + 解析后的仪表盘数据 */
export default function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  if (req.method === 'OPTIONS') return res.status(204).end()
  if (req.method !== 'GET') return res.status(405).json({ code: 405, message: 'Method Not Allowed' })

  const count = Math.min(80, Math.max(1, Number(req.query?.count) || 24))
  const t = Date.now()
  const base = t - count * 6
  const frames: CanFrame[] = Array.from({ length: count }, (_, i) => buildFrame(i + 1, base + i * 6, t - (count - i) * 6))

  // 从最新一帧的对应信号中汇总仪表盘数值
  const latest = (id: string) => [...frames].reverse().find((f) => f.canId === id)
  const dyn = latest('1F0')?.signals ?? []
  const bat = latest('2A1')?.signals ?? []
  const get = (signals: Signal[], name: string, fallback = 0) => signals.find((s) => s.name === name)?.value ?? fallback

  const dtc = [...new Set(frames.map((f) => f.fault).filter(Boolean))] as string[]

  return res.status(200).json({
    code: 0,
    data: {
      frames,
      dashboard: {
        speed: get(dyn, 'VehicleSpeed'),
        rpm: get(dyn, 'EngineSpeed'),
        voltage: get(bat, 'BatteryVoltage', 13.8),
        soc: get(bat, 'SOC', 76),
        temperature: get(bat, 'MotorTemp', 46),
        busLoad: Number((28 + 12 * Math.sin(t / 4000)).toFixed(1)),
        frameCount: 128493 + (t % 1000),
        dtc,
      },
      sampleRate: '500 kbps',
      interface: '虚拟 CAN 适配器（VCI）',
      timestamp: new Date(t).toISOString(),
    },
  })
}
