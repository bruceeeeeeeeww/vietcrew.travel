import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar, CreditCard, Wallet, BookOpen, CheckSquare, Users, Sparkles, RefreshCw, Loader2, Plane
} from 'lucide-react';

// Interfaces & Types
import { 
  Member, DayInfo, ScheduleItem, BookingsData, 
  ExpenseItem, JournalPost, PlanningItem 
} from './types';

// Mock/Initial Data
import { 
  INITIAL_MEMBERS, DAYS_INFO, INITIAL_SCHEDULE, 
  INITIAL_BOOKINGS, INITIAL_EXPENSES, INITIAL_JOURNAL, 
  INITIAL_PLANNING
} from './data/mockData';

// Modular Tabs Components
import ScheduleTab from './components/ScheduleTab';
import BookingsTab from './components/BookingsTab';
import ExpenseTab from './components/ExpenseTab';
import JournalTab from './components/JournalTab';
import PlanningTab from './components/PlanningTab';
import MembersTab from './components/MembersTab';

export default function App() {
  // 1. Initial State for cloud sync preloader
  const [loading, setLoading] = useState(true);
  const [syncPhase, setSyncPhase] = useState('初始化中越數據...');

  // 2. Tab Navigation States - Six Tabs directly in bottom toolbar
  const [activeTab, setActiveTab] = useState<'schedule' | 'bookings' | 'expense' | 'journal' | 'planning' | 'members'>('schedule');
  const [activeDay, setActiveDay] = useState<number>(0);

  // Persistence triggers
  const [members, setMembers] = useState<Member[]>(() => {
    const saved = localStorage.getItem('trip_members');
    return saved ? JSON.parse(saved) : INITIAL_MEMBERS;
  });

  const [schedule, setSchedule] = useState<ScheduleItem[]>(() => {
    const saved = localStorage.getItem('trip_schedule');
    return saved ? JSON.parse(saved) : INITIAL_SCHEDULE;
  });

  const [bookings, setBookings] = useState<BookingsData[]>(() => {
    const saved = localStorage.getItem('trip_bookings');
    return saved ? JSON.parse(saved) : [INITIAL_BOOKINGS];
  });

  const [expenses, setExpenses] = useState<ExpenseItem[]>(() => {
    const saved = localStorage.getItem('trip_expenses');
    return saved ? JSON.parse(saved) : INITIAL_EXPENSES;
  });

  const [posts, setPosts] = useState<JournalPost[]>(() => {
    const saved = localStorage.getItem('trip_journal');
    return saved ? JSON.parse(saved) : INITIAL_JOURNAL;
  });

  const [planning, setPlanning] = useState<PlanningItem[]>(() => {
    const saved = localStorage.getItem('trip_planning');
    return saved ? JSON.parse(saved) : INITIAL_PLANNING;
  });

  // Simulated Cloud Sync Sequence (Requirement 1)
  useEffect(() => {
    const timer1 = setTimeout(() => setSyncPhase('正在同步全員班機座位與登機進度... 🛫'), 350);
    const timer2 = setTimeout(() => setSyncPhase('重新校對公積金電子帳簿與記帳分攤... 🗃️'), 750);
    const timer3 = setTimeout(() => setSyncPhase('二六・胡志明冒險指南完全同步成功！✨'), 1150);
    const timer4 = setTimeout(() => setLoading(false), 1500);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      clearTimeout(timer4);
    };
  }, []);

  // Save changes automatically
  useEffect(() => {
    localStorage.setItem('trip_members', JSON.stringify(members));
  }, [members]);

  useEffect(() => {
    localStorage.setItem('trip_schedule', JSON.stringify(schedule));
  }, [schedule]);

  useEffect(() => {
    localStorage.setItem('trip_bookings', JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    localStorage.setItem('trip_expenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('trip_journal', JSON.stringify(posts));
  }, [posts]);

  useEffect(() => {
    localStorage.setItem('trip_planning', JSON.stringify(planning));
  }, [planning]);

  // --- CORE HANDLERS ---

  // 1. Itinerary
  const handleAddSchedule = (newItem: Omit<ScheduleItem, 'id'>) => {
    const item: ScheduleItem = {
      ...newItem,
      id: 'sch-' + Date.now()
    };
    setSchedule(prev => [...prev, item]);
  };

  const handleDeleteSchedule = (id: string) => {
    setSchedule(prev => prev.filter(item => item.id !== id));
  };

  // 2. Bookings
  const handleUpdateBookings = (newBookings: BookingsData) => {
    setBookings([newBookings]);
  };

  // 3. Members
  const handleAddMember = (name: string, customAvatar?: string) => {
    const m: Member = {
      id: 'mem-' + Date.now(),
      name,
      avatar: customAvatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(name)}`
    };
    setMembers(prev => [...prev, m]);
  };

  const handleDeleteMember = (id: string) => {
    if (members.length <= 1) return;
    setMembers(prev => prev.filter(m => m.id !== id));
  };

  // 4. Expenses
  const handleAddExpense = (newItem: Omit<ExpenseItem, 'id' | 'equivalentTWD'> & { equivalentTWD?: number; location?: string; paymentMethod?: string; photoUrl?: string }) => {
    const calculatedEquivalent = newItem.equivalentTWD !== undefined 
      ? newItem.equivalentTWD
      : (newItem.currency === 'TWD' ? newItem.amount : Math.round(newItem.amount * 0.0013));

    const item: ExpenseItem = {
      ...newItem,
      id: 'exp-' + Date.now(),
      equivalentTWD: calculatedEquivalent
    };
    setExpenses(prev => [...prev, item]);
  };

  const handleDeleteExpense = (id: string) => {
    setExpenses(prev => prev.filter(item => item.id !== id));
  };

  // 5. Journal post & likes
  const handleAddJournal = (newPost: Omit<JournalPost, 'id' | 'likes'>) => {
    const p: JournalPost = {
      ...newPost,
      id: 'post-' + Date.now(),
      likes: 0
    };
    setPosts(prev => [p, ...prev]);
  };

  const handleLikePost = (id: string) => {
    setPosts(prev => prev.map(p => p.id === id ? { ...p, likes: p.likes + 1 } : p));
  };

  // 6. Checklist
  const handleTogglePlanning = (id: string) => {
    setPlanning(prev => prev.map(item => item.id === id ? { ...item, completed: !item.completed } : item));
  };

  const handleDeletePlanning = (id: string) => {
    setPlanning(prev => prev.filter(item => item.id !== id));
  };

  const handleAddPlanning = (newItem: Omit<PlanningItem, 'id' | 'completed'>) => {
    const item: PlanningItem = {
      ...newItem,
      id: 'plan-' + Date.now(),
      completed: false
    };
    setPlanning(prev => [...prev, item]);
  };

  // Context Values
  const currentBookings = bookings[0] || INITIAL_BOOKINGS;

  return (
    <div className="relative">
      
      {/* 1. Preloader Overlay Sync Screen (Requirement 2 & Image 2) */}
      <AnimatePresence>
        {loading && (
          <motion.div 
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: "easeInOut" }}
            className="fixed inset-0 bg-[#FAF6EE] z-100 flex flex-col items-center justify-center p-6 text-center select-none"
          >
            {/* Center Animation Block */}
            <div className="flex flex-col items-center justify-center space-y-8">
              
              {/* Floating Airplane with dynamic shadow */}
              <div className="relative w-32 h-32 flex flex-col items-center justify-center">
                {/* Airplane element */}
                <motion.div
                  animate={{ y: [0, -18, 0] }}
                  transition={{
                    duration: 2.2,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  className="z-10 text-[#4ca393]"
                >
                  <Plane className="w-16 h-16 transform rotate-45 stroke-[2] fill-[#4ca393]" />
                </motion.div>

                {/* Simulated ground shadow that shrinks and grows in sync with vertical flight */}
                <motion.div
                  animate={{
                    scale: [1, 0.6, 1],
                    opacity: [0.25, 0.1, 0.25]
                  }}
                  transition={{
                    duration: 2.2,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  className="absolute bottom-2 w-10 h-2 bg-[#6E5D4B] rounded-full blur-[2px] pointer-events-none"
                />
              </div>

              {/* Status capsule container matching Image 2 exactly */}
              <div className="space-y-3">
                <div className="bg-white rounded-full px-6 py-2.5 shadow-[0_4px_12px_rgba(110,93,75,0.08)] border border-[#E0E5D5]/40 flex items-center gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#4ca393] animate-ping" />
                  <span className="text-[11px] font-black tracking-widest text-[#8D7B68] font-sans">
                    雲端資料同步中...
                  </span>
                </div>
                
                {/* Precise feedback message display */}
                <div className="h-4 flex items-center justify-center">
                  <p className="text-[10px] text-[#A06E66] font-bold tracking-wide animate-pulse">
                    {syncPhase}
                  </p>
                </div>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Main App Screen */}
      <div 
        className="min-h-screen bg-[#FDF9ED] text-[#8D7B68] font-sans overflow-x-hidden safe-bottom pb-28 md:pb-8"
        style={{
          backgroundImage: "radial-gradient(#e2b65c 0.95px, transparent 0.95px)",
          backgroundSize: "28px 28px",
          backgroundOpacity: 0.15
        }}
      >
        {/* Top visual border */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-[#98A67E] via-[#F2D388] to-[#E2B65C]" />

        <div className="max-w-2xl mx-auto md:px-4">
          
          {/* Header layout matching Vietnam - Ho Chi Minh City details */}
          <header className="flex items-center justify-between px-6 pt-10 pb-4 select-none">
            <div className="flex flex-col space-y-1">
              <h1 className="text-2xl font-black text-[#5C6E42] tracking-tight flex items-center gap-1.5">
                Go Vietnam｜越南小隊
                <span className="text-[9px] bg-[#E2B65C] text-white px-2 py-0.5 rounded-full font-black">
                  胡志明 🌴
                </span>
              </h1>
              <p className="text-[10px] opacity-75 font-extrabold leading-none">
                10月2日 - 10月5日 • 成員 ({members.length}人) • 包車比價中 🚐
              </p>
            </div>

            {/* Quick overview of group members circle profile tags */}
            <div className="flex -space-x-1.5 select-none text-xs flex-shrink-0">
              {members.slice(0, 3).map((m) => (
                <div 
                  key={m.id} 
                  className="w-7 h-7 rounded-full border border-white shadow-xs overflow-hidden bg-white"
                  title={m.name}
                >
                  <img src={m.avatar} alt={m.name} className="w-full h-full object-cover" />
                </div>
              ))}
              {members.length > 3 && (
                <div className="w-7 h-7 rounded-full border border-white shadow-xs bg-[#98A67E] text-white flex items-center justify-center text-[8px] font-black">
                  +{members.length - 3}
                </div>
              )}
            </div>
          </header>

          {/* Render Active Tab Panel */}
          <main className="px-5 py-2 min-h-[55vh]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.15 }}
              >
                {activeTab === 'schedule' && (
                  <ScheduleTab 
                    schedule={schedule}
                    days={DAYS_INFO}
                    activeDay={activeDay}
                    setActiveDay={setActiveDay}
                    onAddSchedule={handleAddSchedule}
                    onDeleteSchedule={handleDeleteSchedule}
                    membersCount={members.length}
                  />
                )}

                {activeTab === 'bookings' && (
                  <BookingsTab 
                    bookings={currentBookings}
                    members={members}
                    onUpdateBookings={handleUpdateBookings}
                  />
                )}

                {activeTab === 'expense' && (
                  <ExpenseTab 
                    expenses={expenses}
                    members={members}
                    onAddExpense={handleAddExpense}
                    onDeleteExpense={handleDeleteExpense}
                  />
                )}

                {activeTab === 'journal' && (
                  <JournalTab 
                    posts={posts}
                    members={members}
                    onAddPost={handleAddJournal}
                    onLikePost={handleLikePost}
                  />
                )}

                {activeTab === 'planning' && (
                  <PlanningTab 
                    items={planning}
                    members={members}
                    onToggleItem={handleTogglePlanning}
                    onDeleteItem={handleDeletePlanning}
                    onAddItem={handleAddPlanning}
                  />
                )}

                {activeTab === 'members' && (
                  <MembersTab 
                    members={members}
                    planningItems={planning}
                    expenses={expenses}
                    onAddMember={handleAddMember}
                    onDeleteMember={handleDeleteMember}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </main>

          {/* Bottom 6 tab toolbar (Requirement 2: 行程, 預定, 記帳, 日誌, 準備, 成員) */}
          <nav className="fixed bottom-0 left-0 right-0 max-w-2xl mx-auto bg-white/95 backdrop-blur-md px-3 py-2 flex items-center justify-around border-t border-[#E2B65C]/30 shadow-lg z-40 rounded-t-[1.8rem] md:rounded-[2rem] md:bottom-3 md:border md:mb-2 md:px-6">
            
            <button 
              onClick={() => setActiveTab('schedule')}
              className={`flex flex-col items-center gap-1 transition-all cursor-pointer ${
                activeTab === 'schedule' ? 'text-[#5C6E42] scale-102 font-black' : 'text-gray-400 opacity-70 hover:opacity-100'
              }`}
            >
              <Calendar className="w-[18px] h-[18px] stroke-[2.3]" />
              <span className="text-[9px] font-black">行程</span>
            </button>

            <button 
              onClick={() => setActiveTab('bookings')}
              className={`flex flex-col items-center gap-1 transition-all cursor-pointer ${
                activeTab === 'bookings' ? 'text-[#5C6E42] scale-102 font-black' : 'text-gray-400 opacity-70 hover:opacity-100'
              }`}
            >
              <CreditCard className="w-[18px] h-[18px] stroke-[2.3]" />
              <span className="text-[9px] font-black">預定</span>
            </button>

            <button 
              onClick={() => setActiveTab('expense')}
              className={`flex flex-col items-center gap-1 transition-all cursor-pointer ${
                activeTab === 'expense' ? 'text-[#5C6E42] scale-102 font-black' : 'text-gray-400 opacity-70 hover:opacity-100'
              }`}
            >
              <Wallet className="w-[18px] h-[18px] stroke-[2.3]" />
              <span className="text-[9px] font-black">記帳</span>
            </button>

            <button 
              onClick={() => setActiveTab('journal')}
              className={`flex flex-col items-center gap-1 transition-all cursor-pointer ${
                activeTab === 'journal' ? 'text-[#5C6E42] scale-102 font-black' : 'text-gray-400 opacity-70 hover:opacity-100'
              }`}
            >
              <BookOpen className="w-[18px] h-[18px] stroke-[2.3]" />
              <span className="text-[9px] font-black">日誌</span>
            </button>

            <button 
              onClick={() => setActiveTab('planning')}
              className={`flex flex-col items-center gap-1 transition-all cursor-pointer ${
                activeTab === 'planning' ? 'text-[#5C6E42] scale-102 font-black' : 'text-gray-400 opacity-70 hover:opacity-100'
              }`}
            >
              <CheckSquare className="w-[18px] h-[18px] stroke-[2.3]" />
              <span className="text-[9px] font-black">準備</span>
            </button>

            <button 
              onClick={() => setActiveTab('members')}
              className={`flex flex-col items-center gap-1 transition-all cursor-pointer ${
                activeTab === 'members' ? 'text-[#5C6E42] scale-102 font-black' : 'text-gray-400 opacity-70 hover:opacity-100'
              }`}
            >
              <Users className="w-[18px] h-[18px] stroke-[2.3]" />
              <span className="text-[9px] font-black">成員</span>
            </button>

          </nav>

        </div>
      </div>
    </div>
  );
}
