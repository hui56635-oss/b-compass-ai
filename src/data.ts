/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Company, Requirement, Evidence, Gap, Task, TopicId } from './types';

export const TOPIC_NAMES: Record<TopicId, { name: string; icon: string; desc: string }> = {
  governance: {
    name: '公司治理 (Governance)',
    icon: 'Scale',
    desc: '企业使命、道德规范、利益相关者利益载入章程以及透明度机制。'
  },
  workers: {
    name: '员工关系 (Workers)',
    icon: 'Users',
    desc: '体面与公平薪酬、福利待遇、职业健康安全及员工培训。'
  },
  community: {
    name: '社区影响 (Community)',
    icon: 'Globe',
    desc: '多元包容、社区贡献、公益志愿、本地采购及供应链管理。'
  },
  environment: {
    name: '环境管理 (Environment)',
    icon: 'Leaf',
    desc: '环境管理体系、能耗与废弃物监控、循环经济及绿色采购。'
  },
  customers: {
    name: '客户价值 (Customers)',
    icon: 'HeartHandshake',
    desc: '客户隐私、产品负外部性管理、公平营销及社会/环境效益。'
  },
  human_rights: {
    name: '人权保障 (Human Rights)',
    icon: 'ShieldAlert',
    desc: '人权尽职调查 (HRDD)、劳工权益防护及供应链冲突风险防范。'
  },
  jedi_climate: {
    name: 'JEDI 与气候 (JEDI & Climate)',
    icon: 'CloudSun',
    desc: '温室气体范围1/2/3核算、1.5°C 减排目标、多元平等与包容审计。'
  }
};

