import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Member, PlanningItem, ExpenseItem } from '../types';
import { 
  Plus, Check, Trash2, Heart, CircleCheck, Users, X, Camera, Sparkles, AlertCircle
} from 'lucide-react';

interface MembersTabProps {
  members: Member[];
  planningItems: PlanningItem[];
  expenses: ExpenseItem[];
  onAddMember: (name: string, customAvatar?: string) => void;
  onDeleteMember: (id: string) => void;
}

export default function MembersTab({
  members,
  planningItems,
  expenses,
  onAddMember,
  onDeleteMember
}: MembersTabProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newMemberName, setNewMemberName] = useState('');
  const [customAvatar, setCustomAvatar] = useState('');
  const [showAddSuccess, setShowAddSuccess] = useState(false);

  // Stats calculation per member
  const getMemberStats = (memberId: string) => {
    // Tasks assigned
    const assignedTasks = planningItems.filter(item => item.assigneeId === memberId || item.assigneeId === 'all');
    const completedTasks = assignedTasks.filter(item => item.completed);
    
    // Expenses paid
    const paidExpensesCount = expenses.filter(item => item.payerId === memberId).length;
    const totalPayerCosts = expenses
      .filter(item => item.payerId === memberId)
      .reduce((sum, item) => {
        // Fallback to basic computation if equivalentTWD doesn't exist
        const costVal = item.equivalentTWD || Math.round(item.amount * (item.currency === 'VND' ? 0.0013 : item.currency === 'USD' ? 32.2 : 1));
        return sum + costVal;
      }, 0);

    return {
      assignedCount: assignedTasks.length,
      completedCount: completedTasks.length,
      paidCount: paidExpensesCount,
      totalSum: totalPayerCosts
    };
  };

  const handleCreateMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberName.trim()) return;

    // Use a random dicebear face seeds or custom upload
    const avatarToUse = customAvatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(newMemberName)}`;
    onAddMember(newMemberName, avatarToUse);
    
    setNewMemberName('');
    setCustomAvatar('');
    setIsAdding(false);
    setShowAddSuccess(true);
    setTimeout(() => {
      setShowAddSuccess(false);
    }, 2500);
  };

  const handleCustomPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCustomAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-6 select-none">
      
      {/* Success banner popover */}
      <AnimatePresence>
        {showAddSuccess && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-emerald-50 text-emerald-800 border border-emerald-200 p-3 rounded-2xl flex items-center justify-between text-xs font-bold shadow-sm"
          >
            <span>🎉 成功簽到！新隊員已正式列入「越南小隊」通訊錄！</span>
            <button onClick={() => setShowAddSuccess(false)}><X className="w-3.5 h-3.5 text-emerald-600" /></button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex justify-between items-center px-1">
        <div>
          <h3 className="font-extrabold text-sm text-[#5C6E42] flex items-center gap-1.5">
            <span>🤝 越南西貢旅行小隊成員</span>
            <span className="text-[10px] bg-[#98A67E]/10 text-[#5C6E42] font-black px-2 py-0.5 rounded-full border border-[#98A67E]/30">
              {members.length} 人登機
            </span>
          </h3>
          <p className="text-[9px] opacity-75">全流程分帳、行李待辦任務之清算核心</p>
        </div>

        <button
          onClick={() => setIsAdding(true)}
          className="bg-[#98A67E] hover:bg-[#5C6E42] text-white px-3 py-1.5 rounded-xl text-[10px] font-black transition-all cursor-pointer flex items-center gap-1 shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" /> 朋友簽到
        </button>
      </div>

      {/* Grid of companions summary */}
      <div className="grid grid-cols-1 gap-4">
        {members.map((m) => {
          const stats = getMemberStats(m.id);
          const isLighthouse = m.id === '1' || m.id === '2'; // Captain or VIP tags
          
          return (
            <motion.div
              layout
              key={m.id}
              className="bg-white rounded-3xl p-4 border border-[#E0E5D5] shadow-sm hover:translate-y-[-1px] transition-all flex justify-between items-start"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full border-2 border-[#98A67E]/40 overflow-hidden bg-[#FDFBF7] flex-shrink-0 relative">
                  <img src={m.avatar} alt={m.name} className="w-full h-full object-cover" />
                  {isLighthouse && (
                    <span className="absolute bottom-0 right-0 bg-[#E2B65C] text-white text-[7px] font-black px-1 rounded-full border border-white">
                      CAP
                    </span>
                  )}
                </div>

                <div>
                  <div className="flex items-center gap-1.5">
                    <h4 className="font-extrabold text-[#5C6E42] text-sm leading-none">{m.name}</h4>
                    {isLighthouse ? (
                      <span className="bg-[#98A67E]/10 text-[#5C6E42] border border-[#98A67E]/30 text-[8px] font-black px-1.5 py-0.2 rounded-md">
                        核心領隊
                      </span>
                    ) : (
                      <span className="bg-[#FDFBF7] text-gray-500 text-[8px] font-bold px-1.5 py-0.2 rounded-md border border-[#E0E5D5]">
                        探險家
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2.5 text-[9px] opacity-75 font-bold text-[#8D7B68]">
                    <span className="flex items-center gap-0.5">
                      💼 已付墊 TWD <span className="text-[#A06E66] font-mono">${stats.totalSum.toLocaleString()}</span>
                    </span>
                    <span className="flex items-center gap-0.5">
                      📋 待辦任務 <span className="text-[#5C6E42] font-mono">{stats.completedCount}/{stats.assignedCount}</span>
                    </span>
                    <span className="flex items-center gap-0.5">
                      👛 記帳次數 <span className="text-gray-500 font-mono">{stats.paidCount} 次</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Delete button (Cannot delete primary user Lucky) */}
              {m.id !== '1' && m.id !== '2' && (
                <button
                  onClick={() => onDeleteMember(m.id)}
                  className="p-1 px-1.5 rounded-xl hover:bg-red-50 text-gray-300 hover:text-red-400 cursor-pointer transition-colors"
                  title="刪除隨行人員"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* --- ADD COMPANION MODAL --- */}
      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 30, opacity: 0 }}
              className="bg-white rounded-[2.2rem ] w-full max-w-sm p-5 border-2 border-[#E0E5D5] shadow-[6px_6px_0px_#B2C29E] max-h-[90vh] overflow-y-auto no-scrollbar"
            >
              <div className="flex justify-between items-center mb-3">
                <h4 className="font-extrabold text-sm text-[#5C6E42] flex items-center gap-1">
                  <span>➕ 同伴快速登記與簽到</span>
                  <Sparkles className="w-3.5 h-3.5 text-[#E2B65C] fill-current" />
                </h4>
                <button onClick={() => setIsAdding(false)} className="text-gray-400"><X className="w-4 h-4" /></button>
              </div>

              <form onSubmit={handleCreateMember} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-black text-[#8D7B68] mb-1">同伴暱稱或姓名</label>
                  <input
                    type="text"
                    required
                    placeholder="例如：凱文 (Kevin) ☕"
                    value={newMemberName}
                    onChange={(e) => setNewMemberName(e.target.value)}
                    className="w-full bg-[#FDFBF7] border border-[#E0E5D5] p-2.5 rounded-xl text-xs font-bold"
                  />
                  <p className="text-[8px] opacity-60 mt-1">系統將根據名稱自動用 AI 生成超好看之手繪探險風圓頭貼！</p>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-[#8D7B68] mb-1">或是自行上傳其專屬大頭照 (可選)</label>
                  <label className="bg-[#FDFBF7] border border-dashed border-[#E0E5D5] rounded-xl p-3 flex flex-col items-center justify-center cursor-pointer text-[#8D7B68]/60 text-[10px] font-bold">
                    <Camera className="w-5 h-5 mb-1 text-[#98A67E]" />
                    <span>挑選隨行頭貼照</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCustomPhoto}
                      className="hidden"
                    />
                  </label>
                  {customAvatar && (
                    <div className="mt-2.5 flex items-center gap-2 bg-[#98A67E]/5 p-2 rounded-xl">
                      <div className="w-8 h-8 rounded-full overflow-hidden border">
                        <img src={customAvatar} alt="preview" />
                      </div>
                      <span className="text-[10px] text-[#5C6E42] font-bold">✓ 專屬圖片已套用</span>
                    </div>
                  )}
                </div>

                <div className="flex gap-2 pt-1 text-xs">
                  <button
                    type="button"
                    onClick={() => setIsAdding(false)}
                    className="flex-1 bg-gray-150 py-2.5 rounded-xl font-bold"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    className="flex-2 bg-[#98A67E] text-white py-2.5 rounded-xl font-black shadow-xs shadow-[#6B7A54]"
                  >
                    簽到加入 🎉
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
