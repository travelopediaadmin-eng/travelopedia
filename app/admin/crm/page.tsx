'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { 
  Users, 
  Search, 
  Filter, 
  Plus, 
  Calendar, 
  Phone, 
  Mail, 
  DollarSign, 
  CheckCircle, 
  Clock, 
  ArrowRight, 
  Send, 
  MessageSquare, 
  UserCheck, 
  Plane, 
  Utensils, 
  ChevronRight, 
  ChevronLeft,
  X, 
  Edit3, 
  ShieldCheck, 
  MapPin, 
  Briefcase,
  AlertCircle,
  ExternalLink,
  Kanban,
  List,
  Sparkles,
  Trash2,
  RefreshCw,
  Save,
  Printer,
  Check,
  RotateCcw,
  Zap,
  TrendingUp,
  FileText,
  AlertTriangle,
  Building2,
  Wand2,
  Sun,
  Flame,
  CheckSquare,
  Archive,
  History,
  UserX,
  ListTodo,
  Layers,
  FileCheck,
  HelpCircle
} from 'lucide-react';
import { Enquiry, StaffMember, EnquiryStatus, DietaryPreference, PaymentStatus } from '@/types/travel';
import { INITIAL_ENQUIRIES, INITIAL_STAFF } from '@/data/seed-data';

const PIPELINE_COLUMNS: { id: EnquiryStatus; title: string; color: string; border: string; bg: string }[] = [
  { id: 'New', title: 'New Leads', color: 'text-blue-600', border: 'border-blue-400', bg: 'bg-blue-50' },
  { id: 'Contacted', title: 'In Follow-Up', color: 'text-amber-600', border: 'border-amber-400', bg: 'bg-amber-50' },
  { id: 'Proposal Sent', title: 'Proposal Sent', color: 'text-purple-600', border: 'border-purple-400', bg: 'bg-purple-50' },
  { id: 'Confirmed', title: 'Deals Confirmed', color: 'text-emerald-600', border: 'border-emerald-400', bg: 'bg-emerald-50' },
  { id: 'Cancelled', title: 'Lost / Closed', color: 'text-rose-600', border: 'border-rose-400', bg: 'bg-rose-50' }
];

// Sphere OS Inspired: Decision Queue Item Interface
interface DecisionItem {
  id: string;
  leadId?: string;
  customerName: string;
  title: string;
  type: 'Discount Exception' | 'Credit Approval' | 'Hotel Upgrade' | 'Cancellation Waiver';
  amount: number;
  aiRecommendation: string;
  requestedBy: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  createdAt: string;
}

// Sphere OS Inspired: Vendor / DMC Ledger Item
interface VendorItem {
  id: string;
  vendorName: string;
  destination: string;
  serviceType: 'DMC Package' | 'Hotel Contract' | 'Airlines / PNR' | 'Visa Processing' | 'Chauffeur / Cab Fleet';
  bookingRef: string;
  clientName: string;
  agreedCost: number;
  advancePaid: number;
  voucherStatus: 'Issued' | 'Pending Invoice' | 'Confirmed';
  paymentStatus: 'Advance Cleared' | 'Pending Balance' | 'Settled';
  dueDate: string;
}

// Initial Decision Queue Seed Data
const INITIAL_DECISIONS: DecisionItem[] = [
  {
    id: 'dec-1',
    customerName: 'Ketan & Ami Vashi',
    title: '5★ Greece Honeymoon Caldera Upgrade Request',
    type: 'Hotel Upgrade',
    amount: 18000,
    aiRecommendation: 'Recommend Approve: High-value client (Deal: ₹2.2L). Upgrade retains deal margin at 19%.',
    requestedBy: 'Ronak Shah (Senior Architect)',
    status: 'Pending',
    createdAt: 'Today, 09:30 AM'
  },
  {
    id: 'dec-2',
    customerName: 'Dr. Sanjay Patel',
    title: 'Kashmir Family 8-Pax ₹15,000 Group Discount',
    type: 'Discount Exception',
    amount: 15000,
    aiRecommendation: 'Recommend Approve with 50% advance: High repeat probability from Surat Doctors Club.',
    requestedBy: 'Priya Choksi (Domestic Lead)',
    status: 'Pending',
    createdAt: 'Yesterday'
  }
];

// Initial Vendor / DMC Ledger Seed Data
const INITIAL_VENDORS: VendorItem[] = [
  {
    id: 'ven-1',
    vendorName: 'Arabian Nights DMC (Dubai)',
    destination: 'Dubai, UAE',
    serviceType: 'DMC Package',
    bookingRef: 'DMC-DXB-9812',
    clientName: 'Dhaval Kothari',
    agreedCost: 145000,
    advancePaid: 45000,
    voucherStatus: 'Issued',
    paymentStatus: 'Pending Balance',
    dueDate: '2026-12-05'
  },
  {
    id: 'ven-2',
    vendorName: 'Himalayan Luxury Fleet (Srinagar)',
    destination: 'Kashmir',
    serviceType: 'Chauffeur / Cab Fleet',
    bookingRef: 'FLT-KSH-4410',
    clientName: 'Sanjay Patel',
    agreedCost: 38000,
    advancePaid: 38000,
    voucherStatus: 'Confirmed',
    paymentStatus: 'Settled',
    dueDate: '2026-12-22'
  },
  {
    id: 'ven-3',
    vendorName: 'VFS Global Partner Desk',
    destination: 'Schengen / Europe',
    serviceType: 'Visa Processing',
    bookingRef: 'VISA-EUR-771',
    clientName: 'Ketan Vashi',
    agreedCost: 18500,
    advancePaid: 18500,
    voucherStatus: 'Issued',
    paymentStatus: 'Settled',
    dueDate: '2026-11-20'
  }
];

// Sphere OS Inspired: Upcoming Peak Vacations for Surat Clients
const PEAK_SEASONS = [
  {
    name: 'Christmas & New Year Luxury Getaways',
    dates: '24 Dec 2026 – 02 Jan 2027',
    daysRemaining: 25,
    suggestedPackages: ['Dubai Gala Cruise & Fireworks', 'Bali Luxury Private Villa', 'Goa Taj Exotica'],
    targetAudience: 'Couples & Diamond Exporters',
    color: 'border-red-400 bg-red-50 text-red-700'
  },
  {
    name: 'Uttarayan & Republic Day Long Weekend',
    dates: '14 Jan 2027 – 18 Jan 2027',
    daysRemaining: 46,
    suggestedPackages: ['Rann of Kutch Tent City', 'Udaipur Heritage Palace', 'Statue of Unity Stay'],
    targetAudience: 'Surat Textile Families',
    color: 'border-amber-400 bg-amber-50 text-amber-700'
  },
  {
    name: 'Summer Europe & Swiss Alps Booking Window',
    dates: 'May 2027 – June 2027',
    daysRemaining: 155,
    suggestedPackages: ['Swiss & Paris Romance Tour', 'Scenic Switzerland Panorama', 'Central Europe Grand'],
    targetAudience: 'HNI Families (Visa takes 45 days)',
    color: 'border-blue-400 bg-blue-50 text-blue-700'
  }
];

// Sphere OS M6: Staff My Day 3-Task Desk
export interface StaffTask {
  id: string;
  staffId: string;
  staffName: string;
  title: string;
  clientName: string;
  destination: string;
  priority: 1 | 2 | 3;
  status: 'pending' | 'in_progress' | 'completed';
  dueTime: string;
  sopHint: string;
}

// Sphere OS M12: Absence Mode & Backup Automation
export interface StaffAbsenceRecord {
  staffId: string;
  staffName: string;
  isAbsent: boolean;
  backupStaffId: string;
  backupStaffName: string;
  activeLeadsCount: number;
  reason?: string;
  lastToggled?: string;
}

// Sphere OS M1: Client Travel Brain
export interface ClientProfile {
  id: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  lifetimeSpend: string;
  tripsCompleted: number;
  dietaryPreference: string;
  preferredAirlines: string;
  favoriteHotels: string;
  familyMembers: { name: string; relation: string; passportExpiry: string }[];
  notes: string;
}

// Sphere OS M11: Ask the Archive
export interface ArchiveItem {
  id: string;
  queryTags: string[];
  client: string;
  destination: string;
  year: number;
  hotel: string;
  ratePerNight: string;
  dmcSupplier: string;
  notes: string;
}

// Sphere OS M13: Peripheral Ops Desk
export interface PeripheralItem {
  id: string;
  type: 'visa' | 'pnr' | 'insurance' | 'voucher';
  clientName: string;
  destination: string;
  referenceNo: string;
  status: 'Draft' | 'Processing' | 'Issued' | 'Rejected';
  deadline: string;
  assignedStaff: string;
  notes: string;
}

const INITIAL_MY_DAY_TASKS: StaffTask[] = [
  {
    id: 'task-1',
    staffId: 'staff-1',
    staffName: 'Ronak Shah',
    title: 'Lock Atlantis The Royal Sky Pool Suite rates',
    clientName: 'Dhaval Kothari',
    destination: 'Dubai, UAE',
    priority: 1,
    status: 'in_progress',
    dueTime: '11:30 AM',
    sopHint: 'Quote with Arabian Nights DMC rate contract #DXB-9812 to preserve 18% gross margin.'
  },
  {
    id: 'task-2',
    staffId: 'staff-1',
    staffName: 'Ronak Shah',
    title: 'Send Schengen Visa appointment date confirmation',
    clientName: 'Ketan & Ami Vashi',
    destination: 'Europe Grandeur',
    priority: 2,
    status: 'pending',
    dueTime: '02:00 PM',
    sopHint: 'Include Surat VFS biometrics slot guidance note on WhatsApp.'
  },
  {
    id: 'task-3',
    staffId: 'staff-1',
    staffName: 'Ronak Shah',
    title: 'Finalize private yacht rental voucher for sunset cruise',
    clientName: 'Rajesh Choksi',
    destination: 'Dubai Marina',
    priority: 3,
    status: 'pending',
    dueTime: '05:00 PM',
    sopHint: 'Ensure pure Jain catering note is re-confirmed in writing with captain.'
  },
  {
    id: 'task-4',
    staffId: 'staff-2',
    staffName: 'Priya Choksi',
    title: 'Call Dr. Sanjay Patel for Kashmir houseboat confirmation',
    clientName: 'Dr. Sanjay Patel',
    destination: 'Kashmir Luxury Circuit',
    priority: 1,
    status: 'in_progress',
    dueTime: '12:00 PM',
    sopHint: 'Offer complimentary Shikara photo shoot to close the 8-pax family booking.'
  },
  {
    id: 'task-5',
    staffId: 'staff-2',
    staffName: 'Priya Choksi',
    title: 'Verify Gulmarg Gondola Phase 2 ticket barcodes',
    clientName: 'Bhavin Desai',
    destination: 'Kashmir / Gulmarg',
    priority: 2,
    status: 'completed',
    dueTime: '10:00 AM',
    sopHint: 'Phase 2 slots sell out 14 days ahead; re-check server sync.'
  }
];

const INITIAL_ABSENCE_ROSTER: StaffAbsenceRecord[] = [
  {
    staffId: 'staff-1',
    staffName: 'Ronak Shah',
    isAbsent: false,
    backupStaffId: 'staff-2',
    backupStaffName: 'Priya Choksi',
    activeLeadsCount: 4,
    reason: 'On Duty'
  },
  {
    staffId: 'staff-2',
    staffName: 'Priya Choksi',
    isAbsent: false,
    backupStaffId: 'staff-3',
    backupStaffName: 'Anand Mehta',
    activeLeadsCount: 3,
    reason: 'On Duty'
  },
  {
    staffId: 'staff-3',
    staffName: 'Anand Mehta',
    isAbsent: false,
    backupStaffId: 'staff-1',
    backupStaffName: 'Ronak Shah',
    activeLeadsCount: 2,
    reason: 'On Duty'
  },
  {
    staffId: 'staff-4',
    staffName: 'Kavita Patel',
    isAbsent: true,
    backupStaffId: 'staff-2',
    backupStaffName: 'Priya Choksi',
    activeLeadsCount: 0,
    reason: 'Family Event (Diverted 3 leads to Priya Choksi)',
    lastToggled: '2026-11-28 09:00'
  }
];

const INITIAL_CLIENT_PROFILES: ClientProfile[] = [
  {
    id: 'cli-1',
    name: 'Ketan & Ami Vashi',
    phone: '+91 98251 44521',
    email: 'ketan.vashi@suratdiamonds.com',
    city: 'Vesu, Surat',
    lifetimeSpend: '₹14,50,000',
    tripsCompleted: 4,
    dietaryPreference: 'Strict Jain (No root vegetables, before sunset preferred)',
    preferredAirlines: 'Emirates (Business Class)',
    favoriteHotels: 'Four Seasons, Bvlgari, Oberoi',
    familyMembers: [
      { name: 'Ketan Vashi', relation: 'Self', passportExpiry: '2031-08-14' },
      { name: 'Ami Vashi', relation: 'Spouse', passportExpiry: '2030-04-20' },
      { name: 'Aarav Vashi', relation: 'Son (Age 14)', passportExpiry: '2028-11-02' }
    ],
    notes: 'Surat Diamond Bourse exporter. Highly values seamless fast-track airport concierge and private chauffeur.'
  },
  {
    id: 'cli-2',
    name: 'Dr. Sanjay Patel',
    phone: '+91 98980 12345',
    email: 'dr.sanjay@patelcardio.com',
    city: 'Citylight, Surat',
    lifetimeSpend: '₹8,20,000',
    tripsCompleted: 3,
    dietaryPreference: 'Pure Vegetarian (Swaminarayan - No Onion/Garlic)',
    preferredAirlines: 'Singapore Airlines, Vistara',
    favoriteHotels: 'Taj Palaces, St. Regis, Ritz-Carlton',
    familyMembers: [
      { name: 'Dr. Sanjay Patel', relation: 'Self', passportExpiry: '2029-05-12' },
      { name: 'Dr. Rekha Patel', relation: 'Spouse', passportExpiry: '2029-05-12' },
      { name: 'Nisarg Patel', relation: 'Son', passportExpiry: '2032-01-18' }
    ],
    notes: 'Leading Cardiologist in Surat. Prefers luxury mountain view suites and peaceful private wellness retreats.'
  },
  {
    id: 'cli-3',
    name: 'Dhaval Kothari',
    phone: '+91 97129 88341',
    email: 'dhaval@kotharitextiles.in',
    city: 'Ghod Dod Road, Surat',
    lifetimeSpend: '₹11,80,000',
    tripsCompleted: 5,
    dietaryPreference: 'Pure Vegetarian',
    preferredAirlines: 'Etihad Airways, Qatar Airways',
    favoriteHotels: 'Atlantis The Royal, Jumeirah Al Naseem',
    familyMembers: [
      { name: 'Dhaval Kothari', relation: 'Self', passportExpiry: '2030-10-15' },
      { name: 'Pooja Kothari', relation: 'Spouse', passportExpiry: '2030-10-15' }
    ],
    notes: 'Textile industrialist. Frequently travels for luxury weekend anniversaries and shopping festivals.'
  }
];

