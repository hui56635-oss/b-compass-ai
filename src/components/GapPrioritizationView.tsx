/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Filter, AlertTriangle, ArrowRight, Sparkles, Calendar, Play, CheckSquare, 
  Info, Layers, ListFilter, CheckCircle2, Zap, HelpCircle, RefreshCw
} from 'lucide-react';
import { Company, Requirement, Gap, Task } from '../types';
import { TOPIC_NAMES } from '../data';

interface GapPrioritizationViewProps {
  company: Company;
  requirements: Requirement[];
  gaps: Gap[];
  onAddGapTask: (gapId: string, suggestedTask: Task) => void;
  onUpdateGap: (gapId: string, updated: Partial<Gap>) => void;
}

export default function GapPrioritizationView({ company, requirements, gaps, onAddGapTask, onUpdateGap }: GapPrioritizationViewProps) {
  const [filterRisk, setFilterRisk] = useState<string>('all');
  const [filterDept, setFilterDept] = useState<string>('all');
  const [isGenerating, setIsGenerating] = useState<string | null>(null);

  // Sorting priorities: High risk, then Blocking target impact, then High difficulty
  const sortedGaps = [...gaps].sort((a, b) => {
    const riskScore = { high: 3, medium: 2, low: 1 };
    const impactScore = { blocking: 3, critical: 2, moderate: 1 };
    
    const scoreA = riskScore[a.riskLevel] * 10 + impactScore[a.targetImpact];
    const scoreB = riskScore[b.riskLevel] * 10 + impactScore[b.targetImpact];
    
    return scoreB - scoreA;
  });

  const filteredGaps = sortedGaps.filter(gap => {
    if (filterRisk !== 'all' && gap.riskLevel !== filterRisk) return false;
    if (filterDept !== 'all' && gap.department !== filterDept) return false;
    return true;
  });

  // Call the server to recommend a task and insert it to Roadmap
  const handleGenerateTask = async (gap: Gap) => {
    setIsGenerating(gap.id);
    const req = requirements.find(r => r.id === gap.requirementId);
    
    // Determine days remaining baseline
    let daysRemaining = 154;
    try {
      const target = new Date(company.targetDate);
      const current = new Date('2026-06-29');
      daysRemaining = Math.max(1, Math.ceil((target.getTime() - current.getTime()) / (1000 * 60 * 60 * 24)));
    } catch {}

    try {
      const response = await fetch('/api/recommend-tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          gapDescription: gap.suggestion,
          requirementName: req?.name || '标准指标',
          topicName: req ? TOPIC_NAMES[req.topicId].name : '治理环境',
          daysRemaining: daysRemaining,
          department: gap.department
        })
      });

      if (!response.ok) {
        throw new Error('Task recommend API failed');
      }

      const recommended = await response.json();

      // Create proper Task object for the Roadmap
      const newTask: Task = {
        id: `task-${Date.now()}`,
        name: recommended.name,
        topicId: req?.topicId || 'governance',
        requirementId: gap.requirementId,
        gapId: gap.id,
        assignee: getAssigneeForDept(recommended.department),
        department: recommended.department,
        dueDate: calculateDueDate(recommended.dueDateOffsetDays),
        status: 'not_started',
        riskLevel: recommended.riskLevel,
        aiSuggestedReason: recommended.aiSuggestedReason,
        isConfirmed: false,
        phase: recommended.dueDateOffsetDays <= 7 ? 'week_1' : (recommended.dueDateOffsetDays <= 30 ? 'month_1' : (recommended.dueDateOffsetDays <= 90 ? 'month_3' : 'month_6'))
      };

      onAddGapTask(gap.id, newTask);
    } catch (error) {
      console.error('Failed to generate task via API:', error);
    } finally {
      setIsGenerating(null);
    }
  };

  const getAssigneeForDept = (dept: string) => {
    switch (dept) {
      case 'HR': return '林峰 (HRD)';
      case 'Legal': return '沈越 (总法律顾问)';
      case 'ESG': return '张静 (ESG经理)';
      case 'SupplyChain': return '周海 (供应链总监)';
      case 'Finance': return '曹雪 (CFO)';
      case 'Executive': return '王鹏 (总经理办公室)';
      default: return '项目负责人';
    }
  };

  const calculateDueDate = (offsetDays: number) => {
    const d = new Date('2026-06-29'); // baseline
    d.setDate(d.getDate() + offsetDays);
    return d.toISOString().split('T')[0];
  };

  const getGapTypeLabel = (type: string) => {
    switch(type) {
      case 'no_evidence': return '未对标 (完全缺失证据)';
      case 'insufficient': return '证据不足 (缺少执行凭据)';
      case 'old_not_applicable': return '旧材料失效 (不吻合新版前置要求)';
      case 'missing_execution': return '仅有政策 (缺失常态化记录)';
      case 'missing_approval': return '管理层未确认 (缺少董事会决议)';
      default: return '发现合规缺口';
    }
  };

  const getRiskColor = (level: string) => {
    switch(level) {
      case 'high': return 'bg-red-50 text-red-700 border-red-100';
      case 'medium': return 'bg-amber-50 text-amber-700 border-amber-100';
      case 'low': return 'bg-blue-50 text-blue-700 border-blue-100';
      default: return 'bg-slate-50 text-slate-700';
    }
  };

  const getImpactBadge = (impact: string) => {
    switch(impact) {
      case 'blocking':
        return <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded text-[10px] font-bold bg-red-600 text-white animate-pulse">前置阻断项 (Blocking)</span>;
      case 'critical':
        return <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded text-[10px] font-semibold bg-red-100 text-red-800 border border-red-200">重大扣分风险 (Critical)</span>;
      case 'moderate':
        return <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded text-[10px] font-medium bg-amber-50 text-amber-800 border border-amber-200">中度缺陷 (Moderate)</span>;
      default:
        return null;
    }
  };

  const getDeptColor = (dept: string) => {
    const colors: Record<string, string> = {
      'HR': 'bg-violet-50 text-violet-700 border-violet-100',
      'Legal': 'bg-blue-50 text-blue-700 border-blue-100',
      'ESG': 'bg-emerald-50 text-emerald-700 border-emerald-100',
      'SupplyChain': 'bg-orange-50 text-orange-700 border-orange-100',
      'Finance': 'bg-teal-50 text-teal-700 border-teal-100',
      'Executive': 'bg-rose-50 text-rose-700 border-rose-100'
    };
    return colors[dept] || 'bg-slate-50 text-slate-700 border-slate-100';
  };

  return (
    <div className="space-y-6" id="gap-prioritization-view-container">
      {/* Search and Filters Header */}
      <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Layers size={18} className="text-emerald-800" />
          <div>
            <h3 className="font-bold text-sm text-slate-800">缺口诊断与优先级排序 (Gap Prioritization)</h3>
            <p className="text-xs text-slate-400">智能对标评估出的不合规细节，支持一键推荐整改计划</p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 flex-wrap">
          {/* Risk Filter */}
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <ListFilter size={14} />
            <span>风险等级:</span>
            <select
              value={filterRisk}
              onChange={(e) => setFilterRisk(e.target.value)}
              className="px-2.5 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-700"
              id="filter-gap-risk"
            >
              <option value="all">所有风险</option>
              <option value="high">高风险 (阻断项)</option>
              <option value="medium">中风险</option>
              <option value="low">低风险</option>
            </select>
          </div>

          {/* Dept Filter */}
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <span>主责部门:</span>
            <select
              value={filterDept}
              onChange={(e) => setFilterDept(e.target.value)}
              className="px-2.5 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-700"
              id="filter-gap-dept"
            >
              <option value="all">所有部门</option>
              <option value="HR">人力资源 (HR)</option>
              <option value="Legal">法务合规 (Legal)</option>
              <option value="ESG">可持续发展 (ESG)</option>
              <option value="SupplyChain">供应链采购 (SupplyChain)</option>
              <option value="Executive">总经理办公室 (Executive)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Gaps Grid */}
      <div className="space-y-4" id="gaps-list">
        {filteredGaps.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center text-slate-500 max-w-lg mx-auto">
            <CheckCircle2 size={32} className="text-emerald-700 mx-auto mb-3" />
            <h4 className="font-bold text-sm text-slate-800">未发现匹配过滤条件的合规缺口</h4>
            <p className="text-xs text-slate-400 mt-1 leading-normal">
              您的项目诊断极其良好！未发现高危阻断项。请进入【证据中心】继续人工采纳、验证其他常规要求。
            </p>
          </div>
        ) : (
          filteredGaps.map((gap) => {
            const req = requirements.find(r => r.id === gap.requirementId);
            
            return (
              <div 
                key={gap.id}
                className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-slate-100 hover:border-slate-200 transition-colors"
              >
                {/* Left panel: Gap meta info & urgency */}
                <div className="p-5 md:w-1/3 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className={`px-2 py-0.5 text-[9px] font-extrabold tracking-wide uppercase rounded-md border ${getRiskColor(gap.riskLevel)}`}>
                        {gap.riskLevel === 'high' ? '高风险 (High Risk)' : '中风险 (Medium)'}
                      </span>
                      {getImpactBadge(gap.targetImpact)}
                    </div>
                    
                    <div className="mt-3">
                      <span className="text-[10px] text-slate-400 font-mono block">对标条款: {req?.code}</span>
                      <h4 className="font-bold text-sm text-slate-800 mt-1 leading-tight">{req?.name}</h4>
                    </div>

                    <p className="text-[11px] text-red-600 font-bold bg-red-50/50 p-2 border border-red-50 rounded-lg mt-3 flex items-center gap-1">
                      <AlertTriangle size={12} className="shrink-0 text-red-600" />
                      <span>{getGapTypeLabel(gap.gapType)}</span>
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-3 border-t border-slate-50">
                    <span className="text-slate-400">整改难度: 
                      <span className={`font-bold ml-1 ${gap.difficulty === 'high' ? 'text-red-600' : 'text-slate-700'}`}>
                        {gap.difficulty === 'high' ? '高 (3个月+)' : '中 (30天内)'}
                      </span>
                    </span>
                    <span className={`px-2 py-0.5 border text-[10px] font-bold rounded ${getDeptColor(gap.department)}`}>
                      {gap.department} 牵头
                    </span>
                  </div>
                </div>

                {/* Right panel: Expert recommendations & action executor */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-5 bg-slate-50/20">
                  <div className="space-y-3">
                    <div className="flex items-center gap-1 text-xs font-bold text-slate-700">
                      <Zap size={14} className="text-amber-500 fill-amber-500" />
                      <span>B Compass AI 缺口整改指引建议</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed bg-white p-3 rounded-xl border border-slate-100 shadow-2xs">
                      {gap.suggestion}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 flex-wrap pt-2">
                    <span className="text-[10px] text-slate-400 flex items-center gap-1 leading-none">
                      <Info size={12} />
                      建议将行动分解，分配到跨部门看板中
                    </span>
                    
                    {gap.hasTask ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 px-3 py-1.5 bg-emerald-100 rounded-xl">
                        <CheckSquare size={14} />
                        已一键注入整改 Roadmap 看板
                      </span>
                    ) : (
                      <button
                        onClick={() => handleGenerateTask(gap)}
                        disabled={isGenerating !== null}
                        className="px-4 py-2 bg-slate-900 text-white hover:bg-slate-800 font-bold text-xs rounded-xl transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
                        id={`btn-generate-task-${gap.id}`}
                      >
                        {isGenerating === gap.id ? (
                          <>
                            <RefreshCw size={12} className="animate-spin" />
                            <span>Gemini 规划行动方案中...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles size={12} className="text-amber-400 fill-amber-400" />
                            <span>AI 一键生成跨部门 Roadmap 任务</span>
                            <ArrowRight size={12} />
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
