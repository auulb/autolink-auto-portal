// 服务端共享数据源（Vercel Serverless 无状态内存数据源）
// 说明：Serverless 函数每次冷启动会重置内存，生产环境请接入 Supabase 免费层。
// 前端已内置 localStorage 降级，本地开发无需任何数据库即可完整体验。

export interface Product {
  id: string
  name: string
  category: 'hitch' | 'harness' | 'controller'
  model: string
  subtitle: string
  description: string
  specs: { label: string; value: string }[]
  features: string[]
  applications: string[]
  color: string
  icon: string
  status: 'online' | 'offline'
  featured: boolean
  views: number
  createdAt: string
}

export interface NewsItem {
  id: string
  title: string
  category: 'company' | 'industry' | 'tech'
  summary: string
  content: string
  color: string
  views: number
  createdAt: string
}

export const products: Product[] = [
  {
    id: 'P-1001',
    name: '智隐系列电动拖车钩',
    category: 'hitch',
    model: 'AT-200',
    subtitle: '隐藏式设计 · 一键电动展开',
    description: '面向乘用车的隐藏式电动拖车钩，采用直流电机驱动与自锁机构，支持原车风格隐藏安装，满足房车拖挂、自行车架等场景。',
    specs: [
      { label: '额定牵引力', value: '1500 kg' },
      { label: '垂直载荷', value: '75 kg' },
      { label: '工作电压', value: '12 V DC' },
      { label: '展开时间', value: '≤ 4 s' },
      { label: '防护等级', value: 'IP67' },
      { label: '工作温度', value: '-40℃ ~ +85℃' },
    ],
    features: ['电机自锁 + 机械双重保险', 'CAN 总线状态回传', '原车无损安装', '遇阻反转保护'],
    applications: ['房车拖挂', '自行车架', '露营装备'],
    color: '#1d6fe0',
    icon: '🔗',
    status: 'online',
    featured: true,
    views: 2380,
    createdAt: '2026-09-12',
  },
  {
    id: 'P-1002',
    name: '重载电动拖车钩',
    category: 'hitch',
    model: 'AT-300Pro',
    subtitle: '重载牵引 · 智能控制',
    description: '针对皮卡与越野车型设计的重载电动拖车钩，强化结构设计，支持大扭矩电机与双冗余控制，适配复杂路况。',
    specs: [
      { label: '额定牵引力', value: '3000 kg' },
      { label: '垂直载荷', value: '150 kg' },
      { label: '工作电压', value: '24 V DC' },
      { label: '展开时间', value: '≤ 6 s' },
      { label: '防护等级', value: 'IP68' },
      { label: '工作温度', value: '-40℃ ~ +90℃' },
    ],
    features: ['双电机冗余驱动', '负载实时检测', 'CAN 故障诊断', 'IP68 高防护'],
    applications: ['越野拖挂', '重型装备', '商用运输'],
    color: '#0f9d78',
    icon: '🛻',
    status: 'online',
    featured: true,
    views: 1860,
    createdAt: '2026-08-30',
  },
  {
    id: 'P-2001',
    name: '新能源高压线束',
    category: 'harness',
    model: 'WH-HV800',
    subtitle: '800V 高压平台 · 低损耗',
    description: '适配 800V 高压平台的新能源汽车高压线束，采用屏蔽结构与耐高压绝缘材料，满足快充与高功率驱动需求。',
    specs: [
      { label: '额定电压', value: '800 V DC' },
      { label: '导体材质', value: '镀锡铜' },
      { label: '屏蔽效能', value: '≥ 90 dB' },
      { label: '耐温等级', value: '125℃' },
      { label: '防护等级', value: 'IP67' },
      { label: '执行标准', value: 'QC/T 29106' },
    ],
    features: ['双层屏蔽结构', '低压降连接', '耐压绝缘设计', '模块化快插'],
    applications: ['纯电车型', '插电混动', '快充系统'],
    color: '#e07a1f',
    icon: '🔌',
    status: 'online',
    featured: false,
    views: 1420,
    createdAt: '2026-07-18',
  },
  {
    id: 'P-2002',
    name: '汽车以太网线束',
    category: 'harness',
    model: 'WH-ETH1000',
    subtitle: '千兆传输 · 低延迟',
    description: '面向智能驾驶域控制器的车载以太网线束，支持千兆数据传输，用于摄像头、雷达与域控之间的高速通信。',
    specs: [
      { label: '传输速率', value: '1000 Mbps' },
      { label: '协议标准', value: '1000BASE-T1' },
      { label: '特性阻抗', value: '100 Ω' },
      { label: '插入损耗', value: '≤ 2.5 dB' },
      { label: '工作温度', value: '-40℃ ~ +105℃' },
      { label: '执行标准', value: 'ISO 13400' },
    ],
    features: ['低延迟屏蔽双绞', '抗 EMI 干扰', '车载级可靠性', '支持 DoIP 诊断'],
    applications: ['智能驾驶', '域控制器', '车载诊断'],
    color: '#7b48d6',
    icon: '🧵',
    status: 'online',
    featured: false,
    views: 980,
    createdAt: '2026-06-22',
  },
  {
    id: 'P-3001',
    name: '车身域控制器',
    category: 'controller',
    model: 'ECU-BCM8',
    subtitle: '多合一 · CAN FD 通信',
    description: '集成灯光、门窗、雨刮等控制的车身域控制器，支持 CAN FD 与 LIN 总线，具备OTA升级与故障自诊断能力。',
    specs: [
      { label: '主控芯片', value: 'ARM Cortex-M7' },
      { label: 'CAN 通道', value: '4 路 CAN FD' },
      { label: 'LIN 通道', value: '8 路' },
      { label: '工作电压', value: '9 V ~ 16 V' },
      { label: '存储', value: '2 MB Flash' },
      { label: '防护等级', value: 'IP5K2' },
    ],
    features: ['CAN FD 高速通信', 'OTA 远程升级', 'UDS 诊断服务', '低功耗模式'],
    applications: ['乘用车车身控制', '智能座舱', '域控集成'],
    color: '#c0392b',
    icon: '🧠',
    status: 'online',
    featured: true,
    views: 2100,
    createdAt: '2026-05-11',
  },
  {
    id: 'P-3002',
    name: 'CAN 数据采集网关',
    category: 'controller',
    model: 'CGW-CAN8',
    subtitle: '8 通道 · 报文录制与解析',
    description: '用于研发与售后诊断的 CAN 数据采集网关，支持多通道报文同步采集、DBC 解析、数据回放与上位机联动。',
    specs: [
      { label: 'CAN 通道', value: '8 路（可配）' },
      { label: '最高波特率', value: '1 Mbps' },
      { label: '采样精度', value: '1 μs' },
      { label: '存储', value: '32 GB TF 卡' },
      { label: '接口', value: 'USB 3.0 / WiFi' },
      { label: '供电', value: '5 V / 12 V' },
    ],
    features: ['多通道同步采集', 'DBC 信号解析', '报文离线回放', '上位机实时可视化'],
    applications: ['研发调试', '台架测试', '售后诊断'],
    color: '#1668a8',
    icon: '📡',
    status: 'offline',
    featured: false,
    views: 760,
    createdAt: '2026-04-03',
  },
]

