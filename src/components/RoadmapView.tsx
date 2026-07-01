/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar, User, Clock, CheckCircle, AlertCircle, Plus, Sparkles, 
  Trash2, Play, CheckSquare, Info, ChevronRight, Check
} from 'lucide-react';
import { Company, Requirement, Task, TopicId } from '../types';
import { TOPIC_NAMES } from '../data';

interface RoadmapViewProps {
  company: Company;
  requirements: Requirement[];
  tasks: Task[];
  onUpdateTaskStatus: (taskId: string, newStatus: Task['status']) => void;
  onAddTask: (newTask: Task) => void;
  onDeleteTask: (taskId: string) => void;
}

type PhaseId = 'week_1' | 'month_1' | 'month_3' | 'month_6';

export default function RoadmapView({ company, requirements, tasks, onUpdateTaskStatus, onAddTask, onDeleteTask }: RoadmapViewProps) {
  const [activePhase, setActivePhase] = useState<PhaseId>('week_1');
  const [showAddModal, setShowAddModal] = useState(false);
  
  // Custom task form state
  const [newTaskName, setNewTaskName] = useState('');
  const [newTaskTopic, setNewTaskTopic] = useState<TopicId>('governance');
  const [newTaskDept, setNewTaskDept] = useState<Task['department']>('ESG');
  const [newTaskDueDate, setNewTaskDueDate] = useState('2026-07-15');
  const [newTaskRisk, setNewTaskRisk] = useState<Task['riskLevel']>('medium');

  const phases: { id: PhaseId; name: string; desc: string; range: string }[] = [
    { id: 'week_1', name: '首周启动期 (Week 1)', desc: '完善基础画像，梳理已有证据，审阅股东决议及章程缺口。', range: '当前 - 7天内' },
    { id: 'month_1', name: '首月攻坚期 (Month 1)', desc: '攻关强制性前置阻断条件，计算体面薪酬 Living Wage 测算。', range: '1个月内' },
    { id: 'month_3', name: '中档推进期 (Month 3)', desc: '核算范围3温室气体碳排放，编制企业人权合规管理程序。', range: '2-3个月内' },
    { id: 'month_6', name: '最终审核期 (Month 6)', desc: '完成各模块数据台账最后签署，模拟预演及正式提交申请。', range: '4-6个月内' }
  ];

  const filteredTasks = tasks.filter(t => t.phase === activePhase);

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskName.trim()) return;

    // Determine assignee based on department
    let assignee = '项目负责人';
    if (newTaskDept === 'HR') assignee = '林峰 (HRD)';
    else if (newTaskDept === 'Legal') assignee = '沈越 (总法律顾问)';
    else if (newTaskDept === 'ESG') assignee = '张静 (ESG经理)';
    else if (newTaskDept === 'SupplyChain') assignee = '周海 (供应链总监)';
    else if (newTaskDept === 'Finance') assignee = '曹雪 (CFO)';
    else if (newTaskDept === 'Executive') assignee = '王鹏 (总办主任)';

    const taskToCreate: Task = {
      id: `task-${Date.now()}`,
      name: newTaskName,
      topicId: newTaskTopic,
      requirementId: 'custom',
      assignee,
      department: newTaskDept,
      dueDate: newTaskDueDate,
      status: 'not_started',
      riskLevel: newTaskRisk,
      isConfirmed: true,
      phase: activePhase
    };

    onAddTask(taskToCreate);
    setNewTaskName('');
    setShowAddModal(false);
  };

  const getStatusButton = (task: Task) => {
    switch (task.status) {
      case 'not_started':
        return (
          <button
            onClick={() => onUpdateTaskStatus(task.id, 'in_progress')}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 font-bold text-xs rounded-lg border border-slate-200 transition-all flex items-center gap-1 cursor-pointer"
            id={`btn-status-start-${task.id}`}
          >
            <Play size={12} />
            启动任务
          </button>
        );
      case 'in_progress':
        return (
          <button
            onClick={() => onUpdateTaskStatus(task.id, 'pending_review')}
            className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold text-xs rounded-lg border border-amber-200 transition-all flex items-center gap-1 cursor-pointer"
            id={`btn-status-review-${task.id}`}
          >
            <Clock size={12} />
            提交核验
          </button>
        );
      case 'pending_review':
        return (
          <button
            onClick={() => onUpdateTaskStatus(task.id, 'completed')}
            className="px-3 py-1.5 bg-blue-50 hover:bg-slate-900 text-blue-800 hover:text-white font-bold text-xs rounded-lg border border-blue-200 hover:border-transparent transition-all flex items-center gap-1 cursor-pointer"
            id={`btn-status-complete-${task.id}`}
          >
            <Check size={12} />
            完成整改
          </button>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 text-emerald-800 font-bold text-xs px-3 py-1.5 bg-emerald-100 rounded-lg">
            <CheckCircle size={14} />
            已完成整改
          </span>
        );
    }
  };

  const getRiskLabel = (level: string) => {
    switch(level) {
      case 'high': return <span className="px-1.5 py-0.5 bg-red-50 text-red-700 text-[9px] font-bold rounded border border-red-100">核心阻断性</span>;
      case 'medium': return <span className="px-1.5 py-0.5 bg-amber-50 text-amber-700 text-[9px] font-bold rounded border border-amber-100">重要整改</span>;
      default: return <span className="px-1.5 py-0.5 bg-slate-100 text-slate-500 text-[9px] font-medium rounded border border-slate-200">常规补足</span>;
    }
  };

  return (
    <div className="space-y-6" id="roadmap-view-container">
      {/* Top Phase Selectors Tabs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {phases.map((ph) => {
          const phTasks = tasks.filter(t => t.phase === ph.id);
          const phCompleted = phTasks.filter(t => t.status === 'completed').length;
          const isSelected = activePhase === ph.id;
          
          return (
            <button
              key={ph.id}
              onClick={() => setActivePhase(ph.id)}
              className={`p-4 rounded-2xl text-left border transition-all ${
                isSelected 
                  ? 'bg-slate-900 text-white border-transparent shadow-sm scale-[1.01]' 
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400 shadow-xs'
              }`}
              id={`phase-tab-${ph.id}`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-[9px] font-bold tracking-wider uppercase ${isSelected ? 'text-blue-400' : 'text-slate-400'}`}>
                  {ph.range}
                </span>
                {phTasks.length > 0 && phCompleted === phTasks.length && (
                  <CheckCircle size={12} className={isSelected ? 'text-emerald-400' : 'text-emerald-700'} />
                )}
              </div>
              <h4 className="font-bold text-xs mt-2 truncate">{ph.name.split(' ')[0]}</h4>
              <p className={`text-[10px] mt-1 truncate ${isSelected ? 'text-slate-300' : 'text-slate-400'}`}>
                进度: {phTasks.length > 0 ? `${phCompleted}/${phTasks.length}` : '0/0'}
              </p>
            </button>
          );
        })}
      </div>

      {/* Phase Description Banner */}
      <div className="bg-slate-50 border border-slate-150 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-xs text-slate-800 tracking-wide uppercase flex items-center gap-1.5">
            <Info size={14} className="text-slate-800" />
            {phases.find(p => p.id === activePhase)?.name} 重点方向
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            {phases.find(p => p.id === activePhase)?.desc}
          </p>
        </div>
        
        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 bg-slate-900 hover:bg-black text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-sm shrink-0 cursor-pointer"
          id="btn-open-add-task-modal"
        >
          <Plus size={14} />
          增加自定义整改任务
        </button>
      </div>

      {/* Task List container */}
      <div className="space-y-4" id="roadmap-tasks-list">
        {filteredTasks.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500 max-w-md mx-auto">
            <CheckSquare size={28} className="text-slate-300 mx-auto mb-2" />
            <h4 className="font-bold text-xs text-slate-700">该准备阶段当前没有待办任务</h4>
            <p className="text-[10px] text-slate-400 mt-1">
              您可返回【缺口优先级】点击AI一键注入，或在此处点击右上方手动追加自定义的准备行动。
            </p>
          </div>
        ) : (
          filteredTasks.map((task) => (
            <div 
              key={task.id}
              className={`bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-sm transition-all flex flex-col md:flex-row justify-between gap-4 ${
                task.status === 'completed' ? 'opacity-70 border-emerald-800/10 bg-emerald-50/5' : ''
              }`}
            >
              {/* Task descriptions */}
              <div className="flex-1 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">
                    {TOPIC_NAMES[task.topicId]?.name.split(' ')[0] || '自定义'}
                  </span>
                  {getRiskLabel(task.riskLevel)}
                  <span className="text-[10px] text-slate-400 font-mono">
                    期限: {task.dueDate}
                  </span>
                </div>

                <h4 className={`font-bold text-sm text-slate-800 leading-snug ${task.status === 'completed' ? 'line-through text-slate-500' : ''}`}>
                  {task.name}
                </h4>

                {/* AI suggested context */}
                {task.aiSuggestedReason && (
                  <div className="bg-slate-50 border border-slate-100 rounded-xl p-3.5 text-xs leading-relaxed text-slate-600 flex items-start gap-2">
                    <Sparkles size={12} className="text-amber-500 fill-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-900 block mb-0.5">AI 指导意见</span>
                      <p className="text-slate-600">{task.aiSuggestedReason}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Status and assignee operations */}
              <div className="shrink-0 flex flex-row md:flex-col justify-between items-end gap-3 min-w-[150px] border-t md:border-t-0 border-slate-100 pt-3 md:pt-0">
                <div className="space-y-1 text-right">
                  <span className="text-[10px] text-slate-400 block uppercase font-medium">负责代表</span>
                  <div className="flex items-center gap-1.5 text-xs text-slate-700 font-semibold justify-end">
                    <User size={12} className="text-slate-400" />
                    <span>{task.assignee}</span>
                  </div>
                  <span className="text-[9px] font-bold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded uppercase">
                    {task.department} 牵头
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {getStatusButton(task)}
                  <button
                    onClick={() => onDeleteTask(task.id)}
                    className="p-1.5 text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                    title="删除任务"
                    id={`btn-delete-task-${task.id}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Manual Task Creator Dialog Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 bg-slate-900/40 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden"
              id="add-task-modal-content"
            >
              <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
                <h3 className="font-bold text-xs tracking-wider uppercase">增加阶段整改待办</h3>
                <button onClick={() => setShowAddModal(false)} className="text-white hover:opacity-75 cursor-pointer">
                  <Trash2 size={16} /> {/* Standard cancel icon */}
                </button>
              </div>

              <form onSubmit={handleCreateTask} className="p-5 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">行动任务名称</label>
                  <input
                    type="text"
                    required
                    value={newTaskName}
                    onChange={(e) => setNewTaskName(e.target.value)}
                    placeholder="例如: 起草符合 B Corp 法律章程要求的股东大会决议..."
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-slate-800"
                    id="input-task-name"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">归属核心议题</label>
                    <select
                      value={newTaskTopic}
                      onChange={(e) => setNewTaskTopic(e.target.value as TopicId)}
                      className="w-full px-2.5 py-2.5 border border-slate-200 bg-white rounded-xl text-xs focus:outline-none"
                    >
                      {(Object.keys(TOPIC_NAMES) as TopicId[]).map(tid => (
                        <option key={tid} value={tid}>{TOPIC_NAMES[tid].name.split(' ')[0]}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">主责协调部门</label>
                    <select
                      value={newTaskDept}
                      onChange={(e) => setNewTaskDept(e.target.value as Task['department'])}
                      className="w-full px-2.5 py-2.5 border border-slate-200 bg-white rounded-xl text-xs focus:outline-none"
                    >
                      <option value="ESG">可持续发展 (ESG)</option>
                      <option value="HR">人力资源 (HR)</option>
                      <option value="Legal">法务合规 (Legal)</option>
                      <option value="SupplyChain">供应链采购 (SupplyChain)</option>
                      <option value="Executive">总经办 (Executive)</option>
                      <option value="Finance">财务管理 (Finance)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">期望整改到期日</label>
                    <input
                      type="date"
                      required
                      value={newTaskDueDate}
                      onChange={(e) => setNewTaskDueDate(e.target.value)}
                      className="w-full px-2.5 py-2.5 border border-slate-200 rounded-xl text-xs focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">考核重要程度</label>
                    <select
                      value={newTaskRisk}
                      onChange={(e) => setNewTaskRisk(e.target.value as Task['riskLevel'])}
                      className="w-full px-2.5 py-2.5 border border-slate-200 bg-white rounded-xl text-xs focus:outline-none"
                    >
                      <option value="high">核心阻断项 (High)</option>
                      <option value="medium">重要整改 (Medium)</option>
                      <option value="low">常规补足 (Low)</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-2 justify-end pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 text-slate-500 hover:bg-slate-50 rounded-xl text-xs font-bold cursor-pointer"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-black cursor-pointer"
                    id="btn-confirm-add-task"
                  >
                    确认加入计划
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
