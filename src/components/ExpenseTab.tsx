import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Wallet, Plus, Trash2, ArrowRightCircle, Users, AlertCircle, 
  Sparkles, X, RefreshCw, Calendar, Check, Camera, Search, DollarSign, MapPin
} from 'lucide-react';
import { ExpenseItem, Member } from '../types';

interface ExpenseTabProps {
  expenses: {
    id: string;
    amount: number;
    currency: 'TWD' | 'VND' | 'USD';
    description: string;
    category: string;
    location?: string;
    paymentMethod?: string;
    payerId: string;
    splitWithIds: string[];
    date: string;
    equivalentTWD: number;
    photoUrl?: string;
  }[];
  members: Member[];
  onAddExpense: (item: Omit<ExpenseItem, 'id' | 'equivalentTWD'> & { equivalentTWD?: number; location?: string; paymentMethod?: string; photoUrl?: string }) => void;
  onDeleteExpense: (id: string) => void;
}

export default function ExpenseTab({
  expenses,
  members,
  onAddExpense,
  onDeleteExpense
}: ExpenseTabProps) {
  // Navigation for local sections: record (新增記帳) | ledger (流水帳與清算)
  const [subTab, setSubTab] = useState<'record' | 'ledger'>('record');

  // Custom Exchange Rate (persistent via localStorage)
  const [customVndRate, setCustomVndRate] = useState<number>(() => {
    const saved = localStorage.getItem('custom_vnd_rate');
    return saved ? Number(saved) : 0.0013; // default: 1 VND = 0.0013 TWD
  });

  // State for transaction-specific rate choice in Record form
  const [useCustomTxRate, setUseCustomTxRate] = useState(false);
  const [txVndRate, setTxVndRate] = useState(customVndRate.toString());

  // Simulator bidirectional converter bounds
  const [calcVnd, setCalcVnd] = useState('100000');
  const [calcTwd, setCalcTwd] = useState('130');

  // Keep transaction specific rate in sync with central customVndRate unless overridden
  useEffect(() => {
    if (!useCustomTxRate) {
      setTxVndRate(customVndRate.toString());
    }
  }, [customVndRate, useCustomTxRate]);

  // Form input states (Image 3 requirements)
  const [amountInput, setAmountInput] = useState('');
  const [currency, setCurrency] = useState<'VND' | 'TWD' | 'USD'>('VND');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Food');
  const [location, setLocation] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash'); // Cash, Card, Mobile, Other
  const [expenseDate, setExpenseDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [payerId, setPayerId] = useState(members[0]?.id || '1');
  const [splitWithIds, setSplitWithIds] = useState<string[]>(members.map(m => m.id));
  const [recipePhoto, setRecipePhoto] = useState<string>('');

  // Search filter for ledger list
  const [searchLedger, setSearchLedger] = useState('');

  // Sync rate to localStorage
  useEffect(() => {
    localStorage.setItem('custom_vnd_rate', customVndRate.toString());
  }, [customVndRate]);

  // Recalculates converter bounds based on customVndRate
  const handleVndChange = (val: string) => {
    setCalcVnd(val);
    const num = Number(val) || 0;
    setCalcTwd(Math.round(num * customVndRate).toString());
  };

  const handleTwdChange = (val: string) => {
    setCalcTwd(val);
    const num = Number(val) || 0;
    setCalcVnd(Math.round(num / customVndRate).toString());
  };

  // Sync rate changes to converter
  useEffect(() => {
    const num = Number(calcVnd) || 0;
    setCalcTwd(Math.round(num * customVndRate).toString());
  }, [customVndRate]);

  // Helper function to evaluate conversion values using customVndRate or optional overrides
  const getDynamicTWDVal = (amt: number, curr: 'TWD' | 'VND' | 'USD', rateToUse = customVndRate) => {
    if (curr === 'TWD') return amt;
    if (curr === 'USD') return Math.round(amt * 32.2);
    return Math.round(amt * rateToUse);
  };

  // Budget calculations
  const totalBudget = 80000; // TWD public fund
  const totalSpentTWD = expenses.reduce((sum, item) => sum + getDynamicTWDVal(item.amount, item.currency), 0);
  const remainingBudget = totalBudget - totalSpentTWD;
  const spentPercent = Math.min(Math.round((totalSpentTWD / totalBudget) * 100), 100);

  // Form categories and payment option constants
  const categories = ['Food', 'Traffic', 'Hotel', 'Ticket', 'Shopping', 'Internet', 'Others'];
  const paymentMethods = [
    { key: 'Cash', label: '💵 現金', desc: 'Cash VND/TWD' },
    { key: 'Card', label: '💳 信用卡', desc: 'Master/Visa/富邦' },
    { key: 'Mobile', label: '📱 行動支付', desc: 'ZaloPay/MoMo' },
    { key: 'Other', label: '🪙 其他付款', desc: '代墊或簽單' }
  ];

  // Helper toggle assignees
  const handleToggleSplit = (id: string) => {
    if (splitWithIds.includes(id)) {
      setSplitWithIds(splitWithIds.filter(mId => mId !== id));
    } else {
      setSplitWithIds([...splitWithIds, id]);
    }
  };

  const handleSelectAllSplit = () => {
    if (splitWithIds.length === members.length) {
      setSplitWithIds([]);
    } else {
      setSplitWithIds(members.map(m => m.id));
    }
  };

  const handleRecipePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setRecipePhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = Number(amountInput);
    if (!numAmount || numAmount <= 0) return;
    if (!description.trim()) return;

    const txRateVal = useCustomTxRate ? (Number(txVndRate) || customVndRate) : customVndRate;
    const finalTWD = getDynamicTWDVal(numAmount, currency, txRateVal);

    onAddExpense({
      amount: numAmount,
      currency,
      description,
      category,
      location: location || undefined,
      paymentMethod,
      payerId,
      splitWithIds,
      date: expenseDate,
      equivalentTWD: finalTWD,
      photoUrl: recipePhoto || undefined
    });

    // Reset Form and redirect to Ledger to see entries
    setAmountInput('');
    setDescription('');
    setLocation('');
    setRecipePhoto('');
    setSubTab('ledger');
  };

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case 'Food': return '🍜';
      case 'Traffic': return '🚐';
      case 'Hotel': return '🏨';
      case 'Ticket': return '🎟️';
      case 'Shopping': return '🛍️';
      case 'Internet': return '📶';
      default: return '🪙';
    }
  };

  // --- BILL RESOLUTION ALGORITHM ---
  const calculateBalances = () => {
    const balances: { [memberId: string]: number } = {};
    members.forEach(m => { balances[m.id] = 0; });

    expenses.forEach(item => {
      const payer = item.payerId;
      const splitWith = item.splitWithIds;
      if (splitWith.length === 0) return;

      const dynamicTWD = getDynamicTWDVal(item.amount, item.currency);
      const costPerPerson = dynamicTWD / splitWith.length;

      if (balances[payer] !== undefined) {
        balances[payer] += dynamicTWD;
      }
      
      splitWith.forEach(mId => {
        if (balances[mId] !== undefined) {
          balances[mId] -= costPerPerson;
        }
      });
    });

    return balances;
  };

  const balances = calculateBalances();

  const getSettlementInstructions = () => {
    const instructions: { from: string; to: string; amount: number }[] = [];
    const debts = Object.entries(balances).map(([id, val]) => ({
      id,
      balance: Math.round(val)
    }));

    const creditors = debts.filter(d => d.balance > 0).sort((a, b) => b.balance - a.balance);
    const debtors = debts.filter(d => d.balance < 0).sort((a, b) => a.balance - b.balance);

    let cIdx = 0;
    let dIdx = 0;

    while (cIdx < creditors.length && dIdx < debtors.length) {
      const creditor = creditors[cIdx];
      const debtor = debtors[dIdx];

      const transferAmt = Math.min(creditor.balance, -debtor.balance);
      if (transferAmt > 1) {
        instructions.push({
          from: debtor.id,
          to: creditor.id,
          amount: transferAmt
        });
      }

      creditor.balance -= transferAmt;
      debtor.balance += transferAmt;

      if (creditor.balance === 0) cIdx++;
      if (debtor.balance === 0) dIdx++;
    }

    return instructions;
  };

  const settlements = getSettlementInstructions();

  // Filter ledger list based on search Input
  const filteredLedgerExpenses = expenses.filter(exp => {
    return exp.description.toLowerCase().includes(searchLedger.toLowerCase()) ||
           (exp.location && exp.location.toLowerCase().includes(searchLedger.toLowerCase())) ||
           exp.category.toLowerCase().includes(searchLedger.toLowerCase());
  });

  return (
    <div className="space-y-6 select-none animate-fadeIn">
      
      {/* 越南手帳風 subtabs (Image 3 design selection: 記帳 & 明細) */}
      <div className="flex bg-[#98A67E]/10 p-1 rounded-2xl border border-[#98A67E]/40 mb-2">
        <button
          onClick={() => setSubTab('record')}
          className={`flex-1 py-3 text-center text-xs font-black rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            subTab === 'record' 
              ? 'bg-[#98A67E] text-white shadow-sm shadow-[#6B7A54]' 
              : 'text-[#6B7A54] hover:bg-white/40'
          }`}
        >
          <span>✍️ 立刻記帳 (Record)</span>
        </button>

        <button
          onClick={() => setSubTab('ledger')}
          className={`flex-1 py-3 text-center text-xs font-black rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            subTab === 'ledger' 
              ? 'bg-[#98A67E] text-white shadow-sm shadow-[#6B7A54]' 
              : 'text-[#6B7A54] hover:bg-white/40'
          }`}
        >
          <span>🧾 帳本明細與結算 (Ledger)</span>
        </button>
      </div>

      {/* =======================================================
          SUBTAB 1: RECORD NEW EXPENSE (Image 3 detailed layout)
          ======================================================= */}
      {subTab === 'record' && (
        <div className="space-y-4">
          <div className="bg-white rounded-[2.2rem] p-5 border border-[#E0E5D5] shadow-sm relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-2 bg-[#E2B65C]" />
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xs font-black text-[#5C6E42]">✍️ 小手手札記帳單</h3>
              <span className="text-[9px] bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-bold select-none animate-pulse">
                公設匯率 1₫ = {customVndRate} NT$
              </span>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              
              {/* Date Box: 2025年12月8日 styled capsule card */}
              <div>
                <label className="block text-[10px] font-black text-[#8D7B68] mb-1">📅 消費日期：</label>
                <div className="relative flex items-center bg-[#FDFBF7] p-2.5 rounded-2xl border border-[#E0E5D5] w-full gap-2">
                  <Calendar className="w-4 h-4 text-[#98A67E]" />
                  <input
                    type="date"
                    required
                    value={expenseDate}
                    onChange={(e) => setExpenseDate(e.target.value)}
                    className="flex-1 bg-transparent text-xs font-black text-[#8D7B68] focus:outline-none"
                  />
                </div>
              </div>

              {/* Currency Selector & Dynamic Input Conversion */}
              <div>
                <label className="block text-[10px] font-black text-[#8D7B68] mb-1.5">💵 幣別與金額 Amount：</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    required
                    inputMode="decimal"
                    placeholder="例如：680,000 (₫)"
                    value={amountInput}
                    onChange={(e) => setAmountInput(e.target.value)}
                    className="flex-1 bg-[#FDFBF7] border border-[#E0E5D5] p-3 rounded-2xl text-sm font-black font-mono text-[#8A6F3E] focus:outline-none"
                  />
                  <select
                    value={currency}
                    onChange={(e: any) => setCurrency(e.target.value)}
                    className="bg-white border-2 border-[#E0E5D5] px-3.5 rounded-2xl font-black text-xs text-[#5C6E42] cursor-pointer"
                  >
                    <option value="VND">VND ₫ (越盾)</option>
                    <option value="TWD">TWD $ (台幣)</option>
                    <option value="USD">USD $ (美金)</option>
                  </select>
                </div>
                
                {/* 記帳指定匯率與換算 Select Rate */}
                <div className="mt-3 p-3 bg-[#FDFBF7] rounded-3xl border border-[#E0E5D5]/80 space-y-2">
                  <div className="flex justify-between items-center text-[10px] font-black text-[#8D7B68]">
                    <span>💱 快速換算與記帳匯率選擇：</span>
                    <span className="text-[#98A67E] font-mono">1₫ = {txVndRate} NT$</span>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setUseCustomTxRate(false);
                        setTxVndRate(customVndRate.toString());
                      }}
                      className={`py-1.5 px-2 rounded-xl text-[9px] font-black border transition-all cursor-pointer truncate ${
                        !useCustomTxRate
                          ? 'bg-[#98A67E] text-white border-transparent shadow-xs'
                          : 'bg-white border-[#E0E5D5] text-[#8D7B68]'
                      }`}
                    >
                      公設匯率 ({customVndRate})
                    </button>
                    
                    <button
                      type="button"
                      onClick={() => {
                        setUseCustomTxRate(true);
                        setTxVndRate('0.00125');
                      }}
                      className={`py-1.5 px-1.5 rounded-xl text-[9px] font-black border transition-all cursor-pointer truncate ${
                        useCustomTxRate && txVndRate === '0.00125'
                          ? 'bg-[#E2B65C] text-white border-transparent shadow-xs'
                          : 'bg-white border-[#E0E5D5] text-[#8D7B68]'
                      }`}
                    >
                      銀樓現鈔 (0.00125)
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setUseCustomTxRate(true);
                        setTxVndRate('0.00132');
                      }}
                      className={`py-1.5 px-1.5 rounded-xl text-[9px] font-black border transition-all cursor-pointer truncate ${
                        useCustomTxRate && txVndRate === '0.00132'
                          ? 'bg-[#E2B65C] text-white border-transparent shadow-xs'
                          : 'bg-white border-[#E0E5D5] text-[#8D7B68]'
                      }`}
                    >
                      最優刷卡 (0.00132)
                    </button>
                  </div>

                  <div className="flex items-center gap-2 pt-1 border-t border-dashed border-[#E0E5D5]/50">
                    <span className="text-[9px] text-[#8D7B68] font-black flex-shrink-0">自訂此筆匯率:</span>
                    <input
                      type="number"
                      step="0.00001"
                      min="0.0001"
                      max="0.01"
                      value={txVndRate}
                      onChange={(e) => {
                        setUseCustomTxRate(true);
                        setTxVndRate(e.target.value);
                      }}
                      className="flex-1 bg-white border border-[#E0E5D5] text-center text-[10px] font-mono font-black py-1 px-2 rounded-lg text-[#8A6F3E] focus:outline-none focus:border-[#98A67E]"
                      placeholder="自訂本筆匯率"
                    />
                  </div>
                </div>
                
                {/* Instant TWD display */}
                {amountInput && (
                  <div className="p-2.5 rounded-xl bg-[#98A67E]/10 border border-dashed border-[#98A67E]/30 text-[10px] text-[#5C6E42] font-black mt-2 font-mono flex justify-between items-center animate-fadeIn">
                    <span>約折合台幣 TWD equivalent:</span>
                    <span className="text-xs text-[#A06E66] font-black">
                      ${getDynamicTWDVal(Number(amountInput), currency, Number(txVndRate) || customVndRate).toLocaleString()} 台幣
                    </span>
                  </div>
                )}
              </div>

              {/* Payment Methods Capsule Grid */}
              <div>
                <label className="block text-[10px] font-black text-[#8D7B68] mb-1.5">💳 付款方式 Payment：</label>
                <div className="grid grid-cols-4 gap-1.5">
                  {paymentMethods.map(pm => (
                    <button
                      key={pm.key}
                      type="button"
                      onClick={() => setPaymentMethod(pm.key)}
                      className={`py-2 text-[10px] font-black rounded-xl border flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-all ${
                        paymentMethod === pm.key
                          ? 'bg-[#E2B65C] border-[#D1A649] text-white scale-102 shadow-sm'
                          : 'bg-white border-[#E0E5D5] text-[#8D7B68] opacity-80'
                      }`}
                    >
                      <span>{pm.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Spend description & location Inputs */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-black text-[#8D7B68] mb-1">🎁 品項描述 (午餐/咖啡)：</label>
                  <input
                    type="text"
                    required
                    placeholder="例如：生牛肉河粉"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-[#FDFBF7] p-2.5 rounded-xl text-xs font-bold border border-[#E0E5D5]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-[#8D7B68] mb-1">📍 消費地點選填 Store：</label>
                  <div className="relative flex items-center bg-[#FDFBF7] p-2.5 rounded-xl border border-[#E0E5D5]">
                    <MapPin className="w-3.5 h-3.5 text-gray-400 mr-1" />
                    <input
                      type="text"
                      placeholder="例如：錦麗河粉"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full bg-transparent text-xs font-bold focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Spend Category picker buttons */}
              <div>
                <label className="block text-[10px] font-black text-[#8D7B68] mb-1.5 font-sans">🏷️ 分類大類 Category：</label>
                <div className="flex flex-wrap gap-1.5">
                  {categories.map(cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`px-3 py-1.5 rounded-xl text-[10px] font-black border transition-colors cursor-pointer ${
                        category === cat ? 'bg-[#98A67E] text-white border-[#6B7A54]' : 'bg-[#FDFBF7] border-[#E0E5D5] text-[#8D7B68]'
                      }`}
                    >
                      {getCategoryIcon(cat)} {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Photo uploader snapshot */}
              <div>
                <label className="block text-[10px] font-black text-[#8D7B68] mb-1">📸 上載發票細單 / 店家照片：</label>
                <label className="bg-[#FDFBF7] border border-dashed border-[#E0E5D5] rounded-xl p-3 flex flex-col items-center justify-center cursor-pointer text-[#8D7B68]/60 text-[10px] font-bold">
                  <Camera className="w-4.5 h-4.5 text-[#98A67E] mb-0.5" />
                  <span>拍攝 / 上傳發票明細</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleRecipePhotoUpload}
                    className="hidden"
                  />
                </label>
                {recipePhoto && (
                  <div className="mt-2 text-right">
                    <span className="text-[9px] bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded font-bold">✓ 圖片拍攝抓取成功</span>
                  </div>
                )}
              </div>

              {/* Selected Payer with round avatars (Image 3 green outline selection) */}
              <div>
                <label className="block text-[10px] font-black text-[#8D7B68] mb-1.5">👤 誰是出資墊付人 (Who Paid)：</label>
                <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
                  {members.map(m => {
                    const isSelected = payerId === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPayerId(m.id)}
                        className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl border transition-all cursor-pointer text-xs font-bold ${
                          isSelected 
                            ? 'bg-[#98A67E]/20 border-2 border-[#98A67E] text-[#5C6E42] scale-102' 
                            : 'bg-white border-[#E0E5D5] opacity-75'
                        }`}
                      >
                        <div className="w-4.5 h-4.5 rounded-full overflow-hidden bg-white border">
                          <img src={m.avatar} alt="member" />
                        </div>
                        <span>{m.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Splitting checklists (All or selected crew members) */}
              <div className="bg-[#FDFBF7] p-3 rounded-2xl border border-[#E0E5D5]/80 space-y-2">
                <div className="flex justify-between items-center text-[10px] font-black text-[#8D7B68]">
                  <span>👥 均分與分攤人員 Splitting Participant:</span>
                  <button type="button" onClick={handleSelectAllSplit} className="text-[#98A67E] underline">
                    {splitWithIds.length === members.length ? '全取消' : '全體均分 (默認)'}
                  </button>
                </div>
                <div className="grid grid-cols-4 gap-1.5 text-[10px]">
                  {members.map(m => {
                    const isChecked = splitWithIds.includes(m.id);
                    return (
                      <label 
                        key={m.id} 
                        className={`p-1.5 rounded-xl border flex items-center gap-1 cursor-pointer transition-all ${
                          isChecked ? 'bg-[#98A67E]/10 border-[#98A67E]' : 'bg-white border-transparent opacity-60'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleSplit(m.id)}
                          className="w-3 h-3 text-[#98A67E]"
                        />
                        <span className="truncate max-w-[42px] font-bold">{m.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Submit ledger button */}
              <button
                type="submit"
                className="w-full bg-[#98A67E] hover:bg-[#5C6E42] text-white py-3 rounded-2xl text-xs font-black shadow-md shadow-[#6B7A54] cursor-pointer"
              >
                ✓ 完成一筆，寫入越南小隊記帳總簿 🍁
              </button>
            </form>
          </div>
        </div>
      )}

      {/* =======================================================
          SUBTAB 2: DETAIL STATEMENT LEDGERS & SETTLEMENTS
          ======================================================= */}
      {subTab === 'ledger' && (
        <div className="space-y-6">
          
          {/* Bidirectional quick currency converter calculator */}
          <div className="bg-[#E2B65C]/15 rounded-[2.2rem] p-5 border border-[#E2B65C]/40 space-y-3.5">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-1.5">
                <span className="text-xl">💱</span>
                <h4 className="font-extrabold text-xs text-[#8A6F3E]">隨身越南盾 ₫ 計算器</h4>
              </div>
              <span className="text-[8px] bg-[#E2B65C] text-white px-2 py-0.5 rounded-full font-bold">按新匯率重算</span>
            </div>

            <div className="grid grid-cols-2 gap-2 pb-1.5">
              <div className="bg-white p-2.5 rounded-xl border border-[#E2B65C]/35">
                <span className="text-[8px] font-bold text-gray-400 block pb-0.5">越南盾 VND ₫</span>
                <input
                  type="number"
                  inputMode="numeric"
                  value={calcVnd}
                  onChange={(e) => handleVndChange(e.target.value)}
                  className="w-full text-xs font-black font-mono text-[#8A6F3E] focus:outline-none"
                />
              </div>

              <div className="bg-white p-2.5 rounded-xl border border-[#E2B65C]/35">
                <span className="text-[8px] font-bold text-gray-400 block pb-0.5">台幣 TWD $</span>
                <input
                  type="number"
                  inputMode="numeric"
                  value={calcTwd}
                  onChange={(e) => handleTwdChange(e.target.value)}
                  className="w-full text-xs font-black font-mono text-[#8A6F3E] focus:outline-none"
                />
              </div>
            </div>

            <div className="bg-white/80 p-2.5 rounded-2xl border border-dashed border-[#E2B65C]/40 flex justify-between items-center">
              <span className="text-[10px] font-black text-[#8D7B68]">微調目前使用之匯率 :</span>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  step="0.00005"
                  min="0.0005"
                  max="0.005"
                  value={customVndRate}
                  onChange={(e) => {
                    const val = Number(e.target.value) || 0.0013;
                    setCustomVndRate(val);
                  }}
                  className="w-20 bg-white p-1 text-center rounded-lg border border-[#E0E5D5] text-xs font-mono font-black"
                />
                <button
                  onClick={() => setCustomVndRate(0.0013)}
                  className="p-1 rounded-md bg-gray-150 text-[#8D7B68]"
                  title="重置預設匯率 0.0013"
                >
                  <RefreshCw className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>

          {/* Budget Progress Bar */}
          <div className="bg-white rounded-3xl p-5 border border-[#E0E5D5] shadow-sm space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="font-extrabold text-[#5C6E42]">💰 小隊公積金安全度評測</span>
              <span className="text-[10px] bg-amber-50 text-amber-800 border px-2 py-0.5 rounded-full font-bold">預估上限 NT$80,000</span>
            </div>

            <div className="grid grid-cols-2 gap-3 py-2 bg-[#FDFBF7] rounded-2xl border text-center border-gray-100">
              <div>
                <p className="text-[9px] text-gray-400 font-bold">已墊開銷金額 Total</p>
                <p className="text-base font-black text-[#D3756B]">${totalSpentTWD.toLocaleString()} NTD</p>
              </div>
              <div>
                <p className="text-[9px] text-gray-400 font-bold">剩餘餘額 Remaining</p>
                <p className={`text-base font-black ${remainingBudget < 0 ? 'text-red-500' : 'text-[#98A67E]'}`}>
                  ${remainingBudget.toLocaleString()} NTD
                </p>
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[10px] font-black">
                <span className="text-[#8D7B68]">安全水位開銷百分比</span>
                <span className="text-[#98A67E]">{spentPercent}%</span>
              </div>
              <div className="w-full h-2.5 bg-[#FDFBF7] rounded-full overflow-hidden border relative">
                <div 
                  style={{ width: `${spentPercent}%` }}
                  className="h-full bg-gradient-to-r from-[#E2B65C] to-[#98A67E] rounded-full transition-all"
                />
              </div>
            </div>
          </div>

          {/* Ledger logs feed */}
          <div className="space-y-3.5">
            <div className="flex justify-between items-center px-1">
              <h4 className="text-xs font-black text-[#5C6E42] flex items-center gap-1">
                <span>🧾 西貢記帳明細公簿</span>
                <span className="text-[9px] bg-[#98A67E]/10 text-[#5C6E42] border border-[#98A67E]/30 px-1.5 py-0.5 rounded-full font-bold">
                  {expenses.length} 筆
                </span>
              </h4>
            </div>

            {/* Live Search bar inside ledger */}
            <div className="flex items-center bg-white p-2.5 rounded-xl border border-[#E0E5D5] gap-2 shadow-xs">
              <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <input
                type="text"
                value={searchLedger}
                onChange={(e) => setSearchLedger(e.target.value)}
                placeholder="搜尋消費內容、大類或店家 (如: 美食、河粉)"
                className="w-full text-xs font-bold text-[#8D7B68] focus:outline-none"
              />
            </div>

            <div className="space-y-2.5">
              {filteredLedgerExpenses.map((exp) => {
                const isPayer = members.find(m => m.id === exp.payerId);
                const dynamicTWD = getDynamicTWDVal(exp.amount, exp.currency);
                
                return (
                  <div key={exp.id} className="bg-white rounded-2xl p-3 border border-[#E0E5D5] shadow-xs flex items-center justify-between">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="w-9 h-9 bg-[#FDFBF7] rounded-xl flex items-center justify-center border border-[#E0E5D5] text-lg flex-shrink-0">
                        {getCategoryIcon(exp.category)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h5 className="font-extrabold text-xs text-[#8D7B68] leading-tight truncate">
                          {exp.description}
                        </h5>
                        <p className="text-[9px] opacity-65 flex items-center gap-1.5 mt-0.5 flex-wrap">
                          <span>由 <span className="font-bold text-[#98A67E]">{isPayer?.name || '未知'}</span> 墊付</span>
                          <span>•</span>
                          <span>{exp.location ? `@${exp.location}` : '胡志明'}</span>
                          <span>•</span>
                          <span className="font-mono bg-gray-50 px-1 rounded">{exp.paymentMethod || 'Cash'}</span>
                        </p>
                      </div>
                    </div>

                    <div className="text-right flex items-center gap-2.5">
                      <div>
                        <p className="font-mono text-[9px] text-gray-400">
                          {exp.amount.toLocaleString()} {exp.currency}
                        </p>
                        <p className="font-bold text-[11px] text-[#A06E66] font-mono leading-none">
                          TWD ${dynamicTWD} 元
                        </p>
                      </div>
                      
                      <button
                        onClick={() => onDeleteExpense(exp.id)}
                        className="p-1 text-gray-300 hover:text-red-500 rounded-lg cursor-pointer"
                        title="刪除此筆記錄"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Settle up peer-to-peer instructions */}
          <div className="bg-white rounded-[2.2rem] p-5 border border-[#E0E5D5] shadow-sm space-y-4">
            <div>
              <h4 className="text-[#5C6E42] text-xs font-black flex items-center gap-1.5">
                <span>🤝 全員公帳智能結帳清單</span>
                <Sparkles className="w-3.5 h-3.5 text-[#E2B65C] fill-current" />
              </h4>
              <p className="text-[9px] opacity-65">根據目前自定義幣值匯率，由演算法推倒出的最優還款建議：</p>
            </div>

            {/* balances summary sheet */}
            <div className="space-y-2 text-[11px] font-bold text-[#8D7B68]">
              {members.map(m => {
                const bal = balances[m.id] || 0;
                const isCreditor = bal > 0;
                return (
                  <div key={m.id} className="flex justify-between items-center p-2 rounded-xl bg-[#FDFBF7] border border-gray-100">
                    <div className="flex items-center gap-2">
                      <div className="w-5.5 h-5.5 rounded-full overflow-hidden bg-white border">
                        <img src={m.avatar} alt="member" />
                      </div>
                      <span>{m.name}</span>
                    </div>
                    <span className={`font-mono font-black ${isCreditor ? 'text-[#98A67E]' : bal < 0 ? 'text-red-400' : 'text-gray-400'}`}>
                      {isCreditor ? `已墊付 +$${Math.round(bal)} NT$` : bal < 0 ? `應出 -$${Math.round(Math.abs(bal))} NT$` : '兩清 $0'}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* instructions transfer card */}
            <div className="bg-[#98A67E]/5 p-3.5 rounded-xl border border-dashed border-[#98A67E]/30 space-y-2">
              <span className="text-[9px] font-black text-[#5C6E42] uppercase block">💡 小隊最佳清帳還錢路線</span>
              {settlements.length === 0 ? (
                <p className="text-[10px] text-gray-400 italic">全隊目前收支完美平衡，沒有任何人欠費喔！🍃</p>
              ) : (
                <div className="space-y-1.5">
                  {settlements.map((inst, i) => {
                    const fromName = members.find(m => m.id === inst.from)?.name || '未知';
                    const toName = members.find(m => m.id === inst.to)?.name || '未知';
                    return (
                      <div key={i} className="flex justify-between items-center bg-white p-2 border border-gray-100 rounded-xl text-xs">
                        <span className="font-bold text-[#8D7B68]">
                          {fromName} <span className="text-[#98A67E]">➜ 還給</span> {toName}
                        </span>
                        <span className="font-mono font-black text-[#A06E66]">
                          ${inst.amount} TWD
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
