/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { 
  Sparkles, ShieldCheck, AlertTriangle, Calendar, Users, Scale, 
  Leaf, ShieldAlert, HeartHandshake, CloudSun, ChevronRight, ArrowLeft, 
  Check, Info, FileText, ChevronLeft, Lightbulb
} from 'lucide-react';
import { Company, TopicId } from '../types';
import { TOPIC_NAMES } from '../data';

interface AIPlanProposalViewProps {
  company: Company;
  onConfirm: () => void;
  onBackToSurvey: () => void;
}

interface ProposalPhase {
  id: string;
  time: string;
  title: string;
  topicId: TopicId | 'all';
  focus: string;
  milestone: string;
  department: string;
  aiTip: string;
  outcome: string;
}

export default function AIPlanProposalView({ company, onConfirm, onBackToSurvey }: AIPlanProposalViewProps) {
  const [confirmedPhases, setConfirmedPhases] = useState<string[]>(['phase-1', 'phase-2', 'phase-3', 'phase-4']);
  const [hoveredPhase, setHoveredPhase] = useState<string | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Calculate dynamic days remaining
  const getDaysRemaining = () => {
    try {
      const target = new Date(company.targetDate);
      const current = new Date('2026-06-29'); // Baseline local time
      const diffTime = target.getTime() - current.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays > 0 ? diffDays : 154;
    } catch {
      return 154;
    }
  };

  const daysRemaining = getDaysRemaining();

  // Dynamic diagnostic findings based on survey input
  const diagnosticInsights = [
    {
      id: 'insight-1',
      type: 'success',
      text: `已勾选已有历史材料 ${company.existingMaterials.length} 项（包括 ${
        company.existingMaterials.includes('hr_handbook') ? '员工手册、' : ''
      }${
        company.existingMaterials.includes('esg_report') ? 'ESG 报告等' : '其他文件'
      }）。部分历史条款可复用度预估达 **65%**，前期治理对标可缩短约 10-14 天攻坚耗时。`
    },
    ...(company.hasSupplyChain ? [{
      id: 'insight-2',
      type: 'warning',
      text: "评估结论：因企业涉及【外部实体供应链及代工工厂】，根据 B Corp 2026 新规，系统已强制将【供应链绿色采购准则 (GOV 2.1 / COM 1.1)】与【人权尽责调查 (HRDD 1.1)】升级为 P0 级首要阻断性整改项。"
    }] : []),
    ...(company.stage === 'transition' ? [{
      id: 'insight-3',
      type: 'info',
      text: "评估结论：本次定位为【B Corp 2026 新老标准切换模式】。环境板块新增的 1.5°C 绝对温控减排路线图与 GHG Scope 3 测算为核心提分项，建议于第 3 个月提前布局。"
    }] : [{
      id: 'insight-3',
      type: 'info',
      text: "评估结论：本次定位为【经典标准再认证模式】。重点工作在于 7 大核心议题证据的更新审计与常态化执行台账的补充拉通。"
    }])
  ];

  // recommended plan phases
  const proposalPhases: ProposalPhase[] = [
    {
      id: 'phase-1',
      time: '第 1-2 周 (Week 1-2)',
      title: '治理基线与法律条款修改',
      topicId: 'governance',
      focus: '修改公司利益相关者章程条款，导入已有历史资产，启动 AI 对标初审',
      milestone: '通过并签署含有利益相关者修正条款的股东大会决议案，在证据中心关联历史底稿',
      department: '法务合规 (Legal) / 董事会办公室',
      aiTip: '系统检测到您已具备董事会决议记录。可直接使用 AI 模板快速填充 B Corp 标准条款修正案，首周直接在“证据中心”提交合规备案。',
      outcome: '股东大会决议案、利益相关者法律条款完成签署'
    },
    {
      id: 'phase-2',
      time: '第 3-6 周 (Month 1)',
      title: '体面薪资测算与员工关怀对标',
      topicId: 'workers',
      focus: '启动对全国 3 个主要运营据点和常驻外包保洁保安团队的 Living Wage 薪资测算，并对标当地体面水平。建立正式申诉与反馈流程。',
      milestone: '完成脱敏版全员薪酬名册测算比对表，匿名反馈系统正式上线',
      department: '人力资源 (HR) / 总办',
      aiTip: '体面生活薪资是 2026 认证体系中的前置红线。若核算发现有少于该基准的员工，需立即制定补充福利或基础薪酬提升计划。',
      outcome: 'Living Wage 测算底稿、匿名反馈及纠纷处理流程规范'
    },
    {
      id: 'phase-3',
      time: '第 7-12 周 (Month 3)',
      title: '供应链人权尽调与碳排拉通',
      topicId: 'human_rights',
      focus: '编制首版《人权尽职调查指引 (HRDD)》及供应链风险图谱；拉通上游主力供应商，发放绿色采购能耗问卷，启动 Scope 1/2/3 碳测算。',
      milestone: '主力供应商签署《采购准则守则》覆盖率达 80% 以上，确定温室气体减排基准线',
      department: '可持续发展 (ESG) / 采购供应链 (Supply Chain)',
      aiTip: 'Scope 3 数据收集由于依赖外部供应商协同，难度系数偏高。建议提早在第 3 个月启动该阶段任务，由 ESG 经理沈越牵头。',
      outcome: '人权保障风控地图、Scope 3 采购碳排底稿、采购守则盖章版'
    },
    {
      id: 'phase-4',
      time: '第 13-24 周 (Month 6)',
      title: '终审对标评估与专报汇编',
      topicId: 'all',
      focus: '进行全盘 7 大议题合规度终期智能核验，补齐各部门常态化执行记录。由 CEO 批准一键汇编管理层专报，正式向 B Lab 递交审查。',
      milestone: '7 大核心议题证据完全覆盖，高危阻断项 100% 闭环，完成报告汇编',
      department: '管委会办公室 / 首席执行官 (CEO) / 各部门代表',
      aiTip: '截止期前 1 个月启动全流程预审。届时，专报中心可一键导出标准审计台账与管理层汇报 PPT 简报。',
      outcome: 'B Corp 就绪评估专报、全盘再认证证据链、B Lab 递交回执'
    }
  ];

  const togglePhaseConfirmation = (id: string) => {
    setConfirmedPhases(prev => 
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    );
  };

  const getTopicIcon = (topicId: TopicId | 'all') => {
    switch (topicId) {
      case 'governance': return <Scale size={16} className="text-blue-500" />;
      case 'workers': return <Users size={16} className="text-emerald-500" />;
      case 'human_rights': return <ShieldAlert size={16} className="text-rose-500" />;
      case 'jedi_climate': return <CloudSun size={16} className="text-amber-500" />;
      default: return <Sparkles size={16} className="text-slate-500" />;
    }
  };

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const { scrollLeft, clientWidth } = scrollContainerRef.current;
      const scrollTo = direction === 'left' 
        ? scrollLeft - clientWidth * 0.7 
        : scrollLeft + clientWidth * 0.7;
      scrollContainerRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col items-center justify-center p-4 md:p-8" id="ai-plan-proposal-container">
      <div className="max-w-6xl w-full bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden flex flex-col md:min-h-[85vh]">
        
        {/* Dynamic AI Banner Header */}
        <div className="bg-slate-900 px-6 md:px-8 py-6 text-white shrink-0 relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-slate-800 rounded-full opacity-40 blur-xl pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2.5 py-0.5 bg-blue-500 text-white rounded-full text-[10px] font-bold uppercase tracking-wider">Phase 2: PLAN PROPOSAL</span>
                <span className="flex items-center gap-1 text-xs text-amber-400 font-bold">
                  <Sparkles size={12} className="animate-pulse" /> AI 倒排就绪方案
                </span>
              </div>
              <h2 className="text-xl md:text-2xl font-black tracking-tight">AI 诊断报告 & 推荐再认证倒排 Roadmap</h2>
              <p className="text-xs text-slate-400 mt-1">
                根据您在 **{company.name || '企业画像'}** 的输入，B Compass 已经为您智能计算并动态倒排了最适配的执行周期。
              </p>
            </div>
            
            {/* Days remaining badge */}
            <div className="bg-white/10 border border-white/10 px-5 py-3 rounded-2xl flex flex-col items-center shrink-0">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">距离目标截止期</span>
              <span className="text-2xl md:text-3xl font-extrabold text-white font-sans">{daysRemaining} 天</span>
              <span className="text-[9px] text-slate-400 mt-0.5 font-medium">目标: {company.targetDate}</span>
            </div>
          </div>
        </div>

        {/* Content Body split into Diagnosis insights and Scrollable Roadmap */}
        <div className="flex-1 p-6 md:p-8 space-y-6 flex flex-col justify-between">
          
          {/* Top Panel: AI Diagnosis Conclusion */}
          <div className="space-y-3">
            <h3 className="font-bold text-xs text-slate-500 tracking-wider uppercase flex items-center gap-1.5">
              <Info size={14} className="text-slate-800" /> AI 诊断大盘意见 / DIAGNOSTIC REPORT
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {diagnosticInsights.map((insight, idx) => (
                <div 
                  key={insight.id}
                  className={`p-4 rounded-2xl border text-xs leading-relaxed transition-all hover:shadow-xs flex items-start gap-2.5 ${
                    insight.type === 'warning'
                      ? 'bg-rose-50/50 border-rose-100 text-slate-700'
                      : insight.type === 'success'
                      ? 'bg-emerald-50/50 border-emerald-100 text-slate-700'
                      : 'bg-blue-50/50 border-blue-100 text-slate-700'
                  }`}
                >
                  {insight.type === 'warning' ? (
                    <AlertTriangle size={16} className="text-rose-500 shrink-0 mt-0.5 animate-pulse" />
                  ) : insight.type === 'success' ? (
                    <ShieldCheck size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <Lightbulb size={16} className="text-blue-500 shrink-0 mt-0.5" />
                  )}
                  <p>{insight.text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Middle Panel: Horizontal Swipeable/Scrollable Roadmap */}
          <div className="space-y-3 flex-1 flex flex-col">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-xs text-slate-500 tracking-wider uppercase flex items-center gap-1.5">
                <Calendar size={14} className="text-slate-800" />
                横向滚动的推荐阶段大纲 / RECOMMENDATION TIMELINE
              </h3>
              
              {/* Manual scrolling buttons */}
              <div className="flex items-center gap-1">
                <button 
                  onClick={() => scroll('left')}
                  className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 border border-slate-200 transition-colors cursor-pointer"
                  title="向左滚动"
                >
                  <ChevronLeft size={16} />
                </button>
                <button 
                  onClick={() => scroll('right')}
                  className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 border border-slate-200 transition-colors cursor-pointer"
                  title="向右滚动"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            {/* Horizontal Timeline row */}
            <div 
              ref={scrollContainerRef}
              className="flex gap-4 overflow-x-auto pb-4 pt-1 snap-x scrollbar-thin scrollbar-thumb-slate-300 scroll-smooth pr-6"
              id="plan-horizontal-timeline-container"
            >
              {proposalPhases.map((phase, index) => {
                const isConfirmed = confirmedPhases.includes(phase.id);
                const isHovered = hoveredPhase === phase.id;
                
                return (
                  <div
                    key={phase.id}
                    onMouseEnter={() => setHoveredPhase(phase.id)}
                    onMouseLeave={() => setHoveredPhase(null)}
                    className={`min-w-[280px] md:min-w-[340px] max-w-[340px] flex-1 bg-white border rounded-2xl p-5 shadow-xs transition-all duration-300 snap-start flex flex-col justify-between cursor-pointer relative group ${
                      isConfirmed 
                        ? 'border-slate-800 ring-1 ring-slate-800 bg-slate-50/10' 
                        : 'border-slate-200 opacity-80'
                    }`}
                    onClick={() => togglePhaseConfirmation(phase.id)}
                  >
                    {/* Top row */}
                    <div>
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-[10px] font-mono font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded uppercase tracking-wide">
                          {phase.time}
                        </span>
                        
                        <div className="flex items-center gap-1">
                          <span className="text-[10px] text-slate-400 font-bold font-mono">第 {index + 1} 阶段</span>
                          <span className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all ${
                            isConfirmed 
                              ? 'bg-slate-900 border-slate-900 text-white' 
                              : 'border-slate-300 bg-white text-transparent group-hover:border-slate-400'
                          }`}>
                            <Check size={12} strokeWidth={3} />
                          </span>
                        </div>
                      </div>

                      <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-1.5 tracking-tight group-hover:text-blue-600 transition-colors">
                        {getTopicIcon(phase.topicId)}
                        {phase.title}
                      </h4>
                      
                      {/* Interactive hover details */}
                      <div className="space-y-3 mt-3 text-xs">
                        <div>
                          <span className="text-[10px] text-slate-400 block font-semibold uppercase">核心举措 / FOCUS ACTION</span>
                          <p className="text-slate-700 leading-normal font-medium mt-0.5">{phase.focus}</p>
                        </div>

                        <div>
                          <span className="text-[10px] text-slate-400 block font-semibold uppercase">预期产出 / KEY MILESTONE</span>
                          <p className="text-slate-800 leading-normal font-bold mt-0.5">{phase.milestone}</p>
                        </div>

                        <div>
                          <span className="text-[10px] text-slate-400 block font-semibold uppercase">负责部门 / DEPARTMENTS</span>
                          <span className="inline-block mt-1 px-2 py-0.5 bg-slate-100 text-slate-600 text-[10px] font-bold rounded-md">
                            {phase.department}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* AI Coach Suggestion box */}
                    <div className="mt-4 pt-3.5 border-t border-dashed border-slate-100 bg-amber-50/40 rounded-xl p-3 text-[11px] leading-relaxed text-slate-600">
                      <div className="flex items-center gap-1 mb-1">
                        <Sparkles size={11} className="text-amber-500 fill-amber-500" />
                        <span className="font-extrabold text-amber-800">AI 实施秘诀</span>
                      </div>
                      <p>{phase.aiTip}</p>
                    </div>

                    {/* Left overlay numbering */}
                    <div className="absolute bottom-2 right-3 font-mono text-4xl text-slate-100/70 font-black tracking-tighter select-none z-0 pointer-events-none group-hover:text-slate-200/90 transition-colors">
                      0{index + 1}
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-400 italic">
              * 提示：点击卡片可自定义添加/剔除相应推进计划。勾选完成即代表将此阶段任务生成在您随后的“正式 Roadmap”中。
            </p>
          </div>

          {/* Action buttons footer */}
          <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
            <button
              onClick={onBackToSurvey}
              className="w-full sm:w-auto px-4 py-2.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft size={14} />
              返回修改画像设置
            </button>
            
            <button
              onClick={onConfirm}
              className="w-full sm:w-auto px-6 py-3 bg-slate-900 hover:bg-black text-white font-black text-sm rounded-xl flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer relative overflow-hidden group"
            >
              <span>确认方案，正式开启项目大盘</span>
              <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
              <span className="absolute inset-0 w-full h-full bg-white/10 -translate-x-full group-hover:translate-x-0 transition-transform duration-500" />
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
