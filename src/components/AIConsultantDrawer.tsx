/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, X, Send, Bot, User, Sparkles, AlertCircle, RefreshCw } from 'lucide-react';
import { ChatMessage, Company } from '../types';

interface AIConsultantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  companyProfile: Company;
}

export default function AIConsultantDrawer({ isOpen, onClose, companyProfile }: AIConsultantDrawerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: `您好！我是您的 B Corp 新标准再认证 AI 专职顾问。

根据您的企业画像（**${companyProfile.name || '未设定公司'}** - **${companyProfile.industry}**），我已为您制定了专属的切换与合规建议：
1. **主要风险点**：由于您${companyProfile.hasSupplyChain ? '涉及供应链及工厂代工' : '为非生产型企业'}，新标准中的 **人权尽职调查 (HRDD)** 与 **供应链劳工规范** 属于必考阻断项（High-Risk Blockages）。
2. **气候前置条件**：新标准强制要求测算 **Scope 3 范围三温室气体**。目前许多历史证据不包含此项，请格外注意。

您可以随时在此向我提问，例如：
* *“新旧标准中关于 Living Wage (体面薪酬) 的具体判定规则是什么？”*
* *“如何起草符合 B Corp 法律章程修订要求的董事会决议？”*
* *“人权尽职调查 (HRDD) 需要准备哪些具体的执行证据台账？”*`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [...messages, userMsg].map(m => ({ role: m.role, content: m.content })),
          companyProfile
        }),
      });

      if (!response.ok) {
        throw new Error('Chat API returned error');
      }

      const data = await response.json();
      
      const assistantMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.content,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      
      setMessages(prev => [...prev, assistantMsg]);
    } catch (err) {
      console.error('Failed to query Gemini:', err);
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: '抱歉，服务目前出现了一些通讯异常。请确认您已在 AI Studio 的 Secrets 面板中添加了 `GEMINI_API_KEY`，或者重试。',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        id: 'welcome-reset',
        role: 'assistant',
        content: `会话已重置。我是您的 B Corp 认证顾问，随时为您解答新标准切换的相关疑难。`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900 z-40 transition-opacity"
            id="chat-backdrop"
          />

          {/* Drawer Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md md:max-w-lg bg-white shadow-2xl z-50 flex flex-col border-l border-slate-100"
            id="chat-drawer"
          >
            {/* Header */}
            <div className="p-4 bg-emerald-900 text-white flex items-center justify-between border-b border-emerald-800 shrink-0">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-emerald-800 rounded-lg text-emerald-300">
                  <Bot size={20} />
                </div>
                <div>
                  <h3 className="font-semibold text-sm tracking-tight flex items-center gap-1.5">
                    B Compass 智能咨询 Agent
                    <Sparkles size={14} className="text-amber-400 fill-amber-400 animate-pulse" />
                  </h3>
                  <p className="text-xs text-emerald-200">基于 B Corp 新标准专家知识库</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={clearChat}
                  title="重置对话"
                  className="p-1.5 hover:bg-emerald-800 rounded-lg text-emerald-200 hover:text-white transition-colors"
                  id="btn-reset-chat"
                >
                  <RefreshCw size={16} />
                </button>
                <button
                  onClick={onClose}
                  className="p-1.5 hover:bg-emerald-800 rounded-lg text-emerald-200 hover:text-white transition-colors"
                  id="btn-close-chat"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Profile Context Banner */}
            <div className="px-4 py-2 bg-emerald-50 text-emerald-900 text-xs flex items-center gap-2 border-b border-emerald-100 shrink-0 font-medium">
              <Sparkles size={14} className="text-emerald-700 shrink-0 animate-bounce" />
              <span>当前诊断画像: <span className="underline">{companyProfile.name || '未设名称'}</span> ({companyProfile.industry})</span>
            </div>

            {/* Chat History */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50" id="chat-history-container">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.role === 'assistant' && (
                    <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-800 font-bold text-xs shrink-0 mt-1">
                      B
                    </div>
                  )}
                  <div className="max-w-[85%]">
                    <div
                      className={`p-3 rounded-2xl text-sm leading-relaxed shadow-sm whitespace-pre-line ${
                        msg.role === 'user'
                          ? 'bg-emerald-800 text-white rounded-tr-none'
                          : 'bg-white text-slate-800 rounded-tl-none border border-slate-100'
                      }`}
                    >
                      {msg.content}
                    </div>
                    <span className={`block text-[10px] mt-1 text-slate-400 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                      {msg.timestamp}
                    </span>
                  </div>
                  {msg.role === 'user' && (
                    <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-700 font-bold text-xs shrink-0 mt-1">
                      <User size={14} />
                    </div>
                  )}
                </div>
              ))}
              {isLoading && (
                <div className="flex gap-3 justify-start">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-800 font-bold text-xs shrink-0 animate-pulse">
                    B
                  </div>
                  <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-slate-100 shadow-sm flex items-center gap-2">
                    <div className="flex gap-1">
                      <span className="w-2 h-2 bg-emerald-700 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                      <span className="w-2 h-2 bg-emerald-700 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                      <span className="w-2 h-2 bg-emerald-700 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                    </div>
                    <span className="text-xs text-slate-400 font-medium">B Compass AI 正在分析材料并计算决策...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input form */}
            <form onSubmit={handleSend} className="p-3 bg-white border-t border-slate-100 flex items-center gap-2 shrink-0">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="在此向 B Corp 专家咨询标准或获取建议..."
                className="flex-1 px-4 py-2 text-sm border border-slate-200 rounded-full focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-transparent transition-all"
                disabled={isLoading}
                id="input-chat"
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="p-2 bg-emerald-800 text-white rounded-full hover:bg-emerald-900 transition-colors disabled:opacity-50 disabled:hover:bg-emerald-800"
                id="btn-submit-chat"
              >
                <Send size={18} />
              </button>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
