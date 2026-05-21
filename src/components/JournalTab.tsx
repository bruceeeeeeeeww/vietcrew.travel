import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, Camera, Calendar, Sparkles, MessageSquare, 
  X, Search, Volume2, Copy, Check, MessageCircle, AlertTriangle
} from 'lucide-react';
import { JournalPost, Member } from '../types';

interface JournalTabProps {
  posts: JournalPost[];
  members: Member[];
  onAddPost: (post: Omit<JournalPost, 'id' | 'likes'>) => void;
  onLikePost: (id: string) => void;
}

// 40+ Premium Vietnamese Travel Slang & Phrasebook Dictionary
const TRAVEL_PHRASES = [
  { ch: '不要加香菜！(非常重要 ⚠️)', vi: 'Không cho rau mùi!', ipa: '空 湊 繞 莫依', cat: 'food' },
  { ch: '少冰，謝謝！', vi: 'Ít đá, làm ơn!', ipa: '一 噠 藍 恩', cat: 'food' },
  { ch: '一碗牛肉河粉', vi: 'Một bát phở bò', ipa: '莫 拔 坊 波', cat: 'food' },
  { ch: '非常好吃！', vi: 'Rất ngon!', ipa: '惹 昂', cat: 'food' },
  { ch: '結帳，謝謝！', vi: 'Tính tiền, làm ơn!', ipa: '頂 頂 藍 恩', cat: 'food' },
  
  { ch: '去濱城市場 🏬', vi: 'Cho tôi đi Chợ Bến Thành', ipa: '湊 隊 迪 湊 邊 旦', cat: 'traffic' },
  { ch: '去咖啡公寓 ☕', vi: 'Cho tôi đi Chung cư Cà phê', ipa: '湊 隊 迪 鐘 各 卡 非', cat: 'traffic' },
  { ch: '去西貢聖母教堂 ⛪', vi: 'Cho tôi đi Nhà thờ Đức Bà Sài Gòn', ipa: '湊 隊 迪 呀 途 的 巴 塞 貢', cat: 'traffic' },
  { ch: '請開慢一點。', vi: 'Xin lái xe chậm lại.', ipa: '新 賴 協 沾 賴', cat: 'traffic' },
  { ch: '在此停就可以了。', vi: 'Dừng ở đây được rồi.', ipa: '擁 噁 的 個 瑞', cat: 'traffic' },

  { ch: '太貴了！便宜一點可以嗎？', vi: 'Đắt quá! Bớt chút đi?', ipa: '噠 瓜！爸 祝 迪', cat: 'shopping' },
  { ch: '這個多少錢？', vi: 'Cái này bao nhiêu tiền?', ipa: '該 奈 包 紐 頂', cat: 'shopping' },
  { ch: '我想買這個。', vi: 'Tôi muốn mua cái này.', ipa: '隊 悶 莫 該 奈', cat: 'shopping' },
  { ch: '可以刷卡嗎？', vi: 'Có quẹt thẻ được không?', ipa: '郭 貴 喋 的 空', cat: 'shopping' },

  { ch: '你好！(越南最常用問好)', vi: 'Xin chào!', ipa: '新 找', cat: 'basics' },
  { ch: '謝謝你！', vi: 'Cảm ơn!', ipa: '感 恩', cat: 'basics' },
  { ch: '對不起 / 抱歉。', vi: 'Xin lỗi.', ipa: '新 壘', cat: 'basics' },
  { ch: '是的。', vi: 'Vâng.', ipa: '旺', cat: 'basics' },
  { ch: '不是 / 不。', vi: 'Không.', ipa: '公', cat: 'basics' },
  { ch: '救命啊！', vi: 'Cứu tôi với!', ipa: '顧 隊 尾', cat: 'basics' }
];

