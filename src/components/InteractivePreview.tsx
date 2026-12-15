import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Wrench,
} from 'lucide-react';

type Category = 'Classroom' | 'Laboratory' | 'Cleanliness' | 'IT Facility';
type Status = 'Pending' | 'In Progress' | 'Resolved';

type Screen =
  | 'home'
  | 'register'
  | 'login'
  | 'student_dashboard'
  | 'submit_complaint'
  | 'my_complaints'
  | 'track_complaint'
  | 'admin_login'
  | 'admin_dashboard'
  | 'all_complaints'
  | 'manage_complaints';

interface StudentAccount {
  studentId: string;
  name: string;
  email: string;
  password: string;
}

interface Complaint {
  complaintId: number;
  studentId: string;
  studentName: string;
  studentEmail: string;
  category: Category;
  subject: string;
  description: string;
  status: Status;
  submissionDate: string;
}

const INITIAL_STUDENTS: StudentAccount[] = [
  {
    studentId: 'STU-2026-014',
    name: 'Ayesha Rahman',
    email: 'ayesha@university.edu',
    password: 'password123',
  },
  {
    studentId: 'STU-2026-029',
    name: 'Daniel Brooks',
    email: 'daniel@university.edu',
    password: 'password123',
  },
];

const INITIAL_COMPLAINTS: Complaint[] = [
  {
    complaintId: 1001,
    studentId: 'STU-2026-014',
    studentName: 'Ayesha Rahman',
    studentEmail: 'ayesha@university.edu',
    category: 'Classroom',
    subject: 'Projector display flickering in Lecture Hall B-204',
    description:
      'The ceiling-mounted HDMI projector in Hall B-204 cuts out every few minutes during afternoon lectures, interrupting slides.',
    status: 'In Progress',
    submissionDate: '2026-12-10 09:30 AM',
  },
  {
    complaintId: 1002,
    studentId: 'STU-2026-014',
    studentName: 'Ayesha Rahman',
    studentEmail: 'ayesha@university.edu',
    category: 'IT Facility',
    subject: 'Weak campus Wi-Fi signal on Library 3rd Floor East Wing',
    description:
      'Students seated near the quiet study carrels lose Eduroam connectivity repeatedly between 11:00 AM and 3:00 PM.',
    status: 'Pending',
    submissionDate: '2026-12-12 02:15 PM',
  },
  {
    complaintId: 1003,
    studentId: 'STU-2026-029',
    studentName: 'Daniel Brooks',
    studentEmail: 'daniel@university.edu',
    category: 'Laboratory',
    subject: 'Oscilloscope bench #4 power supply fuse blown in EE Lab',
    description:
      'Bench #4 in the Electrical Engineering Lab (Room 308) has no AC output on the benchtop power rail.',
    status: 'Resolved',
    submissionDate: '2026-12-08 11:05 AM',
  },
  {
    complaintId: 1004,
    studentId: 'STU-2026-029',
    studentName: 'Daniel Brooks',
    studentEmail: 'daniel@university.edu',
    category: 'Cleanliness',
    subject: 'Sanitation restocking needed in Science Block Ground Floor',
    description:
      'Soap dispensers and paper towel units in the ground floor men’s restroom near the main stairwell are empty.',
    status: 'Pending',
    submissionDate: '2026-12-13 04:40 PM',
  },
];

function formatCmpId(id: number): string {
  return `CMP-${String(id).padStart(4, '0')}`;
}

