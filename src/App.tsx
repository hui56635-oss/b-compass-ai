/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, Settings, FolderLock, AlertOctagon, Activity, 
  FileText, MessageSquare, Sparkles, ShieldAlert, Menu, X, Building, CheckCircle
} from 'lucide-react';

import { Company, Requirement, Evidence, Gap, Task } from './types';
import { 
  INITIAL_REQUIREMENTS, INITIAL_EVIDENCE, INITIAL_GAPS, 
  INITIAL_TASKS, INITIAL_COMPANY 
} from './data';

import DashboardView from './components/DashboardView';
import IntakeView from './components/IntakeView';
import EvidenceHubView from './components/EvidenceHubView';
import GapPrioritizationView from './components/GapPrioritizationView';
import RoadmapView from './components/RoadmapView';
import ReportsView from './components/ReportsView';
import AIConsultantDrawer from './components/AIConsultantDrawer';
import AIPlanProposalView from './components/AIPlanProposalView';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  // Onboarding user journey stage: 'survey' | 'ai-plan' | 'completed'
  const [onboardingStage, setOnboardingStage] = useState<'survey' | 'ai-plan' | 'completed'>(() => {
    const local = localStorage.getItem('b_compass_onboarding_stage');
    return (local as any) || 'survey';
  });

  // Core App states persisted to LocalStorage
  const [company, setCompany] = useState<Company>(() => {
    const local = localStorage.getItem('b_compass_company');
    return local ? JSON.parse(local) : INITIAL_COMPANY;
  });

  const [requirements, setRequirements] = useState<Requirement[]>(() => {
    const local = localStorage.getItem('b_compass_requirements');
    return local ? JSON.parse(local) : INITIAL_REQUIREMENTS;
  });

  const [evidences, setEvidences] = useState<Evidence[]>(() => {
    const local = localStorage.getItem('b_compass_evidences');
    return local ? JSON.parse(local) : INITIAL_EVIDENCE;
  });

  const [gaps, setGaps] = useState<Gap[]>(() => {
    const local = localStorage.getItem('b_compass_gaps');
    return local ? JSON.parse(local) : INITIAL_GAPS;
  });

  const [tasks, setTasks] = useState<Task[]>(() => {
    const local = localStorage.getItem('b_compass_tasks');
    return local ? JSON.parse(local) : INITIAL_TASKS;
  });

  // Sync to localStorage on any state changes
  useEffect(() => {
    localStorage.setItem('b_compass_onboarding_stage', onboardingStage);
  }, [onboardingStage]);

  useEffect(() => {
    localStorage.setItem('b_compass_company', JSON.stringify(company));
  }, [company]);

  useEffect(() => {
    localStorage.setItem('b_compass_requirements', JSON.stringify(requirements));
  }, [requirements]);

  useEffect(() => {
    localStorage.setItem('b_compass_evidences', JSON.stringify(evidences));
  }, [evidences]);

  useEffect(() => {
    localStorage.setItem('b_compass_gaps', JSON.stringify(gaps));
  }, [gaps]);

  useEffect(() => {
    localStorage.setItem('b_compass_tasks', JSON.stringify(tasks));
  }, [tasks]);

  // Overall State Actions
  const handleSaveCompany = (updatedCompany: Company) => {
    setCompany(updatedCompany);
    
    // Dynamic logic: if supply chain is turned off, automatically solve the supply chain gaps/requirements
    if (!updatedCompany.hasSupplyChain) {
      // Remove any supply chain specific gaps or resolve them
      setGaps(prev => prev.filter(g => g.requirementId !== 'req-com-1' && g.requirementId !== 'req-hr-2'));
    } else {
      // If supply chain turned back on, ensure standard gaps exist
      setGaps(prev => {
        const hasCom1 = prev.some(g => g.requirementId === 'req-com-1');
        if (!hasCom1) {
          return [...prev, {
            id: `gap-${Date.now()}`,
            requirementId: 'req-com-1',
            topicId: 'community',
            gapType: 'no_evidence',
            riskLevel: 'low',
            targetImpact: 'moderate',
            difficulty: 'medium',
            department: 'SupplyChain',
            suggestion: '当前有代工厂或制造供应商，但并未起草《星宇供应链绿色采购守则》或审查供应商。建议建立供应商评级底稿。',
            hasTask: false
          }];
        }
        return prev;
      });
    }
  };

  const handleAddEvidence = (newEv: Evidence) => {
    setEvidences(prev => {
      // Replace existing evidence if it's matching the same requirementId to prevent duplication
      const filtered = prev.filter(e => e.requirementId !== newEv.requirementId);
      return [...filtered, newEv];
    });

    // Automatically resolve corresponding gaps or improve their states
    setGaps(prev => prev.filter(g => g.requirementId !== newEv.requirementId));
  };

  const handleUpdateEvidence = (evId: string, updated: Partial<Evidence>) => {
    setEvidences(prev => prev.map(ev => ev.id === evId ? { ...ev, ...updated } : ev));
  };

  const handleDeleteEvidence = (evId: string) => {
    const deletedEv = evidences.find(e => e.id === evId);
    setEvidences(prev => prev.filter(ev => ev.id !== evId));

    // If evidence is deleted, restore corresponding gap state
    if (deletedEv && deletedEv.requirementId) {
      const matchedReq = requirements.find(r => r.id === deletedEv.requirementId);
      if (matchedReq) {
        setGaps(prev => {
          if (prev.some(g => g.requirementId === deletedEv.requirementId)) return prev;
          return [...prev, {
            id: `gap-${Date.now()}`,
            requirementId: deletedEv.requirementId,
            topicId: deletedEv.topicId,
            gapType: 'no_evidence',
            riskLevel: matchedReq.riskLevel,
            targetImpact: matchedReq.riskLevel === 'high' ? 'blocking' : 'moderate',
            difficulty: 'medium',
            department: matchedReq.topicId === 'workers' ? 'HR' : (matchedReq.topicId === 'governance' ? 'Legal' : 'ESG'),
            suggestion: `由于关联的“${deletedEv.name}”已被移除，当前节点恢复为缺失证据状态。请尽快补充。`,
            hasTask: false
          }];
        });
      }
    }
  };

  const handleAddGapTask = (gapId: string, suggestedTask: Task) => {
    // Add the recommended Task to tasks list
    setTasks(prev => [...prev, suggestedTask]);
    
    // Mark the Gap as having a corresponding task
    setGaps(prev => prev.map(g => g.id === gapId ? { ...g, hasTask: true } : g));
  };

  const handleUpdateGap = (gapId: string, updated: Partial<Gap>) => {
    setGaps(prev => prev.map(g => g.id === gapId ? { ...g, ...updated } : g));
  };

  const handleUpdateTaskStatus = (taskId: string, newStatus: Task['status']) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t));

    // Interactive loop: if task is completed, and it is linked to a gap, and we have associated evidence which is pending, let's auto-verify that evidence!
    if (newStatus === 'completed') {
      const matchedTask = tasks.find(t => t.id === taskId);
      if (matchedTask && matchedTask.associatedEvidenceId) {
        setEvidences(prev => prev.map(ev => ev.id === matchedTask.associatedEvidenceId ? { ...ev, isVerified: true, status: 'completed' } : ev));
      }
    }
  };

  const handleAddTask = (newTask: Task) => {
    setTasks(prev => [...prev, newTask]);
  };

  const handleDeleteTask = (taskId: string) => {
    const taskToDelete = tasks.find(t => t.id === taskId);
    setTasks(prev => prev.filter(t => t.id !== taskId));

    // Restore gap hasTask state
    if (taskToDelete && taskToDelete.gapId) {
      setGaps(prev => prev.map(g => g.id === taskToDelete.gapId ? { ...g, hasTask: false } : g));
    }
  };

  // Navigations list
  const navItems = [
    { id: 'dashboard', label: '项目大盘 (Dashboard)', icon: <LayoutDashboard size={16} /> },
    { id: 'intake', label: '画像设置 (Intake)', icon: <Settings size={16} /> },
    { id: 'evidence', label: '证据中心 (Evidence Hub)', icon: <FolderLock size={16} /> },
    { id: 'gaps', label: '缺口诊断 (Gaps Prioritization)', icon: <AlertOctagon size={16} /> },
    { id: 'roadmap', label: '整改看板 (Roadmap)', icon: <Activity size={16} /> },
    { id: 'reports', label: '专报中心 (Reports)', icon: <FileText size={16} /> },
  ];

  // Global calculations for indicator badges in the sidebar
  const pendingEvidencesCount = evidences.filter(e => !e.isVerified).length;
  const blockingGapsCount = gaps.filter(g => g.riskLevel === 'high').length;
  const incompleteTasksCount = tasks.filter(t => t.status !== 'completed').length;

  // ONBOARDING USER JOURNEY ROUTING
  if (onboardingStage === 'survey') {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 md:p-8 relative overflow-hidden font-sans" id="survey-onboarding-container">
        {/* Dynamic ambient gradients */}
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="max-w-2xl w-full space-y-6 z-10">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full text-[10px] text-blue-400 font-bold border border-white/10 tracking-wider uppercase">
              <Sparkles size={12} className="animate-pulse" />
              <span>Phase 1: Pre-Phase Intake Survey</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight">企业 B Corp 就绪评估画像</h1>
            <p className="text-xs text-slate-400">
              请填写您的企业基本画像、认证状况及预定截止期。B Compass AI 将据此为您动态生成专属的合规差距分析与倒排 Roadmap。
            </p>
          </div>
          
          <IntakeView 
            currentCompany={company}
            onSaveCompany={handleSaveCompany}
            isOnboarding={true}
            onCompleteOnboardingSurvey={() => setOnboardingStage('ai-plan')}
          />
        </div>
      </div>
    );
  }

  if (onboardingStage === 'ai-plan') {
    return (
      <AIPlanProposalView 
        company={company}
        onConfirm={() => setOnboardingStage('completed')}
        onBackToSurvey={() => setOnboardingStage('survey')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans text-slate-800" id="b-compass-root">
      
      {/* Dynamic Overall Alert Bar: if high risk blocker exists */}
      {blockingGapsCount > 0 && activeTab !== 'gaps' && (
        <div className="bg-red-600 text-white text-xs px-4 py-2.5 flex items-center justify-between z-30 shrink-0 font-medium">
          <div className="flex items-center gap-2">
            <ShieldAlert size={14} className="animate-bounce" />
            <span>【高危预警】检测到当前存在 **{blockingGapsCount}** 项阻断性合规缺口未得到有效整改，可能会直接阻断您的再认证审核！</span>
          </div>
          <button 
            onClick={() => setActiveTab('gaps')}
            className="px-2.5 py-1 bg-white/20 hover:bg-white/35 rounded text-[10px] font-bold uppercase transition-all"
            id="global-alert-fix-btn"
          >
            立即排查 &gt;
          </button>
        </div>
      )}

      {/* Corporate Shell Top Header Bar */}
      <header className="bg-white border-b border-slate-100 px-6 py-3.5 flex items-center justify-between sticky top-0 z-30 shadow-2xs shrink-0">
        <div className="flex items-center gap-4">
          {/* Mobile Menu Toggler */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-1.5 hover:bg-slate-50 rounded-lg text-slate-500"
            id="mobile-menu-toggler"
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">B</span>
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 flex flex-wrap items-center gap-x-2">
                B Compass AI
                <span className="text-slate-400 font-normal text-sm">B Corp Recertification</span>
              </h1>
              <p className="text-[10px] text-slate-400 font-medium font-mono hidden sm:block">当前主体: {company.name || '星宇可持续消费品有限公司'}</p>
            </div>
          </div>
        </div>

        {/* Global actions */}
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-slate-100 rounded-full text-xs font-medium text-slate-600">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
            新标准切换中
          </div>
          <button
            onClick={() => setChatOpen(true)}
            className="px-3.5 py-1.5 bg-slate-900 hover:bg-black text-white font-bold text-xs rounded-full shadow-sm hover:shadow flex items-center gap-1.5 transition-all cursor-pointer relative"
            id="btn-trigger-ai-assistant"
          >
            <MessageSquare size={14} className="animate-pulse" />
            <span>咨询 B Corp 专家 Agent</span>
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-400 rounded-full border-2 border-white animate-bounce" />
          </button>
        </div>
      </header>

      {/* Main Full Width Shell layout */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* Left Nav Rails Sidebar (Desktop) */}
        <aside className="hidden md:flex flex-col justify-between w-60 bg-white border-r border-slate-100 p-4 shrink-0 overflow-y-auto">
          <div className="space-y-6">
            <div>
              <h3 className="font-extrabold text-[10px] text-slate-400 tracking-wider uppercase px-3.5 mb-2">主功能区</h3>
              <nav className="space-y-1">
                {navItems.map((item) => {
                  const isActive = activeTab === item.id;
                  
                  // Set up indicator badges next to titles
                  let badge = null;
                  if (item.id === 'evidence' && pendingEvidencesCount > 0) {
                    badge = <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-blue-100 text-blue-700 font-mono">{pendingEvidencesCount}待审</span>;
                  } else if (item.id === 'gaps' && blockingGapsCount > 0) {
                    badge = <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-red-100 text-red-600 font-mono animate-pulse">{blockingGapsCount}阻断</span>;
                  } else if (item.id === 'roadmap' && incompleteTasksCount > 0) {
                    badge = <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-slate-100 text-slate-500 font-mono">{incompleteTasksCount}待办</span>;
                  }

                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                        isActive 
                          ? 'bg-slate-900 text-white font-bold shadow-xs' 
                          : 'text-slate-600 hover:bg-slate-100/80'
                      }`}
                      id={`sidebar-nav-${item.id}`}
                    >
                      <div className="flex items-center gap-2">
                        {item.icon}
                        <span>{item.label.split(' ')[0]}</span>
                      </div>
                      {badge}
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Quick System Badge */}
          <div className="pt-4 border-t border-slate-100 text-[10px] text-slate-400 font-medium">
            <span className="block">B Corp New Standards (2026)</span>
            <span className="block mt-1">就绪诊断评估引擎: v1.2</span>
            <span className="block mt-0.5">本地存储持续同步中</span>
          </div>
        </aside>

        {/* Mobile Navigation Drawer Overlay */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <>
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.3 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileMenuOpen(false)}
                className="fixed inset-0 bg-slate-900 z-40 md:hidden"
              />
              <motion.div 
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                className="fixed top-0 bottom-0 left-0 w-64 bg-white z-50 p-4 shadow-2xl flex flex-col justify-between md:hidden border-r border-slate-100"
                id="mobile-drawer-panel"
              >
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <span className="font-extrabold text-sm tracking-tight text-slate-800">导航菜单</span>
                    <button onClick={() => setMobileMenuOpen(false)} className="p-1 hover:bg-slate-50 rounded">
                      <X size={18} />
                    </button>
                  </div>

                  <nav className="space-y-1">
                    {navItems.map((item) => {
                      const isActive = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => {
                            setActiveTab(item.id);
                            setMobileMenuOpen(false);
                          }}
                          className={`w-full px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer ${
                            isActive 
                              ? 'bg-slate-900 text-white font-bold' 
                              : 'text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {item.icon}
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </nav>
                </div>

                <div className="pt-4 border-t border-slate-100 text-[10px] text-slate-400 font-medium">
                  <span>B Compass AI · 就绪评估引擎 v1.2</span>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Central Core Work Area Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6" id="main-scrollable-content">
          <div className="max-w-7xl mx-auto space-y-6">
            
            {/* Active Rendered Views */}
            {activeTab === 'dashboard' && (
              <DashboardView
                company={company}
                requirements={requirements}
                evidences={evidences}
                gaps={gaps}
                tasks={tasks}
                onNavigate={setActiveTab}
              />
            )}

            {activeTab === 'intake' && (
              <IntakeView
                currentCompany={company}
                onSaveCompany={handleSaveCompany}
                onNavigate={setActiveTab}
              />
            )}

            {activeTab === 'evidence' && (
              <EvidenceHubView
                company={company}
                requirements={requirements}
                evidences={evidences}
                onAddEvidence={handleAddEvidence}
                onUpdateEvidence={handleUpdateEvidence}
                onDeleteEvidence={handleDeleteEvidence}
              />
            )}

            {activeTab === 'gaps' && (
              <GapPrioritizationView
                company={company}
                requirements={requirements}
                gaps={gaps}
                onAddGapTask={handleAddGapTask}
                onUpdateGap={handleUpdateGap}
              />
            )}

            {activeTab === 'roadmap' && (
              <RoadmapView
                company={company}
                requirements={requirements}
                tasks={tasks}
                onUpdateTaskStatus={handleUpdateTaskStatus}
                onAddTask={handleAddTask}
                onDeleteTask={handleDeleteTask}
              />
            )}

            {activeTab === 'reports' && (
              <ReportsView
                company={company}
                requirements={requirements}
                evidences={evidences}
                gaps={gaps}
                tasks={tasks}
              />
            )}

          </div>
        </main>
      </div>

      {/* Floating sliding Chatbot drawer */}
      <AIConsultantDrawer
        isOpen={chatOpen}
        onClose={() => setChatOpen(false)}
        companyProfile={company}
      />

    </div>
  );
}
