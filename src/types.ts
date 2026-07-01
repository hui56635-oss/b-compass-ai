/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Company {
  id: string;
  name: string;
  industry: string;
  scale: string; // "micro" (1-9), "small" (10-49), "medium" (50-249), "large" (250+)
  location: string;
  stage: 'recertification' | 'transition'; // 再认证 or 新标准切换
  lastCertifiedDate: string;
  targetDate: string; // 目标提交/审核时间
  hasSupplyChain: boolean;
  hasFactory: boolean;
  hasOutsource: boolean;
  existingMaterials: string[]; // ['esg_report', 'hr_handbook', 'carbon_emission', 'supplier_code', 'board_minutes']
}

export type TopicId = 'governance' | 'workers' | 'community' | 'environment' | 'customers' | 'human_rights' | 'jedi_climate';

export interface Requirement {
  id: string;
  topicId: TopicId;
  code: string;
  name: string;
  description: string;
  applicability: string;
  evidenceType: string;
  isNewStandard: boolean; // 是否是新标准新增/发生重大变化的要求
  baseDisclosure: boolean; // 是否属于基础披露要求
  riskLevel: 'high' | 'medium' | 'low';
}

export interface Evidence {
  id: string;
  name: string;
  fileSize?: string;
  type: string; // PDF, DOCX, XLSX, etc.
  uploadedAt: string;
  uploadedBy: string;
  topicId: TopicId;
  requirementId: string;
  isHistory: boolean; // 是否为历史证据
  reuseStatus: 'reusable' | 'needs_supplement' | 'not_applicable' | 'pending'; // 复用状态
  strength: 'strong' | 'medium' | 'weak' | 'pending'; // 证据强度
  status: 'missing' | 'insufficient' | 'pending_verification' | 'completed'; // 证据状态
  aiJustification: string; // AI 判断理由
  confidence: number; // 置信度 0-100
  isVerified: boolean; // 是否由人工确认
}

export interface Gap {
  id: string;
  requirementId: string;
  topicId: TopicId;
  gapType: 'no_evidence' | 'insufficient' | 'old_not_applicable' | 'missing_execution' | 'missing_approval';
  riskLevel: 'high' | 'medium' | 'low';
  targetImpact: 'blocking' | 'critical' | 'moderate'; // 截止影响
  difficulty: 'high' | 'medium' | 'low'; // 整改难度
  department: 'HR' | 'ESG' | 'SupplyChain' | 'Finance' | 'Legal' | 'Executive'; // 责任部门
  suggestion: string; // 整改建议
  hasTask: boolean; // 是否已生成任务
}

export interface Task {
  id: string;
  name: string;
  topicId: TopicId;
  requirementId: string;
  gapId?: string;
  assignee: string;
  department: 'HR' | 'ESG' | 'SupplyChain' | 'Finance' | 'Legal' | 'Executive';
  dueDate: string;
  status: 'not_started' | 'in_progress' | 'pending_review' | 'completed';
  riskLevel: 'high' | 'medium' | 'low';
  associatedEvidenceId?: string;
  aiSuggestedReason?: string;
  isConfirmed: boolean; // 人工确认状态
  phase: 'week_1' | 'month_1' | 'month_3' | 'month_6'; // 倒排阶段
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}
