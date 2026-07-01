/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Scale, Users, Globe, Leaf, HeartHandshake, ShieldAlert, CloudSun,
  AlertTriangle, Clock, TrendingUp, Sparkles, ChevronRight, CheckCircle, ShieldCheck
} from 'lucide-react';
import { Company, Requirement, Evidence, Gap, Task, TopicId } from '../types';
import { TOPIC_NAMES } from '../data';

interface DashboardViewProps {
  company: Company;
  requirements: Requirement[];
  evidences: Evidence[];
  gaps: Gap[];
  tasks: Task[];
  onNavigate: (tab: string) => void;
}

export default function DashboardView({ company, requirements, evidences, gaps, tasks, onNavigate }: DashboardViewProps) {
  // Calculate date difference dynamically
  const getDaysRemaining = () => {
    try {
      const target = new Date(company.targetDate);
      const current = new Date('2026-06-29'); // Fixed current baseline from metadata
      const diffTime = target.getTime() - current.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays > 0 ? diffDays : 0;
    } catch {
      return 154; // Default fallback
    }
  };

  const daysRemaining = getDaysRemaining();

  // Dynamic metrics based on state
  const completedReqsCount = requirements.filter(req => {
    // A requirement is "met" if there is an evidence associated with it which is "completed" or "pending_verification"
    const matchedEv = evidences.find(ev => ev.requirementId === req.id);
    return matchedEv && (matchedEv.status === 'completed' || matchedEv.status === 'pending_verification');
  }).length;

  const totalReqsCount = requirements.length;
  const readinessPercentage = Math.round((completedReqsCount / totalReqsCount) * 100);

  // Strength breakdown
  const strongCount = evidences.filter(ev => ev.strength === 'strong').length;
  const mediumCount = evidences.filter(ev => ev.strength === 'medium').length;
  const weakCount = evidences.filter(ev => ev.strength === 'weak').length;
  const totalEvidence = evidences.length;

  // Gaps counts
  const highRiskGaps = gaps.filter(g => g.riskLevel === 'high');
  const highRiskGapsCount = highRiskGaps.length;
  const totalGapsCount = gaps.length;

  // Tasks progress
  const completedTasksCount = tasks.filter(t => t.status === 'completed').length;
  const pendingTasks = tasks.filter(t => t.status !== 'completed');
  const totalTasksCount = tasks.length;

  // Topic mapping details
  const getTopicProgress = (topicId: TopicId) => {
    const topicReqs = requirements.filter(r => r.topicId === topicId);
    const completedTopicReqs = topicReqs.filter(req => {
      const matchedEv = evidences.find(ev => ev.requirementId === req.id);
      return matchedEv && (matchedEv.status === 'completed' || matchedEv.status === 'pending_verification');
    }).length;
    
    const count = topicReqs.length;
    const pct = count > 0 ? Math.round((completedTopicReqs / count) * 100) : 0;
    
    // Determine risk in topic: high risk if there are high risk gaps in this topic
    const hasHighRiskGap = gaps.some(g => g.topicId === topicId && g.riskLevel === 'high');
    return { pct, count, completed: completedTopicReqs, hasHighRiskGap };
  };

  // Helper to map icons
  const getIcon = (topicId: TopicId) => {
    switch(topicId) {
      case 'governance': return <Scale size={18} className="text-slate-800" />;
      case 'workers': return <Users size={18} className="text-slate-800" />;
      case 'community': return <Globe size={18} className="text-slate-800" />;
      case 'environment': return <Leaf size={18} className="text-slate-800" />;
      case 'customers': return <HeartHandshake size={18} className="text-slate-800" />;
      case 'human_rights': return <ShieldAlert size={18} className="text-slate-800" />;
      case 'jedi_climate': return <CloudSun size={18} className="text-slate-800" />;
    }
  };

  // Forecasting text
  const getForecastMessage = () => {
    if (highRiskGapsCount > 3) {
      return {
        status: 'danger',
        title: '进度极其严峻 (Critically Delayed)',
        desc: `当前仍存有 ${highRiskGapsCount} 项高风险合规阻断项（如体面薪酬、人权尽职调查等）未获实质证据支撑，按当前推进速度有延期审核风险。`,
        color: 'text-red-700 bg-red-50 border-red-100'
      };
    } else if (highRiskGapsCount > 0) {
      return {
        status: 'warning',
        title: '需要加速整改 (At Risk)',
        desc: `距离截止提交还有 ${daysRemaining} 天。整体证据筹备率已达 ${readinessPercentage}%，但仍有 ${highRiskGapsCount} 项高风险缺口等待生成审计台账。建议拉通 HR 与 Legal 部门加速攻坚。`,
        color: 'text-amber-700 bg-amber-50 border-amber-100'
      };
    } else {
      return {
        status: 'success',
        title: '筹备基本安全 (On Track)',
        desc: `当前没有未落实任务的阻断性高风险缺口。按当前协作效率，预计将提早完成所有材料归集，符合顺利切换再认证预期。`,
        color: 'text-emerald-700 bg-emerald-50 border-emerald-100'
      };
    }
  };

  const forecast = getForecastMessage();

  return (
    <div className="space-y-6" id="dashboard-view-container">
      
      {/* Top Banner with Countdown & Forecast in Bento Grid Arrangement */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Card: Countdown (Dark Bento Style) */}
        <div className="bento-card bento-card-dark min-h-[220px] justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-10 -mt-10 w-44 h-44 bg-slate-800 rounded-full opacity-30 blur-md pointer-events-none" />
          <span className="stat-label text-slate-400">距离提交截止 / DISTANCE TO DEADLINE</span>
          <div className="flex-1 flex flex-col justify-center items-center my-3">
            <span className="text-6xl font-extrabold tracking-tighter text-white font-sans">{daysRemaining}</span>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1">Days Remaining</span>
          </div>
          <div className="w-full px-4 py-2.5 bg-white/10 rounded-xl border border-white/10 flex items-center justify-between text-xs font-medium">
            <span>目标日期: {company.targetDate}</span>
            <span className="text-[10px] bg-red-500 text-white px-2 py-0.5 rounded-full font-bold">加急</span>
          </div>
        </div>

        {/* Right Card: AI key diagnostics */}
        <div className="bento-card col-span-1 lg:col-span-2 bg-white flex flex-col justify-between">
          <span className="stat-label">AI 关键诊断洞察 & 预测 / AI INSIGHTS</span>
          
          <div className="flex-1 space-y-3 mt-3 overflow-y-auto pr-2 max-h-[160px]">
            {/* Dynamic primary forecast notice */}
            <div className={`p-3.5 border-l-4 rounded-r-xl ${
              forecast.status === 'danger' 
                ? 'bg-rose-50 border-rose-500 text-rose-800' 
                : forecast.status === 'warning'
                ? 'bg-amber-50 border-amber-500 text-amber-800'
                : 'bg-emerald-50 border-emerald-500 text-emerald-800'
            }`}>
              <h4 className="text-xs font-bold flex items-center gap-1.5 uppercase tracking-wide">
                {forecast.title}
                {forecast.status === 'success' ? <ShieldCheck size={14} className="text-emerald-600 shrink-0" /> : <AlertTriangle size={14} className="text-amber-500 shrink-0 animate-pulse" />}
              </h4>
              <p className="text-[11px] leading-relaxed mt-1 opacity-90">{forecast.desc}</p>
            </div>

            {/* Contextual insight resembling Design HTML */}
            <div className="p-3.5 bg-blue-50 border-l-4 border-blue-500 rounded-r-xl text-blue-800">
              <h4 className="text-xs font-bold uppercase tracking-wide">旧证据可复用率高 / REUSE POTENTIAL</h4>
              <p className="text-[11px] leading-relaxed mt-1 opacity-90">
                环境管理系统的 ISO 14001 证书可直接支撑 85% 的环境模块新要求，建议立即在证据中心关联该文件。
              </p>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-slate-400 font-medium">上期再认证记录: {company.lastCertifiedDate}</span>
            <button 
              onClick={() => onNavigate('roadmap')}
              className="text-xs font-bold flex items-center gap-1 text-slate-800 hover:text-slate-900 hover:underline"
              id="dashboard-btn-to-roadmap"
            >
              查看整改时间表
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

      </div>

      {/* Dynamic Gauge & Progress (Three Middle Bento Cards) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Card 1: Circular Gauge */}
        <div className="bento-card items-center justify-center text-center bg-white">
          <span className="stat-label mb-4">整体再认证准备度 / Overall Readiness</span>
          
          <div className="relative flex items-center justify-center w-36 h-36 my-1">
            {/* SVG circle gauge */}
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="72"
                cy="72"
                r="62"
                className="text-slate-100"
                strokeWidth="10"
                stroke="currentColor"
                fill="transparent"
              />
              <circle
                cx="72"
                cy="72"
                r="62"
                className="text-slate-800 transition-all duration-1000 ease-out"
                strokeWidth="10"
                strokeDasharray={390}
                strokeDashoffset={390 - (390 * readinessPercentage) / 100}
                strokeLinecap="round"
                stroke="currentColor"
                fill="transparent"
              />
            </svg>
            <div className="absolute text-center">
              <span className="text-3xl font-black text-slate-800 font-sans tracking-tight">{readinessPercentage}%</span>
              <p className="text-[10px] text-slate-400 font-bold mt-0.5 uppercase tracking-wider">通过率</p>
            </div>
          </div>

          <p className="text-xs text-slate-500 mt-4 leading-relaxed">
            共满足对标指标要求 <span className="font-bold text-slate-800">{completedReqsCount}</span> / <span>{totalReqsCount}</span> 项
          </p>
        </div>

        {/* Card 2: Evidence Strength */}
        <div className="bento-card justify-between bg-white">
          <div>
            <span className="stat-label mb-4 block">证据强度分布 / Evidence Strength</span>
            <div className="space-y-3.5 mt-2">
              <div>
                <div className="flex justify-between text-[11px] text-slate-600 mb-1 font-medium">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 bg-emerald-600 rounded-full" />
                    强证据 (Policy + Audit)
                  </span>
                  <span className="font-bold">{strongCount} 份</span>
                </div>
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-600 h-full rounded-full" style={{ width: `${totalEvidence > 0 ? (strongCount/totalEvidence)*100 : 0}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-slate-600 mb-1 font-medium">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 bg-amber-500 rounded-full" />
                    中等证据 (Policy Only)
                  </span>
                  <span className="font-bold">{mediumCount} 份</span>
                </div>
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-amber-500 h-full rounded-full" style={{ width: `${totalEvidence > 0 ? (mediumCount/totalEvidence)*100 : 0}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-slate-600 mb-1 font-medium">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 bg-red-500 rounded-full" />
                    弱证据 (PPT / Declarative)
                  </span>
                  <span className="font-bold">{weakCount} 份</span>
                </div>
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-red-500 h-full rounded-full" style={{ width: `${totalEvidence > 0 ? (weakCount/totalEvidence)*100 : 0}%` }} />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 mt-4 flex items-center justify-between text-xs">
            <span className="text-slate-400 font-medium">已关联台账: {totalEvidence} 份</span>
            <button className="text-slate-800 font-bold hover:underline" onClick={() => onNavigate('evidence')}>进入证据中心 &gt;</button>
          </div>
        </div>

        {/* Card 3: Action Gap Stats */}
        <div className="bento-card justify-between bg-white">
          <div>
            <span className="stat-label mb-4 block">合规缺口与整改进度 / Action Status</span>
            <div className="grid grid-cols-2 gap-3.5 mt-2">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-center flex flex-col justify-center">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">合规缺口</span>
                <span className="text-2xl font-bold text-slate-800">{totalGapsCount}</span>
                {highRiskGapsCount > 0 && (
                  <span className="text-[10px] text-red-600 font-bold block mt-1">含 {highRiskGapsCount} 项阻断</span>
                )}
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-center flex flex-col justify-center">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">整改任务</span>
                <span className="text-2xl font-bold text-slate-800">{completedTasksCount}/{totalTasksCount}</span>
                <span className="text-[10px] text-slate-500 font-medium block mt-1">
                  完成率 {totalTasksCount > 0 ? Math.round((completedTasksCount/totalTasksCount)*100) : 0}%
                </span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 mt-4 flex items-center justify-between text-xs">
            <span className="flex items-center gap-1 text-slate-400 font-medium">
              <Sparkles size={14} className="text-amber-500" />
              <span>AI 建议整改行动</span>
            </span>
            <button className="text-slate-800 font-bold hover:underline" onClick={() => onNavigate('gaps')}>解决合规缺口 &gt;</button>
          </div>
        </div>

      </div>

      {/* Seven Topics Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="stat-label">七大核心议题对标状态 / SEVEN CORE TOPICS MATRIX</span>
          <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider hidden sm:inline">governance / workers / community / environment / customers / human rights / jedi</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" id="dashboard-topics-grid">
          {(Object.keys(TOPIC_NAMES) as TopicId[]).map((topicId) => {
            const progress = getTopicProgress(topicId);
            const detail = TOPIC_NAMES[topicId];
            return (
              <div 
                key={topicId}
                className="bento-card hover:shadow-md cursor-pointer group justify-between"
                onClick={() => onNavigate('evidence')}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-slate-100 rounded-lg shrink-0 group-hover:bg-slate-200 transition-colors">
                        {getIcon(topicId)}
                      </div>
                      <span className="font-bold text-xs text-slate-800 tracking-tight">{detail.name}</span>
                    </div>
                    {progress.hasHighRiskGap ? (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-red-50 text-red-700 text-[9px] rounded font-bold uppercase border border-red-100 animate-pulse">
                        <AlertTriangle size={8} />
                        高危
                      </span>
                    ) : (
                      progress.pct === 100 && (
                        <span className="inline-flex items-center px-1.5 py-0.5 bg-emerald-50 text-emerald-800 text-[9px] rounded font-bold">
                          <CheckCircle size={8} className="mr-0.5" />
                          对标完成
                        </span>
                      )
                    )}
                  </div>
                  <p className="text-[10px] text-slate-400 line-clamp-2 mt-1 leading-normal">{detail.desc}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-50">
                  <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1.5">
                    <span>证据覆盖率: <span className="font-bold text-slate-800">{progress.pct}%</span></span>
                    <span>{progress.completed} / {progress.count} 要求满足</span>
                  </div>
                  <div className="progress-bar-bg">
                    <div 
                      className="progress-bar-fill transition-all duration-700" 
                      style={{ width: `${progress.pct}%` }} 
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Row: High Risk Gaps & Upcoming Roadmap in Bento Arrangement */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* High Risk Gaps Blockers */}
        <div className="bento-card bg-white justify-between">
          <div className="space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-50">
              <span className="stat-label text-slate-500">高风险缺口 & 阻断项 / RISK GAPS & BLOCKERS</span>
              <span className="text-xs text-slate-800 font-semibold cursor-pointer hover:underline" onClick={() => onNavigate('gaps')}>查看全部</span>
            </div>
            
            <div className="space-y-3">
              {highRiskGaps.length > 0 ? (
                highRiskGaps.slice(0, 2).map((gap, index) => {
                  const req = requirements.find(r => r.id === gap.requirementId);
                  return (
                    <div 
                      key={gap.id}
                      onClick={() => onNavigate('gaps')}
                      className="flex items-center justify-between p-3 border border-slate-100 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                        <div className="text-xs">
                          <p className="font-bold text-slate-800">{req?.name || '高风险未对标阻断项'}</p>
                          <p className="text-slate-400 text-[10px] mt-0.5">负责部门: {gap.department}</p>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 bg-rose-50 text-rose-600 text-[10px] font-bold rounded-md uppercase border border-rose-100 shrink-0">
                        P0 阻断
                      </span>
                    </div>
                  );
                })
              ) : (
                <div className="p-4 border border-slate-100 border-dashed rounded-xl text-center text-xs text-slate-400">
                  <CheckCircle size={18} className="text-emerald-500 mx-auto mb-2" />
                  当前没有未整改的高风险阻断项
                </div>
              )}
            </div>
          </div>
          
          <p className="text-[10px] text-slate-400 mt-4 leading-normal">
            * 含有 P0 阻断级的缺口必须在提交前 100% 解决，否则直接触发 B Corp 一票否决。
          </p>
        </div>

        {/* Upcoming Tasks Roadmap */}
        <div className="bento-card bg-white justify-between">
          <div className="space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-50">
              <span className="stat-label text-slate-500">近期整改 Roadmap / ROADMAP TASKS</span>
              <span className="text-xs text-slate-800 font-semibold cursor-pointer hover:underline" onClick={() => onNavigate('roadmap')}>整改看板</span>
            </div>

            <div className="relative ml-2 border-l-2 border-slate-100 pl-4 space-y-4 py-1">
              {pendingTasks.length > 0 ? (
                pendingTasks.slice(0, 2).map((task, index) => (
                  <div key={task.id} className="relative font-medium text-xs">
                    <span className="absolute -left-[21px] top-1 w-2.5 h-2.5 bg-slate-900 rounded-full border-2 border-white" />
                    <p className="text-slate-400 mb-0.5 text-[10px] font-bold uppercase tracking-wide">优先级: {task.riskLevel === 'high' ? '高' : '中'}</p>
                    <p className="text-slate-800 font-semibold truncate max-w-[320px]">{task.name}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">责任人: {task.assignee} | 截止: {task.dueDate}</p>
                  </div>
                ))
              ) : (
                <div className="text-xs text-slate-400 py-2">
                  <CheckCircle size={16} className="text-emerald-500 inline-block mr-1.5" />
                  目前没有待办整改任务，大盘状态安全。
                </div>
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 mt-4 flex items-center justify-between text-xs">
            <span className="text-slate-400 font-medium">总待办任务数: {pendingTasks.length} 项</span>
            <button 
              onClick={() => onNavigate('roadmap')}
              className="text-slate-800 font-bold hover:underline"
            >
              去整改 &gt;
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}
