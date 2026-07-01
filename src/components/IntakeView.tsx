/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building, Target, Calendar, ShieldAlert, ListChecks, Save, 
  ArrowRight, ArrowLeft, CheckCircle, Users, Factory, FileText, Sparkles
} from 'lucide-react';
import { Company } from '../types';

interface IntakeViewProps {
  currentCompany: Company;
  onSaveCompany: (updated: Company) => void;
  onNavigate?: (tab: string) => void;
  isOnboarding?: boolean;
  onCompleteOnboardingSurvey?: () => void;
}

export default function IntakeView({ 
  currentCompany, 
  onSaveCompany, 
  onNavigate,
  isOnboarding = false,
  onCompleteOnboardingSurvey
}: IntakeViewProps) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<Company>({ ...currentCompany });

  const totalSteps = 4;

  const handleNext = () => {
    if (step < totalSteps) setStep(prev => prev + 1);
  };

  const handlePrev = () => {
    if (step > 1) setStep(prev => prev - 1);
  };

  const handleSave = () => {
    onSaveCompany(formData);
    if (isOnboarding && onCompleteOnboardingSurvey) {
      onCompleteOnboardingSurvey();
    } else if (onNavigate) {
      onNavigate('dashboard');
    }
  };

  const toggleMaterial = (mat: string) => {
    const exists = formData.existingMaterials.includes(mat);
    const updated = exists 
      ? formData.existingMaterials.filter(m => m !== mat)
      : [...formData.existingMaterials, mat];
    setFormData(prev => ({ ...prev, existingMaterials: updated }));
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden" id="intake-view-container">
      {/* Step Progress Top Bar */}
      <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Target size={18} className="text-blue-400" />
          <h3 className="font-bold text-xs tracking-wider uppercase">企业基础信息采集 (Onboarding Intake)</h3>
        </div>
        <span className="text-xs text-slate-300 font-mono font-bold">步骤 {step} / {totalSteps}</span>
      </div>

      <div className="w-full bg-slate-950 h-1">
        <div className="bg-gradient-to-r from-emerald-500 to-blue-500 h-full transition-all duration-300" style={{ width: `${(step / totalSteps) * 100}%` }} />
      </div>

      {/* Main Forms body */}
      <div className="p-6 md:p-8 min-h-[300px]">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="space-y-4"
            >
              <div className="flex items-center gap-1.5 text-slate-800 border-b border-slate-50 pb-2">
                <Building size={16} className="text-slate-800" />
                <h4 className="font-bold text-sm">选择再认证项目定位与基本信息</h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">企业名称</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-slate-800"
                    placeholder="请输入完整的企业备案名称..."
                    id="intake-comp-name"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">认证阶段选择</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, stage: 'recertification' }))}
                      className={`py-2 text-center rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                        formData.stage === 'recertification'
                          ? 'bg-slate-50 border-slate-900 text-slate-900 font-bold'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      B Corp 再认证
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, stage: 'transition' }))}
                      className={`py-2 text-center rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                        formData.stage === 'transition'
                          ? 'bg-slate-50 border-slate-900 text-slate-900 font-bold'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      新标准切换
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">行业属性</label>
                  <input
                    type="text"
                    value={formData.industry}
                    onChange={(e) => setFormData(prev => ({ ...prev, industry: e.target.value }))}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-slate-800"
                    placeholder="如: 快消零售、制造、互联网等..."
                    id="intake-industry"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">总部所在地区</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs focus:outline-none"
                    placeholder="如: 中国上海..."
                    id="intake-location"
                  />
                </div>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="space-y-4"
            >
              <div className="flex items-center gap-1.5 text-slate-800 border-b border-slate-50 pb-2">
                <Calendar size={16} className="text-slate-800" />
                <h4 className="font-bold text-sm">核定准备期时间节点 (Timeline)</h4>
              </div>

              <p className="text-xs text-slate-400">
                系统将基于您设定的目标提交截止期，动态测算各阶段的任务紧急度，并倒排整改路线图。
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">上一次再认证通过日</label>
                  <input
                    type="date"
                    value={formData.lastCertifiedDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, lastCertifiedDate: e.target.value }))}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">期望新版提交截止提交日</label>
                  <input
                    type="date"
                    value={formData.targetDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, targetDate: e.target.value }))}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-slate-800"
                  />
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-3 mt-4">
                <Sparkles size={18} className="text-slate-800 animate-bounce" />
                <span className="text-xs text-slate-700 font-semibold leading-relaxed">
                  设定目标日期为 **{formData.targetDate}**。AI 顾问已为您排定分级攻坚建议，首周将全力进行历史章程审计与缺口识别。
                </span>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="space-y-4"
            >
              <div className="flex items-center gap-1.5 text-slate-800 border-b border-slate-50 pb-2">
                <Factory size={16} className="text-slate-800" />
                <h4 className="font-bold text-sm">核定运营范围与外部供应链状况</h4>
              </div>

              <p className="text-xs text-slate-400">
                根据供应链状况，系统会智能激活或绕过“外部供应商多元化采购政策”和“反强迫劳动供应链声明”。
              </p>

              <div className="space-y-3 mt-3">
                <label className="flex items-center gap-3 p-3.5 border border-slate-100 hover:border-slate-300 hover:bg-slate-50 rounded-2xl cursor-pointer transition-all">
                  <input
                    type="checkbox"
                    checked={formData.hasSupplyChain}
                    onChange={(e) => setFormData(prev => ({ ...prev, hasSupplyChain: e.target.checked }))}
                    className="w-4.5 h-4.5 rounded text-slate-950 border-slate-300 focus:ring-slate-800"
                  />
                  <div>
                    <span className="font-bold text-xs text-slate-800 block">拥有实体代工厂、物流或第三方外部生产供应链</span>
                    <span className="text-[10px] text-slate-400">将关联激活 COM 1.1（供应商多元政策）与 HR 2.1（反奴役声明要求）</span>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-3.5 border border-slate-100 hover:border-slate-300 hover:bg-slate-50 rounded-2xl cursor-pointer transition-all">
                  <input
                    type="checkbox"
                    checked={formData.hasFactory}
                    onChange={(e) => setFormData(prev => ({ ...prev, hasFactory: e.target.checked }))}
                    className="w-4.5 h-4.5 rounded text-slate-950 border-slate-300 focus:ring-slate-800"
                  />
                  <div>
                    <span className="font-bold text-xs text-slate-800 block">拥有自建或委托管理的固定生产车间或制造厂房</span>
                    <span className="text-[10px] text-slate-400">将激活 ENV 1.1 关于环境废弃物第三方清运和能耗台账的超高核验标准</span>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-3.5 border border-slate-100 hover:border-slate-300 hover:bg-slate-50 rounded-2xl cursor-pointer transition-all">
                  <input
                    type="checkbox"
                    checked={formData.hasOutsource}
                    onChange={(e) => setFormData(prev => ({ ...prev, hasOutsource: e.target.checked }))}
                    className="w-4.5 h-4.5 rounded text-slate-950 border-slate-300 focus:ring-slate-800"
                  />
                  <div>
                    <span className="font-bold text-xs text-slate-800 block">拥有常驻办公室的外包服务商 (如保安、保洁、餐饮团队)</span>
                    <span className="text-[10px] text-slate-400">依照新标准，这类外包人员必须 100% 同样纳入 Living Wage (体面工资) 测算</span>
                  </div>
                </label>
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="step-4"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="space-y-4"
            >
              <div className="flex items-center gap-1.5 text-slate-800 border-b border-slate-50 pb-2">
                <FileText size={16} className="text-slate-800" />
                <h4 className="font-bold text-sm">梳理目前文件夹内已有历史资产/材料</h4>
              </div>

              <p className="text-xs text-slate-400">
                勾选您当前文件夹内具备的历史材料底稿，B Compass AI 顾问会在初学者路径中为您自动预测可复用度。
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                {[
                  { id: 'esg_report', label: '近一期 ESG / 可持续发展年度报告' },
                  { id: 'hr_handbook', label: '现行最新版《员工行为守则与手册》' },
                  { id: 'carbon_emission', label: '范围 1 & 范围 2 碳排核算基础表格' },
                  { id: 'supplier_code', label: '供应商管理办法及采购准则框架' },
                  { id: 'board_minutes', label: '公司章程及股东大会董事会决议记录' }
                ].map(item => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleMaterial(item.id)}
                    className={`p-3 text-left rounded-2xl border text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                      formData.existingMaterials.includes(item.id)
                        ? 'bg-slate-50 border-slate-900 text-slate-900 font-bold shadow-2xs'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <span className="pr-2 leading-relaxed">{item.label}</span>
                    {formData.existingMaterials.includes(item.id) ? (
                      <CheckCircle size={16} className="text-slate-900 shrink-0" />
                    ) : (
                      <span className="w-4 h-4 rounded-full border border-slate-300 shrink-0" />
                    )}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Wizard Footer controls */}
      <div className="bg-slate-50 px-6 py-4 flex items-center justify-between border-t border-slate-200">
        <button
          type="button"
          disabled={step === 1}
          onClick={handlePrev}
          className="px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100 rounded-xl flex items-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
          id="intake-btn-prev"
        >
          <ArrowLeft size={14} />
          上一步
        </button>

        {step < totalSteps ? (
          <button
            type="button"
            onClick={handleNext}
            className="px-4 py-2 bg-slate-900 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 hover:bg-black transition-colors cursor-pointer"
            id="intake-btn-next"
          >
            下一步
            <ArrowRight size={14} />
          </button>
        ) : (
          <div className="flex items-center gap-3">
            {!isOnboarding && (
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('您确定要重新启动评估画像与 AI 路线图规划旅程吗？这不会清除您已保存的内容，但会重新为您倒排计划。')) {
                    localStorage.setItem('b_compass_onboarding_stage', 'survey');
                    window.location.reload();
                  }
                }}
                className="px-3 py-2 border border-slate-200 hover:border-slate-300 text-slate-500 hover:text-slate-700 bg-white rounded-xl text-xs font-bold flex items-center gap-1 transition-all cursor-pointer"
              >
                <Sparkles size={12} className="text-amber-500 fill-amber-500 animate-pulse" />
                重新启动规划旅程
              </button>
            )}
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-2 bg-slate-900 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 hover:bg-black transition-colors cursor-pointer"
              id="intake-btn-save"
            >
              <Save size={14} />
              {isOnboarding ? '保存并生成 AI 推荐路线图' : '保存设置并开启 AI 诊断'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
