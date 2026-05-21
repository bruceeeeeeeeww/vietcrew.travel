export interface Member {
  id: string;
  name: string;
  avatar: string;
}

export type ScheduleType = 'spot' | 'food' | 'transport' | 'hotel';

export interface ScheduleItem {
  id: string;
  dayNum: number; // 0, 1, 2...
  time: string;   // e.g. "09:00"
  endTime?: string; // e.g. "11:30"
  title: string;
  type: ScheduleType;
  location: string;
  mapLink?: string;
  notes?: string;
  photo?: string;
}

export interface DayInfo {
  dayNum: number;
  dateStr: string;   // e.g. "10/20"
  dayName: string;   // e.g. "Day 1"
  temp: number;
  condition: string;
  icon: string;      // emoji e.g. "☀️", "🌧️"
}

export interface FlightBooking {
  flightNumber: string;
  gate: string;
  seat: string;
  depAirport: string;
  arrAirport: string;
  depCity: string;
  arrCity: string;
  depDate: string;
  seatType: string; // e.g. "24K (Window)"
  baggage?: string; // e.g. "23"
}

export interface HotelBooking {
  name: string;
  checkIn: string;
  checkOut: string;
  address: string;
  cost: number;
  photo: string;
}

export interface RentalBooking {
  carType: string;
  company: string;
  pickUpTime: string;
  pickUpLoc: string;
  dropOffTime: string;
  dropOffLoc: string;
  cost: number;
}

export interface TicketBooking {
  id: string;
  title: string;
  cost: number;
  notes?: string;
  photoUrl?: string;
}

export interface BookingsData {
  flight: FlightBooking;
  hotel: HotelBooking;
  rental: RentalBooking;
  tickets: TicketBooking[];
  pinCode: string; // default e.g. "007"
  memberFlights?: { [memberId: string]: FlightBooking };
}

export interface ExpenseItem {
  id: string;
  amount: number;      // original amount
  currency: 'TWD' | 'VND' | 'USD';
  description: string;
  category: string;    // Food, Ticket, Traffic, Shopping...
  payerId: string;     // Member ID
  splitWithIds: string[]; // Member IDs, or empty/full
  date: string;        // YYYY-MM-DD
  equivalentTWD: number; // converted
}

export interface JournalPost {
  id: string;
  date: string;
  authorId: string;
  text: string;
  images: string[];    // base64 strings or image urls
  likes: number;
}

export type ListType = 'todo' | 'wishlist' | 'luggage' | 'shopping';

export interface PlanningItem {
  id: string;
  text: string;
  type: ListType;
  assigneeId: string; // memberId or "all"
  completed: boolean;
  photoUrl?: string;
}