export const INITIAL_REQUIREMENTS: Requirement[] = [
  // Governance
  {
    id: 'req-gov-1',
    topicId: 'governance',
    code: 'GOV 1.1',
    name: '利益相关者法律承诺条款 (Stakeholder Clause Amendment)',
    description: '新标准要求必须在公司章程 (Articles of Association) 中正式插入 B Corp Stakeholder 修正条款，承诺在经营决策中同等考量股东及所有外部利益相关者（员工、社区、环境等）的利益。',
    applicability: '所有企业（强制性前置条件）',
    evidenceType: '已盖章/登记的公司章程修正案、股东大会决议',
    isNewStandard: true,
    baseDisclosure: true,
    riskLevel: 'high'
  },
  {
    id: 'req-gov-2',
    topicId: 'governance',
    code: 'GOV 2.1',
    name: '利益相关者申诉与反馈机制 (Stakeholder Grievance Mechanism)',
    description: '企业需建立正式、公开且受保护的申诉和纠纷处理通道，允许员工、外部社区及供应商匿名提交对合规或伦理问题的投诉，并有追溯、处理及整改记录。',
    applicability: '所有企业',
    evidenceType: '申诉政策、在线申诉表单截图、历史申诉处理匿名台账',
    isNewStandard: false,
    baseDisclosure: false,
    riskLevel: 'medium'
  },

  // Workers
  {
    id: 'req-wrk-1',
    topicId: 'workers',
    code: 'WRK 1.1',
    name: '体面薪酬与公平薪资 (Fair & Living Wages)',
    description: '新标准明确要求，100% 的全职及常驻外包员工必须获得不低于其工作所在地 Living Wage（体面生活薪酬）的报酬。企业必须使用官方或认可的第三方（如 GLWC）基准模型开展对标测算。',
    applicability: '所有企业（关键核验点）',
    evidenceType: 'Living Wage 测算比对表、全员薪酬名册（脱敏）、体面薪酬提升承诺书',
    isNewStandard: true,
    baseDisclosure: true,
    riskLevel: 'high'
  },
  {
    id: 'req-wrk-2',
    topicId: 'workers',
    code: 'WRK 2.1',
    name: '员工手册、职业健康与心理关怀 (Worker Well-being & Safety)',
    description: '企业需具备书面员工福利保障政策，除了社保公积金，还要提供带薪年假、育儿假、职业健康评估、定期体检及员工心理疏导服务 (EAP)。',
    applicability: '所有企业',
    evidenceType: '完整版《员工手册》、年度体检合同、EAP 服务使用报告',
    isNewStandard: false,
    baseDisclosure: false,
    riskLevel: 'medium'
  },

  // Community
  {
    id: 'req-com-1',
    topicId: 'community',
    code: 'COM 1.1',
    name: '多元化供应及本土化采购 (Local & Diverse Procurement)',
    description: '建立多元化和包容性采购政策，跟踪并优先向属于弱势群体、女性或少数族裔所有的企业，或者距离企业总部 200 公里范围内的本土供应商采购。',
    applicability: '有显著外部供应链的企业',
    evidenceType: '本土/多元供应商认定台账、年度采购金额占比分析、绿色供应商准则',
    isNewStandard: false,
    baseDisclosure: false,
    riskLevel: 'low'
  },
  {
    id: 'req-com-2',
    topicId: 'community',
    code: 'COM 2.1',
    name: '企业社会责任与带薪志愿服务 (Paid Volunteer Time)',
    description: '提供正式的社会公益资金捐赠制度，或者明文规定允许员工每年享有至少 8-20 小时的带薪社会志愿服务时间，且志愿行动有实际记录。',
    applicability: '所有企业',
    evidenceType: '带薪志愿服务政策、员工志愿打卡记录、公益活动照片及捐赠收据',
    isNewStandard: false,
    baseDisclosure: false,
    riskLevel: 'low'
  },

  // Environment
  {
    id: 'req-env-1',
    topicId: 'environment',
    code: 'ENV 1.1',
    name: '环境管理体系 (EMS) 建设 (Environmental Management System)',
    description: '系统化监测并记录企业的资源耗用，包括用电量、用水量、废弃物产生量及温室气体直接排放，并制定有明确时间节点的年度减量目标。',
    applicability: '所有企业（生产型高要求）',
    evidenceType: '环境管理体系运行记录、能耗台账、废弃物第三方清运联单',
    isNewStandard: false,
    baseDisclosure: false,
    riskLevel: 'medium'
  },
  {
    id: 'req-env-2',
    topicId: 'environment',
    code: 'ENV 2.1',
    name: '循环经济与包材/物料绿色回收 (Circularity & Packing Recyclability)',
    description: '新标准在循环属性上提出更高要求。针对实体产品包装或高耗物料，必须提供 80% 以上的可回收、可生物降解或循环使用的材料证明，且建立对生命周期结束后的包装回收机制。',
    applicability: '实体产品/快消/零售行业',
    evidenceType: '材料环保认证报告 (如 FSC, GRS)、物料回收方案、回收商合作协议',
    isNewStandard: true,
    baseDisclosure: false,
    riskLevel: 'medium'
  },

  // Customers
  {
    id: 'req-cst-1',
    topicId: 'customers',
    code: 'CST 1.1',
    name: '客户隐私安全与数据保护伦理 (Privacy & Ethical Marketing)',
    description: '企业必须就收集客户数据进行明确授权，制定透明、清晰的个人隐私保护规则，且确保内部不采用误导、欺瞒性或基于不良算法偏见的营销策略。',
    applicability: '互联网、消费金融及大C端业务企业',
    evidenceType: '隐私保护政策协议书、合规营销声明、员工数据安全培训记录',
    isNewStandard: false,
    baseDisclosure: false,
    riskLevel: 'medium'
  },
  {
    id: 'req-cst-2',
    topicId: 'customers',
    code: 'CST 2.1',
    name: '产品负外部性效益与社会影响评估 (Negative Externalities Assessment)',
    description: '企业需要主动对自身核心产品/服务的负外部性进行审计（如电子垃圾、数字沉迷、过度包装、潜在成瘾或副反应），并针对性提供消减改良方案。',
    applicability: '所有企业',
    evidenceType: '产品负面影响专项审计报告、社会效益量化统计、改良计划书',
    isNewStandard: true,
    baseDisclosure: false,
    riskLevel: 'high'
  },

  // Human Rights
  {
    id: 'req-hr-1',
    topicId: 'human_rights',
    code: 'HR 1.1',
    name: '人权尽职调查 (Human Rights Due Diligence - HRDD)',
    description: '新标准增设的核心模块。企业需要搭建常态化、多维度的 HRDD 识别和评估框架，定期自我审计并重点排查自身运营及上下游供应链可能存在的现代奴役、强迫劳动、歧视等侵犯人权行为。',
    applicability: '所有企业（特别是具备外部代工厂或供应链企业）',
    evidenceType: '《企业人权尽职调查（HRDD）管理程序》、人权风险地图、纠偏行动计划',
    isNewStandard: true,
    baseDisclosure: true,
    riskLevel: 'high'
  },
  {
    id: 'req-hr-2',
    topicId: 'human_rights',
    code: 'HR 2.1',
    name: '供应商供应链劳工及反强迫劳动声明 (Supplier Labor Rights Declaration)',
    description: '所有核心代工厂或一级供应商必须签署反强迫劳动及反童工合规承诺。企业需每年对其进行不定期实地或线上问卷合规审计，并留存签字跟进记录。',
    applicability: '有生产供应链/仓储/代工/外包的企业',
    evidenceType: '核心供应商签署的《廉洁与社会责任协议》、供应商社会责任审计表、纠偏整改单',
    isNewStandard: true,
    baseDisclosure: false,
    riskLevel: 'high'
  },

  // JEDI & Climate
  {
    id: 'req-jc-1',
    topicId: 'jedi_climate',
    code: 'JC 1.1',
    name: '温室气体范围 1, 2, 3 碳足迹核算 (Scope 1, 2, 3 GHG Inventory)',
    description: '新标准对于气候责任大幅升级。企业除了核算自身办公或工厂用电（Scope 1、2），还必须对核心价值链（商旅、通勤、外包、所购产品上游等）的范围 3 排放进行完整核算。',
    applicability: '所有企业（关键必填项）',
    evidenceType: '年度《温室气体盘查与碳排报告》（覆盖 Scope 1/2/3）、第三方核查声明',
    isNewStandard: true,
    baseDisclosure: true,
    riskLevel: 'high'
  },
  {
    id: 'req-jc-2',
    topicId: 'jedi_climate',
    code: 'JC 2.1',
    name: '1.5°C 减排路线图与净零排放路径规划 (1.5°C Carbon Action Plan)',
    description: '企业必须承诺并在公开渠道发表 2030 年/2050 年控温 1.5°C 减排科学碳目标（SBTi），且附带通过可再生能源替代、能效升级或价值链减排等具体措施和阶段里程碑。',
    applicability: '所有企业（高气候影响优先）',
    evidenceType: '《企业净零排放行动纲要（1.5°C 路径）》、绿电采购合同/凭证',
    isNewStandard: true,
    baseDisclosure: true,
    riskLevel: 'high'
  },
  {
    id: 'req-jc-3',
    topicId: 'jedi_climate',
    code: 'JC 3.1',
    name: '多元、平等与包容性 (JEDI) 内部审计与同工同酬 (JEDI Assessment & Pay Equity)',
    description: '实施系统的内部 JEDI 审计，盘点全员及董事会在性别、种族、身体障碍等维度的多元化占比，且提供专业的薪酬不平等差距测算（如男女员工薪资比、中位数差距）。',
    applicability: '规模50人以上企业',
    evidenceType: 'JEDI 审计分析报告、同工同酬测算对比单、包容性办公环境指引',
    isNewStandard: true,
    baseDisclosure: false,
    riskLevel: 'medium'
  }
];

