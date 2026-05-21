import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MapPin, Clock, Plus, ExternalLink, Trash2, 
  Map, Sparkles, AlertCircle, X, ChevronRight, Camera,
  Sun, CloudRain, Wind, Play, Shirt
} from 'lucide-react';
import { ScheduleItem, DayInfo, ScheduleType } from '../types';

interface ScheduleTabProps {
  schedule: ScheduleItem[];
  days: DayInfo[];
  activeDay: number;
  setActiveDay: (day: number) => void;
  onAddSchedule: (item: Omit<ScheduleItem, 'id'>) => void;
  onDeleteSchedule: (id: string) => void;
  membersCount: number;
}

export default function ScheduleTab({
  schedule,
  days,
  activeDay,
  setActiveDay,
  onAddSchedule,
  onDeleteSchedule,
  membersCount
}: ScheduleTabProps) {
  const [selectedItem, setSelectedItem] = useState<ScheduleItem | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  // Dynamic OUTFIT ADVICE helper
  const getOutfitAdvice = (condition: string) => {
    if (condition.includes('雨')) {
      return '午後常有熱帶短暫雷陣雨，強烈建議隨身攜帶雨傘與透氣防涼外套，穿著防滑涼拖鞋最輕便放鬆。';
    } else if (condition.includes('雷雨')) {
      return '今日熱帶雨勢較大，建議避開雷雨高峰時段。穿著涼爽短袖與防雨鞋款，室內探店行程備受推薦！';
    } else if (condition.includes('多雲')) {
      return '多雲舒適，氣溫暖和！適合第一郡戶外走拍，防曬與墨鏡仍為必備，可搭配亮色渡假風襯衫。';
    } else {
      return '西貢氣候炎熱晴朗，伴隨午後微風。強烈建議攜帶遮陽帽與充足短袖，搭配清爽防曬抗汗穿搭。';
    }
  };
  
  // Custom climate stats helper based on selected Day index
  const getClimateStats = (dayNum: number) => {
    switch(dayNum) {
      case 0: // Day 1
        return { rainCheck: '65%', windPower: '3級', sunrise: '05:46' };
      case 1: // Day 2
        return { rainCheck: '20%', windPower: '2級', sunrise: '05:46' };
      case 2: // Day 3
        return { rainCheck: '85%', windPower: '4級', sunrise: '05:47' };
      case 3: // Day 4
      default:
        return { rainCheck: '10%', windPower: '2級', sunrise: '05:47' };
    }
  };

  // Weather background and sunburst theme selector matching Image 1 aesthetics with warm comforting colors
  const getWeatherTheme = (condition: string) => {
    if (condition.includes('雨') || condition.includes('雷')) {
      return {
        cardBg: 'bg-gradient-to-br from-[#ea98aa] via-[#f9cbd3] to-[#fad0c4] border-pink-200 shadow-[0_10px_25px_-5px_rgba(234,152,170,0.3),6px_6px_0px_#ffeaea]',
        sunburstColor: 'text-[#ab3d50]/20 mix-blend-multiply', // Warm comforting rose sunburst
        badgeBg: 'bg-white/25 border-white/30',
        textMuted: 'text-rose-900/90'
      };
    } else if (condition.includes('多雲')) {
      return {
        cardBg: 'bg-gradient-to-br from-[#fdb863] to-[#f19066] border-orange-200 shadow-[0_10px_25px_-5px_rgba(241,144,102,0.35),6px_6px_0px_#ffedd5]',
        sunburstColor: 'text-[#a04015]/25 mix-blend-multiply', // Soft cozy apricot sunset starburst
        badgeBg: 'bg-white/20 border-white/25',
        textMuted: 'text-amber-50'
      };
    } else { // Sunny, clear, default (Brilliant daylight warmth transitioning from beautiful warm sky blue to rich radiant sun gold)
      return {
        cardBg: 'bg-gradient-to-br from-[#3fbcf4] via-[#48caff] to-[#fdbd4d] border-amber-200 shadow-[0_10px_25px_-5px_rgba(253,189,77,0.3),6px_6px_0px_#fef3c7]',
        sunburstColor: 'text-[#b45309]/20 text-orange-900/15 mix-blend-multiply', // Deep cozy warm-gold sunburst
        badgeBg: 'bg-white/25 border-white/30',
        textMuted: 'text-sky-50'
      };
    }
  };

  // Real-time calculation for dynamic progress countdown card matching Image 1
  const getCountdownData = () => {
    const targetDate = new Date('2026-10-02T00:00:00');
    const now = new Date();
    const diffTime = targetDate.getTime() - now.getTime();
    
    // Progress anchor (starting from May 1st, 2026 to Oct 2nd, 2026)
    const startAnchor = new Date('2026-05-01T00:00:00').getTime();
    const total = targetDate.getTime() - startAnchor;
    const elapsed = now.getTime() - startAnchor;
    const progressPercent = Math.max(0, Math.min(100, (elapsed / total) * 100));

    if (diffTime <= 0) {
      return { days: 0, hours: 0, text: '已抵達西貢 ✈️', percent: 100 };
    }
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor((diffTime % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    return {
      days: diffDays,
      hours: diffHours,
      text: `${diffDays}天 ${diffHours}時`,
      percent: Math.round(progressPercent)
    };
  };

  const [showCharterNotice, setShowCharterNotice] = useState(() => {
    return localStorage.getItem('hide_charter_notice') !== 'true';
  });

  const handleDismissCharterNotice = () => {
    setShowCharterNotice(false);
    localStorage.setItem('hide_charter_notice', 'true');
  };
  
  // Form fields
  const [time, setTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:30');
  const [title, setTitle] = useState('');
  const [type, setType] = useState<ScheduleType>('spot');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [photo, setPhoto] = useState('');

  const currentDayInfo = days[activeDay] || days[0];
  const weatherTheme = getWeatherTheme(currentDayInfo.condition);
  const daySchedule = schedule
    .filter(item => item.dayNum === activeDay)
    .sort((a, b) => a.time.localeCompare(b.time));



  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !location.trim()) return;

    onAddSchedule({
      dayNum: activeDay,
      time,
      endTime: endTime || undefined,
      title,
      type,
      location,
      notes: notes || undefined,
      photo: photo || undefined
    });

    // Reset Form
    setTitle('');
    setLocation('');
    setNotes('');
    setPhoto('');
    setIsAdding(false);
  };

  const getTypeStyle = (category: ScheduleType) => {
    switch (category) {
      case 'transport':
        return {
          bg: 'bg-[#E99497]/15 text-[#E99497]',
          dot: 'bg-[#E99497]',
          badge: '交通'
        };
      case 'food':
        return {
          bg: 'bg-[#F2D388]/20 text-[#8D7B68] font-bold border border-[#F2D388]/45',
          dot: 'bg-[#F2D388]',
          badge: '美食'
        };
      case 'hotel':
        return {
          bg: 'bg-[#A1C3D1]/15 text-[#A1C3D1]',
          dot: 'bg-[#A1C3D1]',
          badge: '住宿'
        };
      case 'spot':
      default:
        return {
          bg: 'bg-[#98A67E]/15 text-[#98A67E]',
          dot: 'bg-[#98A67E]',
          badge: '景點'
        };
    }
  };

  return (
    <div className="space-y-6">
      
      {/* 頂部重要宣告 & 大卡片 - 冒險倒數 & 天氣手帳 (Requirement 1 & 3: Match Image 1 specs) */}
      <div className="space-y-4 select-none">
        
        {/* 大卡片: 當日氣候 (Spacious sky-blue design matching Image 1 with dynamic background options) */}
        <div className={`rounded-[2.2rem] p-6 border-2 relative overflow-hidden text-white min-h-[190px] hover:scale-[1.01] transition-all ${weatherTheme.cardBg}`}>
          <div className="absolute top-0 right-0 w-32 h-32 bg-sky-200/10 rounded-full -mr-8 -mt-8 select-none pointer-events-none" />
          
          {/* Sunny starburst / sunray background element behind the temperature bubble (Replica of Image 1) */}
          <div className={`absolute -right-6 -top-6 w-44 h-44 ${weatherTheme.sunburstColor} pointer-events-none select-none z-0 transform hover:rotate-45 transition-transform duration-1000`}>
            <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-sm select-none">
              <path 
                fill="currentColor" 
                d="M 50 5 Q 54 20 65 15 Q 68 28 80 20 Q 78 35 90 35 Q 81 48 91 58 Q 78 61 80 75 Q 68 72 65 85 Q 54 80 50 95 Q 46 80 35 85 Q 32 72 20 75 Q 22 61 9 58 Q 19 48 10 35 Q 22 35 20 20 Q 32 28 35 15 Q 46 20 50 5 Z" 
              />
              <circle cx="50" cy="50" r="28" fill="none" stroke="currentColor" strokeWidth="4" strokeDasharray="3 3" className="opacity-40" />
            </svg>
          </div>

          {/* Header row */}
          <div className="flex justify-between items-start relative z-10">
            <div className="space-y-1">
              <span className={`text-[11px] font-black tracking-widest flex items-center gap-1 uppercase ${weatherTheme.textMuted}`}>
                📍 {activeDay === 0 ? 'BUSAN CITY' : 'SAIGON CITY'} ‧ {currentDayInfo.dayName}
              </span>
              <h3 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5 drop-shadow-sm font-sans">
                <span>{currentDayInfo.condition}</span>
                <span className="animate-bounce inline-block">{currentDayInfo.icon}</span>
              </h3>
            </div>

            {/* Float Temperature Speech-bubble shape style badge (Perfect Image 1 replica) */}
            <div className={`relative rounded-[1.8rem] p-3 px-5 text-center flex flex-col justify-center border shadow-xs select-none min-w-[105px] z-10 transition-colors ${weatherTheme.badgeBg}`}>
              {/* Speech balloon pointer pointing left-down */}
              <div className="absolute left-[-8px] top-[30%] w-0 h-0 border-t-[8px] border-t-transparent border-r-[10px] border-r-white/20 border-b-[8px] border-b-transparent" />
              <span className="text-[34px] font-extrabold font-mono tracking-tighter leading-none text-white drop-shadow-sm">
                {currentDayInfo.temp}°
              </span>
              <span className={`text-[9px] font-black tracking-wider opacity-90 block mt-1 ${weatherTheme.textMuted}`}>
                {currentDayInfo.temp - 4}° / {currentDayInfo.temp + 1}°
              </span>
            </div>
          </div>

          {/* Three grids metrics (Image 1 frosted glass layout) */}
          <div className="grid grid-cols-3 gap-3 mt-5">
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-2.5 text-center border border-white/10 text-white flex flex-col items-center justify-center">
              <CloudRain className="w-4.5 h-4.5 opacity-90 mb-1" />
              <span className="text-sm font-extrabold font-sans tracking-wide">
                {getClimateStats(currentDayInfo.dayNum).rainCheck}
              </span>
              <span className={`text-[9px] font-bold mt-0.5 ${weatherTheme.textMuted}`}>降雨機率</span>
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-2.5 text-center border border-white/10 text-white flex flex-col items-center justify-center">
              <Wind className="w-4.5 h-4.5 opacity-90 mb-1" />
              <span className="text-sm font-extrabold font-sans tracking-wide">
                {getClimateStats(currentDayInfo.dayNum).windPower}
              </span>
              <span className={`text-[9px] font-bold mt-0.5 ${weatherTheme.textMuted}`}>風力</span>
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-2.5 text-center border border-white/10 text-white flex flex-col items-center justify-center">
              <Sun className="w-4.5 h-4.5 opacity-90 mb-1" />
              <span className="text-sm font-extrabold font-sans tracking-wide">
                {getClimateStats(currentDayInfo.dayNum).sunrise}
              </span>
              <span className={`text-[9px] font-bold mt-0.5 ${weatherTheme.textMuted}`}>日出</span>
            </div>
          </div>

          {/* Outfit recommendation white banner (Image 1 specifications with gold badge) */}
          <div className="bg-white rounded-[1.8rem] p-4 flex items-center gap-4 text-[#5c5647] border border-sky-200/20 shadow-sm mt-4">
            <div className="bg-[#f6cd46] text-white rounded-full p-2.5 w-10 h-10 flex items-center justify-center shrink-0 shadow-xs">
              <Shirt className="w-5 h-5 stroke-[2.4]" />
            </div>
            <div className="text-left">
              <span className="text-[9px] font-extrabold tracking-wider text-[#A18A68] block mb-0.5 uppercase font-sans">
                OUTFIT ADVICE 穿搭建議
              </span>
              <p className="text-xs font-semibold leading-relaxed text-[#5c5647] hover:opacity-90">
                {getOutfitAdvice(currentDayInfo.condition)}
              </p>
            </div>
          </div>
        </div>

        {/* 大卡片: 距離出發 (Premium dark emerald green horizontal frame matching Image 1 exactly) */}
        <div className="bg-[#1d7663] rounded-[2.2rem] p-6 shadow-[6px_6px_0px_#cbd5e1] border border-emerald-900/30 flex flex-col justify-between relative overflow-hidden min-h-[140px] hover:scale-[1.01] transition-all">
          <div className="absolute top-0 right-0 w-28 h-28 bg-[#5cd5bb]/10 rounded-full -mr-8 -mt-8 select-none pointer-events-none" />
          
          <div className="flex justify-between items-center z-10 w-full mb-3">
            {/* 🛫 距離出發 label badge */}
            <div className="bg-[#125345] text-white border border-white/10 px-4 py-1.5 rounded-full flex items-center gap-1.5 text-xs font-bold tracking-wide shadow-inner">
              <span>🛫</span> 距離出發
            </div>
            
            {/* Countdown numerals matched exactly to Image 1 layout: XX天 XX時 */}
            <div className="text-white text-right font-sans">
              <span className="text-4xl sm:text-5xl font-extrabold tracking-tight font-mono leading-none">
                {getCountdownData().days}
              </span>
              <span className="text-xs font-black opacity-90 mx-1">天</span>
              <span className="text-4xl sm:text-5xl font-extrabold tracking-tight font-mono leading-none">
                {getCountdownData().hours}
              </span>
              <span className="text-xs font-black opacity-90 ml-1">時</span>
            </div>
          </div>

          {/* Dynamic Slider track - clean wide flat design matching Image 1 without clutter handles */}
          <div className="mt-4 w-full">
            <div className="w-full bg-[#124d3f] h-3.5 rounded-full flex items-center relative overflow-hidden border border-black/10 shadow-inner">
              <div 
                className="bg-gradient-to-r from-[#4ccdae] to-[#7ff2d9] h-full rounded-full transition-all duration-1000"
                style={{ width: `${getCountdownData().percent}%` }}
              />
            </div>
          </div>

          {/* Bottom metadata metadata strip */}
          <div className="flex justify-between items-center text-[9px] font-bold text-emerald-100 opacity-75 border-t border-dashed border-emerald-800/40 pt-2.5 mt-3.5 z-10">
            <span>出發日期：2026/10/02</span>
            <span>全員共：{membersCount}人出征 🚀</span>
          </div>
        </div>

      </div>

      {/* 橫向日期選擇器 */}
      <div className="bg-white/60 p-2 rounded-2xl border border-[#E0E5D5]/50 shadow-sm">
        <div className="flex overflow-x-auto gap-2 no-scrollbar scroll-smooth">
          {days.map((d) => {
            const isActive = d.dayNum === activeDay;
            return (
              <button
                key={d.dayNum}
                onClick={() => setActiveDay(d.dayNum)}
                className={`flex-shrink-0 min-w-[76px] p-3 rounded-2xl flex flex-col items-center justify-center transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#98A67E] text-white shadow-[3px_3px_0px_#6B7A54] scale-[1.03] translate-y-[-2px]'
                    : 'bg-white text-[#8D7B68] opacity-70 border border-[#E0E5D5]/70 hover:opacity-100'
                }`}
              >
                <span className="text-[10px] font-bold uppercase tracking-tight opacity-90">{d.dayName}</span>
                <span className="text-base font-black mt-0.5">{d.dateStr}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 今日行程進度 / 標題 */}
      <div className="flex justify-between items-center px-1">
        <div>
          <h2 className="text-xl font-black text-[#6B7A54] flex items-center gap-1.5">
            <span>📅 {currentDayInfo.dayName} 行程安排</span>
            <span className="text-xs bg-[#F2D388] text-[#8D7B68] font-bold px-2.5 py-0.5 rounded-full">
              {daySchedule.length} 個點
            </span>
          </h2>
          <p className="text-xs opacity-60">點擊卡片查看詳細備註與地圖連結喔 ✏️</p>
        </div>
        <button
          onClick={() => setIsAdding(true)}
          className="bg-[#98A67E] text-white px-4 py-2 rounded-2xl text-xs font-bold shadow-[3px_3px_0px_#6B7A54] flex items-center gap-1 active:scale-95 transition-all cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> 記行程
        </button>
      </div>

      {/* 每日時間軸 */}
      {daySchedule.length === 0 ? (
        <div className="bg-[#white] rounded-[2rem] p-10 text-center border-2 border-dashed border-[#E0E5D5] flex flex-col items-center justify-center space-y-3">
          <span className="text-4xl">🍃</span>
          <p className="text-sm font-semibold text-[#8D7B68] opacity-60">今天還沒有塞行程喔！快來規劃超讚探險吧～</p>
          <button
            onClick={() => setIsAdding(true)}
            className="bg-[#F2D388] text-[#8D7B68] px-4 py-2 rounded-xl text-xs font-bold border border-[#E0E5D5] hover:opacity-95"
          >
            點我手寫第一張卡片
          </button>
        </div>
      ) : (
        <div className="relative pl-6 space-y-6 select-none">
          {/* 中間虛線 */}
          <div className="absolute left-[9px] top-4 bottom-4 w-0.5 bg-[#98A67E]/30 border-l-2 border-dashed"></div>

          {daySchedule.map((item) => {
            const styles = getTypeStyle(item.type);
            return (
              <div key={item.id} className="relative group">
                {/* 時間軸圓點 */}
                <div className={`absolute -left-6 w-5 h-5 rounded-full border-4 border-[#F7F4EB] shadow-sm ${styles.dot} transition-transform group-hover:scale-125 z-10`} />

                {/* 行程卡片 */}
                <div
                  onClick={() => setSelectedItem(item)}
                  className="bg-white rounded-[1.8rem] p-4 shadow-[4px_4px_0px_#E0E5D5] border border-[#E0E5D5] hover:translate-y-[-2px] hover:shadow-[5px_5px_0px_#E0E5D5] active:translate-y-[1px] active:shadow-[2px_2px_0px_#E0E5D5] transition-all cursor-pointer flex justify-between items-start"
                >
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-[#98A67E] bg-[#98A67E]/10 px-2 py-0.5 rounded-lg flex items-center gap-1 font-mono">
                        <Clock className="w-3 h-3" /> {item.time} {item.endTime ? `~ ${item.endTime}` : ''}
                      </span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${styles.bg}`}>
                        {styles.badge}
                      </span>
                    </div>

                    <h3 className="font-extrabold text-[#6B7A54] text-base leading-tight">
                      {item.title}
                    </h3>

                    <div className="flex items-center text-xs opacity-75 text-[#8D7B68] font-bold">
                      <MapPin className="w-3.5 h-3.5 text-[#98A67E] mr-1 flex-shrink-0" />
                      <span className="truncate max-w-[200px]">{item.location}</span>
                    </div>

                    {item.notes && (
                      <p className="text-[11px] opacity-65 line-clamp-1 italic bg-[#F7F4EB]/65 p-1 px-2 rounded-lg border border-[#E0E5D5]/30">
                        ✍️ {item.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col items-end justify-between h-full space-y-4">
                    {item.photo ? (
                      <div className="w-14 h-14 rounded-2xl overflow-hidden border-2 border-white shadow-sticker flex-shrink-0">
                        <img src={item.photo} alt={item.title} className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <div className="w-14 h-14 bg-[#F7F4EB] rounded-2xl flex items-center justify-center border-2 border-dashed border-[#E0E5D5] text-[#8D7B68]/30 flex-shrink-0">
                        <Camera className="w-5 h-5" />
                      </div>
                    )}
                    <ChevronRight className="w-4 h-4 opacity-40 group-hover:opacity-100 transition-opacity" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal 1: 行程詳細檢視 */}
      <AnimatePresence>
        {selectedItem && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[2.5rem] w-full max-w-md p-6 border-2 border-[#E0E5D5] shadow-[6px_6px_0px_#B2C29E] relative overflow-hidden"
            >
              {/* Decorative top border */}
              <div className="absolute top-0 left-0 right-0 h-3 bg-[#98A67E]" />

              <div className="flex justify-between items-start mb-4 pt-1">
                <div>
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${getTypeStyle(selectedItem.type).bg}`}>
                    {getTypeStyle(selectedItem.type).badge}
                  </span>
                  <div className="text-xs font-black text-[#98A67E] bg-[#98A67E]/10 inline-block px-2.5 py-0.5 rounded-lg font-mono ml-2">
                    {selectedItem.time} {selectedItem.endTime ? `~ ${selectedItem.endTime}` : ''}
                  </div>
                </div>
                <button
                  onClick={() => setSelectedItem(null)}
                  className="w-8 h-8 rounded-full bg-[#F7F4EB] flex items-center justify-center text-[#8D7B68] border border-[#E0E5D5] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Cover Photo if uploaded */}
              {selectedItem.photo && (
                <div className="w-full h-44 rounded-2xl overflow-hidden mb-4 border border-[#E0E5D5]">
                  <img src={selectedItem.photo} alt={selectedItem.title} className="w-full h-full object-cover" />
                </div>
              )}

              <h3 className="text-xl font-bold text-[#6B7A54] leading-snug mb-3">
                {selectedItem.title}
              </h3>

              <div className="space-y-4 mb-6">
                <div className="flex items-start gap-2 bg-[#F7F4EB] p-3 rounded-2xl border border-[#E0E5D5]">
                  <MapPin className="w-4 h-4 text-[#98A67E] mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-xs font-bold text-[#8D7B68]">探險地址 / 地點</p>
                    <p className="text-xs opacity-80 leading-normal">{selectedItem.location}</p>
                    {selectedItem.mapLink && (
                      <a
                        href={selectedItem.mapLink}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-[#98A67E] font-bold underline flex items-center gap-1 mt-1 hover:text-[#6B7A54]"
                      >
                        <Map className="w-3 h-3" /> 在 Google Maps 開啟 <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    )}
                  </div>
                </div>

                <div className="bg-[#F2D388]/10 p-4 rounded-2xl border border-[#F2D388]/30 space-y-1.5">
                  <p className="text-xs font-bold text-[#8D7B68] flex items-center gap-1">
                    <span>✍️ 手帳小備忘</span>
                    <Sparkles className="w-3 h-3 text-[#F2D388] fill-current" />
                  </p>
                  <p className="text-xs leading-relaxed opacity-85 whitespace-pre-wrap">
                    {selectedItem.notes || '還沒有補上手帳備忘喔～可以自行添加有創意的行程小筆記！'}
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    onDeleteSchedule(selectedItem.id);
                    setSelectedItem(null);
                  }}
                  className="bg-red-50 text-red-500 hover:bg-red-100 p-3 rounded-2xl border border-red-200 transition-colors cursor-pointer"
                  title="刪除此行程"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setSelectedItem(null)}
                  className="flex-1 bg-[#98A67E] text-white py-3 rounded-2xl font-bold shadow-[3px_3px_0px_#6B7A54] cursor-pointer text-center"
                >
                  我了解啦！
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal 2: 建立行程表單 */}
      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              className="bg-white rounded-[2.5rem] w-full max-w-md p-6 border-2 border-[#E0E5D5] shadow-[6px_6px_0px_#B2C29E] relative max-h-[90vh] overflow-y-auto no-scrollbar"
            >
              <div className="absolute top-0 left-0 right-0 h-3 bg-[#F2D388]" />

              <div className="flex justify-between items-center mb-4 pt-1">
                <h3 className="text-lg font-black text-[#6B7A54]">✏️ 手刻一筆行程卡片</h3>
                <button
                  onClick={() => setIsAdding(false)}
                  className="w-8 h-8 rounded-full bg-[#F7F4EB] flex items-center justify-center text-[#8D7B68] border border-[#E0E5D5] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* 時間選取器 */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#8D7B68] mb-1">開始時間</label>
                    <input
                      type="time"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      required
                      className="w-full bg-[#F7F4EB] border-2 border-[#E0E5D5] p-2.5 rounded-xl font-bold font-mono text-[#8D7B68] focus:outline-none focus:border-[#98A67E]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#8D7B68] mb-1">預計結束</label>
                    <input
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="w-full bg-[#F7F4EB] border-2 border-[#E0E5D5] p-2.5 rounded-xl font-bold font-mono text-[#8D7B68] focus:outline-none focus:border-[#98A67E]"
                    />
                  </div>
                </div>

                {/* 行程名稱 */}
                <div>
                  <label className="block text-xs font-bold text-[#8D7B68] mb-1">探險主題 / 行程名稱</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="例如：築地市場爆吃海膽 🍣"
                    required
                    className="w-full bg-[#F7F4EB] border-2 border-[#E0E5D5] p-3 rounded-xl font-bold placeholder:opacity-40 text-[#8D7B68] focus:outline-none focus:border-[#98A67E]"
                  />
                </div>

                {/* 分類 */}
                <div>
                  <label className="block text-xs font-bold text-[#8D7B68] mb-1">行程種類</label>
                  <div className="grid grid-cols-4 gap-2">
                    {(['spot', 'food', 'transport', 'hotel'] as ScheduleType[]).map((cat) => {
                      const isActive = type === cat;
                      const displayNames = { spot: '景點', food: '美食', transport: '交通', hotel: '住宿' };
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setType(cat)}
                          className={`p-2.5 rounded-xl font-bold text-xs border transition-all cursor-pointer ${
                            isActive
                              ? 'bg-[#98A67E] text-white border-[#6B7A54] shadow-sm'
                              : 'bg-[#F7F4EB] text-[#8D7B68] border-[#E0E5D5] hover:opacity-85'
                          }`}
                        >
                          {displayNames[cat]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 地點地址 */}
                <div>
                  <label className="block text-xs font-bold text-[#8D7B68] mb-1">目的地點 / 地址</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="請輸入地點或具體地標"
                    required
                    className="w-full bg-[#F7F4EB] border-2 border-[#E0E5D5] p-3 rounded-xl font-bold placeholder:opacity-40 text-[#8D7B68] focus:outline-none focus:border-[#98A67E]"
                  />
                </div>

                {/* 筆記與小備忘 */}
                <div>
                  <label className="block text-xs font-bold text-[#8D7B68] mb-1">手帳小備忘 (備註事項 / 預算)</label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="在此寫下要叮嚀團員的事、或是行程注意事項 ✏️"
                    rows={3}
                    className="w-full bg-[#F7F4EB] border-2 border-[#E0E5D5] p-3 rounded-xl font-bold placeholder:opacity-40 text-[#8D7B68] focus:outline-none focus:border-[#98A67E] resize-none"
                  />
                </div>

                {/* 貼紙插圖上傳 */}
                <div>
                  <label className="block text-xs font-bold text-[#8D7B68] mb-1">貼上行程彩圖 (圖片上傳)</label>
                  <div className="flex items-center gap-3">
                    <label className="bg-[#F7F4EB] border-2 border-dashed border-[#E0E5D5] p-4 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-[#98A67E] transition-colors flex-1 text-[#8D7B68]/60">
                      <Camera className="w-5 h-5 mb-1 text-[#98A67E]" />
                      <span className="text-[10px] font-bold">點擊相機上傳</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                    {photo && (
                      <div className="w-16 h-16 rounded-xl border border-[#E0E5D5] overflow-hidden relative shadow-sm">
                        <img src={photo} alt="Preview" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setPhoto('')}
                          className="absolute -top-1 -right-1 bg-red-400 text-white rounded-full p-0.5"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-2 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsAdding(false)}
                    className="flex-1 bg-gray-150 text-[#8D7B68] border border-gray-200 py-3 rounded-2xl font-bold transition-all cursor-pointer"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    className="flex-[2] bg-[#98A67E] text-white py-3 rounded-2xl font-bold shadow-[3px_3px_0px_#6B7A54] hover:opacity-95 transition-all cursor-pointer"
                  >
                    貼上手帳！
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
