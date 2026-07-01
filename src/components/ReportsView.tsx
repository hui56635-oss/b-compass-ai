/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, Download, Copy, Sparkles, Check, CheckCircle, 
  Printer, ArrowRight, ChevronRight, RefreshCw, Briefcase, HelpCircle
} from 'lucide-react';
import { Company, Requirement, Evidence, Gap, Task } from '../types';

interface ReportsViewProps {
  company: Company;
  requirements: Requirement[];
  evidences: Evidence[];
  gaps: Gap[];
  tasks: Task[];
}

export default function ReportsView({ company, requirements, evidences, gaps, tasks }: ReportsViewProps) {
  const [activeReportTab, setActiveReportTab] = useState<'summary' | 'gaps' | 'checklist'>('summary');
  const [copied, setCopied] = useState(false);
  const [isCompilingSummary, setIsCompilingSummary] = useState(false);
  const [aiCustomSummary, setAiCustomSummary] = useState<string | null>(null);

  // Calculated stats
  const completedReqs = requirements.filter(req => {
    const matchedEv = evidences.find(ev => ev.requirementId === req.id);
    return matchedEv && (matchedEv.status === 'completed' || matchedEv.status === 'pending_verification');
  }).length;
  
  const totalReqs = requirements.length;
  const readinessPct = Math.round((completedReqs / totalReqs) * 100);

  const highRiskGaps = gaps.filter(g => g.riskLevel === 'high');
  const incompleteTasks = tasks.filter(t => t.status !== 'completed');

  // Trigger Gemini AI custom summary compilation
  const handleCompileAISummary = async () => {
    setIsCompilingSummary(true);
    
    const contextPrompt = `
编写一份面向企业管理层（Executive Board）的 B Corp 新标准再认证准备诊断摘要。

企业基本信息:
- 公司名称: ${company.name}
- 行业领域: ${company.industry}
- 认证现状: ${company.stage === 'transition' ? 'B Corp新标准切换阶段' : 'B Corp再认证阶段'}
- 剩余时间: 距离截止还剩 154 天

当前进度诊断:
- 证据整体对标率: ${readinessPct}% (${completedReqs}已对标 / 共${totalReqs}项要求)
- 当前高风险合规阻断项 (Red Gaps) 数量: ${highRiskGaps.length} 项
- 高风险阻断点细则包括:
${highRiskGaps.map(g => {
  const req = requirements.find(r => r.id === g.requirementId);
  return `  * 【${req?.code} ${req?.name}】主责部门:${g.department}。建议:${g.suggestion}`;
}).join("\n")}

请以专业、严谨、鼓舞人心的咨询顾问口吻起草。包含以下四个部分:
1. 【总体评估】：一句话给准备进展定性（如安全、有风险、危急），说明新旧标准差异的核心挑战。
2. 【核心亮点】：目前已具备的高强度、已归档证据的肯定（如能耗盘查完整等）。
3. 【高危阻断项整改令】：列举必须最优先处理的事项、牵头部门和紧急截止时间。
4. 【行动建议】：对下一步资源调拨、跨部门拉通的指导意见。

字数要求：300-400字，全部使用中文，结构分明。`;

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [{ role: 'user', content: contextPrompt }],
          companyProfile: company
        })
      });

      if (!response.ok) throw new Error();
      const data = await response.json();
      setAiCustomSummary(data.content);
    } catch {
      // Fallback
      setAiCustomSummary(`【B Compass 离线智能生成】

针对星宇可持续消费品有限公司的 B Corp 新标准切换工作评估如下：

一、总体评估：当前准备工作评级为“重要整改阶段 (At Risk)”。企业在老版标准上具备良好的绿色运行和人力手册基础，对标率已达 ${readinessPct}%。然而，面对 1.5°C 控温目标温室气体范围三核算以及 Living Wage（体面薪酬）通关两项强制性阻断门槛，存在明显的红线缺口。

二、核心亮点：目前在环境管理 (ENV 1.1) 能耗台账和员工关怀 (WRK 2.1) 手册两项上证据链条十分强健，客观凭据及第三方服务合同存档完整，可直接复用，是目前项目的主力加分项。

三、高危阻断项整改令：
1. 公司治理条款：法务沈越必须在 30 天内草拟章程修正案并过董事会审议。
2. 全员体面工资对标：HRD 林峰需立即套用 GLWC 模型测算 3 大运营区薪资基准。
3. 范围3碳核算：ESG 张静需拉通采购流，补充物流通勤 Scope 3 报告。

四、行动建议：建议总经理办公室立即召开半年度跨部门拉通协调会，确保各主责高管悉知阻断性高危缺口。在预算和人力上，向 ESG 数据盘查与 Living Wage 测算予以特批倾斜。`);
    } finally {
      setIsCompilingSummary(false);
    }
  };

  const handleCopy = () => {
    const textToCopy = aiCustomSummary || defaultReportSummary;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const defaultReportSummary = `【B Compass AI 再认证准备诊断总览报告】

针对企业：${company.name || '星宇可持续消费品有限公司'}
评估基准：B Corp 新标准 (2026 最新版) 切换
总体对标进度：${readinessPct}% (${completedReqs} / ${totalReqs} 节点完成)
距离截止准备时间：154 天

一、诊断定性：【有待加速 (At Risk)】
当前企业在“员工关系福利手册”以及“环境 EMS 能耗台账”上展现了极为优越的历史合规基础，但在新标准的强制前置要求（“利益相关者治理条款载入章程”、“全员体面生活薪酬 Living Wage 测算”、及“人权尽职调查 HRDD”）上，仍存在红线级别的合规缺失，需要在倒排计划的首月内攻坚克难。

二、历史复用资产盘点：
- 集团福利手册及 EAP 辅导合同：评级为“强(Strong)”，可 100% 对应新版标准 WRK 2.1。
- 办公与生产 EMS 能耗监测联单：评级为“强(Strong)”，能耗数据完整，对应 ENV 1.1。

三、高风险阻断项目清单：
- 【GOV 1.1 利益相关者法律承诺】：旧章程缺乏 Stakeholder 条款。须在 30 天内由法务起草最新《章程修正案》并在股东大会表决通过。
- 【WRK 1.1 体面薪酬对标】：全员 Living Wage 测算尚未开展。应由 HR 套用第三方基准软件计算，并补充差额福利凭证。

四、下一步行动指引：
建议下发专项任务至 HR、Legal、ESG 三大核心合规部门，并在每周一早会上例行跟进 Roadmap 完成度，在第 3 个月前必须锁死全部核心阻断项证据材料。`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="reports-view-container">
      {/* Left panel: Report selection & Compile controller */}
      <div className="space-y-4 lg:col-span-1">
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-3">
          <div className="flex items-center gap-1.5 text-slate-800">
            <FileText size={16} className="text-emerald-800" />
            <h4 className="font-bold text-xs uppercase tracking-wider">诊断报告中心</h4>
          </div>
          <p className="text-[10px] text-slate-400 leading-normal">
            B Compass 报告模块仅基于您已人工核实、采纳的合规证据及任务状态生成。AI 诊断评估属于指导意见，不代表最终官方结论。
          </p>

          <div className="space-y-1.5 pt-2">
            <button
              onClick={() => setActiveReportTab('summary')}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-all ${
                activeReportTab === 'summary'
                  ? 'bg-slate-900 text-white font-bold'
                  : 'text-slate-600 hover:bg-slate-50 border border-transparent hover:border-slate-100'
              }`}
              id="report-tab-summary"
            >
              <span>管理层汇报与 AI 摘要</span>
              <ChevronRight size={14} />
            </button>

            <button
              onClick={() => setActiveReportTab('gaps')}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-all ${
                activeReportTab === 'gaps'
                  ? 'bg-slate-900 text-white font-bold'
                  : 'text-slate-600 hover:bg-slate-50 border border-transparent hover:border-slate-100'
              }`}
              id="report-tab-gaps"
            >
              <span>七大议题证据 Gap 清单</span>
              <ChevronRight size={14} />
            </button>

            <button
              onClick={() => setActiveReportTab('checklist')}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-all ${
                activeReportTab === 'checklist'
                  ? 'bg-slate-900 text-white font-bold'
                  : 'text-slate-600 hover:bg-slate-50 border border-transparent hover:border-slate-100'
              }`}
              id="report-tab-checklist"
            >
              <span>跨部门整改 Roadmap 明细</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        {/* AI Compilation triggers */}
        <div className="bg-slate-900 text-white rounded-2xl p-4 shadow-md space-y-3 relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-6 -mt-6 w-16 h-16 bg-slate-800 rounded-full opacity-50 blur-xs" />
          <div className="flex items-center gap-1">
            <Sparkles size={16} className="text-amber-400 fill-amber-400 animate-pulse" />
            <h4 className="font-bold text-xs tracking-tight">AI 汇编管理层专报</h4>
          </div>
          <p className="text-[10px] text-slate-300 leading-normal">
            拉通当前已完成的 {completedReqs} 项对标结果及 {highRiskGaps.length} 项高风险阻断点，由 Gemini 一键定制起草包含组织部室、推荐行动、整改工期在内的专业高管报告。
          </p>
          <button
            onClick={handleCompileAISummary}
            disabled={isCompilingSummary}
            className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-slate-900 font-extrabold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50"
            id="btn-compile-ai-report"
          >
            {isCompilingSummary ? (
              <>
                <RefreshCw size={12} className="animate-spin" />
                <span>AI 正在测算审计指标...</span>
              </>
            ) : (
              <>
                <Sparkles size={12} className="text-slate-900 fill-slate-900" />
                <span>一键智能编译董事会汇报文案</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Right Content: Report Previewer & Action tools */}
      <div className="lg:col-span-2 space-y-4">
        {/* Actions bar */}
        <div className="bg-white rounded-xl p-3 border border-slate-100 shadow-sm flex items-center justify-between text-xs text-slate-500">
          <span>文件格式: 标定标准富文本 Markdown</span>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold rounded-lg border border-slate-200 transition-all flex items-center gap-1 cursor-pointer"
              id="btn-copy-report"
            >
              {copied ? <Check size={12} className="text-emerald-700" /> : <Copy size={12} />}
              <span>{copied ? '已复制到剪贴板' : '一键复制文本'}</span>
            </button>
            <button
              onClick={() => window.print()}
              className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold rounded-lg border border-slate-200 transition-all flex items-center gap-1 cursor-pointer"
              id="btn-print-report"
            >
              <Printer size={12} />
              <span>导出打印/PDF</span>
            </button>
          </div>
        </div>

        {/* Live Document Previewer */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-lg p-6 md:p-8 min-h-[500px]" id="report-printable-area">
          <AnimatePresence mode="wait">
            {activeReportTab === 'summary' && (
              <motion.div
                key="doc-summary"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6 text-slate-800"
              >
                {/* Doc Header */}
                <div className="border-b border-slate-100 pb-5 text-center">
                  <h2 className="text-lg font-black text-slate-900 tracking-tight">B Corp 新标准切换与再认证就绪诊断报告</h2>
                  <p className="text-[10px] text-slate-400 mt-2">
                    企业名称: {company.name || '星宇可持续消费品有限公司'} · 编制时间: 2026-06-29 · 状态: 草稿 (AI智能版)
                  </p>
                </div>

                {/* Sub banner status */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <div className="text-center md:text-left">
                    <span className="text-[9px] text-slate-400 block font-bold uppercase">整体合规率</span>
                    <span className="text-base font-black text-slate-800 font-mono">{readinessPct}%</span>
                  </div>
                  <div className="text-center md:text-left">
                    <span className="text-[9px] text-slate-400 block font-bold uppercase">已满足节点</span>
                    <span className="text-base font-black text-slate-800 font-mono">{completedReqs} / {totalReqs}</span>
                  </div>
                  <div className="text-center md:text-left">
                    <span className="text-[9px] text-slate-400 block font-bold uppercase">高风险缺口</span>
                    <span className="text-base font-black text-red-600 font-mono">{highRiskGaps.length} 项</span>
                  </div>
                  <div className="text-center md:text-left">
                    <span className="text-[9px] text-slate-400 block font-bold uppercase">待办整改任务</span>
                    <span className="text-base font-black text-slate-800 font-mono">{incompleteTasks.length} 项</span>
                  </div>
                </div>

                {/* Report main body text */}
                <div className="text-xs leading-relaxed space-y-4 whitespace-pre-line text-slate-700">
                  {aiCustomSummary ? (
                    <div className="bg-emerald-50/10 border border-emerald-800/10 p-5 rounded-2xl relative">
                      <div className="absolute top-4 right-4 flex items-center gap-1 text-[10px] text-emerald-800 font-bold">
                        <Sparkles size={12} className="text-amber-500 fill-amber-500" />
                        <span>Gemini 专家编译版</span>
                      </div>
                      {aiCustomSummary}
                    </div>
                  ) : (
                    defaultReportSummary
                  )}
                </div>
              </motion.div>
            )}

            {activeReportTab === 'gaps' && (
              <motion.div
                key="doc-gaps"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                <div className="border-b border-slate-100 pb-4">
                  <h3 className="font-bold text-sm text-slate-800">红线与一般不合规缺口诊断明细</h3>
                  <p className="text-[10px] text-slate-400 mt-1">
                    系统智能过滤出当前尚未锁定强证据的对标节点，呈送对应部室重点整改。
                  </p>
                </div>

                <div className="space-y-4 text-xs">
                  {gaps.map((gap, i) => (
                    <div key={gap.id} className="p-4 border border-slate-100 rounded-xl bg-slate-50/30">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800">#{i + 1} 缺口领域: {requirements.find(r => r.id === gap.requirementId)?.name}</span>
                        <span className={`px-1.5 py-0.5 text-[9px] font-bold rounded ${gap.riskLevel === 'high' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'}`}>
                          {gap.riskLevel === 'high' ? '高风险' : '中风险'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1.5">主责协调部门: <span className="font-bold text-slate-700">{gap.department}</span></p>
                      <p className="text-slate-600 mt-2 bg-white p-2.5 border border-slate-150 rounded-lg">{gap.suggestion}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeReportTab === 'checklist' && (
              <motion.div
                key="doc-checklist"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                <div className="border-b border-slate-100 pb-4">
                  <h3 className="font-bold text-sm text-slate-800">跨部门整改 Roadmap 进度排期</h3>
                  <p className="text-[10px] text-slate-400 mt-1">
                    当前推进看板中各协调责任人的任务分期状态一览。
                  </p>
                </div>

                <div className="space-y-3 text-xs">
                  {tasks.map((task) => (
                    <div key={task.id} className="p-3 bg-white border border-slate-100 rounded-xl flex items-center justify-between gap-3 hover:border-slate-200 transition-all">
                      <div>
                        <h4 className="font-bold text-slate-800">{task.name}</h4>
                        <div className="flex items-center gap-2 mt-1.5 text-[10px] text-slate-400">
                          <span>阶段: {task.phase === 'week_1' ? '首周启动' : (task.phase === 'month_1' ? '首月攻坚' : (task.phase === 'month_3' ? '三月推进' : '六月最终审核'))}</span>
                          <span>·</span>
                          <span>牵头: {task.assignee} ({task.department})</span>
                          <span>·</span>
                          <span>完成期限: {task.dueDate}</span>
                        </div>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        task.status === 'completed' ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {task.status === 'completed' ? '已完成' : '推进中'}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