export const INITIAL_EVIDENCE: Evidence[] = [
  {
    id: 'ev-1',
    name: 'B Corp 历史评估材料-公司治理篇.pdf',
    fileSize: '4.2 MB',
    type: 'PDF',
    uploadedAt: '2026-06-15 14:22:01',
    uploadedBy: '张静 (ESG经理)',
    topicId: 'governance',
    requirementId: 'req-gov-1',
    isHistory: true,
    reuseStatus: 'needs_supplement',
    strength: 'medium',
    status: 'pending_verification',
    aiJustification: '该历史材料包含了 2023 版本的社会责任使命条款，但未包含针对新标准要求的“明确、同等考量外部利益相关者”的具体股东大会章程修正案。原有章程需要追加更新，并提供最新盖章扫描版。',
    confidence: 88,
    isVerified: false
  },
  {
    id: 'ev-2',
    name: '集团员工薪酬福利保障手册-2024最新版.docx',
    fileSize: '1.8 MB',
    type: 'DOCX',
    uploadedAt: '2026-06-20 10:11:32',
    uploadedBy: '林峰 (HRD)',
    topicId: 'workers',
    requirementId: 'req-wrk-2',
    isHistory: false,
    reuseStatus: 'reusable',
    strength: 'strong',
    status: 'completed',
    aiJustification: '该手册涵盖了所有福利细则、带薪休假标准、EAP心理辅导合同等。证据十分健全，可完全覆盖 WRK 2.1 关于员工心理关怀与职业安全的标准要求。',
    confidence: 95,
    isVerified: true
  },
  {
    id: 'ev-3',
    name: '集团2024能耗监控与办公排污台账.xlsx',
    fileSize: '12.4 MB',
    type: 'XLSX',
    uploadedAt: '2026-06-25 16:45:10',
    uploadedBy: '张静 (ESG经理)',
    topicId: 'environment',
    requirementId: 'req-env-1',
    isHistory: false,
    reuseStatus: 'reusable',
    strength: 'strong',
    status: 'completed',
    aiJustification: '包含了近 12 个月内所有办公区和生产基地的水耗、能耗、纸张及一般废弃物处理账单和第三方清运凭证。数据颗粒度极高，符合环境监控 EMS 标准。',
    confidence: 97,
    isVerified: true
  },
  {
    id: 'ev-4',
    name: '2030碳中和推进战略与减排倡议书.pdf',
    fileSize: '3.1 MB',
    type: 'PDF',
    uploadedAt: '2026-06-18 09:30:15',
    uploadedBy: '王鹏 (总经理办公室)',
    topicId: 'jedi_climate',
    requirementId: 'req-jc-2',
    isHistory: true,
    reuseStatus: 'needs_supplement',
    strength: 'medium',
    status: 'insufficient',
    aiJustification: '历史减排倡议书提供了碳中和意向和部分直接用电减排措施，但缺少针对新标准 1.5°C 行动路线的量化科学碳目标（SBTi 对标），且未提供管理层或董事会的书面认可与签字。',
    confidence: 84,
    isVerified: false
  }
];