const INITIAL_ARCHIVE_DATA: ArchiveItem[] = [
  {
    id: 'arch-1',
    queryTags: ['dubai', 'atlantis', 'sky pool', '2025', 'rate'],
    client: 'Dhaval Kothari',
    destination: 'Dubai, UAE',
    year: 2025,
    hotel: 'Atlantis The Royal - Sky Pool Villa',
    ratePerNight: 'AED 4,800 / night (B2B DMC Contract rate)',
    dmcSupplier: 'Arabian Nights DMC (Contact: Tariq Al-Mansoor)',
    notes: 'Includes Imperial Club lounge access and private butler. Rate guaranteed if booked 30 days prior.'
  },
  {
    id: 'arch-2',
    queryTags: ['kashmir', 'srinagar', 'houseboat', 'sukoon', 'jain food'],
    client: 'Dr. Sanjay Patel',
    destination: 'Kashmir / Srinagar',
    year: 2024,
    hotel: 'Sukoon Luxury Houseboat, Dal Lake',
    ratePerNight: '₹22,500 / night (Full Board)',
    dmcSupplier: 'Himalayan Luxury Fleet (Contact: Bilal Ahmed)',
    notes: 'Chef trained in authentic Jain non-onion non-garlic Gujarati menu. Highest client satisfaction score.'
  },
  {
    id: 'arch-3',
    queryTags: ['switzerland', 'paris', 'swiss', 'honeymoon', 'zermatt'],
    client: 'Rajesh & Sonal Choksi',
    destination: 'Switzerland & Paris',
    year: 2025,
    hotel: 'The Omnia, Zermatt (Matterhorn View)',
    ratePerNight: 'CHF 850 / night',
    dmcSupplier: 'Kuoni Tumlare B2B Desk (Contact: Sophie Martin)',
    notes: 'Includes 1st Class Swiss Travel Pass and private Glacier Express Excellence Class upgrade.'
  },
  {
    id: 'arch-4',
    queryTags: ['bali', 'ubud', 'mandapa', 'ritz carlton', 'pool villa'],
    client: 'Bhavin Desai',
    destination: 'Bali, Indonesia',
    year: 2024,
    hotel: 'Mandapa, a Ritz-Carlton Reserve, Ubud',
    ratePerNight: 'USD 920 / night',
    dmcSupplier: 'Asia World Indonesia DMC',
    notes: 'Ayung River private deck dinner included; exceptional private pool villa setting.'
  }
];

const INITIAL_PERIPHERAL_ITEMS: PeripheralItem[] = [
  {
    id: 'ops-1',
    type: 'visa',
    clientName: 'Ketan & Ami Vashi',
    destination: 'Schengen / France & Switzerland',
    referenceNo: 'VFS-BOM-2026-9912',
    status: 'Processing',
    deadline: '2026-12-10',
    assignedStaff: 'Ronak Shah',
    notes: 'Biometrics scheduled at VFS Ahmedabad. All IT returns and bank certificates verified.'
  },
  {
    id: 'ops-2',
    type: 'pnr',
    clientName: 'Dhaval Kothari',
    destination: 'Dubai (EK-501 / EK-502)',
    referenceNo: 'EK-PNR-7WX9K2',
    status: 'Issued',
    deadline: '2026-12-01',
    assignedStaff: 'Priya Choksi',
    notes: 'Emirates Business Class seats 3E & 3F confirmed. Special AVML (Asian Vegetarian) meals mapped.'
  },
  {
    id: 'ops-3',
    type: 'insurance',
    clientName: 'Dr. Sanjay Patel (Family of 4)',
    destination: 'Kashmir Luxury Tour',
    referenceNo: 'TATA-AIG-DOM-44120',
    status: 'Issued',
    deadline: '2026-12-15',
    assignedStaff: 'Anand Mehta',
    notes: 'Includes high-altitude rescue and emergency medical evacuation coverage up to ₹10 Lakhs.'
  },
  {
    id: 'ops-4',
    type: 'voucher',
    clientName: 'Rajesh Choksi',
    destination: 'Dubai Yacht & Desert Camp',
    referenceNo: 'VCH-DXB-MAR-082',
    status: 'Processing',
    deadline: '2026-12-03',
    assignedStaff: 'Ronak Shah',
    notes: 'Private 56ft Majesty Yacht confirmed for 4:00 PM sunset departure from Dubai Marina.'
  }
];

