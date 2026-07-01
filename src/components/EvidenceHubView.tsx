/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Upload, FileText, FileSpreadsheet, Plus, Check, X, File, 
  AlertCircle, Info, Sparkles, RefreshCw, BookOpen, UserCheck, ShieldCheck, HelpCircle
} from 'lucide-react';
import { Company, Requirement, Evidence, TopicId } from '../types';
import { TOPIC_NAMES } from '../data';

interface EvidenceHubViewProps {
  company: Company;
  requirements: Requirement[];
  evidences: Evidence[];
  onAddEvidence: (newEv: Evidence) => void;
  onUpdateEvidence: (evId: string, updated: Partial<Evidence>) => void;
  onDeleteEvidence: (evId: string) => void;
}

export default function EvidenceHubView({ company, requirements, evidences, onAddEvidence, onUpdateEvidence, onDeleteEvidence }: EvidenceHubViewProps) {
  const [selectedTopic, setSelectedTopic] = useState<TopicId | 'all'>('all');
  const [dragActive, setDragActive] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activeReqForUpload, setActiveReqForUpload] = useState<string | null>(null);
  const [analyzingFileName, setAnalyzingFileName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filtered requirements
  const filteredRequirements = requirements.filter(req => {
    // If supply chain or factory is false, hide specific requirements if not applicable, or show all
    if (req.id === 'req-com-1' && !company.hasSupplyChain) return false;
    if (req.id === 'req-hr-2' && !company.hasSupplyChain) return false;
    
    if (selectedTopic === 'all') return true;
    return req.topicId === selectedTopic;
  });

  // Sample templates users can click to simulate instant upload and Gemini analysis
  const SAMPLE_TEMPLATES = [
    {
      name: '星宇可持续消费品章程修正案草案_v2.docx',
      size: '240 KB',
      type: 'DOCX',
      targetRequirementId: 'req-gov-1',
      targetTopic: 'governance',
      reqName: '利益相关者法律承诺条款'
    },
    {
      name: '中国区全员 Living Wage 薪酬比对报告.xlsx',
      size: '1.4 MB',
      type: 'XLSX',
      targetRequirementId: 'req-wrk-1',
      targetTopic: 'workers',
      reqName: '体面薪酬与公平薪资对标'
    },
    {
      name: '集团核心供应链人权尽职调查(HRDD)评估表.pdf',
      size: '3.8 MB',
      type: 'PDF',
      targetRequirementId: 'req-hr-1',
      targetTopic: 'human_rights',
      reqName: '人权尽职调查框架'
    },
    {
      name: '范围3_Scope3价值链温室气体盘查账目.xlsx',
      size: '11.2 MB',
      type: 'XLSX',
      targetRequirementId: 'req-jc-1',
      targetTopic: 'jedi_climate',
      reqName: '温室气体范围3碳排核算'
    }
  ];

  // Drag and Drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      await analyzeAndUploadFile(file.name, file.size, file.name.split('.').pop()?.toUpperCase() || 'PDF');
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      await analyzeAndUploadFile(file.name, file.size, file.name.split('.').pop()?.toUpperCase() || 'PDF');
    }
  };

  const triggerFileSelect = (reqId: string | null = null) => {
    setActiveReqForUpload(reqId);
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // Perform AI Analysis on the uploaded/simulated file
  const analyzeAndUploadFile = async (name: string, sizeInBytes: number, extension: string, preMatchedReqId?: string, preMatchedTopic?: string) => {
    setIsAnalyzing(true);
    setAnalyzingFileName(name);

    // Calculate file size string
    const sizeStr = sizeInBytes > 1024 * 1024 
      ? `${(sizeInBytes / (1024 * 1024)).toFixed(1)} MB` 
      : `${(sizeInBytes / 1024).toFixed(0)} KB`;

    const targetReqId = preMatchedReqId || activeReqForUpload || 'req-gov-1';
    const targetReq = requirements.find(r => r.id === targetReqId);
    const targetTopicId = preMatchedTopic || targetReq?.topicId || 'governance';

    try {
      // Call server endpoint
      const response = await fetch('/api/analyze-evidence', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fileName: name,
          fileType: extension,
          fileSize: sizeStr,
          targetTopic: targetTopicId,
          targetRequirementId: targetReqId,
          requirementDescription: targetReq?.description || ''
        }),
      });

      if (!response.ok) {
        throw new Error('Analysis API failed');
      }

      const aiResponse = await response.json();

      const newEvidence: Evidence = {
        id: `ev-${Date.now()}`,
        name: name,
        fileSize: sizeStr,
        type: extension,
        uploadedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
        uploadedBy: '林华 (当前用户)',
        topicId: aiResponse.topicId as TopicId,
        requirementId: aiResponse.requirementId,
        isHistory: name.includes('历史') || name.includes('草案') || name.includes('2023'),
        reuseStatus: aiResponse.reuseStatus,
        strength: aiResponse.strength,
        status: aiResponse.status,
        aiJustification: aiResponse.aiJustification,
        confidence: aiResponse.confidence,
        isVerified: false
      };

      onAddEvidence(newEvidence);
      setActiveReqForUpload(null);
    } catch (error) {
      console.error('File analysis failed, generating fallback:', error);
    } finally {
      setIsAnalyzing(false);
      setAnalyzingFileName('');
    }
  };

  const importTemplate = async (template: typeof SAMPLE_TEMPLATES[0]) => {
    // Simulate size
    const sizeInBytes = template.type === 'XLSX' ? 1.4 * 1024 * 1024 : 320 * 1024;
    await analyzeAndUploadFile(template.name, sizeInBytes, template.type, template.targetRequirementId, template.targetTopic);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'missing':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-100">缺失 (Missing)</span>;
      case 'insufficient':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-100">证据不足 (Insufficient)</span>;
      case 'pending_verification':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-100 animate-pulse">待人工核验 (Pending)</span>;
      case 'completed':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-100">已完成核验 (Completed)</span>;
      default:
        return null;
    }
  };

  const getReuseBadge = (status: string) => {
    switch (status) {
      case 'reusable':
        return <span className="px-2 py-0.5 bg-emerald-50 text-emerald-800 text-[10px] font-bold rounded">历史可直接复用</span>;
      case 'needs_supplement':
        return <span className="px-2 py-0.5 bg-amber-50 text-amber-800 text-[10px] font-bold rounded">历史材料需补充</span>;
      case 'not_applicable':
        return <span className="px-2 py-0.5 bg-rose-50 text-rose-800 text-[10px] font-bold rounded">旧材料不适用</span>;
      default:
        return <span className="px-2 py-0.5 bg-slate-50 text-slate-500 text-[10px] font-bold rounded">新上传材料</span>;
    }
  };

  const getStrengthIndicator = (strength: string) => {
    switch(strength) {
      case 'strong':
        return <span className="text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.5 rounded text-[10px]">强 (Policy + Audit)</span>;
      case 'medium':
        return <span className="text-amber-700 font-bold bg-amber-50 px-1.5 py-0.5 rounded text-[10px]">中 (Policy Only)</span>;
      case 'weak':
        return <span className="text-red-700 font-bold bg-red-50 px-1.5 py-0.5 rounded text-[10px]">弱 (PPT / Declarative)</span>;
      default:
        return <span className="text-slate-500 bg-slate-50 px-1.5 py-0.5 rounded text-[10px]">待核验</span>;
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6" id="evidence-hub-view-container">
      {/* Left Navigation: Topics Selectors */}
      <div className="space-y-3 lg:col-span-1">
        <div className="bg-white rounded-xl p-4 border border-slate-100 shadow-sm space-y-1">
          <h3 className="font-bold text-xs text-slate-400 tracking-wider uppercase mb-3 px-2">认证模块过滤器</h3>
          
          <button
            onClick={() => setSelectedTopic('all')}
            className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors ${
              selectedTopic === 'all' 
                ? 'bg-slate-900 text-white shadow-sm' 
                : 'text-slate-700 hover:bg-slate-100/80'
            }`}
            id="topic-btn-all"
          >
            <span>所有指标文件 ({requirements.length})</span>
            <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${selectedTopic === 'all' ? 'bg-slate-850 text-white' : 'bg-slate-100 text-slate-600'}`}>
              {evidences.length} 份
            </span>
          </button>

          {(Object.keys(TOPIC_NAMES) as TopicId[]).map((topicId) => {
            const topicDetails = TOPIC_NAMES[topicId];
            const count = evidences.filter(e => e.topicId === topicId).length;
            const reqsCount = requirements.filter(r => r.topicId === topicId).length;
            
            return (
              <button
                key={topicId}
                onClick={() => setSelectedTopic(topicId)}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-medium flex items-center justify-between transition-colors ${
                  selectedTopic === topicId 
                    ? 'bg-slate-900 text-white font-bold shadow-sm' 
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
                id={`topic-btn-${topicId}`}
              >
                <span className="truncate mr-2">{topicDetails.name.split(' ')[0]}</span>
                <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded shrink-0 ${selectedTopic === topicId ? 'bg-slate-950 text-white' : 'bg-slate-100 text-slate-500'}`}>
                  {count} / {reqsCount}
                </span>
              </button>
            );
          })}
        </div>

        {/* Preset sample documents library */}
        <div className="bg-white rounded-xl p-4 border border-slate-100 shadow-sm space-y-3">
          <div className="flex items-center gap-1.5 text-slate-800">
            <BookOpen size={14} className="text-emerald-800" />
            <h4 className="font-bold text-xs">B Corp 模拟证据材料库</h4>
          </div>
          <p className="text-[10px] text-slate-400 leading-normal">
            点击以下预置合规材料，可立即触发 B Compass AI 进行智能指标分类映射与多维度诊断。
          </p>
          <div className="space-y-2 mt-2">
            {SAMPLE_TEMPLATES.map((tpl, i) => (
              <button
                key={i}
                onClick={() => importTemplate(tpl)}
                disabled={isAnalyzing}
                className="w-full text-left p-2.5 border border-slate-100 hover:border-emerald-700/20 bg-slate-50/50 hover:bg-white rounded-lg transition-all group flex flex-col justify-between"
                id={`btn-import-sample-${i}`}
              >
                <div className="flex items-center gap-1.5 w-full">
                  <span className="p-1 bg-white border border-slate-100 rounded text-emerald-800 group-hover:text-emerald-700 text-xs font-bold font-mono">
                    {tpl.type}
                  </span>
                  <span className="text-[10px] text-slate-700 truncate font-semibold group-hover:text-emerald-900 flex-1">{tpl.name}</span>
                </div>
                <div className="mt-2 flex items-center justify-between w-full text-[9px] text-slate-400">
                  <span>对标: {tpl.reqName}</span>
                  <span className="text-emerald-800 font-bold group-hover:underline flex items-center gap-0.5">
                    导入分析
                    <Sparkles size={8} />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right Content: Interactive Evidence Node List & Sandbox Upload Area */}
      <div className="lg:col-span-3 space-y-6">
        {/* Upload Zone */}
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all ${
            dragActive 
              ? 'border-emerald-800 bg-emerald-50/50 scale-[1.01]' 
              : 'border-slate-200 hover:border-emerald-700/50 bg-white'
          }`}
          id="file-drop-zone"
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            id="file-selector"
            accept=".pdf,.docx,.doc,.xlsx,.xls,.png"
          />
          
          <div className="flex flex-col items-center justify-center max-w-sm mx-auto py-2">
            <div className="p-3 bg-emerald-50 rounded-full text-emerald-800 mb-3 animate-pulse">
              <Upload size={24} />
            </div>
            <h4 className="font-bold text-sm text-slate-800">将企业合规或历史材料拖拽至此</h4>
            <p className="text-xs text-slate-400 mt-1.5 leading-normal">
              支持 PDF, Word, Excel, 审计扫描底稿文件。AI 会自动抽取内容并映射到最适宜的 B Corp 标准节点。
            </p>
            <div className="flex gap-2 mt-4">
              <button
                onClick={() => triggerFileSelect(null)}
                disabled={isAnalyzing}
                className="px-4 py-2 bg-slate-900 hover:bg-black text-white font-semibold text-xs rounded-xl transition-colors cursor-pointer"
                id="btn-trigger-upload"
              >
                浏览本地文件
              </button>
            </div>
          </div>
        </div>

        {/* AI Loading State */}
        <AnimatePresence>
          {isAnalyzing && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center gap-4 shadow-sm"
              id="ai-analysis-loader"
            >
              <div className="p-2.5 bg-white border border-emerald-200 rounded-xl text-emerald-800 animate-spin">
                <RefreshCw size={20} />
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-xs text-emerald-900 flex items-center gap-1.5">
                  B Compass AI 正在评估 “{analyzingFileName}” ...
                  <Sparkles size={12} className="text-amber-500 fill-amber-500 animate-bounce" />
                </h4>
                <p className="text-[10px] text-emerald-700 mt-1 leading-normal">
                  调阅 Gemini-3.5-flash 离线专家知识库，抽取实体信息、测算覆盖度、评估合规证据强度并拟定补足建议。
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Evidence Requirements Mapping Panel */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-xs text-slate-400 tracking-wider uppercase">
              {selectedTopic === 'all' ? '所有标准要求对标情况' : `${TOPIC_NAMES[selectedTopic].name.split(' ')[0]} 模块指标对标`}
            </h3>
            <span className="text-[10px] text-slate-500">根据 B Corp 新标准 (2026 最新版) 规则</span>
          </div>

          <div className="space-y-4" id="requirements-mapped-list">
            {filteredRequirements.map((req) => {
              // Find matching evidence for this requirement
              const matchedEv = evidences.find(ev => ev.requirementId === req.id);
              
              return (
                <div 
                  key={req.id}
                  className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden hover:border-slate-200 transition-colors"
                >
                  {/* Card Header: Requirement Detail */}
                  <div className="p-5 border-b border-slate-50">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold font-mono rounded">
                            {req.code}
                          </span>
                          <h4 className="font-bold text-sm text-slate-800">{req.name}</h4>
                          {req.isNewStandard && (
                            <span className="px-1.5 py-0.5 bg-red-50 text-red-700 text-[9px] font-extrabold rounded-md uppercase border border-red-100">
                              新标准变动点
                            </span>
                          )}
                          {req.baseDisclosure && (
                            <span className="px-1.5 py-0.5 bg-slate-100 text-slate-600 text-[9px] font-bold rounded-md uppercase">
                              必选前置披露
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-2 leading-relaxed">{req.description}</p>
                        <div className="flex items-center gap-1.5 mt-3 text-[10px] text-slate-400 font-medium">
                          <Info size={12} className="shrink-0 text-slate-400" />
                          <span>推荐证据凭据: <span className="text-slate-600 underline">{req.evidenceType}</span></span>
                        </div>
                      </div>
                      
                      <div className="shrink-0 self-start md:self-center">
                        {getStatusBadge(matchedEv ? matchedEv.status : 'missing')}
                      </div>
                    </div>
                  </div>

                  {/* Card Footer: Evidence File or Empty state */}
                  <div className="bg-slate-50/50 p-4 px-5">
                    {matchedEv ? (
                      <div className="space-y-3">
                        {/* File details block */}
                        <div className="flex items-center justify-between flex-wrap gap-2 text-xs border-b border-slate-100 pb-3">
                          <div className="flex items-center gap-2">
                            <div className="p-1.5 bg-white border border-slate-100 rounded text-emerald-800 font-bold text-[10px] font-mono">
                              {matchedEv.type}
                            </div>
                            <div>
                              <span className="font-bold text-slate-800">{matchedEv.name}</span>
                              <span className="text-[10px] text-slate-400 ml-2 font-mono">{matchedEv.fileSize}</span>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 flex-wrap">
                            {getReuseBadge(matchedEv.reuseStatus)}
                            {getStrengthIndicator(matchedEv.strength)}
                            <button
                              onClick={() => onDeleteEvidence(matchedEv.id)}
                              className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                              title="移除材料"
                              id={`btn-remove-evidence-${matchedEv.id}`}
                            >
                              <X size={14} />
                            </button>
                          </div>
                        </div>

                        {/* AI assessment reasoning */}
                        <div className="bg-emerald-50/30 border border-emerald-800/10 rounded-xl p-3 text-xs leading-relaxed">
                          <div className="flex items-center gap-1.5 mb-1.5 font-bold text-emerald-900">
                            <Sparkles size={12} className="text-amber-500 fill-amber-500" />
                            <span>B Compass AI 智能评估意见 (置信度 {matchedEv.confidence}%)</span>
                          </div>
                          <p className="text-slate-700 whitespace-pre-wrap">{matchedEv.aiJustification}</p>
                          
                          {/* Accept / Reject actions */}
                          <div className="mt-3 pt-2.5 border-t border-emerald-900/5 flex items-center justify-between text-[11px]">
                            <span className="text-slate-400">上传人: {matchedEv.uploadedBy} · {matchedEv.uploadedAt.split(' ')[0]}</span>
                            <div className="flex gap-2">
                              {matchedEv.isVerified ? (
                                <span className="inline-flex items-center gap-1 font-bold text-emerald-800 px-2 py-1 bg-emerald-100 rounded-lg">
                                  <UserCheck size={12} />
                                  人工已核验并采纳
                                </span>
                              ) : (
                                <>
                                  <button
                                    onClick={() => onUpdateEvidence(matchedEv.id, { isVerified: true, status: 'completed' })}
                                    className="px-2.5 py-1 bg-slate-900 text-white font-bold rounded-lg hover:bg-black transition-colors flex items-center gap-1 shadow-xs cursor-pointer"
                                    id={`btn-verify-ev-${matchedEv.id}`}
                                  >
                                    <Check size={12} />
                                    确认属实并采纳
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      /* Empty File Placeholder */
                      <div className="flex items-center justify-between text-xs py-2 text-slate-500">
                        <span className="flex items-center gap-1.5">
                          <AlertCircle size={14} className="text-amber-500" />
                          该项指标尚未匹配合规证据材料
                        </span>
                        <button
                          onClick={() => triggerFileSelect(req.id)}
                          className="px-3 py-1.5 bg-white border border-slate-200 hover:border-slate-800 text-slate-700 hover:text-slate-900 font-bold rounded-lg transition-colors flex items-center gap-1 shadow-2xs cursor-pointer"
                          id={`btn-upload-for-req-${req.id}`}
                        >
                          <Plus size={12} />
                          上传对标材料
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