export const INITIAL_GAPS: Gap[] = [
  {
    id: 'gap-1',
    requirementId: 'req-gov-1',
    topicId: 'governance',
    gapType: 'old_not_applicable',
    riskLevel: 'high',
    targetImpact: 'blocking',
    difficulty: 'medium',
    department: 'Legal',
    suggestion: '章程中仅有“支持环保及公益”的历史描述，不符合新标准对公司组织法层面的法律强约束要求。必须起草最新的董事会/股东会《章程修正案》，写入“利益相关者利益同等优先”的法律豁免条款，并在工商局完成合规备案（或在董事会章程中加盖公章）。',
    hasTask: true
  },
  {
    id: 'gap-2',
    requirementId: 'req-wrk-1',
    topicId: 'workers',
    gapType: 'no_evidence',
    riskLevel: 'high',
    targetImpact: 'blocking',
    difficulty: 'high',
    department: 'HR',
    suggestion: '目前企业完全缺乏体面薪酬（Living Wage）的对标测算工具和数据台账。由于新标准此项为“前置阻断条件”，应优先引入 GLWC（全球体面生活工资联盟）对标框架，计算各运营地（如北京、深圳、工厂所在地）的 Living Wage 基准，并进行脱敏比对分析，如有低于基准者须启动薪资补差行动。',
    hasTask: true
  },
  {
    id: 'gap-3',
    requirementId: 'req-hr-1',
    topicId: 'human_rights',
    gapType: 'no_evidence',
    riskLevel: 'high',
    targetImpact: 'critical',
    difficulty: 'high',
    department: 'Executive',
    suggestion: '企业尚未制定正式的《人权管理程序》或针对供应链的侵犯风险排查（HRDD）。建议新设由高管挂帅的人权合规小组，建立首个《人权红线清单》，发布员工与供应链风险排查报告（包含匿名工会调查或供应商评估）。',
    hasTask: true
  },
  {
    id: 'gap-4',
    requirementId: 'req-jc-1',
    topicId: 'jedi_climate',
    gapType: 'insufficient',
    riskLevel: 'high',
    targetImpact: 'critical',
    difficulty: 'medium',
    department: 'ESG',
    suggestion: '目前数据仅有范围 1 和范围 2，在代表核心上下游流动的范围 3（Scope 3）温室气体排放（商旅、物流、采购产品生命周期）核算完全处于空白状态。需要购买或引入范围 3 盘查模板，梳理供应商能耗，补充碳足迹核算报告。',
    hasTask: true
  },
  {
    id: 'gap-5',
    requirementId: 'req-jc-3',
    topicId: 'jedi_climate',
    gapType: 'missing_execution',
    riskLevel: 'medium',
    targetImpact: 'moderate',
    difficulty: 'medium',
    department: 'HR',
    suggestion: '企业在《员工手册》里包含了同工同酬声明，但没有任何实际执行审计台账或男女比例薪酬差距的客观计算表。应立即由 HR 提取去名化薪水表计算男女薪资均值、中位数差距并留存 AI 审计记录。',
    hasTask: false
  }
];