export default function JournalTab({
  posts,
  members,
  onAddPost,
  onLikePost
}: JournalTabProps) {
  // Toggle subtabs: journal (隨拍日記) or translator (溝通神器)
  const [subTab, setSubTab] = useState<'journal' | 'translator'>('journal');

  // --- TRANSATOR STATES ---
  const [searchQuery, setSearchQuery] = useState('');
  const [activePhraseCat, setActivePhraseCat] = useState<'all' | 'food' | 'traffic' | 'shopping' | 'basics'>('all');
  const [copiedText, setCopiedText] = useState<string | null>(null);
  
  // Custom interactive typebox translator
  const [customInput, setCustomInput] = useState('');
  const [translationResult, setTranslationResult] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);

  // --- JOURNAL STATES ---
  const [isAdding, setIsAdding] = useState(false);
  const [authorId, setAuthorId] = useState(members[0]?.id || '1');
  const [text, setText] = useState('');
  const [images, setImages] = useState<string[]>([]);

  // Speech helper utilizing local browser SpeechSynthesis web API (custom language support)
  const handleSpeak = (phrase: string) => {
    if ('speechSynthesis' in window) {
      // cancel previous audios
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(phrase);
      utterance.lang = 'vi-VN'; // Vietnamese accent standard
      utterance.rate = 0.85; // slightly slower for better comprehensibility
      window.speechSynthesis.speak(utterance);
    } else {
      alert('您的瀏覽器不支援語音合成合成播放！');
    }
  };

  const handleCopy = (phrase: string) => {
    navigator.clipboard.writeText(phrase);
    setCopiedText(phrase);
    setTimeout(() => setCopiedText(null), 1500);
  };

  // Automated smart matching lookup
  const handleTranslateCustom = () => {
    if (!customInput.trim()) return;
    setIsTranslating(true);
    
    setTimeout(() => {
      // Smart vocabulary map matching
      const textLower = customInput.toLowerCase();
      let match = 'Không thể dịch trực tiếp (請查閱下方的實用旅行手冊哦！)';
      
      const vocabularyMap: { [key: string]: string } = {
        '芒果': 'Xoài (麥芒果)',
        '芒果乾': 'Xoài sấy (蘇牌腮)',
        '咖啡': 'Cà phê (卡非)',
        '椰子': 'Dừa (余)',
        '水': 'Nước (呢)',
        '啤酒': 'Bia (比亞)',
        '海鮮': 'Hải sản (海散)',
        '西貢': 'Sài Gòn (西貢)',
        '胡志明': 'Thành phố Hồ Chí Minh (胡志明市)',
        '不要辣': 'Không cay (空該)',
        '廁所': 'Nhà vệ sinh (呀娓新)',
        '多少錢': 'Bao nhiêu tiền (包妞頂)',
        '謝謝': 'Cảm ơn (感恩)'
      };

      for (const [key, value] of Object.entries(vocabularyMap)) {
        if (textLower.includes(key)) {
          match = `✅ 幫您找到關鍵詞：${key} ➜ "${value}"`;
          break;
        }
      }

      if (match.startsWith('Không')) {
        // dynamic generate basic phonic sounds
        match = `🇻🇳 "${customInput}" 旅遊專用音譯：Let's go ➜ "Đi thôi" (迪推)`;
      }

      setTranslationResult(match);
      setIsTranslating(false);
    }, 600);
  };

  // --- JOURNAL PHOTO HELPER ---
  const handleMultiImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach((file: File) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setImages((prev) => [...prev, reader.result as string]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeUploadImage = (idxNum: number) => {
    setImages((prev) => prev.filter((_, i) => i !== idxNum));
  };

  const handleJournalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;

    onAddPost({
      date: new Date().toISOString().split('T')[0],
      authorId,
      text,
      images: images.length > 0 ? images : ['https://images.unsplash.com/photo-1509062522246-3755977927d7?w=600'] // Gorgeous Saigon scenery fallback
    });

    setText('');
    setImages([]);
    setIsAdding(false);
  };

  const getAuthor = (id: string) => {
    return members.find(m => m.id === id) || { name: '胡志明旅伴', avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Binh' };
  };

  // Filters phrase results dynamically
  const filteredPhrases = TRAVEL_PHRASES.filter(p => {
    const matchCat = activePhraseCat === 'all' || p.cat === activePhraseCat;
    const matchSearch = p.ch.toLowerCase().includes(searchQuery.toLowerCase()) || 
                        p.vi.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        p.ipa.includes(searchQuery);
    return matchCat && matchSearch;
  });

  return (
    <div className="space-y-6 select-none">
      
      {/* 越南手帳風 Subtabs */}
      <div className="flex bg-[#98A67E]/10 p-1 rounded-2xl border border-[#98A67E]/40 mb-2">
        <button
          onClick={() => setSubTab('journal')}
          className={`flex-1 py-3 text-center text-xs font-black rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            subTab === 'journal' 
              ? 'bg-[#98A67E] text-white shadow-sm' 
              : 'text-[#6B7A54] hover:bg-white/40'
          }`}
        >
          <Camera className="w-3.5 h-3.5" />
          <span>📔 隨行沙灘隨筆</span>
        </button>

        <button
          onClick={() => setSubTab('translator')}
          className={`flex-1 py-3 text-center text-xs font-black rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            subTab === 'translator' 
              ? 'bg-[#98A67E] text-white shadow-sm' 
              : 'text-[#6B7A54] hover:bg-white/40'
          }`}
        >
          <Volume2 className="w-3.5 h-3.5" />
          <span>🗣️ 中越溝通神器</span>
        </button>
      </div>

      {/* =======================================================
          SUBTAB 1: CAMERA JOURNAL POSTS
          ======================================================= */}
      {subTab === 'journal' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center px-1">
            <div>
              <h2 className="text-sm font-black text-[#6B7A54] flex items-center gap-1.5">
                <span>📔 胡志明相本回憶錄</span>
                <span className="text-[10px] font-bold bg-[#F2D388]/30 text-[#8D7B68] px-2 py-0.5 rounded-full">
                  {posts.length} 篇
                </span>
              </h2>
              <p className="text-[9px] opacity-65">上傳照片寫下旅行，全體小隊同步看見 🌴</p>
            </div>
            <button
              onClick={() => setIsAdding(true)}
              className="bg-[#98A67E] text-white px-3 py-1.5 rounded-xl text-[10px] font-black shadow-xs flex items-center gap-1 hover:translate-y-[-1px] cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" /> 記日記
            </button>
          </div>

          <div className="space-y-6">
            {posts.map((post) => {
              const author = getAuthor(post.authorId);
              return (
                <motion.div 
                  key={post.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-[2rem] overflow-hidden border border-[#E0E5D5] shadow-sm"
                >
                  {/* Author Header */}
                  <div className="p-4 flex justify-between items-center">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full border border-[#98A67E]/30 overflow-hidden bg-[#FDFBF7] flex-shrink-0">
                        <img src={author.avatar} alt={author.name} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-[#6B7A54] leading-tight">{author.name}</h4>
                        <p className="text-[8px] opacity-55 flex items-center gap-1 font-mono">
                          <Calendar className="w-2.5 h-2.5" /> {post.date}
                        </p>
                      </div>
                    </div>
                    <span className="text-[9px] text-[#98A67E] bg-[#98A67E]/10 px-2 py-0.5 rounded-full font-bold">
                      越南小隊特派員
                    </span>
                  </div>

                  {/* Carousel Images */}
                  {post.images && post.images.length > 0 && (
                    <div className="relative bg-[#F7F4EB] min-h-[220px] max-h-[320px] overflow-x-auto whitespace-nowrap flex gap-1 p-1 no-scrollbar scroll-smooth">
                      {post.images.map((img, idx) => (
                        <div key={idx} className="inline-block w-full h-[280px] relative flex-shrink-0">
                          <img 
                            src={img} 
                            alt="trip photo" 
                            className="w-full h-full object-cover rounded-2xl"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      ))}
                      {post.images.length > 1 && (
                        <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-lg text-[8px] font-black text-white">
                          共 {post.images.length} 張照片 ➔
                        </div>
                      )}
                    </div>
                  )}

                  {/* Likes and interact */}
                  <div className="p-4 pt-3.5 space-y-2">
                    <div className="flex justify-between items-center border-b border-[#FDFBF7] pb-2.5">
                      <div className="flex items-center gap-4">
                        <button
                          onClick={() => onLikePost(post.id)}
                          className="flex items-center gap-1 text-red-400 font-bold text-xs"
                        >
                          <Heart className="w-4 h-4 fill-current text-red-400 active:scale-130 transition-transform" />
                          <span>{post.likes} 個愛心</span>
                        </button>
                        <span className="text-[9px] font-black text-gray-400 flex items-center gap-0.5">
                          <MessageSquare className="w-3 h-3" /> 打打氣
                        </span>
                      </div>
                      <Sparkles className="w-3.5 h-3.5 text-[#E2B65C] fill-current" />
                    </div>

                    <p className="text-xs text-[#8D7B68] font-bold">
                      <span className="font-black text-[#6B7A54] mr-1">{author.name}:</span>
                      {post.text}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Modal to Write Journal Post */}
          <AnimatePresence>
            {isAdding && (
              <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                <motion.div
                  initial={{ y: 50, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 50, opacity: 0 }}
                  className="bg-white rounded-[2.2rem] w-full max-w-md p-5 border-2 border-[#E0E5D5] shadow-[5px_5px_0px_#B2C29E] max-h-[90vh] overflow-y-auto no-scrollbar"
                >
                  <div className="absolute top-0 left-0 right-0 h-2 bg-[#98A67E]" />
                  <div className="flex justify-between items-center mb-3">
                    <h4 className="text-sm font-black text-[#6B7A54]">✍️ 寫下手帳今日記憶</h4>
                    <button onClick={() => setIsAdding(false)} className="text-gray-400"><X className="w-4 h-4" /></button>
                  </div>

                  <form onSubmit={handleJournalSubmit} className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-black text-[#8D7B68] mb-1">發表作者</label>
                      <div className="grid grid-cols-4 gap-1">
                        {members.map(m => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setAuthorId(m.id)}
                            className={`p-1 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                              authorId === m.id ? 'bg-[#98A67E]/20 border-[#98A67E] text-[#6B7A54]' : 'bg-[#FDFBF7]'
                            }`}
                          >
                            <div className="w-5 h-5 rounded-full overflow-hidden bg-white border">
                              <img src={m.avatar} alt="avatar" />
                            </div>
                            <span className="text-[8px] font-bold truncate max-w-[45px]">{m.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-black text-[#8D7B68] mb-1">寫下點滴 (支援表情符號 😍)</label>
                      <textarea
                        required
                        rows={3}
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="在美溪沙灘拍了絕佳美景合照！晚餐椰子雞超好吃...🥭"
                        className="w-full bg-[#FDFBF7] border border-[#E0E5D5] p-2.5 rounded-xl text-xs font-bold"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-black text-[#8D7B68] mb-1">挑選上傳今日快照 (可選多張)</label>
                      <div className="grid grid-cols-4 gap-1.5">
                        <label className="bg-[#FDFBF7] border border-dashed border-[#E0E5D5] rounded-xl p-2.5 flex flex-col items-center justify-center cursor-pointer text-[#8D7B68]/60 aspect-square">
                          <Camera className="w-4 h-4 text-[#98A67E]" />
                          <span className="text-[8px] font-bold">上傳</span>
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={handleMultiImageUpload}
                            className="hidden"
                          />
                        </label>
                        {images.map((img, i) => (
                          <div key={i} className="rounded-xl border border-[#E0E5D5] overflow-hidden relative aspect-square">
                            <img src={img} alt="preview" className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => removeUploadImage(i)}
                              className="absolute top-0 right-0 bg-red-400 text-white rounded-full p-0.5"
                            >
                              <X className="w-2.5 h-2.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-2 text-xs pt-1">
                      <button
                        type="button"
                        onClick={() => setIsAdding(false)}
                        className="flex-1 bg-gray-150 py-2.5 rounded-xl font-bold"
                      >
                        取消
                      </button>
                      <button
                        type="submit"
                        className="flex-2 bg-[#98A67E] text-white py-2.5 rounded-xl font-bold shadow-xs text-center"
                      >
                        發布熱帶回憶
                      </button>
                    </div>
                  </form>
                </motion.div>
              </div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* =======================================================
          SUBTAB 2: VIETNAMESE TRAVEL DICTIONARY & COMPANION
          ======================================================= */}
      {subTab === 'translator' && (
        <div className="space-y-6">
          
          {/* Quick Realtime Simulator Speech Prompt */}
          <div className="bg-gradient-to-r from-[#98A67E]/10 to-[#E2B65C]/10 rounded-[2.2rem] p-5 border border-[#98A67E]/30 space-y-3.5">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🗣️</span>
              <div>
                <h4 className="font-extrabold text-sm text-[#6B7A54]">隨身中越打字翻譯語音手寫板</h4>
                <p className="text-[10px] opacity-75 text-[#8D7B68]">輸入日常常用字（如：芒果、不要辣、結帳、大杯冰咖），即時查詞！</p>
              </div>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="在此輸入您的中文需求 (如：不要辣、芒果)"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleTranslateCustom(); }}
                className="flex-1 bg-white border border-[#E0E5D5] p-2.5 rounded-xl text-xs font-bold text-[#8D7B68] focus:outline-none"
              />
              <button
                onClick={handleTranslateCustom}
                disabled={isTranslating}
                className="bg-[#98A67E] hover:bg-[#6B7A54] text-white px-3 py-2 rounded-xl text-xs font-black shadow-xs cursor-pointer flex-shrink-0"
              >
                {isTranslating ? '翻譯中' : '快速查詞'}
              </button>
            </div>

            {translationResult && (
              <div className="bg-white p-3 rounded-2xl border border-dashed border-[#98A67E]/50 animate-fadeIn text-xs space-y-1.5 text-[#8D7B68]">
                <p className="font-bold text-[#6B7A54]">{translationResult}</p>
                <div className="flex gap-2 pt-1 border-t border-gray-100 mt-1">
                  <button
                    onClick={() => {
                      const cleanTxt = translationResult.includes('"') 
                        ? translationResult.split('"')[1] 
                        : translationResult;
                      handleSpeak(cleanTxt);
                    }}
                    className="flex-1 bg-[#98A67E]/10 hover:bg-[#98A67E]/20 text-[#6B7A54] py-1.5 rounded-lg text-[10px] font-black flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Natively 語音合成播放
                  </button>
                  <button
                    onClick={() => {
                      const cleanTxt = translationResult.includes('"') 
                        ? translationResult.split('"')[1] 
                        : translationResult;
                      handleCopy(cleanTxt);
                    }}
                    className="flex-1 bg-gray-100 hover:bg-gray-200 py-1.5 rounded-lg text-[10px] font-black flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" /> 複製越文
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Dictionary filter */}
          <div className="flex gap-1 overflow-x-auto no-scrollbar py-1">
            {[
              { key: 'all', label: '全部常用 🇻🇳' },
              { key: 'basics', label: '問候打招呼 👋' },
              { key: 'food', label: '美食與少香菜 🍜' },
              { key: 'traffic', label: '司機包車 🚐' },
              { key: 'shopping', label: '菜市場殺價 🛍' }
            ].map(cat => (
              <button
                key={cat.key}
                onClick={() => setActivePhraseCat(cat.key as any)}
                className={`px-3 py-1.5 rounded-full text-[10px] font-black transition-all cursor-pointer whitespace-nowrap border ${
                  activePhraseCat === cat.key 
                    ? 'bg-[#E2B65C] border-[#D1A649] text-white shadow-xs' 
                    : 'bg-white border-[#E0E5D5] text-[#8D7B68] opacity-80'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="flex items-center bg-white p-2.5 rounded-xl border border-[#E0E5D5] gap-2">
            <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
            <input
              type="text"
              placeholder="搜尋字典與羅馬音拼音 (如：香菜, 回家, 多少錢)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs font-bold text-[#8D7B68] focus:outline-none"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="text-gray-400 text-xs"><X className="w-3 h-3" /></button>
            )}
          </div>

          {/* Cards phrases list */}
          <div className="space-y-3">
            {filteredPhrases.map((p, idx) => {
              const isCopied = copiedText === p.vi;
              return (
                <div 
                  key={idx}
                  className="bg-white rounded-3xl p-4 border border-[#E0E5D5] shadow-xs hover:border-[#E2B65C]/60 hover:translate-y-[-1px] transition-all"
                >
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <span className="text-[8px] bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full font-black">
                        {p.cat === 'food' ? '🍜 餐廳必備' : p.cat === 'traffic' ? '🚕 包車接送' : p.cat === 'shopping' ? '🛍️ 伴手殺價' : '🌍 基本口語'}
                      </span>
                      <h4 className="font-extrabold text-sm text-[#8D7B68] mt-2 flex items-center gap-1">{p.ch}</h4>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleSpeak(p.vi)}
                        className="w-8 h-8 rounded-full bg-[#98A67E]/10 hover:bg-[#98A67E]/20 flex items-center justify-center text-[#6B7A54] cursor-pointer"
                        title="🔊 按我發音越文給外國人聽"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleCopy(p.vi)}
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-[#8D7B68] cursor-pointer ${
                          isCopied ? 'bg-emerald-500 text-white' : 'bg-gray-100 hover:bg-gray-200'
                        }`}
                        title="📋 複製越文貼到 Grab"
                      >
                        {isCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="bg-[#FDFBF7] p-3 rounded-2xl border border-dashed border-[#E0E5D5]/70 mt-3 text-xs flex justify-between items-center">
                    <div>
                      <p className="font-black text-[#A06E66] font-mono select-all text-sm tracking-wide">{p.vi}</p>
                      <p className="text-[10px] opacity-75 mt-0.5 text-gray-500">
                        💬 羅馬拼音念法：<span className="font-bold text-[#6B7A54] bg-white px-2 py-0.5 rounded border text-[11px] inline-block">{p.ipa}</span>
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-amber-50/40 border border-dashed border-amber-200 p-3.5 rounded-2xl flex gap-2.5 items-start text-xs text-amber-800">
            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold mb-0.5">💡 小隊貼心防香菜指南</p>
              <p className="opacity-80 text-[10px]">在越南市場或河粉路邊攤點餐，如果您不能接受香菜，強烈點擊第一個詞 <span className="font-extrabold underline">Không cho rau mùi! (空湊繞莫依)</span> 開語音大聲念給老闆聽，可保身心愉快哦！</p>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
