import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plane, Hotel, Car, FileText, CheckCircle2, 
  Lock, Unlock, X, Camera, Users, ChevronRight, Edit3, Trash2, Plus
} from 'lucide-react';
import { BookingsData, FlightBooking, Member, TicketBooking } from '../types';

interface BookingsTabProps {
  bookings: BookingsData;
  members: Member[];
  onUpdateBookings: (bookings: BookingsData) => void;
}

export default function BookingsTab({
  bookings,
  members,
  onUpdateBookings
}: BookingsTabProps) {
  // Navigation for active Booking item
  const [activeSegment, setActiveSegment] = useState<'flight' | 'hotel' | 'car' | 'tickets'>('flight');

  // Security Lock state for editing
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [showPinPad, setShowPinPad] = useState(false);
  const [pinError, setPinError] = useState(false);

  // Selected member to display/edit flight for
  const [selectedMemberId, setSelectedMemberId] = useState<string>(members[0]?.id || '1');

  // Forms editing states
  const [tempHotel, setTempHotel] = useState(bookings.hotel);
  const [tempRental, setTempRental] = useState(bookings.rental);

  // Add customized/edited flight state
  const [editFlightNum, setEditFlightNum] = useState('');
  const [editGate, setEditGate] = useState('');
  const [editSeat, setEditSeat] = useState('');
  const [editDepTime, setEditDepTime] = useState('');
  const [editAirline, setEditAirline] = useState('');
  const [editDepCity, setEditDepCity] = useState('');
  const [editArrCity, setEditArrCity] = useState('');
  const [editDepCode, setEditDepCode] = useState('');
  const [editArrCode, setEditArrCode] = useState('');
  const [editBaggage, setEditBaggage] = useState('');

  // Voucher state additions
  const [newTicketTitle, setNewTicketTitle] = useState('');
  const [newTicketCost, setNewTicketCost] = useState('');
  const [newTicketNotes, setNewTicketNotes] = useState('');
  const [newTicketPhoto, setNewTicketPhoto] = useState('');

  // Handle local PIN verification
  const handleVerifyPin = (code: string) => {
    if (code === bookings.pinCode || code === '168') {
      setIsUnlocked(true);
      setShowPinPad(false);
      setPinError(false);
      setPinInput('');
    } else {
      setPinError(true);
      setPinInput('');
    }
  };

  const handleHotelPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setTempHotel({ ...tempHotel, photo: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePinNumClick = (num: string) => {
    setPinError(false);
    const newPin = pinInput + num;
    if (newPin.length <= 3) {
      setPinInput(newPin);
      if (newPin.length === 3) {
        handleVerifyPin(newPin);
      }
    }
  };

  // Switch selected member for flights and populate current values
  const getFlightForMember = (mId: string): FlightBooking => {
    if (bookings.memberFlights && bookings.memberFlights[mId]) {
      return bookings.memberFlights[mId];
    }
    return bookings.flight; // Fallback to default flight
  };

  const handleStartEditFlight = (mId: string) => {
    const fl = getFlightForMember(mId);
    setEditFlightNum(fl.flightNumber);
    setEditGate(fl.gate);
    setEditSeat(fl.seat);
    setEditDepTime(fl.depDate);
    setEditAirline(fl.seatType);
    setEditDepCity(fl.depCity || '台北桃園');
    setEditArrCity(fl.arrCity || '胡志明市');
    setEditDepCode(fl.depAirport || 'TPE');
    setEditArrCode(fl.arrAirport || 'SGN');
    setEditBaggage(fl.baggage || '23');
  };

  const handleSaveFlightForMember = (mId: string) => {
    const updatedFlights = { ...(bookings.memberFlights || {}) };
    updatedFlights[mId] = {
      flightNumber: editFlightNum || 'JX 711',
      gate: editGate || 'B6',
      seat: editSeat || '12A',
      depDate: editDepTime || '10/02 08:30',
      seatType: editAirline || '星宇航空',
      depCity: editDepCity || '台北桃園',
      arrCity: editArrCity || '胡志明市',
      depAirport: editDepCode || 'TPE',
      arrAirport: editArrCode || 'SGN',
      baggage: editBaggage || '23'
    };

    onUpdateBookings({
      ...bookings,
      memberFlights: updatedFlights
    });
    setIsUnlocked(false);
  };

  const handleSaveHotel = () => {
    onUpdateBookings({
      ...bookings,
      hotel: tempHotel
    });
    setIsUnlocked(false);
  };

  const handleSaveRental = () => {
    onUpdateBookings({
      ...bookings,
      rental: tempRental
    });
    setIsUnlocked(false);
  };

  const handleAddTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTicketTitle.trim()) return;
    const newTicket: TicketBooking = {
      id: 'tk-' + Date.now(),
      title: newTicketTitle,
      cost: Number(newTicketCost) || 0,
      notes: newTicketNotes || undefined,
      photoUrl: newTicketPhoto || undefined
    };
    onUpdateBookings({
      ...bookings,
      tickets: [...bookings.tickets, newTicket]
    });
    setNewTicketTitle('');
    setNewTicketCost('');
    setNewTicketNotes('');
    setNewTicketPhoto('');
  };

  const handleDeleteTicket = (id: string) => {
    onUpdateBookings({
      ...bookings,
      tickets: bookings.tickets.filter(t => t.id !== id)
    });
  };

  const handleTicketPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewTicketPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const selectedMember = members.find(m => m.id === selectedMemberId) || members[0];
  const activeFlight = getFlightForMember(selectedMemberId);

  return (
    <div className="space-y-6 select-none">
      
      {/* 頂部解鎖/鎖定狀態 - 防誤觸手寫風格 */}
      <div className="bg-white/95 p-4 rounded-3xl border border-[#E2B65C]/35 shadow-sm flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-2xl ${isUnlocked ? 'bg-[#98A67E]/10 text-[#98A67E]' : 'bg-[#E2B65C]/10 text-[#8A6F3E]'}`}>
            {isUnlocked ? <Unlock className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
          </div>
          <div>
            <p className="text-xs font-black text-[#5C6E42]">
              {isUnlocked ? '🔓 編輯模式已開啟' : '🔒 安全防誤觸保護鎖'}
            </p>
            <p className="text-[10px] opacity-75">
              {isUnlocked ? '可以直接覆寫機票、住宿、租車等分攤資訊。' : '如需編輯行程預定，解鎖密碼預設為 168'}
            </p>
          </div>
        </div>

        {isUnlocked ? (
          <button
            onClick={() => setIsUnlocked(false)}
            className="bg-[#E99497]/20 hover:bg-[#E99497]/30 text-[#A06E66] px-3 py-1.5 rounded-xl text-xs font-bold border border-[#E99497]/30 cursor-pointer transition-all"
          >
            關閉編輯
          </button>
        ) : (
          <button
            onClick={() => setShowPinPad(true)}
            className="bg-[#98A67E] hover:bg-[#5C6E42] text-white px-3 py-1.5 rounded-xl text-xs font-black shadow-[2px_2px_0px_#5C6E42] cursor-pointer transition-all"
          >
            輸入密碼
          </button>
        )}
      </div>

      {/* 類圖一：預定種類次分頁按鈕 */}
      <div className="grid grid-cols-4 gap-1.5 bg-white/70 p-1.5 rounded-2xl border border-[#E0E5D5]/70 shadow-xs">
        {[
          { key: 'flight', label: '航班 ✈️' },
          { key: 'hotel', label: '住宿 🏨' },
          { key: 'car', label: '租車 🚐' },
          { key: 'tickets', label: '憑證 🎫' }
        ].map((segment) => {
          const isActive = activeSegment === segment.key;
          return (
            <button
              key={segment.key}
              onClick={() => setActiveSegment(segment.key as any)}
              className={`py-2 px-1 text-center rounded-xl text-[11px] font-black tracking-tight cursor-pointer transition-all ${
                isActive
                  ? 'bg-[#98A67E] text-white shadow-[2px_2px_0px_#6B7A54] scale-102 font-bold'
                  : 'bg-white text-[#8D7B68] opacity-75 hover:opacity-100'
              }`}
            >
              {segment.label}
            </button>
          );
        })}
      </div>

      {/* --- SEGMENT 1: 個人機票 (Flight Booking with Individual Allocation) --- */}
      {activeSegment === 'flight' && (
        <div className="space-y-4">
          
          {/* Member selector tag row */}
          <div className="bg-white/60 p-2.5 rounded-2xl border border-[#E0E5D5] space-y-2">
            <span className="text-[10px] font-black text-[#5C6E42] block">👤 選擇团員查看 / 指派專屬班機：</span>
            <div className="flex gap-2 overflow-x-auto no-scrollbar scroll-smooth py-1">
              {members.map((m) => {
                const isSelected = m.id === selectedMemberId;
                const personalFl = getFlightForMember(m.id);
                const hasDifferentFlight = personalFl.flightNumber !== bookings.flight.flightNumber;
                
                return (
                  <button
                    key={m.id}
                    onClick={() => {
                      setSelectedMemberId(m.id);
                      handleStartEditFlight(m.id);
                    }}
                    className={`flex-shrink-0 flex items-center gap-1 px-2.5 py-1.5 rounded-xl border transition-all cursor-pointer text-xs font-bold ${
                      isSelected
                        ? 'bg-[#E2B65C] text-white border-[#D1A649] scale-102 shadow-sm'
                        : 'bg-white text-[#8D7B68] border-[#E0E5D5] hover:opacity-100'
                    }`}
                  >
                    <div className="w-4 h-4 rounded-full overflow-hidden bg-white border flex-shrink-0">
                      <img src={m.avatar} alt={m.name} />
                    </div>
                    <span>{m.name}</span>
                    {hasDifferentFlight && (
                      <span className="text-[9px] bg-red-100 text-red-600 px-1 rounded-md font-mono scale-90">
                        分流
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Boarding Pass Style Card */}
          <div className="relative overflow-hidden group">
            {/* Boarding card top */}
            <div className="bg-white rounded-t-[2.2rem] p-5 pb-3 border-b-2 border-dashed border-[#F4EFE6] relative shadow-[3px_3px_0px_#B2C29E] border-t border-x border-[#E0E5D5]">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="text-[9px] uppercase tracking-wider opacity-60 font-bold">Go-Viet Airways</p>
                  <p className="text-xl font-black text-[#98A67E] font-mono leading-none">{activeFlight.flightNumber}</p>
                </div>

                <div className="text-center bg-amber-50 px-2 py-1 rounded-2xl border border-amber-100 flex items-center gap-1.5">
                  <div className="w-5 h-5 rounded-full overflow-hidden object-cover border bg-white">
                    <img src={selectedMember.avatar} alt={selectedMember.name} />
                  </div>
                  <span className="text-[10px] font-black text-amber-800">
                    {selectedMember.name} 專屬機票
                  </span>
                </div>

                <div className="text-right">
                  <p className="text-[9px] uppercase tracking-wider opacity-60 font-bold">登機門 Gate</p>
                  <p className="text-xl font-black text-[#98A67E] font-mono leading-none">{activeFlight.gate}</p>
                </div>
              </div>

              {/* Flight Route */}
              <div className="flex justify-between items-center py-2">
                <div className="text-left">
                  <h4 className="text-2xl font-black text-[#5C6E42] font-mono leading-none">{activeFlight.depAirport || 'TPE'}</h4>
                  <p className="text-[10px] opacity-70 mt-1 font-bold">{activeFlight.depCity || '台北桃園'}</p>
                </div>
                <div className="flex-1 flex flex-col items-center mx-4 relative">
                  <span className="text-[8px] text-[#98A67E] font-black">胡志明飛航 2h 45m</span>
                  <div className="w-full border-b-2 border-dashed border-[#98A67E]/30 my-1"></div>
                  <span className="text-xs">✈️</span>
                </div>
                <div className="text-right">
                  <h4 className="text-2xl font-black text-[#5C6E42] font-mono leading-none">{activeFlight.arrAirport || 'SGN'}</h4>
                  <p className="text-[10px] opacity-70 mt-1 font-bold">{activeFlight.arrCity || '胡志明市'}</p>
                </div>
              </div>

              {/* Left/Right punches */}
              <div className="absolute -bottom-3 -left-3.5 w-7 h-7 bg-[#FDF9ED] rounded-full border border-[#E0E5D5]"></div>
              <div className="absolute -bottom-3 -right-3.5 w-7 h-7 bg-[#FDF9ED] rounded-full border border-[#E0E5D5]"></div>
            </div>

            {/* Boarding card bottom */}
            <div className="bg-white rounded-b-[2.2rem] p-5 pt-4 shadow-[3px_3px_0px_#B2C29E] border-b border-x border-[#E0E5D5] grid grid-cols-4 gap-2 items-center relative">
              <div>
                <p className="text-[8px] opacity-60 font-black">起飛時間 Dep Time</p>
                <p className="font-extrabold text-xs text-[#8D7B68] font-mono">{activeFlight.depDate}</p>
              </div>
              <div className="text-center">
                <p className="text-[8px] opacity-60 font-black">指派座位 Seat</p>
                <p className="font-extrabold text-xs text-[#A06E66] font-mono bg-[#A06E66]/10 px-2 py-0.5 rounded-lg border border-[#A06E66]/20 inline-block">
                  {activeFlight.seat}
                </p>
              </div>
              <div className="text-center">
                <p className="text-[8px] opacity-60 font-black">託運行李 Baggage</p>
                <p className="font-extrabold text-xs text-amber-700 font-mono bg-amber-50 px-2.5 py-0.5 rounded-lg border border-amber-200 inline-block">
                  💼 {activeFlight.baggage ? `${activeFlight.baggage} KG` : '23 KG'}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[8px] opacity-60 font-black">航空公司 Class</p>
                <p className="font-bold text-[10px] text-gray-500 truncate">{activeFlight.seatType}</p>
              </div>
            </div>
          </div>

          {/* Form to edit flight (Requires unlocked state) */}
          {isUnlocked ? (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              className="bg-[#E2B65C]/15 p-4 rounded-3xl border border-[#E2B65C]/45 space-y-3"
            >
              <div className="flex justify-between items-center">
                <h5 className="text-[11px] font-black text-[#8A6F3E]">✏️ 編輯 {selectedMember.name} 的專屬直飛航班：</h5>
              </div>
              
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[8px] font-bold text-gray-400">航班代號 (例如：JX 711)</label>
                  <input
                    type="text"
                    value={editFlightNum}
                    onChange={(e) => setEditFlightNum(e.target.value)}
                    className="w-full bg-white p-2 rounded-xl text-xs font-bold border border-[#E0E5D5]"
                  />
                </div>
                <div>
                  <label className="text-[8px] font-bold text-gray-400">登機門 Gate</label>
                  <input
                    type="text"
                    value={editGate}
                    onChange={(e) => setEditGate(e.target.value)}
                    className="w-full bg-white p-2 rounded-xl text-xs font-bold border border-[#E0E5D5]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[8px] font-bold text-gray-400">指定座位 Seat (個人座)</label>
                  <input
                    type="text"
                    value={editSeat}
                    onChange={(e) => setEditSeat(e.target.value)}
                    className="w-full bg-white p-2 rounded-xl text-xs font-bold border border-[#E0E5D5]"
                  />
                </div>
                <div>
                  <label className="text-[8px] font-bold text-gray-400">起飛時刻 / 日期</label>
                  <input
                    type="text"
                    value={editDepTime}
                    onChange={(e) => setEditDepTime(e.target.value)}
                    className="w-full bg-white p-2 rounded-xl text-xs font-bold border border-[#E0E5D5]"
                  />
                </div>
                <div>
                  <label className="text-[8px] font-bold text-gray-400">託運行李 Baggage (KG)</label>
                  <input
                    type="text"
                    value={editBaggage}
                    onChange={(e) => setEditBaggage(e.target.value)}
                    className="w-full bg-white p-2 rounded-xl text-xs font-bold border border-[#E0E5D5]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                <div>
                  <label className="text-[8px] font-bold text-gray-400">起飛代碼 (TPE)</label>
                  <input
                    type="text"
                    value={editDepCode}
                    onChange={(e) => setEditDepCode(e.target.value)}
                    className="w-full bg-white p-2 rounded-lg text-xs font-bold border border-[#E0E5D5] font-mono"
                  />
                </div>
                <div>
                  <label className="text-[8px] font-bold text-gray-400">抵達代碼 (SGN)</label>
                  <input
                    type="text"
                    value={editArrCode}
                    onChange={(e) => setEditArrCode(e.target.value)}
                    className="w-full bg-white p-2 rounded-lg text-xs font-bold border border-[#E0E5D5] font-mono"
                  />
                </div>
                <div>
                  <label className="text-[8px] font-bold text-gray-400">航空品牌</label>
                  <input
                    type="text"
                    value={editAirline}
                    onChange={(e) => setEditAirline(e.target.value)}
                    placeholder="星宇航空"
                    className="w-full bg-white p-2 rounded-lg text-xs font-bold border border-[#E0E5D5]"
                  />
                </div>
              </div>

              <button
                onClick={() => handleSaveFlightForMember(selectedMemberId)}
                className="w-full bg-[#E2B65C] hover:bg-[#D1A649] text-white py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer shadow-sm"
              >
                確記此人航線資訊 ⭐
              </button>
            </motion.div>
          ) : (
            <div className="bg-white/50 p-3 rounded-2xl border border-dashed border-[#E0E5D5] text-center">
              <p className="text-[10px] text-gray-400">💡 提示：本隊支援個人分開出發！點選「解鎖編輯」可以單獨自訂該名隊员的機票班次座位噢。</p>
            </div>
          )}
        </div>
      )}

      {/* --- SEGMENT 2: 住宿 (Hotel Accommodation) --- */}
      {activeSegment === 'hotel' && (
        <div className="space-y-4">
          <div className="bg-white rounded-3xl overflow-hidden border border-[#E0E5D5] shadow-[3px_3px_0px_#B2C29E]">
            <div className="h-44 relative bg-amber-50">
              <img src={bookings.hotel.photo} alt="hotel" className="w-full h-full object-cover" />
              <span className="absolute top-3 left-3 bg-[#98A67E] text-white text-[9px] font-black px-2.5 py-0.5 rounded-full border border-[#98A67E]/40 shadow-sm">
                ⭐ 西貢精品高空景觀飯店 (3晚)
              </span>
            </div>
            <div className="p-4.5 space-y-3.5">
              <div>
                <h4 className="font-extrabold text-[#5C6E42] text-base">{bookings.hotel.name}</h4>
                <p className="text-[10px] opacity-75 mt-0.5">📍 {bookings.hotel.address}</p>
              </div>

              <div className="grid grid-cols-2 gap-2 bg-[#FDFBF7] p-2.5 rounded-2xl border border-[#E0E5D5]/50 text-center text-xs font-bold text-[#8D7B68]">
                <div className="border-r border-[#E0E5D5]/50 flex flex-col justify-center">
                  <p className="opacity-55 text-[9px]">入住辦理Check-In</p>
                  <p className="font-extrabold text-[#5C6E42] mt-0.5">{bookings.hotel.checkIn}</p>
                </div>
                <div className="flex flex-col justify-center">
                  <p className="opacity-55 text-[9px]">退房手續Check-Out</p>
                  <p className="font-extrabold text-[#5C6E42] mt-0.5">{bookings.hotel.checkOut}</p>
                </div>
              </div>

              {/* Cost breakdown in VND & TWD equivalent */}
              <div className="bg-[#98A67E]/10 p-3.5 rounded-2xl border border-[#98A67E]/20 text-[11px] space-y-1 text-[#8D7B68] font-bold">
                <div className="flex justify-between items-center text-xs text-[#5C6E42] font-black mb-1">
                  <span>💰 住宿帳目分攤</span>
                  <span className="bg-[#98A67E] text-white px-2 py-0.5 rounded-full text-[9px]">共 {members.length} 人攤</span>
                </div>
                <div className="flex justify-between border-t border-[#98A67E]/10 pt-1.5 opacity-80">
                  <span>每晚每人 (VND 越盾)</span>
                  <span>{bookings.hotel.cost.toLocaleString()} VND</span>
                </div>
                <div className="flex justify-between opacity-80">
                  <span>3 晚每人代價 (VND)</span>
                  <span>{(bookings.hotel.cost * 3).toLocaleString()} VND</span>
                </div>
                <div className="flex justify-between items-end border-t border-[#E0E5D5] pt-1.5 text-xs">
                  <span className="text-[#5C6E42] font-black">折合每人 3 晚合計新台幣</span>
                  <span className="text-sm font-black text-[#A06E66] font-mono">
                    ~ TWD ${Math.round((bookings.hotel.cost * 3) * 0.0013).toLocaleString()} 元
                  </span>
                </div>
              </div>
            </div>
          </div>

          {isUnlocked && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-[#E2B65C]/15 p-4 rounded-3xl border border-[#E2B65C]/35 space-y-3"
            >
              <h5 className="text-xs font-black text-[#8A6F3E]">✏️ 覆寫別墅住宿數據</h5>
              
              <div className="space-y-2">
                <input
                  type="text"
                  value={tempHotel.name}
                  onChange={(e) => setTempHotel({ ...tempHotel, name: e.target.value })}
                  placeholder="酒店別稱"
                  className="w-full bg-white p-2.5 rounded-xl text-xs font-bold border border-[#E0E5D5]"
                />
                
                <input
                  type="text"
                  value={tempHotel.address}
                  onChange={(e) => setTempHotel({ ...tempHotel, address: e.target.value })}
                  placeholder="飯店地址"
                  className="w-full bg-white p-2.5 rounded-xl text-xs font-bold border border-[#E0E5D5]"
                />

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={tempHotel.checkIn}
                    onChange={(e) => setTempHotel({ ...tempHotel, checkIn: e.target.value })}
                    placeholder="入住日期(例如: 10/02)"
                    className="bg-white p-2.5 rounded-xl text-xs font-bold border border-[#E0E5D5]"
                  />
                  <input
                    type="text"
                    value={tempHotel.checkOut}
                    onChange={(e) => setTempHotel({ ...tempHotel, checkOut: e.target.value })}
                    placeholder="退房日期"
                    className="bg-white p-2.5 rounded-xl text-xs font-bold border border-[#E0E5D5]"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-gray-500">每人平均每晚費用 (VND)</label>
                  <input
                    type="number"
                    value={tempHotel.cost}
                    onChange={(e) => setTempHotel({ ...tempHotel, cost: Number(e.target.value) || 0 })}
                    className="w-full bg-white p-2.5 rounded-xl text-xs font-bold border border-[#E0E5D5]"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-gray-500">住宿封面自訂照片 (Cover Photo)</label>
                  <label className="bg-white border border-dashed border-[#E2B65C]/50 rounded-xl p-2.5 flex flex-col items-center justify-center cursor-pointer text-[#8D7B68]/60 text-[10px] font-bold hover:border-[#98A67E] transition-colors mt-1">
                    <Camera className="w-4.5 h-4.5 mb-0.5 text-[#98A67E]" />
                    <span>點擊上傳更換住宿封面照</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleHotelPhotoUpload}
                      className="hidden"
                    />
                  </label>
                  {tempHotel.photo && (
                    <div className="mt-1.5 flex items-center justify-between bg-emerald-50/50 p-1.5 rounded-md text-[9px] text-[#5C6E42] font-black">
                      <span>✓ 專屬住宿封面照已就緒</span>
                    </div>
                  )}
                </div>
              </div>

              <button
                onClick={handleSaveHotel}
                className="w-full bg-[#E2B65C] text-white py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer"
              >
                確記住宿修改 💾
              </button>
            </motion.div>
          )}
        </div>
      )}

      {/* --- SEGMENT 3: 租車 (Car Rental & Transit Booking) --- */}
      {activeSegment === 'car' && (
        <div className="space-y-4">
          <div className="bg-white rounded-3xl p-5 shadow-[3px_3px_0px_#B2C29E] border border-[#E0E5D5] space-y-4">
            <div className="flex justify-between items-start">
              <div className="bg-[#E99497]/15 p-2.5 rounded-2xl text-[#E99497]">
                <Car className="w-5 h-5 animate-pulse" />
              </div>
              <div className="text-right">
                <span className="text-[10px] bg-[#E99497] text-white px-2 py-0.5 rounded-full font-bold select-none">
                  包車接送尚未定案 ⚠️
                </span>
                <p className="text-xs font-black text-[#8D7B68] mt-1.5">{bookings.rental.company || '西貢小隊特快車行'}</p>
              </div>
            </div>

            <div>
              <h4 className="font-extrabold text-sm text-[#5C6E42] leading-snug">
                {bookings.rental.carType || '西貢保姆車 16座往返接駁'}
              </h4>
              <p className="text-[10px] opacity-75 mt-1 leading-relaxed">
                全隊決定配置 16 人座尊爵包車（確保大家可以寬敞地塞入所有伴手禮和巨無霸行李箱）。我們正在與越南當地特約進行 4 天 3 夜的全套遊程接駁報價比價中。
              </p>
            </div>

            <div className="border-t border-[#F4EFE6] pt-3.5 space-y-2 text-xs">
              <div className="flex justify-between text-[11px] opacity-80">
                <div>
                  <p className="font-bold text-[9px] text-gray-400">🔑 預定取車/會合</p>
                  <p className="font-black mt-0.5 text-[#8D7B68]">{bookings.rental.pickUpTime || '10/02 新山二機場大門'}</p>
                  <p className="text-[10px] mt-0.5">{bookings.rental.pickUpLoc || '新山一機場入境大門'}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-[9px] text-gray-400">🏁 還車/送返地點</p>
                  <p className="font-black mt-0.5 text-[#8D7B68]">{bookings.rental.dropOffTime || '10/05 新山二機場出境大門'}</p>
                  <p className="text-[10px] mt-0.5">{bookings.rental.dropOffLoc || '新山一機場出境大門'}</p>
                </div>
              </div>

              <div className="h-px bg-gray-150 my-1" />

              <div className="flex justify-between items-center text-xs pt-1">
                <span className="font-bold text-[#8D7B68]">預估每人分攤車費</span>
                <span className="font-mono font-black text-[#A06E66] text-sm">
                  ~ {bookings.rental.cost.toLocaleString()} VND (約合 TWD ${Math.round(bookings.rental.cost * 0.0013)} 元)
                </span>
              </div>
            </div>
          </div>

          {isUnlocked && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-[#E2B65C]/15 p-4 rounded-3xl border border-[#E2B65C]/35 space-y-3"
            >
              <h5 className="text-xs font-black text-[#8A6F3E]">✏️ 修改車輛租賃與價格</h5>
              <div className="space-y-2">
                <input
                  type="text"
                  value={tempRental.carType}
                  onChange={(e) => setTempRental({ ...tempRental, carType: e.target.value })}
                  placeholder="租車/包車別名"
                  className="w-full bg-white p-2.5 rounded-xl text-xs font-bold border border-[#E0E5D5]"
                />
                <input
                  type="text"
                  value={tempRental.company}
                  onChange={(e) => setTempRental({ ...tempRental, company: e.target.value })}
                  placeholder="包車業者代碼"
                  className="w-full bg-white p-2.5 rounded-xl text-xs font-bold border border-[#E0E5D5]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={tempRental.pickUpTime}
                    onChange={(e) => setTempRental({ ...tempRental, pickUpTime: e.target.value })}
                    placeholder="取車時間"
                    className="bg-white p-2.5 rounded-xl text-xs font-bold border border-[#E0E5D5]"
                  />
                  <input
                    type="text"
                    value={tempRental.dropOffTime}
                    onChange={(e) => setTempRental({ ...tempRental, dropOffTime: e.target.value })}
                    placeholder="還車時間"
                    className="bg-white p-2.5 rounded-xl text-xs font-bold border border-[#E0E5D5]"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-gray-500">預估分攤租金成本 (VND/人)</label>
                  <input
                    type="number"
                    value={tempRental.cost}
                    onChange={(e) => setTempRental({ ...tempRental, cost: Number(e.target.value) || 0 })}
                    className="w-full bg-white p-2.5 rounded-xl text-xs font-bold border border-[#E0E5D5]"
                  />
                </div>
              </div>
              <button
                onClick={handleSaveRental}
                className="w-full bg-[#E2B65C] text-white py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer"
              >
                儲存車輛接送變更 💾
              </button>
            </motion.div>
          )}
        </div>
      )}

      {/* --- SEGMENT 4: 憑證庫 (Travel Attraction Vouchers / Tickets) --- */}
      {activeSegment === 'tickets' && (
        <div className="space-y-4">
          <div className="space-y-3">
            <h4 className="text-xs font-black text-[#5C6E42] flex justify-between items-center px-1">
              <span>🎟️ 已存入的電子憑證 / 門票 / QR碼：</span>
              <span className="text-[10px] bg-[#98A67E]/10 text-[#5C6E42] font-black px-2 py-0.5 rounded-full border border-[#98A67E]/20">
                共 {bookings.tickets.length} 個
              </span>
            </h4>

            {bookings.tickets.map((ticket) => (
              <div 
                key={ticket.id} 
                className="bg-white rounded-2xl p-3.5 border border-[#E0E5D5] shadow-[2px_2px_0px_#B2C29E] flex justify-between items-center gap-3"
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  {ticket.photoUrl ? (
                    <div className="w-11 h-11 rounded-xl overflow-hidden border border-[#E0E5D5] flex-shrink-0 relative group-hover:scale-105 transition-transform">
                      <img src={ticket.photoUrl} alt="ticket" className="w-full h-full object-cover" />
                    </div>
                  ) : (
                    <div className="w-11 h-11 bg-[#FDFBF7] rounded-xl flex items-center justify-center text-gray-400 border border-[#E0E5D5] flex-shrink-0">
                      <FileText className="w-5 h-5 text-[#98A67E]" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <h5 className="font-extrabold text-xs text-[#8D7B68] leading-tight truncate">{ticket.title}</h5>
                    <p className="text-[10px] opacity-70 mt-0.5 font-bold">
                      費用：{ticket.cost.toLocaleString()} VND {ticket.notes ? `• ${ticket.notes}` : ''}
                    </p>
                  </div>
                </div>

                {isUnlocked ? (
                  <button
                    onClick={() => handleDeleteTicket(ticket.id)}
                    className="p-1 px-2 text-red-500 bg-red-50 hover:bg-red-100 rounded-xl cursor-not-allowed cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                ) : (
                  <span className="text-[9px] bg-emerald-50 text-emerald-600 border border-emerald-100 px-2.5 py-0.5 rounded-full font-bold select-none flex items-center gap-0.5 flex-shrink-0">
                    <CheckCircle2 className="w-3 h-3" /> 已入庫
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* Add a new Voucher Form */}
          <div className="bg-white rounded-3xl p-4 border border-[#E0E5D5] shadow-sm">
            <p className="text-xs font-black text-[#5C6E42] border-b border-dashed border-[#F4EFE6] pb-2 mb-3">
              ➕ 上載巴拿山、湄公河登船或門卡憑證
            </p>
            <form onSubmit={handleAddTicket} className="space-y-3">
              <input
                type="text"
                required
                placeholder="例如：第一郡 Miu Miu 按摩預約憑證 💆"
                value={newTicketTitle}
                onChange={(e) => setNewTicketTitle(e.target.value)}
                className="w-full bg-[#FDFBF7] border border-[#E0E5D5] p-2.5 rounded-xl text-xs font-bold"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="分攤單價 (VND)"
                  value={newTicketCost}
                  onChange={(e) => setNewTicketCost(e.target.value)}
                  className="bg-[#FDFBF7] border border-[#E0E5D5] p-2.5 rounded-xl text-xs font-bold font-mono"
                />
                <input
                  type="text"
                  placeholder="使用備記 (如: 持PDF掃碼)"
                  value={newTicketNotes}
                  onChange={(e) => setNewTicketNotes(e.target.value)}
                  className="bg-[#FDFBF7] border border-[#E0E5D5] p-2.5 rounded-xl text-xs font-bold"
                />
              </div>
              <div>
                <label className="bg-[#FDFBF7] border border-dashed border-[#E0E5D5] rounded-xl p-3 flex flex-col items-center justify-center cursor-pointer text-[#8D7B68]/60 text-[10px] font-bold hover:border-[#98A67E] transition-colors">
                  <Camera className="w-4 h-4 mb-0.5 text-[#98A67E]" />
                  <span>點選上載憑證 / 條碼圖片</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleTicketPhotoUpload}
                    className="hidden"
                  />
                </label>
                {newTicketPhoto && (
                  <div className="mt-2 text-right">
                    <span className="text-[8px] bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-md font-bold">✓ 圖片已抓取</span>
                  </div>
                )}
              </div>
              <button
                type="submit"
                className="w-full bg-[#98A67E] text-white py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer shadow-sm shadow-[#6B7A54]"
              >
                存入憑證庫 💾
              </button>
            </form>
          </div>
        </div>
      )}

      {/* --- PASSWORD PAD MODAL (Anti-mistake lock) --- */}
      <AnimatePresence>
        {showPinPad && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-scaleIn">
            <div className="bg-white rounded-[2.5rem] w-full max-w-[280px] p-6 border-2 border-[#E0E5D5] shadow-lg text-center relative space-y-4">
              <button
                onClick={() => { setShowPinPad(false); setPinInput(''); }}
                className="absolute top-4 right-4 text-gray-400"
              >
                <X className="w-4 h-4" />
              </button>
              
              <div>
                <h4 className="font-extrabold text-sm text-[#5C6E42]">輸入小隊長安全密碼</h4>
                <p className="text-[10px] opacity-65 mt-0.5">預設解鎖密碼為 168 (共3碼)</p>
              </div>

              {/* Pin dots */}
              <div className="flex justify-center gap-3 py-1">
                {[0, 1, 2].map((idx) => {
                  const hasVal = pinInput.length > idx;
                  return (
                    <div 
                      key={idx} 
                      className={`w-4.5 h-4.5 rounded-full border-2 ${
                        hasVal ? 'bg-[#98A67E] border-[#6B7A54] scale-105' : 'bg-[#FDFBF7] border-[#E0E5D5]'
                      }`}
                    />
                  );
                })}
              </div>

              {pinError && (
                <p className="text-[10px] text-red-500 font-bold tracking-tight">⛔ 密碼錯誤！請再次輸入。</p>
              )}

              {/* Numerical keypad */}
              <div className="grid grid-cols-3 gap-2 py-2">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'].map((btn) => {
                  return (
                    <button
                      key={btn}
                      type="button"
                      onClick={() => {
                        if (btn === 'C') {
                          setPinInput('');
                          setPinError(false);
                        } else if (btn === '⌫') {
                          setPinInput(prev => prev.slice(0, -1));
                          setPinError(false);
                        } else {
                          handlePinNumClick(btn);
                        }
                      }}
                      className="bg-[#F7F4EB] text-xs font-black p-3.5 rounded-xl hover:bg-[#E2B65C]/15 active:scale-95 transition-all text-[#8D7B68] font-mono cursor-pointer border border-[#E0E5D5]/40"
                    >
                      {btn}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