export const INITIAL_TASKS: Task[] = [
  {
    id: 'task-1',
    name: '股东大会审议章程修正案（添加 B Corp 利益相关者专属条款）',
    topicId: 'governance',
    requirementId: 'req-gov-1',
    gapId: 'gap-1',
    assignee: '沈越 (总法律顾问)',
    department: 'Legal',
    dueDate: '2026-07-31',
    status: 'in_progress',
    riskLevel: 'high',
    associatedEvidenceId: 'ev-1',
    aiSuggestedReason: '此项是公司治理中必不可少的阻断性条款。AI 根据历史章程材料发现无直接条款，因此提请在 7 月底的股东大会中进行审议并通过签署。',
    isConfirmed: true,
    phase: 'week_1'
  },
  {
    id: 'task-2',
    name: '开展三大办公区/工厂全员 Living Wage 薪酬数据核准与测算对标',
    topicId: 'workers',
    requirementId: 'req-wrk-1',
    gapId: 'gap-2',
    assignee: '林峰 (HRD)',
    department: 'HR',
    dueDate: '2026-08-15',
    status: 'not_started',
    riskLevel: 'high',
    aiSuggestedReason: '这是体面薪酬的阻断项，必须全员通关。AI 建议于首月内对全国 3 个主要运营据点和供应链物流人员的最低薪资和福利津贴开展全面比对。',
    isConfirmed: true,
    phase: 'month_1'
  },
  {
    id: 'task-3',
    name: '编制第一版《B Corp 新标准框架下企业人权尽职调查（HRDD）指引》',
    topicId: 'human_rights',
    requirementId: 'req-hr-1',
    gapId: 'gap-3',
    assignee: '王鹏 (总办主任)',
    department: 'Executive',
    dueDate: '2026-09-30',
    status: 'not_started',
    riskLevel: 'high',
    aiSuggestedReason: '人权尽职调查是新标准重点考查方向。必须在准备期的 3 个月内建立程序性文件，设立风控地图并由管理层审批。',
    isConfirmed: true,
    phase: 'month_3'
  },
  {
    id: 'task-4',
    name: '针对商旅通勤与上游供应商采购启动范围 3 (Scope 3) 碳排测算',
    topicId: 'jedi_climate',
    requirementId: 'req-jc-1',
    gapId: 'gap-4',
    assignee: '张静 (ESG经理)',
    department: 'ESG',
    dueDate: '2026-10-31',
    status: 'in_progress',
    riskLevel: 'high',
    associatedEvidenceId: 'ev-4',
    aiSuggestedReason: '温室气体范围 3 数据收集由于依赖外部供应商、销售和财务流，数据拉取复杂。AI 建议将此项作为具有中等难度的核心任务，提前在第 3 个月集中攻坚。',
    isConfirmed: true,
    phase: 'month_3'
  }
];

export const INITIAL_COMPANY: Company = {
  id: 'comp-101',
  name: '星宇可持续消费品有限公司 (Starry Sustainable Goods Ltd.)',
  industry: '快消零售 / 日化服装 (Consumer Goods & Apparel)',
  scale: 'medium',
  location: '中国上海 (Shanghai, China)',
  stage: 'transition', // 新标准切换
  lastCertifiedDate: '2023-11-15',
  targetDate: '2026-11-30', // 还有 154 天
  hasSupplyChain: true,
  hasFactory: true,
  hasOutsource: true,
  existingMaterials: ['esg_report', 'hr_handbook', 'carbon_emission', 'supplier_code']
};