export const news: NewsItem[] = [
  {
    id: 'N-001',
    title: '公司顺利通过 IATF 16949 汽车质量管理体系年度审核',
    category: 'company',
    summary: '近日，公司顺利完成 IATF 16949 体系年度监督审核，质量管理体系持续满足汽车行业高标准要求。',
    content: '近日，公司顺利通过 IATF 16949 汽车质量管理体系年度监督审核。审核组对公司的研发设计、生产制造、供应链管理及售后服务等环节进行了全面审查，对公司在过程控制与持续改进方面的表现给予肯定。这将进一步巩固公司在汽车电控与线束领域的供货资质。',
    color: '#1d6fe0',
    views: 1560,
    createdAt: '2026-10-18',
  },
  {
    id: 'N-002',
    title: '智隐系列电动拖车钩完成新车型配套验证',
    category: 'company',
    summary: 'AT-200 电动拖车钩完成某主流 SUV 车型的整车匹配与耐久验证，进入批量配套阶段。',
    content: '经过为期三个月的整车匹配测试，AT-200 智隐系列电动拖车钩顺利完成高低温、盐雾、振动及 2 万次耐久循环验证，各项指标均满足主机厂技术要求，标志着产品进入批量配套阶段。',
    color: '#0f9d78',
    views: 1280,
    createdAt: '2026-09-26',
  },
  {
    id: 'N-003',
    title: '基于 CAN FD 的车身域控制器通信设计要点',
    category: 'tech',
    summary: '从波特率配置、报文矩阵到错误帧处理，分享车身域控制器 CAN FD 通信开发中的实践经验。',
    content: '在车身域控制器开发中，CAN FD 通信的稳定性直接决定整车功能可靠性。本文结合实际项目，从仲裁段与数据段波特率配置、报文矩阵设计、信号字节序与缩放因子、错误帧捕获与恢复策略等方面，梳理关键设计要点与常见问题排查方法。',
    color: '#7b48d6',
    views: 2180,
    createdAt: '2026-09-05',
  },
  {
    id: 'N-004',
    title: '800V 高压平台对汽车线束提出的新要求',
    category: 'industry',
    summary: '随着 800V 高压平台普及，线束的绝缘、屏蔽与热管理能力成为整车安全的关键环节。',
    content: '800V 高压平台在提升充电效率的同时，对线束系统提出了更高要求：更高的耐压等级、更优的屏蔽效能、更强的耐热老化能力，以及可靠的高压互锁（HVIL）设计。本文分析这些变化对线束材料与结构选型的影响。',
    color: '#e07a1f',
    views: 1720,
    createdAt: '2026-08-14',
  },
  {
    id: 'N-005',
    title: '公司参展 2026 上海国际汽车零配件展览会',
    category: 'company',
    summary: '公司携电动拖车钩、新能源高压线束与车身域控制器等核心产品亮相展会。',
    content: '在 2026 上海国际汽车零配件展览会上，公司集中展示了电动拖车钩、新能源高压线束、车载以太网线束及车身域控制器等核心产品，与多家主机厂及 Tier1 供应商进行了深入交流，达成多项合作意向。',
    color: '#c0392b',
    views: 990,
    createdAt: '2026-07-28',
  },
  {
    id: 'N-006',
    title: 'UDS 诊断协议在售后故障定位中的应用',
    category: 'tech',
    summary: '介绍如何利用 UDS 服务读取故障码、数据流与执行器测试，提升售后诊断效率。',
    content: '统一诊断服务（UDS，ISO 14229）是汽车电控系统的重要诊断标准。本文结合电控产品售后场景，讲解如何通过 0x19 读取故障码、0x22 读取数据流、0x2E 写入配置、0x2F 执行器测试等服务，快速定位现场问题。',
    color: '#1668a8',
    views: 1340,
    createdAt: '2026-06-30',
  },
]
