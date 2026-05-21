import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CheckSquare, Check, Plus, Trash2, Camera, X, Sparkles, User, List, ListTodo, ShoppingBag, Heart, PlaneTakeoff, Shield
} from 'lucide-react';
import { PlanningItem, ListType, Member } from '../types';

interface PlanningTabProps {
  items: PlanningItem[];
  members: Member[];
  onToggleItem: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onAddItem: (item: Omit<PlanningItem, 'id' | 'completed'>) => void;
}

export default function PlanningTab({
  items,
  members,
  onToggleItem,
  onDeleteItem,
  onAddItem
}: PlanningTabProps) {
  // Current active planning list category (待辦, 行李, 想去, 採購)
  const [activeCategory, setActiveCategory] = useState<ListType>('todo');

  // Filters by members (All + individual avatars)
  const [selectedMemberFilter, setSelectedMemberFilter] = useState<string>('all_members');

  // Form states
  const [inputText, setInputText] = useState('');
  const [selectedAssignee, setSelectedAssignee] = useState<string>('all');
  const [itemPhoto, setItemPhoto] = useState<string>('');

  const handleCreateTypeItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    onAddItem({
      text: inputText,
      type: activeCategory,
      assigneeId: selectedAssignee,
      photoUrl: itemPhoto || undefined
    });

    setInputText('');
    setItemPhoto('');
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setItemPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Get display text for categories
  const getCategoryTitle = (cat: ListType) => {
    switch (cat) {
      case 'todo': return '待辦清單';
      case 'luggage': return '行李清單';
      case 'shopping': return '採購清單';
      default: return '熱玩景點';
    }
  };

  // Filter tasks based on selected tab and selected member filter
  const filteredItems = items.filter(item => {
    // 1. Matches Category
    const matchCategory = item.type === activeCategory;
    
    // 2. Matches Member Filter
    if (selectedMemberFilter === 'all_members') return matchCategory;
    const matchMember = item.assigneeId === 'all' || item.assigneeId === selectedMemberFilter;
    
    return matchCategory && matchMember;
  });

  // Calculate statistics for progress bubble (e.g. 3/3)
  const completedCount = filteredItems.filter(i => i.completed).length;
  const totalCount = filteredItems.length;

  const getAssigneeInfo = (assigneeId: string) => {
    if (assigneeId === 'all') {
      return { name: '全體成員', avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=AllTeam' };
    }
    return members.find(m => m.id === assigneeId) || { name: '探險家', avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=explorer' };
  };

  return (
    <div className="space-y-5 select-none">
      
      {/* 4 Category Selection tabs (Image 2 style: 待辦, 行李, 想去, 採購) */}
      <div className="grid grid-cols-4 gap-2 bg-[#98A67E]/10 p-1 rounded-2xl border border-[#98A67E]/30 shadow-xs">
        {[
          { key: 'todo', label: '待辦 📋', icon: ListTodo },
          { key: 'luggage', label: '行李 🎒', icon: ShoppingBag },
          { key: 'shopping', label: '採購 🛍️', icon: Heart }, // represents want to go or shopping list
          { key: 'wishlist', label: '想去 📍', icon: PlaneTakeoff }
        ].map((tab) => {
          const isActive = activeCategory === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveCategory(tab.key as ListType)}
              className={`py-3.5 px-1 rounded-xl text-xs font-black flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                isActive 
                  ? 'bg-[#98A67E] text-white shadow-[#5C6E42] shadow-[2px_2px_0px]' 
                  : 'text-[#6B7A54] hover:bg-white/40'
              }`}
            >
              <span className="text-sm">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Filter row: "全部", "Lucky", "Linda", "Mark", "Yuki", "阿強" (with avatars) */}
      <div className="bg-white/70 p-2.5 rounded-[2rem] border border-[#E0E5D5] space-y-2">
        <span className="text-[9px] font-black text-[#5C6E42] px-1 block">👤 按成員篩選準備就緒度：</span>
        <div className="flex gap-2 overflow-x-auto no-scrollbar scroll-smooth py-1">
          <button
            onClick={() => setSelectedMemberFilter('all_members')}
            className={`flex-shrink-0 px-3 py-1.5 rounded-xl text-xs font-black border transition-all cursor-pointer ${
              selectedMemberFilter === 'all_members'
                ? 'bg-[#E2B65C] border-[#D1A649] text-white'
                : 'bg-white border-[#E0E5D5] text-[#8D7B68]'
            }`}
          >
            All 全部
          </button>
          {members.map((m) => {
            const isSelected = selectedMemberFilter === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setSelectedMemberFilter(m.id)}
                className={`flex-shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border transition-all cursor-pointer text-xs font-bold ${
                  isSelected
                    ? 'bg-[#E2B65C] border-[#D1A649] text-white'
                    : 'bg-white border-[#E0E5D5] text-[#8D7B68]'
                }`}
              >
                <div className="w-4.5 h-4.5 rounded-full overflow-hidden bg-white border">
                  <img src={m.avatar} alt={m.name} />
                </div>
                <span>{m.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Input container style of Image 2: "新增待辦 (全體)..." with Photo camera & "+" button */}
      <div className="bg-white p-3.5 rounded-3xl border border-[#E0E5D5] shadow-xs">
        <form onSubmit={handleCreateTypeItem} className="space-y-3">
          <div className="flex justify-between items-center text-[10px] font-bold text-gray-400">
            <span>➕ 寫下新的 {getCategoryTitle(activeCategory)}</span>
            <div className="flex items-center gap-1">
              <span>指派給：</span>
              <select
                value={selectedAssignee}
                onChange={(e) => setSelectedAssignee(e.target.value)}
                className="bg-gray-50 border border-gray-200 rounded px-1.5 py-0.5 text-[10px] font-bold text-[#8D7B68] focus:outline-none"
              >
                <option value="all">全體成員 (分流)</option>
                {members.map(m => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              required
              placeholder={`輸入${getCategoryTitle(activeCategory)}敘述... (如：換護照、帶轉接頭)`}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="flex-1 bg-[#FDFBF7] border border-[#E0E5D5] p-2.5 rounded-xl text-xs font-bold text-[#8D7B68] focus:outline-none focus:border-[#98A67E]"
            />
            
            <div className="flex gap-1.5">
              <label className="bg-[#F7F4EB] border border-[#E0E5D5] rounded-xl px-3 flex items-center justify-center cursor-pointer hover:bg-gray-100 transition-colors">
                <Camera className="w-4.5 h-4.5 text-[#98A67E]" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>

              <button
                type="submit"
                className="bg-[#98A67E] hover:bg-[#5C6E42] text-white w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer shadow-sm"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>
          </div>

          {itemPhoto && (
            <div className="flex items-center justify-between bg-emerald-50 rounded-xl p-2 border border-emerald-100">
              <span className="text-[9px] text-emerald-800 font-bold">✓ 圖片已就緒</span>
              <button type="button" onClick={() => setItemPhoto('')} className="text-red-400"><X className="w-3 h-3" /></button>
            </div>
          )}
        </form>
      </div>

      {/* Progress count indicator (Image 2 style: e.g. Completed: "5/12") */}
      <div className="flex justify-between items-center px-1">
        <span className="text-xs font-black text-[#5C6E42] flex items-center gap-1 font-mono">
          <span>列表進度 Progress：</span>
          <span className="bg-[#E2B65C] text-white px-2 py-0.5 rounded-full text-[10px] animate-pulse">
            {completedCount} / {totalCount} 已就緒
          </span>
        </span>
        
        {totalCount > 0 && (
          <span className="text-[10px] text-[#8D7B68] font-bold">
            就緒率 {Math.round((completedCount / totalCount) * 100)}%
          </span>
        )}
      </div>

      {/* Checklist items list */}
      <div className="space-y-3.5">
        <AnimatePresence>
          {filteredItems.map((item) => {
            const assignee = getAssigneeInfo(item.assigneeId);
            
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={`bg-white rounded-3xl p-4 border border-[#E0E5D5] shadow-sm flex justify-between items-start transition-all ${
                  item.completed ? 'opacity-85 border-transparent bg-white/70' : ''
                }`}
              >
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <button
                    onClick={() => onToggleItem(item.id)}
                    className={`w-5 h-5 rounded-lg border-2 flex items-center justify-center flex-shrink-0 cursor-pointer mt-0.5 transition-all ${
                      item.completed 
                        ? 'bg-[#98A67E] border-[#5C6E42] text-white scale-102' 
                        : 'border-[#E0E5D5] bg-[#FDFBF7]'
                    }`}
                  >
                    {item.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </button>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    {/* Item Text */}
                    <p 
                      onClick={() => onToggleItem(item.id)}
                      className={`text-xs font-bold leading-relaxed cursor-pointer ${
                        item.completed ? 'line-through text-gray-400 font-medium' : 'text-[#8D7B68]'
                      }`}
                    >
                      {item.text}
                    </p>

                    {/* Image thumb if any */}
                    {item.photoUrl && (
                      <div className="w-24 h-24 rounded-2xl overflow-hidden border border-dashed border-[#E0E5D5] bg-[#FDFBF7]">
                        <img src={item.photoUrl} alt="task image" className="w-full h-full object-cover" />
                      </div>
                    )}

                    {/* Assignee pill badge buttons (Image 2 style: light green buttons "✓ Lucky") */}
                    <div className="flex items-center gap-1.5 pt-1">
                      <div className="flex items-center gap-1 bg-[#98A67E]/10 border border-[#98A67E]/25 text-[#5C6E42] px-2 py-0.5 rounded-lg text-[9px] font-black">
                        <div className="w-3.5 h-3.5 rounded-full overflow-hidden bg-white border flex-shrink-0">
                          <img src={assignee.avatar} alt={assignee.name} />
                        </div>
                        <span>✓ {assignee.name}</span>
                      </div>
                      
                      {item.completed ? (
                        <span className="text-[8px] bg-emerald-50 text-emerald-600 border border-emerald-100 px-1.5 py-0.2 rounded font-bold">
                          已登記
                        </span>
                      ) : (
                        <span className="text-[8px] bg-amber-50 text-amber-600 border border-amber-100 px-1.5 py-0.2 rounded font-bold">
                          準備中
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Delete task button */}
                <button
                  onClick={() => onDeleteItem(item.id)}
                  className="p-1 rounded-lg hover:bg-red-50 text-gray-300 hover:text-red-400 cursor-pointer transition-colors flex-shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {filteredItems.length === 0 && (
          <div className="text-center py-8 bg-[#FDFBF7] rounded-[2.2rem] border border-dashed border-[#E0E5D5]/70">
            <p className="text-xs text-gray-400 font-bold">此準備分類下目前沒有待辦任務噢 🍃</p>
            <p className="text-[10px] text-gray-400">點點上方可以添加一筆新準備事宜！</p>
          </div>
        )}
      </div>

    </div>
  );
}