function parseCmpId(input: string): number | null {
  const cleaned = input.trim().toUpperCase().replace(/^#/, '').replace(/^CMP-?/, '');
  if (!/^\d+$/.test(cleaned)) return null;
  const num = parseInt(cleaned, 10);
  return num > 0 ? num : null;
}

function StatusBadge({ status }: { status: Status }) {
  const styles: Record<Status, string> = {
    Pending: 'bg-amber-100 text-amber-800 border-amber-200',
    'In Progress': 'bg-blue-100 text-blue-800 border-blue-200',
    Resolved: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold border whitespace-nowrap ${styles[status]}`}>
      {status}
    </span>
  );
}

export function InteractivePreview() {
  const [screen, setScreen] = useState<Screen>('home');
  const [students, setStudents] = useState<StudentAccount[]>(INITIAL_STUDENTS);
  const [complaints, setComplaints] = useState<Complaint[]>(INITIAL_COMPLAINTS);

  const [currentStudent, setCurrentStudent] = useState<StudentAccount | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  // Flash & Form states
  const [flash, setFlash] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [selectedModalComplaint, setSelectedModalComplaint] = useState<Complaint | null>(null);
  const [managedId, setManagedId] = useState<number>(1001);

  // Registration form
  const [regName, setRegName] = useState('');
  const [regId, setRegId] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPass, setRegPass] = useState('');
  const [regConfirm, setRegConfirm] = useState('');

  // Login forms
  const [loginEmail, setLoginEmail] = useState('ayesha@university.edu');
  const [loginPass, setLoginPass] = useState('password123');
  const [adminUser, setAdminUser] = useState('admin');
  const [adminPass, setAdminPass] = useState('Admin@123');

  // Submit complaint form
  const [subCategory, setSubCategory] = useState<Category | ''>('');
  const [subSubject, setSubSubject] = useState('');
  const [subDescription, setSubDescription] = useState('');

  // Search/Filter states
  const [tableSearch, setTableSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | Status>('all');

  // Track Complaint state
  const [trackQuery, setTrackQuery] = useState('CMP-1001');
  const [trackedComplaint, setTrackedComplaint] = useState<Complaint | null>(INITIAL_COMPLAINTS[0]);
  const [trackError, setTrackError] = useState('');

  const navigate = (next: Screen, clearFlash = true) => {
    setScreen(next);
    if (clearFlash) setFlash(null);
    setTableSearch('');
    setStatusFilter('all');
  };

  const overallStats = useMemo(() => {
    return {
      total: complaints.length,
      pending: complaints.filter((c) => c.status === 'Pending').length,
      inProgress: complaints.filter((c) => c.status === 'In Progress').length,
      resolved: complaints.filter((c) => c.status === 'Resolved').length,
    };
  }, [complaints]);

  const studentComplaints = useMemo(() => {
    if (!currentStudent) return [];
    return complaints.filter((c) => c.studentId === currentStudent.studentId);
  }, [complaints, currentStudent]);

  const studentStats = useMemo(() => {
    return {
      total: studentComplaints.length,
      pending: studentComplaints.filter((c) => c.status === 'Pending').length,
      inProgress: studentComplaints.filter((c) => c.status === 'In Progress').length,
      resolved: studentComplaints.filter((c) => c.status === 'Resolved').length,
    };
  }, [studentComplaints]);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regId.trim() || !regEmail.trim() || regPass.length < 6) {
      setFlash({ type: 'error', text: 'All fields are required and password must be at least 6 characters.' });
      return;
    }
    if (regPass !== regConfirm) {
      setFlash({ type: 'error', text: 'Password and Confirm Password do not match.' });
      return;
    }
    if (students.some((s) => s.studentId.toLowerCase() === regId.trim().toLowerCase() || s.email.toLowerCase() === regEmail.trim().toLowerCase())) {
      setFlash({ type: 'error', text: 'Student ID or Email is already registered.' });
      return;
    }

    const newAccount: StudentAccount = {
      studentId: regId.trim().toUpperCase(),
      name: regName.trim(),
      email: regEmail.trim().toLowerCase(),
      password: regPass,
    };
    setStudents((prev) => [...prev, newAccount]);
    setLoginEmail(newAccount.email);
    setLoginPass(newAccount.password);
    setRegName('');
    setRegId('');
    setRegEmail('');
    setRegPass('');
    setRegConfirm('');
    setFlash({ type: 'success', text: 'Registration successful. You may now sign in.' });
    setScreen('login');
  };

  const handleStudentLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const found = students.find(
      (s) => s.email.toLowerCase() === loginEmail.trim().toLowerCase() && s.password === loginPass
    );
    if (!found) {
      setFlash({ type: 'error', text: 'Invalid student email or password.' });
      return;
    }
    setIsAdmin(false);
    setCurrentStudent(found);
    setFlash(null);
    setScreen('student_dashboard');
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminUser.trim() !== 'admin' || adminPass !== 'Admin@123') {
      setFlash({ type: 'error', text: 'Invalid administrator credentials. Use admin / Admin@123.' });
      return;
    }
    setCurrentStudent(null);
    setIsAdmin(true);
    setFlash(null);
    setScreen('admin_dashboard');
  };

  const handleSubmitComplaint = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentStudent) return;
    if (!subCategory || !subSubject.trim() || subDescription.trim().length < 10) {
      setFlash({ type: 'error', text: 'Select a category, enter a subject, and provide at least 10 characters in description.' });
      return;
    }

    const nextId = complaints.reduce((max, c) => Math.max(max, c.complaintId), 1000) + 1;
    const created: Complaint = {
      complaintId: nextId,
      studentId: currentStudent.studentId,
      studentName: currentStudent.name,
      studentEmail: currentStudent.email,
      category: subCategory,
      subject: subSubject.trim(),
      description: subDescription.trim(),
      status: 'Pending',
      submissionDate: 'Just now',
    };
    setComplaints((prev) => [created, ...prev]);
    setSubCategory('');
    setSubSubject('');
    setSubDescription('');
    setTrackQuery(formatCmpId(nextId));
    setTrackedComplaint(created);
    setFlash({
      type: 'success',
      text: `Complaint submitted successfully. Unique Complaint ID: ${formatCmpId(nextId)} (Status: Pending).`,
    });
  };

  const handleTrackLookup = (e: React.FormEvent, overrideId?: string) => {
    e.preventDefault();
    const q = overrideId ?? trackQuery;
    const parsed = parseCmpId(q);
    if (!parsed) {
      setTrackedComplaint(null);
      setTrackError('Please enter a valid Complaint ID (e.g., CMP-1001 or 1001).');
      return;
    }
    const found = complaints.find((c) => c.complaintId === parsed) ?? null;
    if (!found) {
      setTrackedComplaint(null);
      setTrackError(`No complaint found matching "${q}".`);
      return;
    }
    setTrackError('');
    setTrackedComplaint(found);
  };

  const handleUpdateStatus = (complaintId: number, status: Status) => {
    setComplaints((prev) =>
      prev.map((c) => (c.complaintId === complaintId ? { ...c, status } : c))
    );
    if (trackedComplaint?.complaintId === complaintId) {
      setTrackedComplaint((prev) => (prev ? { ...prev, status } : null));
    }
    setFlash({
      type: 'success',
      text: `Complaint ${formatCmpId(complaintId)} status updated to "${status}".`,
    });
  };

  const isDashboardView =
    (currentStudent &&
      ['student_dashboard', 'submit_complaint', 'my_complaints', 'track_complaint'].includes(screen)) ||
    (isAdmin && ['admin_dashboard', 'all_complaints', 'manage_complaints'].includes(screen));

  const renderPublicHeader = () => (
    <header className="bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-6 h-[70px] flex items-center justify-between gap-6">
        <button
          type="button"
          onClick={() => navigate('home')}
          className="flex items-center gap-2.5 text-[#0B1F3A] font-bold text-base whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span className="w-8 h-8 rounded-lg bg-[#0B1F3A] text-white flex items-center justify-center">
            <GraduationCap className="w-4 h-4" />
          </span>
          <span>CampusCare University</span>
        </button>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
          <button
            type="button"
            onClick={() => navigate('home')}
            className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              screen === 'home' ? 'border-blue-600 text-[#0B1F3A]' : 'border-transparent hover:text-[#0B1F3A]'
            }`}
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => navigate('track_complaint')}
            className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              screen === 'track_complaint' ? 'border-blue-600 text-[#0B1F3A]' : 'border-transparent hover:text-[#0B1F3A]'
            }`}
          >
            Track Status
          </button>
          <button
            type="button"
            onClick={() => navigate('login')}
            className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              screen === 'login' ? 'border-blue-600 text-[#0B1F3A]' : 'border-transparent hover:text-[#0B1F3A]'
            }`}
          >
            Student Login
          </button>
          <button
            type="button"
            onClick={() => navigate('admin_login')}
            className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              screen === 'admin_login' ? 'border-blue-600 text-[#0B1F3A]' : 'border-transparent hover:text-[#0B1F3A]'
            }`}
          >
            Admin Portal
          </button>
        </nav>

        <button
          type="button"
          onClick={() => navigate('register')}
          className="px-4 py-2 text-sm font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Register Account
        </button>
      </div>
    </header>
  );

  // Dashboard shell for logged-in student or admin
  if (isDashboardView) {
    const role = isAdmin ? 'admin' : 'student';
    const filteredList = (role === 'admin' ? complaints : studentComplaints).filter((item) => {
      const q = tableSearch.trim().toLowerCase();
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      const matchesSearch =
        q === '' ||
        formatCmpId(item.complaintId).toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.studentName.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });

    const activeManaged = complaints.find((c) => c.complaintId === managedId) ?? complaints[0];

    return (
      <div className="min-h-[calc(100vh-52px)] flex bg-slate-50">
        {/* Navy Sidebar */}
        <aside className="w-64 bg-[#0B1F3A] text-white flex flex-col shrink-0">
          <div className="px-5 py-4 border-b border-white/10 flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-white/15 text-blue-300 flex items-center justify-center">
              <GraduationCap className="w-4 h-4" />
            </span>
            <span className="font-bold text-base">CampusCare</span>
          </div>

          <div className="px-5 pt-5 pb-2 text-xs font-semibold text-blue-300">
            {role === 'admin' ? 'Administration Console' : 'Student Portal'}
          </div>

          <nav className="flex-1 px-3 space-y-1">
            {role === 'student' ? (
              <>
                <button
                  type="button"
                  onClick={() => navigate('student_dashboard')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                    screen === 'student_dashboard' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4" /> Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => navigate('submit_complaint')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                    screen === 'submit_complaint' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Plus className="w-4 h-4" /> Submit Complaint
                </button>
                <button
                  type="button"
                  onClick={() => navigate('my_complaints')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                    screen === 'my_complaints' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <FileText className="w-4 h-4" /> My Complaints
                </button>
                <button
                  type="button"
                  onClick={() => navigate('track_complaint')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                    screen === 'track_complaint' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Search className="w-4 h-4" /> Track Complaint
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => navigate('admin_dashboard')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                    screen === 'admin_dashboard' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4" /> Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => navigate('all_complaints')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                    screen === 'all_complaints' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <ClipboardList className="w-4 h-4" /> All Complaints
                </button>
                <button
                  type="button"
                  onClick={() => navigate('manage_complaints')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                    screen === 'manage_complaints' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Wrench className="w-4 h-4" /> Manage Complaints
                </button>
              </>
            )}
          </nav>

          <div className="p-4 border-t border-white/10 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-[#1B457B] text-blue-200 flex items-center justify-center font-bold text-sm shrink-0">
                {(role === 'admin' ? 'A' : currentStudent?.name[0] ?? 'S').toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold truncate">
                  {role === 'admin' ? 'admin' : currentStudent?.name}
                </div>
                <div className="text-xs text-slate-400 font-mono truncate">
                  {role === 'admin' ? 'Administrator' : currentStudent?.studentId}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setCurrentStudent(null);
                setIsAdmin(false);
                navigate(role === 'admin' ? 'admin_login' : 'login');
              }}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-red-300 hover:bg-red-500/15 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-16 bg-white border-b border-slate-200 px-7 flex items-center justify-between">
            <div className="text-sm flex items-center gap-2">
              <span className="text-slate-500">{role === 'admin' ? 'Admin Portal' : 'Student Portal'}</span>
              <span className="text-slate-400">/</span>
              <span className="font-semibold text-[#0B1F3A] capitalize">{screen.replace('_', ' ')}</span>
            </div>
            {role === 'student' ? (
              <button
                type="button"
                onClick={() => navigate('submit_complaint')}
                className="px-3.5 py-2 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 transition-colors cursor-pointer"
              >
                New Complaint
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate('all_complaints')}
                className="px-3.5 py-2 text-xs font-semibold rounded-md border border-slate-300 bg-white text-[#0B1F3A] hover:bg-slate-100 transition-colors cursor-pointer"
              >
                View Queue
              </button>
            )}
          </header>

          <main className="flex-1 p-7 max-w-6xl w-full mx-auto">
            {flash && (
              <div
                className={`mb-5 px-4 py-3 rounded-lg border text-sm flex items-center justify-between ${
                  flash.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-red-50 border-red-200 text-red-800'
                }`}
              >
                <span>{flash.text}</span>
                <button type="button" onClick={() => setFlash(null)} className="font-bold px-2 cursor-pointer">
                  &times;
                </button>
              </div>
            )}

            {/* STUDENT DASHBOARD */}
            {screen === 'student_dashboard' && currentStudent && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-bold text-[#0B1F3A]">Welcome back, {currentStudent.name}</h1>
                    <p className="text-sm text-slate-600 mt-1">
                      Student ID: <span className="font-mono">{currentStudent.studentId}</span> · Overview of your submitted complaints.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('submit_complaint')}
                    className="px-4 py-2 text-sm font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 transition-colors cursor-pointer"
                  >
                    Submit New Complaint
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: 'Total Submitted', val: studentStats.total, icon: FileText, tone: 'bg-blue-50 text-[#0B1F3A]' },
                    { label: 'Pending', val: studentStats.pending, icon: Clock, tone: 'bg-amber-100 text-amber-800' },
                    { label: 'In Progress', val: studentStats.inProgress, icon: RefreshCw, tone: 'bg-blue-100 text-blue-800' },
                    { label: 'Resolved', val: studentStats.resolved, icon: CheckCircle2, tone: 'bg-emerald-100 text-emerald-800' },
                  ].map((card) => (
                    <div key={card.label} className="bg-white border border-slate-200 rounded-xl p-5">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-slate-600">{card.label}</span>
                        <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${card.tone}`}>
                          <card.icon className="w-4 h-4" />
                        </span>
                      </div>
                      <div className="text-3xl font-bold text-[#0B1F3A] tabular-nums">{card.val}</div>
                    </div>
                  ))}
                </div>

                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                    <h2 className="text-base font-bold text-[#0B1F3A]">Recent Complaints</h2>
                    <button
                      type="button"
                      onClick={() => navigate('my_complaints')}
                      className="px-3 py-1.5 text-xs font-semibold rounded-md border border-slate-300 text-[#0B1F3A] hover:bg-slate-100 cursor-pointer"
                    >
                      View All
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500">
                          <th className="py-3 px-4">Complaint ID</th>
                          <th className="py-3 px-4">Category</th>
                          <th className="py-3 px-4">Subject</th>
                          <th className="py-3 px-4">Submission Date</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4">Details</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {studentComplaints.slice(0, 5).map((c) => (
                          <tr key={c.complaintId} className="hover:bg-blue-50/40">
                            <td className="py-3.5 px-4 font-mono text-xs">{formatCmpId(c.complaintId)}</td>
                            <td className="py-3.5 px-4">{c.category}</td>
                            <td className="py-3.5 px-4 font-semibold text-[#0B1F3A]">{c.subject}</td>
                            <td className="py-3.5 px-4 text-slate-500 tabular-nums">{c.submissionDate}</td>
                            <td className="py-3.5 px-4"><StatusBadge status={c.status} /></td>
                            <td className="py-3.5 px-4">
                              <button
                                type="button"
                                onClick={() => setSelectedModalComplaint(c)}
                                className="px-3 py-1.5 text-xs font-semibold rounded-md border border-slate-300 text-[#0B1F3A] hover:bg-slate-100 cursor-pointer"
                              >
                                View Details
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* SUBMIT COMPLAINT */}
            {screen === 'submit_complaint' && currentStudent && (
              <div className="max-w-2xl bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200">
                  <h1 className="text-lg font-bold text-[#0B1F3A]">Submit a Campus Complaint</h1>
                </div>
                <form onSubmit={handleSubmitComplaint} className="p-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">Student Name</label>
                      <input type="text" readOnly value={currentStudent.name} className="w-full px-3 py-2 text-sm rounded-md border border-slate-300 bg-slate-100 text-slate-600" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">Student ID</label>
                      <input type="text" readOnly value={currentStudent.studentId} className="w-full px-3 py-2 text-sm font-mono rounded-md border border-slate-300 bg-slate-100 text-slate-600" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Complaint Category</label>
                    <select
                      value={subCategory}
                      onChange={(e) => setSubCategory(e.target.value as Category | '')}
                      className="w-full px-3 py-2 text-sm rounded-md border border-slate-300 bg-white"
                      required
                    >
                      <option value="">-- Select Category --</option>
                      <option value="Classroom">Classroom</option>
                      <option value="Laboratory">Laboratory</option>
                      <option value="Cleanliness">Cleanliness</option>
                      <option value="IT Facility">IT Facility</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Complaint Subject</label>
                    <input
                      type="text"
                      value={subSubject}
                      onChange={(e) => setSubSubject(e.target.value)}
                      placeholder="e.g., Broken lab bench outlet in CS Lab 2"
                      className="w-full px-3 py-2 text-sm rounded-md border border-slate-300"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Complaint Description</label>
                    <textarea
                      rows={4}
                      value={subDescription}
                      onChange={(e) => setSubDescription(e.target.value)}
                      placeholder="Provide building, room number, and details..."
                      className="w-full px-3 py-2 text-sm rounded-md border border-slate-300"
                      required
                    />
                  </div>
                  <div className="flex items-center gap-3 pt-1">
                    <button type="submit" className="px-5 py-2.5 text-sm font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 cursor-pointer">
                      Submit Complaint
                    </button>
                    <button type="button" onClick={() => navigate('student_dashboard')} className="px-4 py-2.5 text-sm font-semibold rounded-md border border-slate-300 text-[#0B1F3A] hover:bg-slate-100 cursor-pointer">
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* MY COMPLAINTS / ALL COMPLAINTS */}
            {(screen === 'my_complaints' || screen === 'all_complaints') && (
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <h1 className="text-base font-bold text-[#0B1F3A]">
                    {screen === 'all_complaints' ? `All Student Complaints (${filteredList.length})` : `My Complaints (${filteredList.length})`}
                  </h1>
                  <div className="flex items-center gap-2.5">
                    <input
                      type="search"
                      value={tableSearch}
                      onChange={(e) => setTableSearch(e.target.value)}
                      placeholder="Search ID, category, subject..."
                      className="px-3 py-1.5 text-sm rounded-md border border-slate-300 w-56"
                    />
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value as 'all' | Status)}
                      className="px-3 py-1.5 text-sm rounded-md border border-slate-300 bg-white"
                    >
                      <option value="all">All Statuses</option>
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500">
                        <th className="py-3 px-4">Complaint ID</th>
                        {screen === 'all_complaints' && <th className="py-3 px-4">Student Name</th>}
                        <th className="py-3 px-4">Category</th>
                        <th className="py-3 px-4">Subject</th>
                        <th className="py-3 px-4">Submission Date</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {filteredList.map((c) => (
                        <tr key={c.complaintId} className="hover:bg-blue-50/40">
                          <td className="py-3.5 px-4 font-mono text-xs">{formatCmpId(c.complaintId)}</td>
                          {screen === 'all_complaints' && <td className="py-3.5 px-4">{c.studentName}</td>}
                          <td className="py-3.5 px-4">{c.category}</td>
                          <td className="py-3.5 px-4 font-semibold text-[#0B1F3A]">{c.subject}</td>
                          <td className="py-3.5 px-4 text-slate-500 tabular-nums">{c.submissionDate}</td>
                          <td className="py-3.5 px-4"><StatusBadge status={c.status} /></td>
                          <td className="py-3.5 px-4">
                            {screen === 'all_complaints' ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setManagedId(c.complaintId);
                                  navigate('manage_complaints');
                                }}
                                className="px-3 py-1.5 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                              >
                                View &amp; Manage
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setSelectedModalComplaint(c)}
                                className="px-3 py-1.5 text-xs font-semibold rounded-md border border-slate-300 text-[#0B1F3A] hover:bg-slate-100 cursor-pointer"
                              >
                                View Details
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ADMIN DASHBOARD */}
            {screen === 'admin_dashboard' && isAdmin && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-bold text-[#0B1F3A]">Administrator Dashboard</h1>
                    <p className="text-sm text-slate-600 mt-1">Campus-wide complaint summary and resolution queue.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('all_complaints')}
                    className="px-4 py-2 text-sm font-semibold rounded-md bg-[#0B1F3A] text-white hover:bg-[#12315a] cursor-pointer"
                  >
                    Open All Complaints
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: 'Total Complaints', val: overallStats.total, icon: FileText, tone: 'bg-blue-50 text-[#0B1F3A]' },
                    { label: 'Pending', val: overallStats.pending, icon: Clock, tone: 'bg-amber-100 text-amber-800' },
                    { label: 'In Progress', val: overallStats.inProgress, icon: RefreshCw, tone: 'bg-blue-100 text-blue-800' },
                    { label: 'Resolved', val: overallStats.resolved, icon: CheckCircle2, tone: 'bg-emerald-100 text-emerald-800' },
                  ].map((card) => (
                    <div key={card.label} className="bg-white border border-slate-200 rounded-xl p-5">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-slate-600">{card.label}</span>
                        <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${card.tone}`}>
                          <card.icon className="w-4 h-4" />
                        </span>
                      </div>
                      <div className="text-3xl font-bold text-[#0B1F3A] tabular-nums">{card.val}</div>
                    </div>
                  ))}
                </div>

                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                    <h2 className="text-base font-bold text-[#0B1F3A]">Latest Incoming Complaints</h2>
                    <button
                      type="button"
                      onClick={() => navigate('manage_complaints')}
                      className="px-3 py-1.5 text-xs font-semibold rounded-md border border-slate-300 text-[#0B1F3A] hover:bg-slate-100 cursor-pointer"
                    >
                      Manage Queue
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500">
                          <th className="py-3 px-4">Complaint ID</th>
                          <th className="py-3 px-4">Student Name</th>
                          <th className="py-3 px-4">Category</th>
                          <th className="py-3 px-4">Subject</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {complaints.slice(0, 6).map((c) => (
                          <tr key={c.complaintId} className="hover:bg-blue-50/40">
                            <td className="py-3.5 px-4 font-mono text-xs">{formatCmpId(c.complaintId)}</td>
                            <td className="py-3.5 px-4">{c.studentName}</td>
                            <td className="py-3.5 px-4">{c.category}</td>
                            <td className="py-3.5 px-4 font-semibold text-[#0B1F3A]">{c.subject}</td>
                            <td className="py-3.5 px-4"><StatusBadge status={c.status} /></td>
                            <td className="py-3.5 px-4">
                              <button
                                type="button"
                                onClick={() => {
                                  setManagedId(c.complaintId);
                                  navigate('manage_complaints');
                                }}
                                className="px-3 py-1.5 text-xs font-semibold rounded-md border border-slate-300 text-[#0B1F3A] hover:bg-slate-100 cursor-pointer"
                              >
                                Manage
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* MANAGE COMPLAINT */}
            {screen === 'manage_complaints' && isAdmin && activeManaged && (
              <div className="space-y-6">
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <h2 className="text-base font-bold font-mono text-[#0B1F3A]">{formatCmpId(activeManaged.complaintId)}</h2>
                      <StatusBadge status={activeManaged.status} />
                    </div>
                    <span className="text-xs text-slate-500 tabular-nums">Submitted {activeManaged.submissionDate}</span>
                  </div>
                  <div className="p-6 space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <div className="text-xs text-slate-500">Student Name</div>
                        <div className="font-semibold text-[#0B1F3A] mt-0.5">{activeManaged.studentName}</div>
                      </div>
                      <div>
                        <div className="text-xs text-slate-500">Student ID &amp; Email</div>
                        <div className="font-semibold text-[#0B1F3A] mt-0.5">
                          <span className="font-mono">{activeManaged.studentId}</span> · {activeManaged.studentEmail}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-slate-500">Category</div>
                        <div className="font-semibold text-[#0B1F3A] mt-0.5">{activeManaged.category}</div>
                      </div>
                      <div>
                        <div className="text-xs text-slate-500">Subject</div>
                        <div className="font-semibold text-[#0B1F3A] mt-0.5">{activeManaged.subject}</div>
                      </div>
                    </div>
                    <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-700">
                      {activeManaged.description}
                    </div>
                    <div className="pt-4 border-t border-slate-200 flex flex-wrap items-end gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">Update Complaint Status</label>
                        <select
                          value={activeManaged.status}
                          onChange={(e) => handleUpdateStatus(activeManaged.complaintId, e.target.value as Status)}
                          className="px-3 py-2 text-sm rounded-md border border-slate-300 bg-white w-56"
                        >
                          <option value="Pending">Pending</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-slate-200">
                    <h3 className="text-sm font-bold text-[#0B1F3A]">Select Complaint from Queue</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500">
                          <th className="py-2.5 px-4">ID</th>
                          <th className="py-2.5 px-4">Student</th>
                          <th className="py-2.5 px-4">Subject</th>
                          <th className="py-2.5 px-4">Status</th>
                          <th className="py-2.5 px-4">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {complaints.map((c) => (
                          <tr key={c.complaintId}>
                            <td className="py-3 px-4 font-mono text-xs">{formatCmpId(c.complaintId)}</td>
                            <td className="py-3 px-4">{c.studentName}</td>
                            <td className="py-3 px-4 font-medium text-[#0B1F3A]">{c.subject}</td>
                            <td className="py-3 px-4"><StatusBadge status={c.status} /></td>
                            <td className="py-3 px-4">
                              <button
                                type="button"
                                onClick={() => setManagedId(c.complaintId)}
                                className="px-3 py-1 text-xs font-semibold rounded-md border border-slate-300 text-[#0B1F3A] hover:bg-slate-100 cursor-pointer"
                              >
                                {c.complaintId === activeManaged.complaintId ? 'Selected' : 'Inspect'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TRACK COMPLAINT INSIDE DASHBOARD */}
            {screen === 'track_complaint' && (
              <div className="max-w-2xl bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                <h1 className="text-lg font-bold text-[#0B1F3A]">Track Complaint Status</h1>
                <form onSubmit={(e) => handleTrackLookup(e)} className="flex gap-2.5">
                  <input
                    type="text"
                    value={trackQuery}
                    onChange={(e) => setTrackQuery(e.target.value)}
                    placeholder="e.g., CMP-1001 or 1001"
                    className="flex-1 px-3 py-2 text-sm font-mono rounded-md border border-slate-300"
                  />
                  <button type="submit" className="px-4 py-2 text-sm font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 cursor-pointer">
                    Track Complaint
                  </button>
                </form>
                {trackError && <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-3.5 py-2.5">{trackError}</div>}
                {trackedComplaint && (
                  <div className="pt-4 border-t border-slate-200 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-lg font-bold text-[#0B1F3A]">{formatCmpId(trackedComplaint.complaintId)}</span>
                      <StatusBadge status={trackedComplaint.status} />
                    </div>
                    <div className="grid grid-cols-3 gap-2.5 text-xs">
                      <div className="p-3 rounded-lg border bg-blue-50 border-blue-200">
                        <div className="font-bold text-[#0B1F3A]">1. Pending</div>
                        <div className="text-slate-600 mt-0.5">Logged in system</div>
                      </div>
                      <div className={`p-3 rounded-lg border ${trackedComplaint.status !== 'Pending' ? 'bg-blue-50 border-blue-200' : 'bg-slate-50 border-slate-200'}`}>
                        <div className="font-bold text-[#0B1F3A]">2. In Progress</div>
                        <div className="text-slate-600 mt-0.5">Team investigating</div>
                      </div>
                      <div className={`p-3 rounded-lg border ${trackedComplaint.status === 'Resolved' ? 'bg-emerald-50 border-emerald-200' : 'bg-slate-50 border-slate-200'}`}>
                        <div className="font-bold text-[#0B1F3A]">3. Resolved</div>
                        <div className="text-slate-600 mt-0.5">Completed &amp; verified</div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <div className="text-xs text-slate-500">Category</div>
                        <div className="font-semibold text-[#0B1F3A]">{trackedComplaint.category}</div>
                      </div>
                      <div>
                        <div className="text-xs text-slate-500">Submission Date</div>
                        <div className="font-semibold text-[#0B1F3A] tabular-nums">{trackedComplaint.submissionDate}</div>
                      </div>
                      <div className="col-span-2">
                        <div className="text-xs text-slate-500">Subject</div>
                        <div className="font-semibold text-[#0B1F3A]">{trackedComplaint.subject}</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </main>
        </div>

        {/* Details Modal */}
        {selectedModalComplaint && (
          <div
            className="fixed inset-0 bg-[#071529]/55 flex items-center justify-center p-4 z-50"
            onClick={() => setSelectedModalComplaint(null)}
          >
            <div className="bg-white rounded-xl max-w-lg w-full overflow-hidden shadow-xl" onClick={(e) => e.stopPropagation()}>
              <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                <h3 className="font-bold text-[#0B1F3A]">Complaint Details</h3>
                <button type="button" onClick={() => setSelectedModalComplaint(null)} className="text-xl text-slate-500 cursor-pointer">&times;</button>
              </div>
              <div className="p-5 space-y-4 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="text-xs text-slate-500">Complaint ID</div>
                    <div className="font-mono font-semibold">{formatCmpId(selectedModalComplaint.complaintId)}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Status</div>
                    <div className="mt-0.5"><StatusBadge status={selectedModalComplaint.status} /></div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Category</div>
                    <div className="font-semibold">{selectedModalComplaint.category}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Submitted On</div>
                    <div className="font-semibold tabular-nums">{selectedModalComplaint.submissionDate}</div>
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Subject</div>
                  <div className="font-semibold text-[#0B1F3A]">{selectedModalComplaint.subject}</div>
                </div>
                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-700">
                  {selectedModalComplaint.description}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // PUBLIC & AUTH VIEWS
  return (
    <div className="min-h-[calc(100vh-52px)] flex flex-col bg-slate-50">
      {renderPublicHeader()}

      {screen === 'home' && (
        <main className="flex-1">
          <section className="bg-gradient-to-b from-[#0B1F3A] to-[#12315A] text-white py-16">
            <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7">
                <div className="text-sm font-semibold text-blue-300 mb-3">
                  University Facilities &amp; Student Support
                </div>
                <h1 className="text-4xl lg:text-5xl font-bold text-white leading-tight mb-4" style={{ textWrap: 'balance' }}>
                  Campus Complaint Management System
                </h1>
                <p className="text-slate-300 text-base max-w-xl mb-7 leading-relaxed">
                  Report classroom, laboratory, sanitation, or IT infrastructure issues directly to campus administration and follow every resolution step in real time.
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => navigate('login')}
                    className="px-5 py-2.5 text-sm font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 transition-colors cursor-pointer"
                  >
                    Student Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('register')}
                    className="px-5 py-2.5 text-sm font-semibold rounded-md bg-white/10 border border-white/25 text-white hover:bg-white/20 transition-colors cursor-pointer"
                  >
                    Create Student Account
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 bg-white text-slate-900 rounded-xl p-6 shadow-xl">
                <h2 className="text-lg font-bold text-[#0B1F3A]">Quick Complaint Tracker</h2>
                <p className="text-xs text-slate-600 mt-1 mb-4">
                  Enter a Complaint ID (try <code className="font-mono">CMP-1001</code> or <code className="font-mono">1002</code>) to check live status.
                </p>
                <form
                  onSubmit={(e) => {
                    handleTrackLookup(e);
                    navigate('track_complaint');
                  }}
                  className="space-y-3"
                >
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Complaint ID</label>
                    <input
                      type="text"
                      value={trackQuery}
                      onChange={(e) => setTrackQuery(e.target.value)}
                      placeholder="e.g., CMP-1001"
                      className="w-full px-3 py-2 text-sm font-mono rounded-md border border-slate-300"
                      required
                    />
                  </div>
                  <button type="submit" className="w-full py-2.5 text-sm font-semibold rounded-md bg-[#0B1F3A] text-white hover:bg-[#12315a] cursor-pointer">
                    Track Complaint Status
                  </button>
                </form>
              </div>
            </div>
          </section>

          <section className="max-w-6xl mx-auto px-6 -mt-8 relative z-10">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Logged Complaints', value: overallStats.total },
                { label: 'Awaiting Review', value: overallStats.pending },
                { label: 'Currently In Progress', value: overallStats.inProgress },
                { label: 'Resolved Cases', value: overallStats.resolved },
              ].map((stat) => (
                <div key={stat.label} className="bg-white border border-slate-200 rounded-xl p-5">
                  <div className="text-xs text-slate-500 mb-1">{stat.label}</div>
                  <div className="text-2xl font-bold text-[#0B1F3A] tabular-nums">{stat.value}</div>
                </div>
              ))}
            </div>
          </section>

          <section className="max-w-6xl mx-auto px-6 py-14">
            <div className="max-w-xl mb-8">
              <h2 className="text-2xl font-bold text-[#0B1F3A] mb-2">Supported Campus Categories</h2>
              <p className="text-sm text-slate-600">
                Every report is routed to the appropriate university operations team for structured follow-up.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { title: 'Classroom', desc: 'Broken seating, lighting outages, projector faults, or lecture hall HVAC comfort issues.' },
                { title: 'Laboratory', desc: 'Damaged bench instruments, safety gear shortages, or lab workstation faults.' },
                { title: 'Cleanliness', desc: 'Restroom hygiene, corridor maintenance, waste collection, or sanitation requests.' },
                { title: 'IT Facility', desc: 'Campus Wi-Fi dead zones, portal access issues, smartboard errors, or lab network outages.' },
              ].map((cat) => (
                <div key={cat.title} className="bg-white border border-slate-200 rounded-xl p-5 hover:border-blue-300 transition-colors">
                  <h3 className="text-base font-bold text-[#0B1F3A] mb-2">{cat.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{cat.desc}</p>
                </div>
              ))}
            </div>
          </section>
        </main>
      )}

      {screen === 'register' && (
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-8">
            <div className="text-xs font-semibold text-blue-600 mb-1">Student Enrollment</div>
            <h1 className="text-2xl font-bold text-[#0B1F3A] mb-1">Create Student Account</h1>
            <p className="text-sm text-slate-600 mb-5">Register your university credentials to submit complaints.</p>
            {flash && (
              <div className={`mb-4 px-3.5 py-2.5 rounded-md border text-xs ${flash.type === 'error' ? 'bg-red-50 border-red-200 text-red-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}`}>
                {flash.text}
              </div>
            )}
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                <input type="text" value={regName} onChange={(e) => setRegName(e.target.value)} placeholder="e.g., Ayesha Rahman" className="w-full px-3 py-2 text-sm rounded-md border border-slate-300" required />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Student ID</label>
                <input type="text" value={regId} onChange={(e) => setRegId(e.target.value)} placeholder="e.g., STU-2026-042" className="w-full px-3 py-2 text-sm font-mono rounded-md border border-slate-300" required />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">University Email</label>
                <input type="email" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} placeholder="student@university.edu" className="w-full px-3 py-2 text-sm rounded-md border border-slate-300" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                  <input type="password" value={regPass} onChange={(e) => setRegPass(e.target.value)} placeholder="Min. 6 chars" className="w-full px-3 py-2 text-sm rounded-md border border-slate-300" required />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Confirm</label>
                  <input type="password" value={regConfirm} onChange={(e) => setRegConfirm(e.target.value)} placeholder="Re-enter" className="w-full px-3 py-2 text-sm rounded-md border border-slate-300" required />
                </div>
              </div>
              <button type="submit" className="w-full py-2.5 text-sm font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 cursor-pointer">
                Register Account
              </button>
            </form>
            <div className="mt-5 pt-4 border-t border-slate-200 text-center text-xs text-slate-600">
              Already registered?{' '}
              <button type="button" onClick={() => navigate('login')} className="text-blue-600 font-semibold cursor-pointer">
                Sign in
              </button>
            </div>
          </div>
        </main>
      )}

      {screen === 'login' && (
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-8">
            <div className="text-xs font-semibold text-blue-600 mb-1">Student Access</div>
            <h1 className="text-2xl font-bold text-[#0B1F3A] mb-1">Student Portal Login</h1>
            <p className="text-sm text-slate-600 mb-5">Demo pre-filled: <code className="font-mono text-xs">ayesha@university.edu</code> / <code className="font-mono text-xs">password123</code></p>
            {flash && (
              <div className={`mb-4 px-3.5 py-2.5 rounded-md border text-xs ${flash.type === 'error' ? 'bg-red-50 border-red-200 text-red-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}`}>
                {flash.text}
              </div>
            )}
            <form onSubmit={handleStudentLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                <input type="email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} className="w-full px-3 py-2 text-sm rounded-md border border-slate-300" required />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                <input type="password" value={loginPass} onChange={(e) => setLoginPass(e.target.value)} className="w-full px-3 py-2 text-sm rounded-md border border-slate-300" required />
              </div>
              <button type="submit" className="w-full py-2.5 text-sm font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 cursor-pointer">
                Sign In
              </button>
            </form>
            <div className="mt-5 pt-4 border-t border-slate-200 text-center text-xs text-slate-600 space-y-1.5">
              <div>
                New student?{' '}
                <button type="button" onClick={() => navigate('register')} className="text-blue-600 font-semibold cursor-pointer">
                  Register Account
                </button>
              </div>
              <div>
                Staff member?{' '}
                <button type="button" onClick={() => navigate('admin_login')} className="text-blue-600 font-semibold cursor-pointer">
                  Administrator Login
                </button>
              </div>
            </div>
          </div>
        </main>
      )}

      {screen === 'admin_login' && (
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-8">
            <div className="text-xs font-semibold text-blue-600 mb-1 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" /> University Administration
            </div>
            <h1 className="text-2xl font-bold text-[#0B1F3A] mb-1">Administrator Login</h1>
            <p className="text-sm text-slate-600 mb-5">Demo credentials: <code className="font-mono text-xs">admin</code> / <code className="font-mono text-xs">Admin@123</code></p>
            {flash && (
              <div className="mb-4 px-3.5 py-2.5 rounded-md border text-xs bg-red-50 border-red-200 text-red-800">
                {flash.text}
              </div>
            )}
            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Administrator Username</label>
                <input type="text" value={adminUser} onChange={(e) => setAdminUser(e.target.value)} className="w-full px-3 py-2 text-sm rounded-md border border-slate-300" required />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                <input type="password" value={adminPass} onChange={(e) => setAdminPass(e.target.value)} className="w-full px-3 py-2 text-sm rounded-md border border-slate-300" required />
              </div>
              <button type="submit" className="w-full py-2.5 text-sm font-semibold rounded-md bg-[#0B1F3A] text-white hover:bg-[#12315a] cursor-pointer">
                Sign In to Admin Console
              </button>
            </form>
          </div>
        </main>
      )}

      {screen === 'track_complaint' && (
        <main className="flex-1 max-w-3xl w-full mx-auto px-6 py-10">
          <h1 className="text-2xl font-bold text-[#0B1F3A] mb-1">Track Complaint Status</h1>
          <p className="text-sm text-slate-600 mb-6">Enter your unique Complaint ID (CMP-1001 to CMP-1004) to view live progress.</p>
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <form onSubmit={(e) => handleTrackLookup(e)} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={trackQuery}
                onChange={(e) => setTrackQuery(e.target.value)}
                placeholder="e.g., CMP-1001 or 1001"
                className="flex-1 px-3 py-2 text-sm font-mono rounded-md border border-slate-300"
              />
              <button type="submit" className="px-5 py-2 text-sm font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 cursor-pointer">
                Track Complaint
              </button>
            </form>
            {trackError && <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-3.5 py-2.5">{trackError}</div>}
            {trackedComplaint && (
              <div className="pt-4 border-t border-slate-200 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-lg font-bold text-[#0B1F3A]">{formatCmpId(trackedComplaint.complaintId)}</span>
                  <StatusBadge status={trackedComplaint.status} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                  <div className="p-3 rounded-lg border bg-blue-50 border-blue-200">
                    <div className="font-bold text-[#0B1F3A]">1. Pending</div>
                    <div className="text-slate-600 mt-0.5">Logged in system</div>
                  </div>
                  <div className={`p-3 rounded-lg border ${trackedComplaint.status !== 'Pending' ? 'bg-blue-50 border-blue-200' : 'bg-slate-50 border-slate-200'}`}>
                    <div className="font-bold text-[#0B1F3A]">2. In Progress</div>
                    <div className="text-slate-600 mt-0.5">Team investigating</div>
                  </div>
                  <div className={`p-3 rounded-lg border ${trackedComplaint.status === 'Resolved' ? 'bg-emerald-50 border-emerald-200' : 'bg-slate-50 border-slate-200'}`}>
                    <div className="font-bold text-[#0B1F3A]">3. Resolved</div>
                    <div className="text-slate-600 mt-0.5">Completed &amp; verified</div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <div className="text-xs text-slate-500">Category</div>
                    <div className="font-semibold text-[#0B1F3A]">{trackedComplaint.category}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Submission Date</div>
                    <div className="font-semibold text-[#0B1F3A] tabular-nums">{trackedComplaint.submissionDate}</div>
                  </div>
                  <div className="col-span-2">
                    <div className="text-xs text-slate-500">Subject</div>
                    <div className="font-semibold text-[#0B1F3A]">{trackedComplaint.subject}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      )}
    </div>
  );
}