export default function AdminCRMPage() {
  const [activeTab, setActiveTab] = useState<
    'pipeline' | 'my_day' | 'chaser' | 'decisions' | 'vendors' | 'client_brain' | 'absence' | 'archive' | 'peripheral' | 'quick_drafter' | 'seasons'
  >('pipeline');
  const [enquiries, setEnquiries] = useState<Enquiry[]>(INITIAL_ENQUIRIES);
  const [staffList, setStaffList] = useState<StaffMember[]>(INITIAL_STAFF);
  const [selectedStaffFilter, setSelectedStaffFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLead, setSelectedLead] = useState<Enquiry | null>(null);
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [showNewModal, setShowNewModal] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sphere OS M6: Staff My Day Desk State
  const [myDayTasks, setMyDayTasks] = useState<StaffTask[]>(INITIAL_MY_DAY_TASKS);
  const [selectedStaffMyDay, setSelectedStaffMyDay] = useState<string>('staff-1');
  const [sopModalTask, setSopModalTask] = useState<StaffTask | null>(null);

  // Sphere OS M12: Absence & Backup Roster State
  const [absenceRoster, setAbsenceRoster] = useState<StaffAbsenceRecord[]>(INITIAL_ABSENCE_ROSTER);

  // Sphere OS M1: Client Travel Brain State
  const [clientProfiles, setClientProfiles] = useState<ClientProfile[]>(INITIAL_CLIENT_PROFILES);
  const [selectedClientProfile, setSelectedClientProfile] = useState<ClientProfile | null>(null);
  const [showClientModal, setShowClientModal] = useState(false);
  const [clientSearchQuery, setClientSearchQuery] = useState('');
  const [newClientProfile, setNewClientProfile] = useState<Partial<ClientProfile>>({
    name: '',
    phone: '',
    email: '',
    city: 'Surat',
    lifetimeSpend: '₹0',
    tripsCompleted: 0,
    dietaryPreference: 'Strict Jain',
    preferredAirlines: 'Emirates',
    favoriteHotels: '',
    notes: '',
    familyMembers: []
  });

  // Sphere OS M11: Ask the Archive State
  const [archiveQuery, setArchiveQuery] = useState('');
  const [archiveResults, setArchiveResults] = useState<ArchiveItem[]>(INITIAL_ARCHIVE_DATA);
  const [aiArchiveSummary, setAiArchiveSummary] = useState<string | null>(null);

  // Sphere OS M13: Peripheral Ops Desk State
  const [peripheralItems, setPeripheralItems] = useState<PeripheralItem[]>(INITIAL_PERIPHERAL_ITEMS);
  const [opsFilterType, setOpsFilterType] = useState<string>('all');
  const [showOpsModal, setShowOpsModal] = useState(false);
  const [newOpsItem, setNewOpsItem] = useState<Partial<PeripheralItem>>({
    type: 'visa',
    clientName: '',
    destination: '',
    referenceNo: `REF-${Math.floor(10000 + Math.random() * 90000)}`,
    status: 'Draft',
    deadline: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
    assignedStaff: 'Ronak Shah',
    notes: ''
  });

  // Sphere OS: Decision Queue State
  const [decisions, setDecisions] = useState<DecisionItem[]>(INITIAL_DECISIONS);

  // Sphere OS: Vendor Ledger State
  const [vendors, setVendors] = useState<VendorItem[]>(INITIAL_VENDORS);
  const [showVendorModal, setShowVendorModal] = useState(false);
  const [newVendor, setNewVendor] = useState<Partial<VendorItem>>({
    vendorName: '',
    destination: 'Dubai, UAE',
    serviceType: 'DMC Package',
    bookingRef: `DMC-${Math.floor(1000 + Math.random() * 9000)}`,
    clientName: '',
    agreedCost: 50000,
    advancePaid: 0,
    voucherStatus: 'Pending Invoice',
    paymentStatus: 'Pending Balance',
    dueDate: new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0]
  });

  // Sphere OS: AI Quick Lead Drafter State
  const [rawTextNote, setRawTextNote] = useState('');
  const [isParsing, setIsParsing] = useState(false);

  // Edit Lead State inside modal
  const [isEditing, setIsEditing] = useState(false);
  const [editedLead, setEditedLead] = useState<Partial<Enquiry>>({});

  // New Lead Form State
  const [newLead, setNewLead] = useState<Partial<Enquiry>>({
    customerName: '',
    phone: '',
    email: '',
    destination: 'Dubai, UAE',
    travelDate: new Date().toISOString().split('T')[0],
    adults: 2,
    children: 0,
    hotelCategory: '5-Star',
    estimatedBudget: '₹2,00,000',
    dietaryPreference: 'Jain Friendly',
    flightAssistance: true,
    departureCity: 'Surat',
    dealValue: 200000,
    advancePaid: 0,
    paymentStatus: 'Unpaid',
    status: 'New',
    source: 'Quick Inquiry',
    notes: 'Inquiry logged from VIP Road CRM Desk.'
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const saveLocalEnquiries = (list: Enquiry[]) => {
    setEnquiries(list);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('travelopedia_enquiries', JSON.stringify(list));
      } catch (e) {
        console.warn('Storage save failed:', e);
      }
    }
  };

  // Fetch enquiries from API / server, with localStorage fallback
  const fetchLeads = useCallback(async (quiet = false) => {
    if (!quiet) setIsSyncing(true);
    try {
      const res = await fetch('/api/enquiries');
      if (res.ok) {
        const data = await res.json();
        if (data.enquiries && Array.isArray(data.enquiries) && data.enquiries.length > 0) {
          saveLocalEnquiries(data.enquiries);
          if (!quiet) showToast(`Synced ${data.enquiries.length} live leads from server.`);
          setIsSyncing(false);
          return;
        }
      }
    } catch (err) {
      console.warn('Server fetch error, falling back to local store:', err);
    }

    if (typeof window !== 'undefined') {
      const storedEnq = localStorage.getItem('travelopedia_enquiries');
      if (storedEnq) {
        try {
          const parsed = JSON.parse(storedEnq);
          if (parsed && parsed.length > 0) {
            setEnquiries(parsed);
            if (!quiet) showToast(`Loaded ${parsed.length} leads from local storage.`);
            setIsSyncing(false);
            return;
          }
        } catch (e) {}
      }

      // Default fallback
      saveLocalEnquiries(INITIAL_ENQUIRIES);

      // Load staff list
      const storedStaff = localStorage.getItem('travelopedia_staff');
      if (storedStaff) {
        try {
          setStaffList(JSON.parse(storedStaff));
        } catch (e) {
          setStaffList(INITIAL_STAFF);
        }
      } else {
        setStaffList(INITIAL_STAFF);
        localStorage.setItem('travelopedia_staff', JSON.stringify(INITIAL_STAFF));
      }

      // Load decisions & vendors
      const storedDec = localStorage.getItem('travelopedia_decisions');
      if (storedDec) {
        try { setDecisions(JSON.parse(storedDec)); } catch (e) {}
      }
      const storedVen = localStorage.getItem('travelopedia_vendors');
      if (storedVen) {
        try { setVendors(JSON.parse(storedVen)); } catch (e) {}
      }

      // Load Sphere OS M6, M12, M1, M13 data from localStorage
      const storedTasks = localStorage.getItem('travelopedia_my_day_tasks');
      if (storedTasks) {
        try { setMyDayTasks(JSON.parse(storedTasks)); } catch (e) {}
      }
      const storedAbsence = localStorage.getItem('travelopedia_absence_roster');
      if (storedAbsence) {
        try { setAbsenceRoster(JSON.parse(storedAbsence)); } catch (e) {}
      }
      const storedProfiles = localStorage.getItem('travelopedia_client_profiles');
      if (storedProfiles) {
        try { setClientProfiles(JSON.parse(storedProfiles)); } catch (e) {}
      }
      const storedOps = localStorage.getItem('travelopedia_peripheral_items');
      if (storedOps) {
        try { setPeripheralItems(JSON.parse(storedOps)); } catch (e) {}
      }
    }
    setIsSyncing(false);
  }, []);

  useEffect(() => {
    fetchLeads(true);
  }, [fetchLeads]);

  const hasDemoLeads = useMemo(() => {
    return enquiries.some(e => e.id.startsWith('enq-10') || e.customerName === 'Pritesh Shah' || e.customerName === 'Nirav Patel');
  }, [enquiries]);

  // Sphere OS Chaser: Leads needing follow-up
  const followUpLeads = useMemo(() => {
    return enquiries.filter(l => l.status === 'New' || l.status === 'Contacted' || l.status === 'Proposal Sent');
  }, [enquiries]);

  // Filtered Leads
  const filteredEnquiries = useMemo(() => {
    return enquiries.filter((lead) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = 
        !q ||
        lead.customerName.toLowerCase().includes(q) ||
        lead.phone.includes(q) ||
        lead.destination.toLowerCase().includes(q) ||
        (lead.assignedStaffName && lead.assignedStaffName.toLowerCase().includes(q)) ||
        (lead.notes && lead.notes.toLowerCase().includes(q));

      const matchesStaff = selectedStaffFilter === 'all' || lead.assignedStaffId === selectedStaffFilter;

      return matchesSearch && matchesStaff;
    });
  }, [enquiries, searchQuery, selectedStaffFilter]);

  // Metrics
  const metrics = useMemo(() => {
    const totalLeads = enquiries.length;
    const confirmedLeads = enquiries.filter(l => l.status === 'Confirmed');
    const totalPipelineValue = enquiries.reduce((sum, l) => sum + (l.dealValue || 0), 0);
    const totalAdvanceCollected = enquiries.reduce((sum, l) => sum + (l.advancePaid || 0), 0);
    const conversionRate = totalLeads > 0 ? Math.round((confirmedLeads.length / totalLeads) * 100) : 0;
    const pendingDecisionsCount = decisions.filter(d => d.status === 'Pending').length;
    const followUpsNeededCount = followUpLeads.length;

    return {
      totalLeads,
      confirmedCount: confirmedLeads.length,
      totalPipelineValue,
      totalAdvanceCollected,
      conversionRate,
      pendingDecisionsCount,
      followUpsNeededCount
    };
  }, [enquiries, decisions, followUpLeads]);

  // Move Lead to Another Stage & Sync with API
  const handleMoveStage = async (leadId: string, newStatus: EnquiryStatus) => {
    const updated = enquiries.map((l) => {
      if (l.id === leadId) {
        return { ...l, status: newStatus };
      }
      return l;
    });
    saveLocalEnquiries(updated);

    if (selectedLead && selectedLead.id === leadId) {
      setSelectedLead({ ...selectedLead, status: newStatus });
    }

    try {
      await fetch(`/api/enquiries/${leadId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      showToast(`Status updated to "${newStatus}"`);
    } catch (err) {
      console.warn('API sync warning:', err);
    }
  };

  // Assign to Staff
  const handleAssignStaff = async (leadId: string, staffId: string) => {
    const staff = staffList.find(s => s.id === staffId);
    const updated = enquiries.map((l) => {
      if (l.id === leadId) {
        return {
          ...l,
          assignedStaffId: staff ? staff.id : undefined,
          assignedStaffName: staff ? staff.name : undefined
        };
      }
      return l;
    });
    saveLocalEnquiries(updated);

    if (selectedLead && selectedLead.id === leadId) {
      setSelectedLead({
        ...selectedLead,
        assignedStaffId: staff ? staff.id : undefined,
        assignedStaffName: staff ? staff.name : undefined
      });
    }

    try {
      await fetch(`/api/enquiries/${leadId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assignedStaffId: staff ? staff.id : '',
          assignedStaffName: staff ? staff.name : ''
        })
      });
      showToast(`Lead assigned to ${staff ? staff.name : 'Unassigned'}`);
    } catch (err) {
      console.warn('API sync warning:', err);
    }
  };

  // Update Deal Details
  const handleUpdateDeal = async (leadId: string, dealValue: number, advancePaid: number, paymentStatus: PaymentStatus) => {
    const updated = enquiries.map((l) => {
      if (l.id === leadId) {
        return {
          ...l,
          dealValue,
          advancePaid,
          paymentStatus
        };
      }
      return l;
    });
    saveLocalEnquiries(updated);

    if (selectedLead && selectedLead.id === leadId) {
      setSelectedLead({
        ...selectedLead,
        dealValue,
        advancePaid,
        paymentStatus
      });
    }

    try {
      await fetch(`/api/enquiries/${leadId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dealValue, advancePaid, paymentStatus })
      });
    } catch (err) {
      console.warn('API sync warning:', err);
    }
  };

  // Save full edits for selected lead
  const handleSaveLeadEdits = async () => {
    if (!selectedLead) return;

    const merged: Enquiry = {
      ...selectedLead,
      ...editedLead,
      dealValue: Number(editedLead.dealValue ?? selectedLead.dealValue) || 0,
      advancePaid: Number(editedLead.advancePaid ?? selectedLead.advancePaid) || 0,
      adults: Number(editedLead.adults ?? selectedLead.adults) || 2,
      children: Number(editedLead.children ?? selectedLead.children) || 0,
    };

    const updatedList = enquiries.map(l => l.id === selectedLead.id ? merged : l);
    saveLocalEnquiries(updatedList);
    setSelectedLead(merged);
    setIsEditing(false);

    try {
      await fetch(`/api/enquiries/${selectedLead.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(merged)
      });
      showToast('Lead details saved and synced successfully!');
    } catch (err) {
      showToast('Saved locally (server sync will complete when online).');
    }
  };

  // Delete Lead
  const handleDeleteLead = async (leadId: string) => {
    if (!confirm('Are you sure you want to permanently delete this lead?')) return;

    const updated = enquiries.filter(l => l.id !== leadId);
    saveLocalEnquiries(updated);

    if (selectedLead && selectedLead.id === leadId) {
      setSelectedLead(null);
      setIsEditing(false);
    }

    try {
      await fetch(`/api/enquiries/${leadId}`, { method: 'DELETE' });
      showToast('Lead removed from CRM.');
    } catch (err) {
      showToast('Lead removed locally.');
    }
  };

  // Clear all demo data
  const handleClearDemoData = async () => {
    if (!confirm('Do you want to clear all demo / sample leads? This will leave your CRM clean for real inquiries only.')) {
      return;
    }

    const realLeads = enquiries.filter(e => !e.id.startsWith('enq-10') && e.customerName !== 'Pritesh Shah' && e.customerName !== 'Nirav Patel');
    saveLocalEnquiries(realLeads);
    if (selectedLead) setSelectedLead(null);

    try {
      await fetch('/api/enquiries?action=clear-all', { method: 'DELETE' });
    } catch (err) {}

    showToast('Demo data cleared! CRM is now ready for live real customer leads.');
  };

  // Load sample data if empty
  const handleLoadSampleData = async () => {
    try {
      const res = await fetch('/api/enquiries?action=seed', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        if (data.enquiries && Array.isArray(data.enquiries)) {
          saveLocalEnquiries(data.enquiries);
          showToast('Live luxury client leads seeded and saved to server.');
          return;
        }
      }
    } catch (e) {}
    saveLocalEnquiries(INITIAL_ENQUIRIES);
    showToast('Sample demo leads re-loaded for pipeline testing.');
  };

  // Create New Lead
  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLead.customerName || !newLead.phone) {
      alert('Please provide customer name and phone number.');
      return;
    }

    const assigned = staffList.find(s => s.id === newLead.assignedStaffId);

    const created: Enquiry = {
      id: `enq-${Date.now()}`,
      createdAt: new Date().toISOString(),
      customerName: newLead.customerName || '',
      phone: newLead.phone || '',
      email: newLead.email || 'concierge@thetravelopedia.com',
      destination: newLead.destination || 'Dubai, UAE',
      travelDate: newLead.travelDate || new Date().toISOString().split('T')[0],
      adults: Number(newLead.adults) || 2,
      children: Number(newLead.children) || 0,
      hotelCategory: newLead.hotelCategory || '5-Star',
      estimatedBudget: newLead.dealValue ? `₹${Number(newLead.dealValue).toLocaleString('en-IN')}` : '₹2,00,000',
      dietaryPreference: (newLead.dietaryPreference as DietaryPreference) || 'Jain Friendly',
      flightAssistance: newLead.flightAssistance ?? true,
      departureCity: newLead.departureCity || 'Surat',
      dealValue: Number(newLead.dealValue) || 200000,
      advancePaid: Number(newLead.advancePaid) || 0,
      paymentStatus: (newLead.paymentStatus as PaymentStatus) || 'Unpaid',
      status: (newLead.status as EnquiryStatus) || 'New',
      source: 'Quick Inquiry',
      assignedStaffId: assigned ? assigned.id : undefined,
      assignedStaffName: assigned ? assigned.name : undefined,
      notes: newLead.notes || 'Inquiry logged from CRM Desk.'
    };

    saveLocalEnquiries([created, ...enquiries]);
    setShowNewModal(false);

    try {
      await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(created)
      });
      showToast(`New lead for ${created.customerName} added to live pipeline!`);
    } catch (err) {
      showToast(`Lead added locally!`);
    }
  };

  // Sphere OS Inspired: AI Quick Lead Drafter (Parses raw WhatsApp voice transcript or text)
  const handleParseRawNote = () => {
    if (!rawTextNote.trim()) {
      alert('Please paste a WhatsApp message or note text to parse.');
      return;
    }

    setIsParsing(true);
    setTimeout(() => {
      const text = rawTextNote.toLowerCase();

      // Simple heuristics extraction
      let extractedName = 'WhatsApp Client';
      const nameMatch = rawTextNote.match(/([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\s*(?:bhai|ben|ji|called|needs|wants)/i);
      if (nameMatch) extractedName = nameMatch[1];

      let extractedPhone = '+91 98250 12345';
      const phoneMatch = rawTextNote.match(/(?:\+91|0)?[6-9]\d{9}/);
      if (phoneMatch) extractedPhone = phoneMatch[0];

      let extractedDest = 'Dubai, UAE';
      if (text.includes('bali')) extractedDest = 'Bali, Indonesia';
      else if (text.includes('kashmir')) extractedDest = 'Kashmir, India';
      else if (text.includes('swiss') || text.includes('europe') || text.includes('paris')) extractedDest = 'Swiss Alps & Paris';
      else if (text.includes('vietnam')) extractedDest = 'Vietnam Heritage';
      else if (text.includes('singapore') || text.includes('malaysia')) extractedDest = 'Singapore & Malaysia';

      let extractedPax = 2;
      const paxMatch = rawTextNote.match(/(\d+)\s*(?:pax|adults|persons|people|travelers)/i);
      if (paxMatch) extractedPax = Number(paxMatch[1]);

      let extractedBudget = 200000;
      const budgetMatch = rawTextNote.match(/(\d+(?:\.\d+)?)\s*(?:lakh|lakhs|l|k)/i);
      if (budgetMatch) {
        const val = parseFloat(budgetMatch[1]);
        extractedBudget = val < 50 ? val * 100000 : val * 1000;
      }

      const isJain = text.includes('jain') || text.includes('swaminarayan') || text.includes('pure veg');

      const draftedLead: Enquiry = {
        id: `enq-${Date.now()}`,
        createdAt: new Date().toISOString(),
        customerName: extractedName,
        phone: extractedPhone,
        email: 'client@thetravelopedia.com',
        destination: extractedDest,
        travelDate: '2026-12-25',
        adults: extractedPax,
        children: 0,
        hotelCategory: '5-Star',
        estimatedBudget: `₹${extractedBudget.toLocaleString('en-IN')}`,
        dietaryPreference: isJain ? 'Jain Friendly' : 'Pure Vegetarian',
        flightAssistance: true,
        departureCity: 'Surat',
        dealValue: extractedBudget,
        advancePaid: 0,
        paymentStatus: 'Unpaid',
        status: 'New',
        source: 'Quick Inquiry',
        notes: `AI Parsed from WhatsApp Note: "${rawTextNote.trim()}"`
      };

      saveLocalEnquiries([draftedLead, ...enquiries]);
      setIsParsing(false);
      setRawTextNote('');
      showToast(`Parsed & created lead for ${draftedLead.customerName} (${draftedLead.destination})!`);
      setActiveTab('pipeline');
    }, 600);
  };

  // Sphere OS Inspired: Decision Action
  const handleDecisionAction = (id: string, action: 'Approved' | 'Rejected') => {
    const updated = decisions.map(d => d.id === id ? { ...d, status: action } : d);
    setDecisions(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem('travelopedia_decisions', JSON.stringify(updated));
    }
    showToast(`Decision marked as ${action}`);
  };

  // WhatsApp Proposal Message Generator
  const generateWhatsAppMessage = (lead: Enquiry) => {
    const staff = lead.assignedStaffName || 'The TraveloPedia Concierge Desk';
    const text = `Namaste ${lead.customerName}! ✈️
Greetings from *The TraveloPedia* (VIP Road, Vesu, Surat).

We have customized your bespoke holiday to *${lead.destination}*:
📅 Travel Date: ${lead.travelDate}
👥 Travelers: ${lead.adults} Adults${lead.children ? `, ${lead.children} Kids` : ''}
🏨 Hotel Category: ${lead.hotelCategory} Luxury
🍲 Food Preference: *${lead.dietaryPreference || 'Jain / Pure Veg Friendly'}*
✈️ Departure: ${lead.departureCity || 'Surat / Mumbai'}
💰 Estimated Package: ₹${(lead.dealValue || 0).toLocaleString('en-IN')}

Assigned Specialist: *${staff}*
📍 7, E-Space, VIP Road, Vesu, Surat
📞 Helpline: +91 95129 35701

Shall we share the day-wise itinerary brochure PDF?`;

    return encodeURIComponent(text);
  };

  // Sphere OS Chaser: Nudge message
  const generateChaserWhatsApp = (lead: Enquiry) => {
    const text = `Namaste ${lead.customerName}! ✈️
Following up from *The TraveloPedia* (VIP Road, Surat) regarding your customized holiday to *${lead.destination}*.

We wanted to check if you had a chance to review the day-wise itinerary brochure? Airfare and 5-Star resort inventory for ${lead.travelDate} are currently held at special group rates.

Would you like us to adjust any hotel choices or meal preferences?
📞 Direct Desk: +91 95129 35701`;

    return encodeURIComponent(text);
  };

  // WhatsApp Phone Number Formatter (+91 / Indian standard)
  const formatWhatsAppNumber = (phone: string) => {
    const digits = (phone || '').replace(/[^0-9]/g, '');
    if (digits.length === 10) return `91${digits}`;
    if (digits.length === 12 && digits.startsWith('91')) return digits;
    if (digits.length === 11 && digits.startsWith('0')) return `91${digits.slice(1)}`;
    return digits || '919512935701';
  };

  // Vendor Logger Submission
  const handleCreateVendor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVendor.vendorName || !newVendor.clientName) {
      alert('Please fill vendor name and client name');
      return;
    }
    const created: VendorItem = {
      id: `ven-${Date.now()}`,
      vendorName: newVendor.vendorName || '',
      destination: newVendor.destination || 'Dubai, UAE',
      serviceType: (newVendor.serviceType as any) || 'DMC Package',
      bookingRef: newVendor.bookingRef || `REF-${Math.floor(1000 + Math.random() * 9000)}`,
      clientName: newVendor.clientName || '',
      agreedCost: Number(newVendor.agreedCost) || 0,
      advancePaid: Number(newVendor.advancePaid) || 0,
      voucherStatus: (newVendor.voucherStatus as any) || 'Pending Invoice',
      paymentStatus: Number(newVendor.advancePaid) >= Number(newVendor.agreedCost) ? 'Settled' : (Number(newVendor.advancePaid) > 0 ? 'Advance Cleared' : 'Pending Balance'),
      dueDate: newVendor.dueDate || new Date().toISOString().split('T')[0]
    };
    const updated = [created, ...vendors];
    setVendors(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem('travelopedia_vendors', JSON.stringify(updated));
    }
    setShowVendorModal(false);
    showToast(`Supplier contract logged for ${created.vendorName}`);
  };

  // M6: Task Status Change
  const handleTaskStatusChange = (taskId: string, newStatus: 'pending' | 'in_progress' | 'completed') => {
    setMyDayTasks(prev => {
      const updated = prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t);
      try { localStorage.setItem('travelopedia_my_day_tasks', JSON.stringify(updated)); } catch(e) {}
      return updated;
    });
    showToast(`Task status marked as ${newStatus}`);
  };

  // M12: 1-Tap Absence Toggle
  const handleToggleAbsence = (staffId: string) => {
    setAbsenceRoster(prev => {
      const updated = prev.map(member => {
        if (member.staffId === staffId) {
          const nextAbsent = !member.isAbsent;
          return {
            ...member,
            isAbsent: nextAbsent,
            reason: nextAbsent ? `On Leave (Diverted leads to ${member.backupStaffName})` : 'On Duty',
            lastToggled: new Date().toISOString().replace('T', ' ').substring(0, 16)
          };
        }
        return member;
      });
      try { localStorage.setItem('travelopedia_absence_roster', JSON.stringify(updated)); } catch(e) {}
      return updated;
    });
    const staff = absenceRoster.find(s => s.staffId === staffId);
    if (staff && !staff.isAbsent) {
      showToast(`Absence Mode Activated: Leads diverted to ${staff.backupStaffName}`);
    } else {
      showToast(`Desk Resumed: ${staff?.staffName} back online`);
    }
  };

  // M12: WhatsApp Handover Generator
  const generateAbsenceHandoverWhatsApp = (record: StaffAbsenceRecord) => {
    const text = `*Sphere OS: Desk Absence Handover Briefing* 📋
From: *${record.staffName}* (On Leave)
To Backup Partner: *${record.backupStaffName}*
Date: ${new Date().toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}

Namaste ${record.backupStaffName},
I am currently off-desk. My ${record.activeLeadsCount} active VIP leads have been diverted to your queue.
Please monitor follow-ups and supplier rates today.
System CRM: https://thetravelopedia.com/admin/crm/

Thanks & Regards,
The TraveloPedia Surat Team`;
    return encodeURIComponent(text);
  };

  // M11: Archive Search
  const handleArchiveSearch = (query: string) => {
    setArchiveQuery(query);
    if (!query.trim()) {
      setArchiveResults(INITIAL_ARCHIVE_DATA);
      setAiArchiveSummary(null);
      return;
    }
    const q = query.toLowerCase();
    const filtered = INITIAL_ARCHIVE_DATA.filter(item =>
      item.destination.toLowerCase().includes(q) ||
      item.client.toLowerCase().includes(q) ||
      item.hotel.toLowerCase().includes(q) ||
      item.notes.toLowerCase().includes(q) ||
      item.queryTags.some(t => t.toLowerCase().includes(q))
    );
    setArchiveResults(filtered);
    if (filtered.length > 0) {
      const top = filtered[0];
      setAiArchiveSummary(
        `Archive Intelligence: Found ${filtered.length} matching past contract record(s). For ${top.destination}, past rate was ${top.hotel} at "${top.ratePerNight}" via ${top.dmcSupplier}. Reference notes: "${top.notes}"`
      );
    } else {
      setAiArchiveSummary(`No exact matches in historical archive for "${query}". Try searching "Dubai", "Kashmir", or "Switzerland".`);
    }
  };

  // M1: Save New HNI Client Profile
  const handleSaveClientProfile = () => {
    if (!newClientProfile.name || !newClientProfile.phone) {
      alert('Please enter client name and phone number.');
      return;
    }
    const created: ClientProfile = {
      id: `cli-${Date.now()}`,
      name: newClientProfile.name || '',
      phone: newClientProfile.phone || '',
      email: newClientProfile.email || 'vip@thetravelopedia.com',
      city: newClientProfile.city || 'Vesu, Surat',
      lifetimeSpend: newClientProfile.lifetimeSpend || '₹5,00,000',
      tripsCompleted: Number(newClientProfile.tripsCompleted) || 1,
      dietaryPreference: newClientProfile.dietaryPreference || 'Strict Jain',
      preferredAirlines: newClientProfile.preferredAirlines || 'Emirates',
      favoriteHotels: newClientProfile.favoriteHotels || 'Oberoi, Taj, Four Seasons',
      familyMembers: newClientProfile.familyMembers || [
        { name: newClientProfile.name || '', relation: 'Self', passportExpiry: '2030-01-01' }
      ],
      notes: newClientProfile.notes || 'Surat HNI repeat client profile.'
    };
    const updated = [created, ...clientProfiles];
    setClientProfiles(updated);
    try { localStorage.setItem('travelopedia_client_profiles', JSON.stringify(updated)); } catch(e) {}
    setShowClientModal(false);
    showToast(`Client Travel Brain updated for ${created.name}`);
  };

  // M13: Create Peripheral Ops Item
  const handleCreateOpsItem = () => {
    if (!newOpsItem.clientName || !newOpsItem.destination) {
      alert('Please fill client name and destination.');
      return;
    }
    const created: PeripheralItem = {
      id: `ops-${Date.now()}`,
      type: newOpsItem.type || 'visa',
      clientName: newOpsItem.clientName || '',
      destination: newOpsItem.destination || '',
      referenceNo: newOpsItem.referenceNo || `OPS-${Math.floor(1000 + Math.random() * 9000)}`,
      status: (newOpsItem.status as any) || 'Draft',
      deadline: newOpsItem.deadline || new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
      assignedStaff: newOpsItem.assignedStaff || 'Ronak Shah',
      notes: newOpsItem.notes || ''
    };
    const updated = [created, ...peripheralItems];
    setPeripheralItems(updated);
    try { localStorage.setItem('travelopedia_peripheral_items', JSON.stringify(updated)); } catch(e) {}
    setShowOpsModal(false);
    showToast(`Ops item logged: ${created.referenceNo}`);
  };

  // M13: Update Ops Item Status
  const handleUpdateOpsStatus = (id: string, status: 'Draft' | 'Processing' | 'Issued' | 'Rejected') => {
    const updated = peripheralItems.map(item => item.id === id ? { ...item, status } : item);
    setPeripheralItems(updated);
    try { localStorage.setItem('travelopedia_peripheral_items', JSON.stringify(updated)); } catch(e) {}
    showToast(`Ops item status updated to ${status}`);
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-navy-950 text-white px-4 py-3 rounded-2xl shadow-2xl border border-brand-500/30 flex items-center gap-2.5 text-xs font-semibold animate-in slide-in-from-top-3">
          <CheckCircle className="w-4 h-4 text-brand-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main CRM Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase tracking-wider flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Travel Agency CRM + Sphere OS Architecture
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">
              Surat HQ • VIP Road Desk
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Kanban className="w-6 h-6 text-brand-500" />
            Executive Holiday Sales OS &amp; Pipeline
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Real-time pipeline, AI WhatsApp Chaser, Director Decision Queue, and DMC Vendor Ledger.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Sync Button */}
          <button
            onClick={() => fetchLeads(false)}
            disabled={isSyncing}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all disabled:opacity-60"
            title="Refresh latest inquiries from server"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-brand-600' : ''}`} />
            <span>{isSyncing ? 'Syncing...' : 'Sync'}</span>
          </button>

          {/* Clear Demo Leads / Load Sample */}
          {hasDemoLeads ? (
            <button
              onClick={handleClearDemoData}
              className="flex items-center gap-1.5 px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold transition-all"
              title="Purge fake/sample data so only real inquiries show"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Demo</span>
            </button>
          ) : (
            <button
              onClick={handleLoadSampleData}
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 rounded-xl text-xs font-semibold transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Sample Leads</span>
            </button>
          )}

          <button
            onClick={() => setShowNewModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white rounded-2xl text-xs font-bold shadow-lg shadow-brand-500/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>+ New Lead</span>
          </button>
        </div>
      </div>

      {/* Sphere OS High-Level Module Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-200 text-xs font-bold scrollbar-thin">
        <button
          onClick={() => setActiveTab('pipeline')}
          className={`px-4 py-2.5 rounded-2xl flex items-center gap-2 transition-all whitespace-nowrap ${
            activeTab === 'pipeline'
              ? 'bg-navy-950 text-white shadow-md'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Kanban className="w-4 h-4 text-brand-400" />
          <span>Sales Pipeline</span>
          <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-brand-500/30 text-brand-300">
            {metrics.totalLeads}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('my_day')}
          className={`px-4 py-2.5 rounded-2xl flex items-center gap-2 transition-all whitespace-nowrap ${
            activeTab === 'my_day'
              ? 'bg-navy-950 text-white shadow-md'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <ListTodo className="w-4 h-4 text-amber-400" />
          <span>Staff "My Day" Desk</span>
          <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-amber-500/30 text-amber-700">
            3-Task Max
          </span>
        </button>

        <button
          onClick={() => setActiveTab('chaser')}
          className={`px-4 py-2.5 rounded-2xl flex items-center gap-2 transition-all whitespace-nowrap ${
            activeTab === 'chaser'
              ? 'bg-navy-950 text-white shadow-md'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Zap className="w-4 h-4 text-amber-400" />
          <span>AI Chaser</span>
          <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-amber-500/30 text-amber-700">
            {metrics.followUpsNeededCount}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('decisions')}
          className={`px-4 py-2.5 rounded-2xl flex items-center gap-2 transition-all whitespace-nowrap ${
            activeTab === 'decisions'
              ? 'bg-navy-950 text-white shadow-md'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-purple-400" />
          <span>Director Decisions</span>
          {metrics.pendingDecisionsCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-purple-500 text-white animate-pulse">
              {metrics.pendingDecisionsCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('vendors')}
          className={`px-4 py-2.5 rounded-2xl flex items-center gap-2 transition-all whitespace-nowrap ${
            activeTab === 'vendors'
              ? 'bg-navy-950 text-white shadow-md'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Building2 className="w-4 h-4 text-emerald-400" />
          <span>DMC &amp; Vendor Ledger</span>
        </button>

        <button
          onClick={() => setActiveTab('client_brain')}
          className={`px-4 py-2.5 rounded-2xl flex items-center gap-2 transition-all whitespace-nowrap ${
            activeTab === 'client_brain'
              ? 'bg-navy-950 text-white shadow-md'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <UserCheck className="w-4 h-4 text-blue-400" />
          <span>Client Travel Brain</span>
          <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-blue-500/20 text-blue-700">
            HNI Surat
          </span>
        </button>

        <button
          onClick={() => setActiveTab('absence')}
          className={`px-4 py-2.5 rounded-2xl flex items-center gap-2 transition-all whitespace-nowrap ${
            activeTab === 'absence'
              ? 'bg-navy-950 text-white shadow-md'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <UserX className="w-4 h-4 text-rose-400" />
          <span>Absence &amp; Backup</span>
        </button>

        <button
          onClick={() => setActiveTab('archive')}
          className={`px-4 py-2.5 rounded-2xl flex items-center gap-2 transition-all whitespace-nowrap ${
            activeTab === 'archive'
              ? 'bg-navy-950 text-white shadow-md'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <History className="w-4 h-4 text-cyan-400" />
          <span>Ask Archive</span>
        </button>

        <button
          onClick={() => setActiveTab('peripheral')}
          className={`px-4 py-2.5 rounded-2xl flex items-center gap-2 transition-all whitespace-nowrap ${
            activeTab === 'peripheral'
              ? 'bg-navy-950 text-white shadow-md'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Layers className="w-4 h-4 text-indigo-400" />
          <span>Peripheral Ops Desk</span>
          <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-indigo-500/20 text-indigo-700">
            {peripheralItems.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('quick_drafter')}
          className={`px-4 py-2.5 rounded-2xl flex items-center gap-2 transition-all whitespace-nowrap ${
            activeTab === 'quick_drafter'
              ? 'bg-navy-950 text-white shadow-md'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Wand2 className="w-4 h-4 text-pink-400" />
          <span>Note AI Parser</span>
        </button>

        <button
          onClick={() => setActiveTab('seasons')}
          className={`px-4 py-2.5 rounded-2xl flex items-center gap-2 transition-all whitespace-nowrap ${
            activeTab === 'seasons'
              ? 'bg-navy-950 text-white shadow-md'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Flame className="w-4 h-4 text-rose-500" />
          <span>Peak Seasons</span>
        </button>
      </div>

      {/* TAB 1: SALES PIPELINE BOARD */}
      {activeTab === 'pipeline' && (
        <div className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Active Inquiries</span>
                <Users className="w-4 h-4 text-brand-500" />
              </div>
              <div className="text-2xl font-black text-slate-900">{metrics.totalLeads}</div>
              <span className="text-[11px] font-semibold text-emerald-600">Total in Pipeline</span>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Pipeline Deal Value</span>
                <DollarSign className="w-4 h-4 text-purple-500" />
              </div>
              <div className="text-2xl font-black text-slate-900">
                ₹{(metrics.totalPipelineValue / 100000).toFixed(1)} Lakhs
              </div>
              <span className="text-[11px] text-slate-400 font-medium">Estimated Luxury Bookings</span>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Advance Received</span>
                <CheckCircle className="w-4 h-4 text-emerald-500" />
              </div>
              <div className="text-2xl font-black text-emerald-600">
                ₹{(metrics.totalAdvanceCollected / 100000).toFixed(2)} Lakhs
              </div>
              <span className="text-[11px] text-emerald-600 font-semibold">Cleared into Accounts</span>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Win Conversion</span>
                <Sparkles className="w-4 h-4 text-amber-500" />
              </div>
              <div className="text-2xl font-black text-slate-900">{metrics.conversionRate}%</div>
              <span className="text-[11px] text-slate-400 font-medium">
                {metrics.confirmedCount} Confirmed Deals
              </span>
            </div>
          </div>

          {/* Filter & Search Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search customer, mobile, destination, notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto">
              <div className="flex items-center gap-2">
                <Filter className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-xs font-bold text-slate-600">Specialist:</span>
              </div>
              <select
                value={selectedStaffFilter}
                onChange={(e) => setSelectedStaffFilter(e.target.value)}
                className="py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              >
                <option value="all">All Specialists ({staffList.length})</option>
                {staffList.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.department})
                  </option>
                ))}
              </select>

              <div className="flex items-center bg-slate-100 p-1 rounded-2xl border border-slate-200">
                <button
                  onClick={() => setViewMode('kanban')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    viewMode === 'kanban' ? 'bg-white text-brand-600 shadow-sm' : 'text-slate-500'
                  }`}
                >
                  Board
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    viewMode === 'list' ? 'bg-white text-brand-600 shadow-sm' : 'text-slate-500'
                  }`}
                >
                  Table
                </button>
              </div>
            </div>
          </div>

          {/* Kanban / List Board */}
          {viewMode === 'kanban' ? (
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 items-start">
              {PIPELINE_COLUMNS.map((column) => {
                const columnLeads = filteredEnquiries.filter((l) => l.status === column.id);
                const columnValue = columnLeads.reduce((sum, l) => sum + (l.dealValue || 0), 0);

                return (
                  <div
                    key={column.id}
                    className="bg-slate-50/80 rounded-2xl border border-slate-200 p-3 flex flex-col min-h-[500px]"
                  >
                    <div className={`p-3 rounded-xl ${column.bg} border ${column.border} mb-3 flex items-center justify-between`}>
                      <div>
                        <h3 className={`text-xs font-black uppercase tracking-wider ${column.color}`}>
                          {column.title}
                        </h3>
                        <div className="text-[11px] font-bold text-slate-500">
                          ₹{(columnValue / 1000).toLocaleString('en-IN')}k total
                        </div>
                      </div>
                      <span className={`w-6 h-6 rounded-full font-black text-xs flex items-center justify-center bg-white shadow-sm ${column.color}`}>
                        {columnLeads.length}
                      </span>
                    </div>

                    <div className="space-y-3 flex-1 overflow-y-auto">
                      {columnLeads.length === 0 ? (
                        <div className="h-28 border border-dashed border-slate-300 rounded-xl flex items-center justify-center text-[11px] text-slate-400 font-medium">
                          No leads in this stage
                        </div>
                      ) : (
                        columnLeads.map((lead) => (
                          <div
                            key={lead.id}
                            onClick={() => {
                              setSelectedLead(lead);
                              setEditedLead(lead);
                              setIsEditing(false);
                            }}
                            className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all cursor-pointer group hover:border-brand-300 space-y-2.5"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <span className="text-xs font-bold text-slate-900 group-hover:text-brand-600 transition-colors block">
                                  {lead.customerName}
                                </span>
                                <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1 mt-0.5">
                                  <MapPin className="w-3 h-3 text-brand-500 shrink-0" />
                                  {lead.destination}
                                </span>
                              </div>

                              <span className="text-xs font-black text-slate-900 shrink-0">
                                ₹{(lead.dealValue || 0).toLocaleString('en-IN')}
                              </span>
                            </div>

                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {lead.dietaryPreference && (
                                <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[9px] font-bold rounded-md flex items-center gap-1">
                                  <Utensils className="w-2.5 h-2.5" />
                                  {lead.dietaryPreference}
                                </span>
                              )}
                              {lead.hotelCategory && (
                                <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[9px] font-bold rounded-md">
                                  {lead.hotelCategory}
                                </span>
                              )}
                              {lead.flightAssistance && (
                                <span className="px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 text-[9px] font-bold rounded-md flex items-center gap-1">
                                  <Plane className="w-2.5 h-2.5" />
                                  Flight
                                </span>
                              )}
                            </div>

                            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px]">
                              <div className="flex items-center gap-1.5 text-slate-600 truncate max-w-[130px]">
                                <div className="w-5 h-5 rounded-full bg-brand-100 text-brand-700 font-bold flex items-center justify-center shrink-0 text-[9px]">
                                  {lead.assignedStaffName ? lead.assignedStaffName[0] : 'U'}
                                </div>
                                <span className="font-semibold truncate">
                                  {lead.assignedStaffName || 'Unassigned'}
                                </span>
                              </div>

                              <div className="flex items-center gap-1">
                                {lead.advancePaid && lead.advancePaid > 0 ? (
                                  <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-800 rounded font-bold text-[9px]">
                                    Paid ₹{(lead.advancePaid / 1000)}k
                                  </span>
                                ) : null}
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* Table View */
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                  <tr>
                    <th className="p-3.5">Customer</th>
                    <th className="p-3.5">Destination & Date</th>
                    <th className="p-3.5">Dietary & Hotel</th>
                    <th className="p-3.5">Deal Value</th>
                    <th className="p-3.5">Assigned Specialist</th>
                    <th className="p-3.5">Pipeline Stage</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {filteredEnquiries.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-400">
                        No leads match your filter or search criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredEnquiries.map((lead) => (
                      <tr key={lead.id} className="hover:bg-slate-50 transition-colors">
                        <td className="p-3.5">
                          <div className="font-bold text-slate-900">{lead.customerName}</div>
                          <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                            <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{lead.phone}</span>
                          </div>
                        </td>
                        <td className="p-3.5">
                          <div className="font-bold text-brand-600">{lead.destination}</div>
                          <div className="text-[11px] text-slate-500">{lead.travelDate} ({lead.adults} Ad, {lead.children} Ch)</div>
                        </td>
                        <td className="p-3.5">
                          <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold rounded-md inline-block mb-1">
                            {lead.dietaryPreference || 'Jain Friendly'}
                          </span>
                          <div className="text-[11px] text-slate-500">{lead.hotelCategory}</div>
                        </td>
                        <td className="p-3.5 font-bold text-slate-900">
                          ₹{(lead.dealValue || 0).toLocaleString('en-IN')}
                          {lead.advancePaid ? (
                            <div className="text-[10px] text-emerald-600 font-semibold">Adv: ₹{lead.advancePaid.toLocaleString('en-IN')}</div>
                          ) : null}
                        </td>
                        <td className="p-3.5">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-700 font-bold flex items-center justify-center text-[10px]">
                              {lead.assignedStaffName ? lead.assignedStaffName[0] : 'U'}
                            </div>
                            <span className="font-semibold text-slate-800">{lead.assignedStaffName || 'Unassigned'}</span>
                          </div>
                        </td>
                        <td className="p-3.5">
                          <select
                            value={lead.status}
                            onChange={(e) => handleMoveStage(lead.id, e.target.value as EnquiryStatus)}
                            className="py-1 px-2.5 rounded-lg text-xs font-bold bg-slate-100 border border-slate-300"
                          >
                            <option value="New">📥 New Lead</option>
                            <option value="Contacted">📞 In Follow-Up</option>
                            <option value="Proposal Sent">📝 Proposal Sent</option>
                            <option value="Confirmed">🤝 Confirmed</option>
                            <option value="Cancelled">❌ Lost</option>
                          </select>
                        </td>
                        <td className="p-3.5 text-right space-x-1.5">
                          <button
                            onClick={() => {
                              setSelectedLead(lead);
                              setEditedLead(lead);
                              setIsEditing(false);
                            }}
                            className="px-3 py-1.5 bg-slate-100 hover:bg-brand-50 hover:text-brand-600 rounded-lg text-xs font-bold transition-colors"
                          >
                            Details
                          </button>
                          <button
                            onClick={() => handleDeleteLead(lead.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                            title="Delete lead"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: AI FOLLOW-UP CHASER (M8 & M11) */}
      {activeTab === 'chaser' && (
        <div className="space-y-4">
          <div className="bg-amber-50/70 border border-amber-200 p-5 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-200 text-amber-900 uppercase tracking-wider">
                  Sphere OS Chaser Automation
                </span>
                <span className="text-xs font-bold text-amber-800">Never Let a Lead Go Cold</span>
              </div>
              <h2 className="text-lg font-black text-slate-900">
                Active Leads Requiring Concierge Follow-Up
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Sphere OS Rule: If a proposal is sent or a lead remains uncontacted, send an AI-prepared polite follow-up nudge within 24 hours.
              </p>
            </div>
            <div className="text-right">
              <span className="text-2xl font-black text-amber-700">{followUpLeads.length}</span>
              <span className="text-xs text-slate-500 block font-medium">Pending Follow-Ups</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {followUpLeads.length === 0 ? (
              <div className="col-span-3 bg-white p-12 text-center rounded-3xl border border-slate-200 text-slate-400">
                <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
                <h3 className="font-bold text-slate-800 text-sm">All caught up!</h3>
                <p className="text-xs text-slate-500 mt-1">No pending leads need follow-up right now.</p>
              </div>
            ) : (
              followUpLeads.map((lead) => (
                <div key={lead.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm">{lead.customerName}</h3>
                      <span className="text-xs text-brand-600 font-semibold">{lead.destination}</span>
                    </div>
                    <span className="px-2 py-0.5 bg-amber-100 text-amber-800 text-[10px] font-bold rounded-lg">
                      {lead.status}
                    </span>
                  </div>

                  <div className="text-xs text-slate-500 space-y-1">
                    <div className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      <span>{lead.phone}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>Travel: {lead.travelDate} ({lead.adults} Adults)</span>
                    </div>
                    <div className="flex items-center gap-1.5 font-bold text-slate-800">
                      <DollarSign className="w-3.5 h-3.5 text-slate-400" />
                      <span>Deal: ₹{(lead.dealValue || 0).toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                    <a
                      href={`tel:${lead.phone}`}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1"
                    >
                      <Phone className="w-3 h-3" />
                      <span>Call</span>
                    </a>
                    <a
                      href={`https://wa.me/${formatWhatsAppNumber(lead.phone)}?text=${generateChaserWhatsApp(lead)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-sm shadow-emerald-600/20"
                    >
                      <MessageSquare className="w-3 h-3" />
                      <span>WhatsApp Nudge</span>
                    </a>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: DIRECTOR DECISION QUEUE (M12) */}
      {activeTab === 'decisions' && (
        <div className="space-y-4">
          <div className="bg-purple-50/70 border border-purple-200 p-5 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-purple-200 text-purple-900 uppercase tracking-wider">
                  Sphere OS Module M12: Decision Queue
                </span>
                <span className="text-xs font-bold text-purple-800">Director 10-Minute Daily Desk</span>
              </div>
              <h2 className="text-lg font-black text-slate-900">
                High-Impact Exceptions Requiring Founder / Director Approval
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Special discounts, payment waivers, credit terms, and luxury suite upgrades are filtered here with AI recommendations for 1-tap resolution.
              </p>
            </div>
            <div className="text-right">
              <span className="text-2xl font-black text-purple-700">{metrics.pendingDecisionsCount}</span>
              <span className="text-xs text-slate-500 block font-medium">Pending Approvals</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {decisions.map((dec) => (
              <div key={dec.id} className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded-md">
                      {dec.type}
                    </span>
                    <h3 className="font-bold text-slate-900 text-sm mt-1">{dec.title}</h3>
                    <div className="text-xs text-slate-400 mt-0.5">
                      Client: <span className="font-bold text-slate-700">{dec.customerName}</span> • Requested by: {dec.requestedBy}
                    </div>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    dec.status === 'Approved' ? 'bg-emerald-100 text-emerald-800' :
                    dec.status === 'Rejected' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {dec.status}
                  </span>
                </div>

                <div className="p-3 bg-purple-50/50 border border-purple-100 rounded-xl text-xs space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-purple-900">
                    <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                    <span>AI Recommendation:</span>
                  </div>
                  <p className="text-purple-800 text-[11px] leading-relaxed">
                    {dec.aiRecommendation}
                  </p>
                </div>

                {dec.status === 'Pending' ? (
                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                    <button
                      onClick={() => handleDecisionAction(dec.id, 'Rejected')}
                      className="px-4 py-2 bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-700 rounded-xl text-xs font-bold transition-all"
                    >
                      Reject
                    </button>
                    <button
                      onClick={() => handleDecisionAction(dec.id, 'Approved')}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/20 transition-all"
                    >
                      Approve Request
                    </button>
                  </div>
                ) : (
                  <div className="text-right text-[11px] font-bold text-slate-400 pt-1">
                    Resolved as {dec.status}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: VENDOR & DMC LEDGER (M9) */}
      {activeTab === 'vendors' && (
        <div className="space-y-4">
          <div className="bg-emerald-50/70 border border-emerald-200 p-5 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-200 text-emerald-900 uppercase tracking-wider">
                  Sphere OS Module M9: Vendor Ledger
                </span>
                <span className="text-xs font-bold text-emerald-800">DMC &amp; Supplier Reconciliation</span>
              </div>
              <h2 className="text-lg font-black text-slate-900">
                Supplier Contracts, Vouchers &amp; Margin Reconciliation
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Track promised items vs delivered vs advance paid per DMC and Fleet partner, so month end is a clear statement.
              </p>
            </div>
            <button
              onClick={() => setShowVendorModal(true)}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl text-xs font-bold shadow-md shadow-emerald-600/20"
            >
              + Log Supplier Deal
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                <tr>
                  <th className="p-3.5">Vendor / DMC</th>
                  <th className="p-3.5">Service & Destination</th>
                  <th className="p-3.5">Client & Booking Ref</th>
                  <th className="p-3.5">Agreed Cost</th>
                  <th className="p-3.5">Advance Paid</th>
                  <th className="p-3.5">Voucher Status</th>
                  <th className="p-3.5">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {vendors.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-3.5">
                      <div className="font-bold text-slate-900">{v.vendorName}</div>
                      <div className="text-[11px] text-slate-400">Due: {v.dueDate}</div>
                    </td>
                    <td className="p-3.5">
                      <div className="font-semibold text-slate-800">{v.serviceType}</div>
                      <div className="text-[11px] text-brand-600">{v.destination}</div>
                    </td>
                    <td className="p-3.5">
                      <div className="font-bold text-slate-900">{v.clientName}</div>
                      <div className="text-[11px] text-slate-400">{v.bookingRef}</div>
                    </td>
                    <td className="p-3.5 font-bold text-slate-900">
                      ₹{v.agreedCost.toLocaleString('en-IN')}
                    </td>
                    <td className="p-3.5 text-emerald-600 font-bold">
                      ₹{v.advancePaid.toLocaleString('en-IN')}
                    </td>
                    <td className="p-3.5">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                        v.voucherStatus === 'Issued' || v.voucherStatus === 'Confirmed' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {v.voucherStatus}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                        v.paymentStatus === 'Settled' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {v.paymentStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: AI QUICK LEAD DRAFTER (M2 & M10) */}
      {activeTab === 'quick_drafter' && (
        <div className="max-w-3xl mx-auto space-y-4">
          <div className="bg-gradient-to-r from-pink-50 to-purple-50 border border-pink-200 p-6 rounded-3xl">
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-pink-200 text-pink-900 uppercase tracking-wider">
                Sphere OS: WhatsApp Voice-to-Task &amp; Quick Capture
              </span>
            </div>
            <h2 className="text-lg font-black text-slate-900">
              Paste Raw WhatsApp Message or Voice Note Transcript
            </h2>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              When a client or staff member forwards an inquiry on WhatsApp in Gujarati/Hindi/English, paste it here. The AI parser will automatically extract the Customer Name, Phone, Destination, Pax, Dietary preferences, and Budget.
            </p>

            <div className="mt-4 space-y-3">
              <textarea
                rows={4}
                value={rawTextNote}
                onChange={(e) => setRawTextNote(e.target.value)}
                placeholder="Example: 'Dhaval bhai Shah called from Vesu. Wants Dubai luxury package for 4 adults from 20th Dec. Pure veg Jain food strictly. Budget approx 2.5 Lakhs. Mobile 98251 12345.'"
                className="w-full p-4 bg-white border border-slate-300 rounded-2xl text-xs font-medium focus:ring-2 focus:ring-brand-500/20 focus:outline-none"
              />

              <div className="flex items-center justify-between">
                <span className="text-[11px] text-slate-400">
                  Tip: Supports messy texts, phone numbers, and Hindi/English mixing.
                </span>

                <button
                  onClick={handleParseRawNote}
                  disabled={isParsing || !rawTextNote.trim()}
                  className="px-5 py-2.5 bg-gradient-to-r from-brand-500 to-pink-600 hover:opacity-90 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-brand-500/20 disabled:opacity-50 transition-all"
                >
                  <Wand2 className={`w-3.5 h-3.5 ${isParsing ? 'animate-spin' : ''}`} />
                  <span>{isParsing ? 'Parsing & Creating Lead...' : 'Auto-Generate CRM Lead'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: PEAK VACATION & FESTIVAL SEASONS (M2) */}
      {activeTab === 'seasons' && (
        <div className="space-y-4">
          <div className="bg-rose-50/70 border border-rose-200 p-5 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-rose-200 text-rose-900 uppercase tracking-wider">
                  Sphere OS Module M2: Festival Engine
                </span>
                <span className="text-xs font-bold text-rose-800">4-Week Advance Vacation Planning</span>
              </div>
              <h2 className="text-lg font-black text-slate-900">
                Surat Holiday Rush &amp; Festive Campaign Radar
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Sphere OS Rule: Never plan peak seasons in a rush. Open promotions 4–6 weeks before Uttarayan, Diwali, and Long Weekends to lock hotel group rates.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {PEAK_SEASONS.map((season, idx) => (
              <div key={idx} className={`p-5 rounded-3xl border ${season.color} bg-white shadow-sm space-y-3`}>
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-black text-slate-900 text-sm">{season.name}</h3>
                    <div className="text-xs text-slate-500 mt-0.5">{season.dates}</div>
                  </div>
                  <span className="px-2.5 py-1 bg-rose-100 text-rose-800 rounded-xl text-xs font-black shrink-0">
                    {season.daysRemaining} Days
                  </span>
                </div>

                <div className="text-xs space-y-1.5 pt-2 border-t border-slate-100">
                  <div className="text-slate-400 font-bold text-[10px] uppercase tracking-wider">
                    Recommended Holiday Packages:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {season.suggestedPackages.map((pkg, i) => (
                      <span key={i} className="px-2 py-0.5 bg-slate-100 text-slate-700 font-semibold rounded-md text-[10px]">
                        {pkg}
                      </span>
                    ))}
                  </div>

                  <div className="pt-2 text-[11px] text-slate-500">
                    <span className="font-bold text-slate-700">Target Segment:</span> {season.targetAudience}
                  </div>
                </div>

                <button
                  onClick={() => {
                    showToast(`Campaign brief generated for ${season.name}`);
                  }}
                  className="w-full mt-2 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-all text-center"
                >
                  Create Client Broadcast List
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 7: STAFF MY DAY 3-TASK DESK (SPHERE OS M6) */}
      {activeTab === 'my_day' && (
        <div className="space-y-4">
          <div className="bg-amber-50/70 border border-amber-200 p-5 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-200 text-amber-900 uppercase tracking-wider">
                  Sphere OS Module M6: Daily Staff Focus
                </span>
                <span className="text-xs font-bold text-amber-800">Cognitive Overload Protection</span>
              </div>
              <h2 className="text-lg font-black text-slate-900">
                Staff "My Day" 3-Task Priority Desk
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Staff members work on at most 3 prioritized tasks at any given moment. Clear bottlenecks with instant AI SOP advice.
              </p>
            </div>

            {/* Staff Selector */}
            <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-amber-200 shadow-sm">
              <span className="text-[11px] font-bold text-slate-500 pl-2">Staff Desk:</span>
              <select
                value={selectedStaffMyDay}
                onChange={(e) => setSelectedStaffMyDay(e.target.value)}
                className="text-xs font-bold bg-amber-50 text-slate-900 px-3 py-1.5 rounded-xl border border-amber-300 focus:outline-none"
              >
                {staffList.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.role})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 3 Tasks for the Selected Staff */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {myDayTasks
              .filter((t) => t.staffId === selectedStaffMyDay)
              .sort((a, b) => a.priority - b.priority)
              .map((task) => (
                <div
                  key={task.id}
                  className={`bg-white rounded-3xl border p-5 shadow-sm space-y-4 flex flex-col justify-between transition-all ${
                    task.status === 'completed'
                      ? 'border-emerald-200 bg-emerald-50/20'
                      : task.priority === 1
                      ? 'border-rose-300 ring-2 ring-rose-100'
                      : task.priority === 2
                      ? 'border-amber-300'
                      : 'border-slate-200'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${
                          task.priority === 1
                            ? 'bg-rose-100 text-rose-800'
                            : task.priority === 2
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        Priority #{task.priority} Focus
                      </span>
                      <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        Due {task.dueTime}
                      </span>
                    </div>

                    <div>
                      <span className="text-xs font-bold text-brand-600 block">{task.destination}</span>
                      <h3 className="font-black text-slate-900 text-sm mt-0.5">{task.title}</h3>
                      <p className="text-xs text-slate-500 mt-1">Client: <span className="font-bold text-slate-700">{task.clientName}</span></p>
                    </div>

                    {/* AI SOP Guidance Box */}
                    <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-xs">
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-amber-500" />
                        Sphere OS Standard Procedure:
                      </div>
                      <p className="text-slate-700 leading-relaxed text-[11px]">{task.sopHint}</p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 space-y-2">
                    <div className="flex items-center gap-2">
                      {task.status !== 'completed' ? (
                        <>
                          <button
                            onClick={() => handleTaskStatusChange(task.id, 'in_progress')}
                            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                              task.status === 'in_progress'
                                ? 'bg-amber-500 text-white shadow-md'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                          >
                            {task.status === 'in_progress' ? '● In Progress' : 'Start Task'}
                          </button>
                          <button
                            onClick={() => handleTaskStatusChange(task.id, 'completed')}
                            className="flex-1 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition-all shadow-md"
                          >
                            ✓ Mark Done
                          </button>
                        </>
                      ) : (
                        <div className="w-full flex items-center justify-between">
                          <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                            <CheckCircle className="w-4 h-4 text-emerald-500" /> Completed
                          </span>
                          <button
                            onClick={() => handleTaskStatusChange(task.id, 'pending')}
                            className="text-[11px] font-bold text-slate-400 hover:text-slate-600 underline"
                          >
                            Re-open
                          </button>
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => setSopModalTask(task)}
                      className="w-full py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 text-[11px] font-bold rounded-xl border border-slate-200 flex items-center justify-center gap-1 transition-all"
                    >
                      <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                      <span>Need Help? View AI SOP Guidance</span>
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* TAB 8: CLIENT TRAVEL BRAIN (SPHERE OS M1) */}
      {activeTab === 'client_brain' && (
        <div className="space-y-4">
          <div className="bg-blue-50/70 border border-blue-200 p-5 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-blue-200 text-blue-900 uppercase tracking-wider">
                  Sphere OS Module M1: Client Travel Brain
                </span>
                <span className="text-xs font-bold text-blue-800">Persistent HNI Client Memory</span>
              </div>
              <h2 className="text-lg font-black text-slate-900">
                Surat Repeat &amp; Luxury Client Intelligence
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Every family preference permanently remembered: lifetime spend, passport expiration alerts, favorite airlines, and strict Jain/Swaminarayan meal rules.
              </p>
            </div>

            <button
              onClick={() => setShowClientModal(true)}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-xs font-bold shadow-md flex items-center gap-2 shrink-0 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>+ Add HNI Client Profile</span>
            </button>
          </div>

          {/* Client Search */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={clientSearchQuery}
              onChange={(e) => setClientSearchQuery(e.target.value)}
              placeholder="Search by client name, phone number, city, or dietary preference..."
              className="w-full pl-10 pr-4 py-3 bg-white rounded-2xl border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          {/* Client Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {clientProfiles
              .filter(
                (c) =>
                  !clientSearchQuery ||
                  c.name.toLowerCase().includes(clientSearchQuery.toLowerCase()) ||
                  c.phone.includes(clientSearchQuery) ||
                  c.city.toLowerCase().includes(clientSearchQuery.toLowerCase()) ||
                  c.dietaryPreference.toLowerCase().includes(clientSearchQuery.toLowerCase())
              )
              .map((cli) => (
                <div key={cli.id} className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-3.5 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-black text-slate-900 text-sm">{cli.name}</h3>
                        <span className="text-[11px] font-bold text-slate-500">{cli.city}</span>
                      </div>
                      <span className="px-2.5 py-1 rounded-xl text-xs font-black bg-blue-100 text-blue-800">
                        {cli.lifetimeSpend}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5 text-[11px]">
                      <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                        {cli.tripsCompleted} Luxury Trips Done
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 font-bold">
                        🍽️ {cli.dietaryPreference}
                      </span>
                    </div>

                    <div className="space-y-1.5 text-xs pt-2 border-t border-slate-100">
                      <div className="text-[11px] text-slate-500">
                        <span className="font-bold text-slate-700">Preferred Airlines:</span> {cli.preferredAirlines}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        <span className="font-bold text-slate-700">Favorite Chains:</span> {cli.favoriteHotels}
                      </div>
                    </div>

                    {/* Family Members Passports */}
                    {cli.familyMembers && cli.familyMembers.length > 0 && (
                      <div className="bg-slate-50 p-2.5 rounded-2xl border border-slate-100 space-y-1 text-[11px]">
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          Family Passports ({cli.familyMembers.length}):
                        </div>
                        {cli.familyMembers.map((fam, i) => (
                          <div key={i} className="flex items-center justify-between text-slate-700">
                            <span>{fam.name} ({fam.relation})</span>
                            <span className="font-mono text-[10px] text-slate-500">Exp: {fam.passportExpiry}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="bg-amber-50/60 p-2.5 rounded-2xl border border-amber-200/60 text-[11px] text-amber-900 leading-snug">
                      <span className="font-bold">Travel Concierge Note:</span> {cli.notes}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
                    <a
                      href={`https://wa.me/${formatWhatsAppNumber(cli.phone)}?text=${encodeURIComponent(`Namaste ${cli.name}! Greetings from The TraveloPedia VIP Desk.`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-sm"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>WhatsApp VIP</span>
                    </a>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* TAB 9: ABSENCE MODE & BACKUP AUTOMATION (SPHERE OS M12) */}
      {activeTab === 'absence' && (
        <div className="space-y-4">
          <div className="bg-rose-50/70 border border-rose-200 p-5 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-rose-200 text-rose-900 uppercase tracking-wider">
                  Sphere OS Module M12: Absence Mode
                </span>
                <span className="text-xs font-bold text-rose-800">1-Tap Backup Partner Pairing</span>
              </div>
              <h2 className="text-lg font-black text-slate-900">
                Staff Absence &amp; Seamless Lead Diversion
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Never miss client follow-ups when staff are traveling or on leave. 1-tap diverts active conversations to their paired backup partner with a complete handover dossier.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {absenceRoster.map((record) => (
              <div
                key={record.staffId}
                className={`bg-white rounded-3xl border p-5 shadow-sm space-y-4 flex flex-col justify-between transition-all ${
                  record.isAbsent ? 'border-rose-300 ring-2 ring-rose-100 bg-rose-50/20' : 'border-slate-200'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                        record.isAbsent ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {record.isAbsent ? '● On Leave (Diverted)' : '✓ Active On Desk'}
                    </span>
                    <span className="text-xs font-bold text-slate-500">
                      {record.activeLeadsCount} Leads
                    </span>
                  </div>

                  <div>
                    <h3 className="font-black text-slate-900 text-sm">{record.staffName}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Paired Backup: <span className="font-bold text-slate-700">{record.backupStaffName}</span>
                    </p>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-xs space-y-1">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Status Details:</div>
                    <p className="text-slate-700 text-[11px]">{record.reason || 'On duty at VIP Road Desk'}</p>
                    {record.lastToggled && (
                      <div className="text-[10px] text-slate-400">Updated: {record.lastToggled}</div>
                    )}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <button
                    onClick={() => handleToggleAbsence(record.staffId)}
                    className={`w-full py-2 rounded-xl text-xs font-bold transition-all ${
                      record.isAbsent
                        ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-md'
                        : 'bg-rose-500 hover:bg-rose-600 text-white shadow-md'
                    }`}
                  >
                    {record.isAbsent ? '✓ Resume Desk Duties' : '✈️ Activate Absence Mode'}
                  </button>

                  {record.isAbsent && (
                    <a
                      href={`https://wa.me/?text=${generateAbsenceHandoverWhatsApp(record)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all text-center"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                      <span>WhatsApp Handover</span>
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 10: ASK THE ARCHIVE (SPHERE OS M11) */}
      {activeTab === 'archive' && (
        <div className="space-y-4">
          <div className="bg-cyan-50/70 border border-cyan-200 p-5 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-cyan-200 text-cyan-900 uppercase tracking-wider">
                  Sphere OS Module M11: Ask the Archive
                </span>
                <span className="text-xs font-bold text-cyan-800">Historical Rate &amp; Supplier Recall</span>
              </div>
              <h2 className="text-lg font-black text-slate-900">
                Natural Language Supplier Rate &amp; Contract Archive
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Query past custom itineraries, negotiated DMC contract rates, hotel room types, and vouchers from 2024–2026.
              </p>
            </div>
          </div>

          {/* Natural Language Query Bar */}
          <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-cyan-500" />
              <input
                type="text"
                value={archiveQuery}
                onChange={(e) => handleArchiveSearch(e.target.value)}
                placeholder="Ask archive: e.g. 'Dubai Atlantis 2025 rate' or 'Kashmir houseboat Jain meal supplier'..."
                className="w-full pl-10 pr-4 py-3 bg-slate-50 rounded-2xl border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
              />
            </div>

            {/* Quick Query Suggestion Chips */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-[11px] font-bold text-slate-400">Quick Searches:</span>
              {[
                'Dubai Atlantis 2025 rate',
                'Kashmir houseboat Jain meal',
                'Switzerland Paris honeymoon',
                'Bali Ubud Ritz Carlton villa'
              ].map((chip) => (
                <button
                  key={chip}
                  onClick={() => handleArchiveSearch(chip)}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-cyan-100 hover:text-cyan-800 text-slate-600 font-semibold rounded-lg text-[11px] transition-all"
                >
                  "{chip}"
                </button>
              ))}
            </div>

            {/* AI Summary Answer */}
            {aiArchiveSummary && (
              <div className="bg-cyan-50 border border-cyan-200 p-4 rounded-2xl text-xs text-cyan-950 flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-cyan-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="font-black text-cyan-900 uppercase tracking-wide text-[10px]">
                    Instant Archive Intelligence Answer
                  </div>
                  <p className="leading-relaxed font-medium">{aiArchiveSummary}</p>
                </div>
              </div>
            )}
          </div>

          {/* Results Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {archiveResults.map((item) => (
              <div key={item.id} className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-cyan-600 block">
                      {item.destination} • {item.year} Season
                    </span>
                    <h3 className="font-black text-slate-900 text-sm mt-0.5">{item.hotel}</h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-xl text-xs font-black bg-cyan-100 text-cyan-800">
                    {item.ratePerNight}
                  </span>
                </div>

                <div className="text-xs space-y-1 pt-2 border-t border-slate-100">
                  <div>
                    <span className="font-bold text-slate-700">DMC Partner:</span> {item.dmcSupplier}
                  </div>
                  <div>
                    <span className="font-bold text-slate-700">Client Reference:</span> {item.client}
                  </div>
                  <p className="text-[11px] text-slate-500 pt-1 leading-snug">
                    <span className="font-bold text-slate-600">Archived Notes:</span> {item.notes}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1 pt-2">
                  {item.queryTags.map((tag, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-semibold">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 11: PERIPHERAL OPS DESK (SPHERE OS M13) */}
      {activeTab === 'peripheral' && (
        <div className="space-y-4">
          <div className="bg-indigo-50/70 border border-indigo-200 p-5 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-indigo-200 text-indigo-900 uppercase tracking-wider">
                  Sphere OS Module M13: Peripheral Ops
                </span>
                <span className="text-xs font-bold text-indigo-800">Operational Fulfillment Pipeline</span>
              </div>
              <h2 className="text-lg font-black text-slate-900">
                Visa, Flight PNR, Insurance &amp; Voucher Desk
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Track deliverables outside sales pipeline: VFS Biometrics, Flight PNR Ticketing, Emergency Travel Insurance, and Hotel Vouchers.
              </p>
            </div>

            <button
              onClick={() => setShowOpsModal(true)}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-bold shadow-md flex items-center gap-2 shrink-0 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>+ Log Ops Deliverable</span>
            </button>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-bold">
            {['all', 'visa', 'pnr', 'insurance', 'voucher'].map((type) => (
              <button
                key={type}
                onClick={() => setOpsFilterType(type)}
                className={`px-3 py-1.5 rounded-xl uppercase tracking-wider text-[11px] transition-all ${
                  opsFilterType === type
                    ? 'bg-indigo-950 text-white shadow-sm'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {type === 'all' ? 'All Deliverables' : type}
              </button>
            ))}
          </div>

          {/* Ops Table */}
          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="p-4">Reference &amp; Type</th>
                    <th className="p-4">Client Name</th>
                    <th className="p-4">Destination</th>
                    <th className="p-4">Assigned Staff</th>
                    <th className="p-4">Deadline</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {peripheralItems
                    .filter((item) => opsFilterType === 'all' || item.type === opsFilterType)
                    .map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="p-4">
                          <span className="font-black text-slate-900 block">{item.referenceNo}</span>
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-black uppercase bg-indigo-100 text-indigo-800">
                            {item.type}
                          </span>
                        </td>
                        <td className="p-4 font-bold text-slate-900">{item.clientName}</td>
                        <td className="p-4 text-slate-600">{item.destination}</td>
                        <td className="p-4 text-slate-600">{item.assignedStaff}</td>
                        <td className="p-4 font-mono text-[11px] text-slate-700">{item.deadline}</td>
                        <td className="p-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              item.status === 'Issued'
                                ? 'bg-emerald-100 text-emerald-800'
                                : item.status === 'Processing'
                                ? 'bg-amber-100 text-amber-800'
                                : item.status === 'Draft'
                                ? 'bg-slate-100 text-slate-700'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {item.status}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleUpdateOpsStatus(item.id, 'Processing')}
                              className="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-lg text-[10px] font-bold"
                            >
                              In Process
                            </button>
                            <button
                              onClick={() => handleUpdateOpsStatus(item.id, 'Issued')}
                              className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg text-[10px] font-bold"
                            >
                              Mark Issued
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SOP GUIDANCE POPUP MODAL (SPHERE OS M6) */}
      {sopModalTask && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-amber-50/50">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-600" />
                <h3 className="font-black text-slate-900 text-sm">Sphere OS Standard Operating Procedure</h3>
              </div>
              <button onClick={() => setSopModalTask(null)} className="p-1 rounded-full hover:bg-slate-200 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-xs">
              <div>
                <span className="text-[10px] font-bold uppercase text-slate-400">Action Focus</span>
                <h4 className="font-black text-slate-900 text-base">{sopModalTask.title}</h4>
                <p className="text-slate-500 mt-0.5">Client: {sopModalTask.clientName} ({sopModalTask.destination})</p>
              </div>

              <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl text-amber-950 space-y-2">
                <div className="font-black uppercase text-[10px] tracking-wider text-amber-800">
                  Recommended Execution Steps:
                </div>
                <p className="leading-relaxed">{sopModalTask.sopHint}</p>
                <div className="pt-2 text-[11px] text-amber-800 border-t border-amber-200/60 font-semibold">
                  Rule: Do not hold supplier inventory past due time ({sopModalTask.dueTime}) without advance clearance.
                </div>
              </div>
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setSopModalTask(null)}
                className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold"
              >
                Understood, Resume Task
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD HNI CLIENT PROFILE MODAL (SPHERE OS M1) */}
      {showClientModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-blue-50/50">
              <div className="flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-blue-600" />
                <h3 className="font-black text-slate-900 text-sm">Add HNI Client Memory Profile</h3>
              </div>
              <button onClick={() => setShowClientModal(false)} className="p-1 rounded-full hover:bg-slate-200 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Client Full Name *</label>
                  <input
                    type="text"
                    value={newClientProfile.name || ''}
                    onChange={(e) => setNewClientProfile({ ...newClientProfile, name: e.target.value })}
                    placeholder="e.g. Ketan Vashi"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Phone Number (+91) *</label>
                  <input
                    type="text"
                    value={newClientProfile.phone || ''}
                    onChange={(e) => setNewClientProfile({ ...newClientProfile, phone: e.target.value })}
                    placeholder="+91 98251 00000"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">City / Surat Locality</label>
                  <input
                    type="text"
                    value={newClientProfile.city || ''}
                    onChange={(e) => setNewClientProfile({ ...newClientProfile, city: e.target.value })}
                    placeholder="Vesu, Surat"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Dietary Rule</label>
                  <select
                    value={newClientProfile.dietaryPreference || 'Strict Jain'}
                    onChange={(e) => setNewClientProfile({ ...newClientProfile, dietaryPreference: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none"
                  >
                    <option value="Strict Jain">Strict Jain (No Root Veg)</option>
                    <option value="Swaminarayan">Swaminarayan (No Onion/Garlic)</option>
                    <option value="Pure Vegetarian">Pure Vegetarian</option>
                    <option value="Non-Vegetarian">Non-Vegetarian</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Preferred Airline &amp; Cabin</label>
                <input
                  type="text"
                  value={newClientProfile.preferredAirlines || ''}
                  onChange={(e) => setNewClientProfile({ ...newClientProfile, preferredAirlines: e.target.value })}
                  placeholder="Emirates Business Class, Singapore Airlines"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">VIP Concierge Notes &amp; Family Habit</label>
                <textarea
                  rows={2}
                  value={newClientProfile.notes || ''}
                  onChange={(e) => setNewClientProfile({ ...newClientProfile, notes: e.target.value })}
                  placeholder="Diamond Bourse member, prefers private airport chauffeur and sea view rooms..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none"
                />
              </div>
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button
                onClick={() => setShowClientModal(false)}
                className="px-4 py-2 bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveClientProfile}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md"
              >
                Save Client Memory
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LOG OPS DELIVERABLE MODAL (SPHERE OS M13) */}
      {showOpsModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-indigo-50/50">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-indigo-600" />
                <h3 className="font-black text-slate-900 text-sm">Log Peripheral Ops Deliverable</h3>
              </div>
              <button onClick={() => setShowOpsModal(false)} className="p-1 rounded-full hover:bg-slate-200 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Deliverable Type *</label>
                  <select
                    value={newOpsItem.type || 'visa'}
                    onChange={(e) => setNewOpsItem({ ...newOpsItem, type: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none"
                  >
                    <option value="visa">Visa Processing</option>
                    <option value="pnr">Flight PNR Ticketing</option>
                    <option value="insurance">Travel Insurance</option>
                    <option value="voucher">Hotel / Activity Voucher</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Client Full Name *</label>
                  <input
                    type="text"
                    value={newOpsItem.clientName || ''}
                    onChange={(e) => setNewOpsItem({ ...newOpsItem, clientName: e.target.value })}
                    placeholder="e.g. Dhaval Kothari"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Destination</label>
                  <input
                    type="text"
                    value={newOpsItem.destination || ''}
                    onChange={(e) => setNewOpsItem({ ...newOpsItem, destination: e.target.value })}
                    placeholder="Dubai / Europe"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Deadline Date</label>
                  <input
                    type="date"
                    value={newOpsItem.deadline || ''}
                    onChange={(e) => setNewOpsItem({ ...newOpsItem, deadline: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Assigned Ops Specialist</label>
                <select
                  value={newOpsItem.assignedStaff || 'Ronak Shah'}
                  onChange={(e) => setNewOpsItem({ ...newOpsItem, assignedStaff: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none"
                >
                  {staffList.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name} ({s.role})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Ops Notes &amp; Special Instructions</label>
                <textarea
                  rows={2}
                  value={newOpsItem.notes || ''}
                  onChange={(e) => setNewOpsItem({ ...newOpsItem, notes: e.target.value })}
                  placeholder="e.g. Biometrics appointment at VFS Mumbai, or Business class seating..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none"
                />
              </div>
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button
                onClick={() => setShowOpsModal(false)}
                className="px-4 py-2 bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateOpsItem}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md"
              >
                Create Ops Deliverable
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LEAD DETAIL & ACTION DRAWER / MODAL */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-200 max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-brand-500 text-white flex items-center justify-center font-black text-sm">
                  {selectedLead.customerName ? selectedLead.customerName[0] : 'L'}
                </div>
                <div>
                  <h2 className="text-lg font-black text-slate-900 leading-tight">
                    {selectedLead.customerName}
                  </h2>
                  <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                    <span>{selectedLead.phone}</span>
                    <span>•</span>
                    <span>{selectedLead.email}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
                    isEditing ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{isEditing ? 'Cancel Edit' : 'Edit Lead'}</span>
                </button>

                <button
                  onClick={() => handleDeleteLead(selectedLead.id)}
                  className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl transition-colors"
                  title="Delete lead"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <button
                  onClick={() => {
                    setSelectedLead(null);
                    setIsEditing(false);
                  }}
                  className="w-8 h-8 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-600 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
              {/* Pipeline Status Banner */}
              <div className="p-4 rounded-2xl bg-brand-50 border border-brand-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-brand-600">Current Sales Stage</span>
                  <div className="text-sm font-black text-slate-900">{selectedLead.status}</div>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={selectedLead.status}
                    onChange={(e) => handleMoveStage(selectedLead.id, e.target.value as EnquiryStatus)}
                    className="py-1.5 px-3 bg-white border border-brand-300 rounded-xl font-bold text-xs text-brand-700 shadow-sm"
                  >
                    <option value="New">📥 New Lead</option>
                    <option value="Contacted">📞 In Follow-Up</option>
                    <option value="Proposal Sent">📝 Proposal Sent</option>
                    <option value="Confirmed">🤝 Confirmed Deal</option>
                    <option value="Cancelled">❌ Closed / Lost</option>
                  </select>
                </div>
              </div>

              {/* Editable or View Customer Specifications */}
              {isEditing ? (
                <div className="space-y-4 bg-amber-50/40 p-4 rounded-2xl border border-amber-200">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                      Edit Customer &amp; Trip Specifications
                    </h3>
                    <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-md">
                      Editing Mode
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-slate-600 block mb-1">Customer Full Name *</label>
                      <input
                        type="text"
                        value={editedLead.customerName || ''}
                        onChange={(e) => setEditedLead({ ...editedLead, customerName: e.target.value })}
                        className="w-full p-2 bg-white border border-slate-300 rounded-xl font-semibold"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-600 block mb-1">Phone / WhatsApp *</label>
                      <input
                        type="tel"
                        value={editedLead.phone || ''}
                        onChange={(e) => setEditedLead({ ...editedLead, phone: e.target.value })}
                        className="w-full p-2 bg-white border border-slate-300 rounded-xl font-semibold"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-slate-600 block mb-1">Email Address</label>
                      <input
                        type="email"
                        value={editedLead.email || ''}
                        onChange={(e) => setEditedLead({ ...editedLead, email: e.target.value })}
                        className="w-full p-2 bg-white border border-slate-300 rounded-xl font-semibold"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-600 block mb-1">Destination</label>
                      <input
                        type="text"
                        value={editedLead.destination || ''}
                        onChange={(e) => setEditedLead({ ...editedLead, destination: e.target.value })}
                        className="w-full p-2 bg-white border border-slate-300 rounded-xl font-semibold"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-600 block mb-1">Travel Date</label>
                      <input
                        type="date"
                        value={editedLead.travelDate || ''}
                        onChange={(e) => setEditedLead({ ...editedLead, travelDate: e.target.value })}
                        className="w-full p-2 bg-white border border-slate-300 rounded-xl font-semibold"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-slate-600 block mb-1">Adults</label>
                      <input
                        type="number"
                        min="1"
                        value={editedLead.adults ?? 2}
                        onChange={(e) => setEditedLead({ ...editedLead, adults: Number(e.target.value) })}
                        className="w-full p-2 bg-white border border-slate-300 rounded-xl font-semibold"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-600 block mb-1">Children</label>
                      <input
                        type="number"
                        min="0"
                        value={editedLead.children ?? 0}
                        onChange={(e) => setEditedLead({ ...editedLead, children: Number(e.target.value) })}
                        className="w-full p-2 bg-white border border-slate-300 rounded-xl font-semibold"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-600 block mb-1">Food Preference</label>
                      <select
                        value={editedLead.dietaryPreference || 'Jain Friendly'}
                        onChange={(e) => setEditedLead({ ...editedLead, dietaryPreference: e.target.value as DietaryPreference })}
                        className="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold text-emerald-700"
                      >
                        <option value="Jain Friendly">Jain Friendly</option>
                        <option value="Pure Vegetarian">Pure Vegetarian</option>
                        <option value="Regular / Any">Regular / Any</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-1">Customer Notes / Requirements</label>
                    <textarea
                      rows={2}
                      value={editedLead.notes || ''}
                      onChange={(e) => setEditedLead({ ...editedLead, notes: e.target.value })}
                      className="w-full p-2 bg-white border border-slate-300 rounded-xl font-medium"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl font-bold"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveLeadEdits}
                      className="px-4 py-1.5 bg-brand-500 hover:bg-brand-600 text-white rounded-xl font-bold flex items-center gap-1.5 shadow-md shadow-brand-500/20"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Changes</span>
                    </button>
                  </div>
                </div>
              ) : (
                /* Read-Only Travel Specifications */
                <div>
                  <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider mb-3">
                    Customer Travel Specifications
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Destination</span>
                      <span className="font-bold text-slate-900 text-xs">{selectedLead.destination}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Travel Date</span>
                      <span className="font-bold text-slate-900 text-xs">{selectedLead.travelDate}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Pax Details</span>
                      <span className="font-bold text-slate-900 text-xs">
                        {selectedLead.adults} Adults, {selectedLead.children} Kids
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Food Preference</span>
                      <span className="font-bold text-emerald-700 text-xs">
                        {selectedLead.dietaryPreference || 'Jain Friendly'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Hotel Tier</span>
                      <span className="font-bold text-slate-900 text-xs">{selectedLead.hotelCategory}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Flight Support</span>
                      <span className="font-bold text-slate-900 text-xs">
                        {selectedLead.flightAssistance ? `Required (${selectedLead.departureCity || 'Surat'})` : 'Self Arranged'}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Staff Assignment Roster */}
              <div>
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider mb-2">
                  Assigned Employee Desk (40 Staff Roster)
                </h3>
                <select
                  value={selectedLead.assignedStaffId || ''}
                  onChange={(e) => handleAssignStaff(selectedLead.id, e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-xs text-slate-800"
                >
                  <option value="">-- Unassigned (General Pool) --</option>
                  {staffList.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} • {s.department} ({s.employeeCode})
                    </option>
                  ))}
                </select>
              </div>

              {/* Deal Financials & Payment Tracking */}
              <div>
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider mb-3">
                  Financials &amp; Advance Payment
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-1">Total Deal Value (₹)</label>
                    <input
                      type="number"
                      value={selectedLead.dealValue || 0}
                      onChange={(e) => handleUpdateDeal(
                        selectedLead.id, 
                        Number(e.target.value), 
                        selectedLead.advancePaid || 0, 
                        selectedLead.paymentStatus || 'Unpaid'
                      )}
                      className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-xs"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-1">Advance Received (₹)</label>
                    <input
                      type="number"
                      value={selectedLead.advancePaid || 0}
                      onChange={(e) => handleUpdateDeal(
                        selectedLead.id, 
                        selectedLead.dealValue || 0, 
                        Number(e.target.value), 
                        Number(e.target.value) > 0 ? 'Advance Received' : 'Unpaid'
                      )}
                      className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-xs"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-1">Payment Status</label>
                    <select
                      value={selectedLead.paymentStatus || 'Unpaid'}
                      onChange={(e) => handleUpdateDeal(
                        selectedLead.id, 
                        selectedLead.dealValue || 0, 
                        selectedLead.advancePaid || 0, 
                        e.target.value as PaymentStatus
                      )}
                      className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-xs"
                    >
                      <option value="Unpaid">Unpaid</option>
                      <option value="Advance Received">Advance Received</option>
                      <option value="Full Paid">Full Paid</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Special Requests & Notes */}
              <div>
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider mb-2">
                  Customer Notes &amp; Special Requests
                </h3>
                <div className="p-3 bg-amber-50/60 border border-amber-200 rounded-xl text-slate-700 text-xs italic">
                  "{selectedLead.specialRequests || selectedLead.notes || 'No specific requests noted.'}"
                </div>
              </div>
            </div>

            {/* Modal Footer / Direct Action Buttons */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <a
                  href={`tel:${selectedLead.phone}`}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call {selectedLead.phone || 'Client'}</span>
                </a>

                <button
                  onClick={() => window.print()}
                  className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-colors"
                  title="Print quotation or client voucher summary"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Print Slip</span>
                </button>
              </div>

              <a
                href={`https://wa.me/${formatWhatsAppNumber(selectedLead.phone)}?text=${generateWhatsAppMessage(selectedLead)}`}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-md shadow-emerald-600/20 transition-all"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Send WhatsApp Luxury Quotation</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* NEW CUSTOMER INQUIRY MODAL */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-xl rounded-3xl shadow-2xl border border-slate-200 max-h-[90vh] flex flex-col overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Plus className="w-4 h-4 text-brand-500" />
                Log Walk-In / Phone Customer Inquiry
              </h2>
              <button
                onClick={() => setShowNewModal(false)}
                className="w-8 h-8 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-600 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateLead} className="p-6 overflow-y-auto space-y-4 flex-1 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Customer Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ramesh Patel"
                    value={newLead.customerName}
                    onChange={(e) => setNewLead({ ...newLead, customerName: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-semibold"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Mobile / WhatsApp Number *</label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98250 12345"
                    value={newLead.phone}
                    onChange={(e) => setNewLead({ ...newLead, phone: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Destination</label>
                  <input
                    type="text"
                    placeholder="e.g. Dubai, Bali, Kashmir"
                    value={newLead.destination}
                    onChange={(e) => setNewLead({ ...newLead, destination: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-semibold"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Tentative Travel Date</label>
                  <input
                    type="date"
                    value={newLead.travelDate}
                    onChange={(e) => setNewLead({ ...newLead, travelDate: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Adults</label>
                  <input
                    type="number"
                    min="1"
                    value={newLead.adults}
                    onChange={(e) => setNewLead({ ...newLead, adults: Number(e.target.value) })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-semibold"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Kids (Below 12)</label>
                  <input
                    type="number"
                    min="0"
                    value={newLead.children}
                    onChange={(e) => setNewLead({ ...newLead, children: Number(e.target.value) })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-semibold"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Food Preference</label>
                  <select
                    value={newLead.dietaryPreference}
                    onChange={(e) => setNewLead({ ...newLead, dietaryPreference: e.target.value as DietaryPreference })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-emerald-700"
                  >
                    <option value="Jain Friendly">Jain Friendly</option>
                    <option value="Pure Vegetarian">Pure Vegetarian</option>
                    <option value="Regular / Any">Regular / Any</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Assign to Specialist</label>
                  <select
                    value={newLead.assignedStaffId || ''}
                    onChange={(e) => setNewLead({ ...newLead, assignedStaffId: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-semibold"
                  >
                    <option value="">Select Staff Member</option>
                    {staffList.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.department})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Estimated Budget (₹)</label>
                  <input
                    type="number"
                    value={newLead.dealValue}
                    onChange={(e) => setNewLead({ ...newLead, dealValue: Number(e.target.value) })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-1">Customer Notes</label>
                <textarea
                  rows={2}
                  placeholder="Special requirements, hotel preference, anniversaries, etc."
                  value={newLead.notes}
                  onChange={(e) => setNewLead({ ...newLead, notes: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-medium"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white rounded-xl font-bold shadow-lg shadow-brand-500/20"
                >
                  Add Lead to CRM
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* LOG NEW SUPPLIER / VENDOR CONTRACT MODAL */}
      {showVendorModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-emerald-50">
              <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-emerald-600" />
                Log Supplier Contract / DMC Booking
              </h2>
              <button
                onClick={() => setShowVendorModal(false)}
                className="w-8 h-8 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-600 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateVendor} className="p-6 overflow-y-auto space-y-4 flex-1 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Vendor / DMC Partner *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Arabian Nights DMC"
                    value={newVendor.vendorName}
                    onChange={(e) => setNewVendor({ ...newVendor, vendorName: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-semibold"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Destination *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dubai, Bali, Kashmir"
                    value={newVendor.destination}
                    onChange={(e) => setNewVendor({ ...newVendor, destination: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Service Type</label>
                  <select
                    value={newVendor.serviceType}
                    onChange={(e) => setNewVendor({ ...newVendor, serviceType: e.target.value as any })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-semibold"
                  >
                    <option value="DMC Package">DMC Package</option>
                    <option value="Hotel Contract">Hotel Contract</option>
                    <option value="Airlines / PNR">Airlines / PNR</option>
                    <option value="Visa Processing">Visa Processing</option>
                    <option value="Chauffeur / Cab Fleet">Chauffeur / Cab Fleet</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Client Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ketan Vashi"
                    value={newVendor.clientName}
                    onChange={(e) => setNewVendor({ ...newVendor, clientName: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Agreed Cost (₹) *</label>
                  <input
                    type="number"
                    required
                    value={newVendor.agreedCost}
                    onChange={(e) => setNewVendor({ ...newVendor, agreedCost: Number(e.target.value) })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-semibold"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Advance Paid to Supplier (₹)</label>
                  <input
                    type="number"
                    value={newVendor.advancePaid}
                    onChange={(e) => setNewVendor({ ...newVendor, advancePaid: Number(e.target.value) })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Voucher Status</label>
                  <select
                    value={newVendor.voucherStatus}
                    onChange={(e) => setNewVendor({ ...newVendor, voucherStatus: e.target.value as any })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-semibold"
                  >
                    <option value="Pending Invoice">Pending Invoice</option>
                    <option value="Issued">Issued</option>
                    <option value="Confirmed">Confirmed</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">Balance Due Date</label>
                  <input
                    type="date"
                    value={newVendor.dueDate}
                    onChange={(e) => setNewVendor({ ...newVendor, dueDate: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-semibold"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowVendorModal(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-lg shadow-emerald-600/20"
                >
                  Save Supplier Deal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
