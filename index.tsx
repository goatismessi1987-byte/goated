import React, { useState, useEffect, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import { 
  LayoutDashboard, 
  Calendar, 
  Wallet, 
  ShieldCheck, 
  Plus, 
  TrendingUp, 
  TrendingDown, 
  FileText, 
  PlusCircle, 
  User, 
  Trash2, 
  Lock, 
  Search, 
  CheckCircle2, 
  Circle, 
  Edit3, 
  Save, 
  LogOut, 
  UserPlus, 
  LogIn,
  Sun,
  Moon,
  Languages,
  Clock,
  Camera,
  X,
  Phone,
  Cake,
  Info,
  Eye,
  Download,
  ExternalLink,
  Users,
  HandCoins,
  ReceiptText
} from 'lucide-react';

// --- Types ---
interface UserProfile { name: string; password: string; }
interface UserDetails {
  dob: string;
  mobile: string;
  avatar: string;
}
interface FinanceEntry { id: string; type: 'expense' | 'income'; amount: number; category: string; description: string; date: string; }
interface DebtEntry { 
  id: string; 
  type: 'payable' | 'receivable'; 
  contactName: string; 
  amount: number; 
  transactionDate: string; 
  dueDate: string; 
  description: string;
}
interface Task { id: string; title: string; time: string; date: string; category: string; completed: boolean; }
interface VaultItem { id: string; name: string; type: 'image' | 'pdf'; data: string; date: string; }
interface Note { id: string; content: string; date: string; }

// --- Translations ---
const translations = {
  en: {
    dashboard: 'Dashboard',
    scheduler: 'Scheduler',
    finance: 'Finance',
    vault: 'Vault',
    notes: 'Notes',
    netWorth: 'Net Worth',
    balance: 'Balance',
    welcome: 'Welcome',
    logout: 'Logout',
    login: 'Login',
    signup: 'Signup',
    name: 'Your Name',
    password: 'Password',
    loginBtn: 'Login',
    signupBtn: 'Create Account',
    todayTasks: "Today's Tasks",
    secretFiles: 'Secret Files',
    addRecord: 'Add Record',
    category: 'Category',
    amount: 'Amount',
    desc: 'Description',
    save: 'Save',
    upload: 'Upload',
    noteAction: 'Note',
    search: 'Search...',
    noTasks: 'No tasks left!',
    noNotes: 'No notes found.',
    noFinance: 'No transactions.',
    expense: 'Expense',
    income: 'Income',
    debt: 'Debt',
    accountsPayable: 'Accounts Payable',
    accountsReceivable: 'Accounts Receivable',
    iOwe: 'I Owe',
    owesMe: 'Owes Me',
    contactName: 'Contact Name',
    transactionDate: 'Transaction Date',
    dueDate: 'Due Date',
    promptNote: 'Enter your thoughts:',
    instantNote: 'Quick note:',
    deleteConfirm: 'Delete this?',
    authError: 'Invalid credentials',
    userExists: 'User already exists',
    dateLabel: 'Date',
    timeLabel: 'Time',
    titleLabel: 'Task Name',
    placeholderDesc: 'Details...',
    placeholderCat: 'e.g. Rent, Food',
    profile: 'Profile',
    dob: 'Date of Birth',
    mobile: 'Mobile No.',
    saveProfile: 'Update Profile',
    ledger: 'Ledger',
    debtManager: 'Debts'
  },
  bn: {
    dashboard: 'ড্যাশবোর্ড',
    scheduler: 'তফসিল',
    finance: 'আর্থিক',
    vault: 'ভল্ট',
    notes: 'নোটস',
    netWorth: 'নিট মূল্য',
    balance: 'ব্যালেন্স',
    welcome: 'স্বাগতম',
    logout: 'লগআউট',
    login: 'লগইন',
    signup: 'সাইন আপ',
    name: 'আপনার নাম',
    password: 'পাসওয়ার্ড',
    loginBtn: 'লগইন করুন',
    signupBtn: 'একাউন্ট তৈরি করুন',
    todayTasks: 'আজকের কাজ',
    secretFiles: 'গোপন ফাইল',
    addRecord: 'লেনদেন যোগ করুন',
    category: 'বিভাগ',
    amount: 'পরিমাণ',
    desc: 'বিবরণ',
    save: 'সেভ করুন',
    upload: 'আপলোড করুন',
    noteAction: 'নোট',
    search: 'খুঁজুন...',
    noTasks: 'সব কাজ শেষ!',
    noNotes: 'কোন নোট নেই।',
    noFinance: 'কোন তথ্য নেই।',
    expense: 'ব্যয়',
    income: 'আয়',
    debt: 'ঋণ',
    accountsPayable: 'দেনা (Payable)',
    accountsReceivable: 'পাওনা (Receivable)',
    iOwe: 'আমি দেব',
    owesMe: 'আমি পাব',
    contactName: 'নাম',
    transactionDate: 'লেনদেনের তারিখ',
    dueDate: 'পরিশোধের তারিখ',
    promptNote: 'আপনার চিন্তা লিখুন:',
    instantNote: 'তাৎক্ষণিক নোট:',
    deleteConfirm: 'মুছে ফেলবেন?',
    authError: 'নাম অথবা পাসওয়ার্ড ভুল',
    userExists: 'এই নামের ইউজার আছে',
    dateLabel: 'তারিখ',
    timeLabel: 'সময়',
    titleLabel: 'কাজের নাম',
    placeholderDesc: 'বিবরণ...',
    placeholderCat: 'যেমন: ভাড়া, খাবার',
    profile: 'প্রোফাইল',
    dob: 'জন্ম তারিখ',
    mobile: 'মোবাইল নম্বর',
    saveProfile: 'আপডেট করুন',
    ledger: 'লেজার',
    debtManager: 'ঋণ ব্যবস্থাপনা'
  }
};

// --- Hooks ---
function useUserPersistedState<T>(userName: string, key: string, defaultValue: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  const storageKey = `gt_${userName}_${key}`;
  const [state, setState] = useState<T>(() => {
    const stored = localStorage.getItem(storageKey);
    return stored ? JSON.parse(stored) : defaultValue;
  });
  
  useEffect(() => {
    const stored = localStorage.getItem(storageKey);
    setState(stored ? JSON.parse(stored) : defaultValue);
  }, [userName, key]);
  
  useEffect(() => {
    if (userName && userName !== 'guest') {
      localStorage.setItem(storageKey, JSON.stringify(state));
    }
  }, [storageKey, state, userName]);
  
  return [state, setState];
}

const Logo = () => (
  <svg width="40" height="40" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M50 15C35 15 25 25 25 40C25 55 35 65 50 65H65V85H35" stroke="#00E5FF" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M65 40V15H80L65 40Z" fill="#00E5FF" />
    <circle cx="50" cy="50" r="45" stroke="rgba(0, 229, 255, 0.2)" strokeWidth="1" />
  </svg>
);

const App = () => {
  // --- Auth & User ---
  const [users, setUsers] = useState<UserProfile[]>(() => {
    const stored = localStorage.getItem('gt_global_users');
    return stored ? JSON.parse(stored) : [];
  });
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const session = localStorage.getItem('gt_active_session');
    return session ? JSON.parse(session) : null;
  });
  
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [authName, setAuthName] = useState('');
  const [authPass, setAuthPass] = useState('');
  const [authError, setAuthError] = useState('');

  // --- Settings ---
  const [theme, setTheme] = useState<'dark' | 'light'>(() => (localStorage.getItem('gt_theme') as 'dark' | 'light') || 'dark');
  const [lang, setLang] = useState<'en' | 'bn'>(() => (localStorage.getItem('gt_lang') as 'en' | 'bn') || 'bn');
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [viewingFile, setViewingFile] = useState<VaultItem | null>(null);

  const t = (key: keyof typeof translations['en']) => translations[lang][key] || key;

  useEffect(() => {
    document.body.className = theme;
    localStorage.setItem('gt_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('gt_lang', lang);
  }, [lang]);

  // --- App Data ---
  const [activeTab, setActiveTab] = useState<'dashboard' | 'scheduler' | 'finance' | 'vault' | 'notes'>('dashboard');
  const [financeSubTab, setFinanceSubTab] = useState<'ledger' | 'debts'>('ledger');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);

  const userName = currentUser?.name || 'guest';
  const [finance, setFinance] = useUserPersistedState<FinanceEntry[]>(userName, 'finance', []);
  const [debts, setDebts] = useUserPersistedState<DebtEntry[]>(userName, 'debts', []);
  const [tasks, setTasks] = useUserPersistedState<Task[]>(userName, 'tasks', []);
  const [vault, setVault] = useUserPersistedState<VaultItem[]>(userName, 'vault', []);
  const [notes, setNotes] = useUserPersistedState<Note[]>(userName, 'notes', []);
  const [profile, setProfile] = useUserPersistedState<UserDetails>(userName, 'profile', { dob: '', mobile: '', avatar: '' });

  useEffect(() => {
    localStorage.setItem('gt_global_users', JSON.stringify(users));
  }, [users]);

  // --- Handlers ---
  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (authMode === 'signup') {
      if (users.find(u => u.name.toLowerCase() === authName.toLowerCase())) {
        setAuthError(t('userExists'));
        return;
      }
      const newUser = { name: authName, password: authPass };
      setUsers([...users, newUser]);
      setCurrentUser(newUser);
      localStorage.setItem('gt_active_session', JSON.stringify(newUser));
    } else {
      const user = users.find(u => u.name.toLowerCase() === authName.toLowerCase() && u.password === authPass);
      if (user) {
        setCurrentUser(user);
        localStorage.setItem('gt_active_session', JSON.stringify(user));
      } else {
        setAuthError(t('authError'));
      }
    }
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('gt_active_session');
    setAuthName('');
    setAuthPass('');
    setActiveTab('dashboard');
    setIsProfileOpen(false);
  };

  const netWorth = useMemo(() => {
    const transNet = finance.reduce((acc, curr) => (curr.type === 'income' ? acc + curr.amount : acc - curr.amount), 0);
    const debtNet = debts.reduce((acc, curr) => (curr.type === 'receivable' ? acc + curr.amount : acc - curr.amount), 0);
    return transNet + debtNet;
  }, [finance, debts]);

  const totalBalance = useMemo(() => {
    return finance.reduce((acc, curr) => (curr.type === 'income' ? acc + curr.amount : acc - curr.amount), 0);
  }, [finance]);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (re) => {
        setProfile(prev => ({ ...prev, avatar: re.target?.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleOpenFile = (file: VaultItem) => {
    if (file.type === 'pdf') {
      try {
        const parts = file.data.split(',');
        const mime = parts[0].match(/:(.*?);/)?.[1] || 'application/pdf';
        const b64Data = parts[1];
        const byteCharacters = atob(b64Data);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: mime });
        const url = URL.createObjectURL(blob);
        window.open(url, '_blank');
      } catch (err) {
        window.open(file.data, '_blank');
      }
    } else {
      setViewingFile(file);
    }
  };

  const addNote = () => {
    const nn = { id: Date.now().toString(), content: '', date: new Date().toISOString() };
    setNotes([nn, ...notes]);
    setEditingNoteId(nn.id);
  };

  // --- Components ---
  const NavItem = ({ icon: Icon, tab }: { icon: any, tab: typeof activeTab }) => (
    <button onClick={() => { setActiveTab(tab); setIsProfileOpen(false); }} className={`p-3 rounded-2xl transition-all ${activeTab === tab ? 'bg-[#00E5FF]/20 text-[#00E5FF] shadow-lg' : 'text-gray-500 hover:bg-gray-500/10'}`}>
      <Icon size={24} />
    </button>
  );

  const SettingsPanel = () => (
    <div className="flex items-center space-x-2">
      <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="p-2 glass rounded-xl text-gray-500 hover:text-[#00E5FF] transition-colors">
        {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
      </button>
      <button onClick={() => setLang(lang === 'en' ? 'bn' : 'en')} className="p-2 glass rounded-xl text-gray-500 hover:text-[#00E5FF] flex items-center space-x-1 transition-colors">
        <Languages size={20} />
        <span className="text-[10px] font-bold uppercase">{lang}</span>
      </button>
    </div>
  );

  // --- Auth UI ---
  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--bg)] font-['Hind_Siliguri']">
        <div className="w-full max-w-md space-y-8 glass p-10 rounded-[40px] relative overflow-hidden">
          <div className="flex justify-end"><SettingsPanel /></div>
          <div className="text-center space-y-4">
            <div className="flex justify-center"><Logo /></div>
            <h1 className="text-3xl font-bold tracking-widest neon-text uppercase">GOATED</h1>
            <p className="text-[var(--text-muted)] text-sm">Personal Life Management</p>
          </div>
          <div className="flex bg-gray-500/10 p-1 rounded-2xl border border-[var(--border)]">
            <button onClick={() => setAuthMode('login')} className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${authMode === 'login' ? 'bg-[#00E5FF] text-black shadow-md' : 'text-gray-400'}`}>{t('login')}</button>
            <button onClick={() => setAuthMode('signup')} className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${authMode === 'signup' ? 'bg-[#00E5FF] text-black shadow-md' : 'text-gray-400'}`}>{t('signup')}</button>
          </div>
          <form onSubmit={handleAuth} className="space-y-4">
            <input type="text" placeholder={t('name')} className="w-full glass" value={authName} onChange={e => setAuthName(e.target.value)} required />
            <input type="password" placeholder={t('password')} className="w-full glass" value={authPass} onChange={e => setAuthPass(e.target.value)} required />
            {authError && <p className="text-red-400 text-xs text-center">{authError}</p>}
            <button type="submit" className="w-full py-4 bg-[#00E5FF] text-black font-bold rounded-2xl shadow-lg hover:scale-[1.02] transition-all">{authMode === 'signup' ? t('signupBtn') : t('loginBtn')}</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col pb-24 md:pb-0 md:pl-20 bg-[var(--bg)] transition-colors">
      <nav className="fixed bottom-0 left-0 w-full glass md:top-0 md:left-0 md:w-20 md:h-full z-50 flex md:flex-col items-center justify-around md:justify-center md:space-y-12 p-4">
        <div className="hidden md:block mb-10"><Logo /></div>
        <NavItem icon={LayoutDashboard} tab="dashboard" />
        <NavItem icon={Calendar} tab="scheduler" />
        <NavItem icon={Wallet} tab="finance" />
        <NavItem icon={ShieldCheck} tab="vault" />
        <NavItem icon={FileText} tab="notes" />
        <button onClick={logout} className="p-3 text-red-500/60 hover:text-red-500 md:mt-auto transition-colors"><LogOut size={20} /></button>
      </nav>

      {viewingFile && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl">
          <div className="relative w-full max-w-5xl h-full max-h-[90vh] flex flex-col items-center justify-center">
            <button onClick={() => setViewingFile(null)} className="absolute -top-12 right-0 p-3 bg-white/10 text-white rounded-full hover:bg-white/20 transition-all z-[130]"><X size={24} /></button>
            <div className="w-full h-full bg-black/40 rounded-3xl overflow-hidden flex items-center justify-center border border-white/10 shadow-2xl">
              {viewingFile.type === 'image' ? (
                <img src={viewingFile.data} className="max-w-full max-h-full object-contain" alt={viewingFile.name} />
              ) : (
                <div className="flex flex-col items-center space-y-4 text-white">
                   <FileText size={64} className="text-[#00E5FF]" />
                   <p className="font-bold">{viewingFile.name}</p>
                   <button onClick={() => handleOpenFile(viewingFile)} className="px-6 py-2 bg-[#00E5FF] text-black rounded-xl font-bold flex items-center space-x-2">
                     <ExternalLink size={18} />
                     <span>Open in Browser</span>
                   </button>
                </div>
              )}
            </div>
            <div className="mt-4 flex space-x-4">
               <a href={viewingFile.data} download={viewingFile.name} className="px-6 py-3 bg-[#00E5FF] text-black rounded-2xl font-bold flex items-center space-x-2 shadow-lg hover:scale-105 active:scale-95 transition-all">
                  <Download size={20} />
                  <span>Download</span>
               </a>
            </div>
          </div>
        </div>
      )}

      {isProfileOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
          <div className="glass w-full max-w-lg rounded-[40px] p-8 space-y-6 relative border border-[var(--border)] max-h-[90vh] overflow-y-auto">
            <button onClick={() => setIsProfileOpen(false)} className="absolute top-6 right-6 p-2 glass rounded-full text-gray-400 hover:text-white transition-all"><X size={20} /></button>
            <div className="text-center space-y-6 pt-4">
              <h2 className="text-2xl font-bold">{t('profile')}</h2>
              <div className="relative inline-block group">
                <div className="w-32 h-32 rounded-full glass border-2 border-[#00E5FF] overflow-hidden flex items-center justify-center bg-[#00E5FF]/10 text-4xl font-bold text-[#00E5FF]">
                  {profile.avatar ? <img src={profile.avatar} className="w-full h-full object-cover" /> : currentUser.name[0].toUpperCase()}
                </div>
                <label className="absolute bottom-1 right-1 p-3 bg-[#00E5FF] text-black rounded-full cursor-pointer hover:scale-110 active:scale-95 transition-all shadow-xl">
                  <Camera size={20} />
                  <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
                </label>
              </div>
              <div className="space-y-4 text-left">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase text-[var(--text-muted)] font-bold ml-1">{t('name')}</label>
                  <div className="glass px-4 py-3 flex items-center space-x-3 opacity-60">
                    <User size={18} className="text-[#00E5FF]" />
                    <span className="font-bold">{currentUser.name}</span>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase text-[var(--text-muted)] font-bold ml-1">{t('dob')}</label>
                    <div className="relative">
                      <Cake size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                      <input type="date" value={profile.dob} onChange={e => setProfile({...profile, dob: e.target.value})} className="w-full pl-12 glass" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase text-[var(--text-muted)] font-bold ml-1">{t('mobile')}</label>
                    <div className="relative">
                      <Phone size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                      <input type="tel" value={profile.mobile} onChange={e => setProfile({...profile, mobile: e.target.value})} placeholder="01XXX-XXXXXX" className="w-full pl-12 glass" />
                    </div>
                  </div>
                </div>
                <button onClick={() => setIsProfileOpen(false)} className="w-full py-4 bg-[#00E5FF] text-black font-bold rounded-2xl shadow-lg hover:bg-[#00E5FF]/80 transition-all">{t('saveProfile')}</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <header className="p-6 md:p-10 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t(activeTab)}</h1>
          <p className="text-[var(--text-muted)] text-sm">{t('welcome')}, {currentUser.name}!</p>
        </div>
        <div className="flex items-center space-x-4">
          <SettingsPanel />
          <button 
            onClick={() => setIsProfileOpen(true)}
            className="w-12 h-12 rounded-full glass overflow-hidden border border-[var(--border)] flex items-center justify-center bg-[#00E5FF]/10 text-[#00E5FF] font-bold hover:border-[#00E5FF] transition-all cursor-pointer shadow-md"
          >
            {profile.avatar ? <img src={profile.avatar} className="w-full h-full object-cover" /> : currentUser.name[0].toUpperCase()}
          </button>
        </div>
      </header>

      <main className="flex-1 px-6 md:px-10 overflow-y-auto pb-10">
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="glass p-6 rounded-3xl space-y-4 relative overflow-hidden group border border-[var(--border)]">
                <p className="text-[var(--text-muted)] text-sm font-medium uppercase">{t('netWorth')}</p>
                <h2 className="text-4xl font-bold tracking-tight">৳{netWorth.toLocaleString()}</h2>
                <div className="text-emerald-400 text-sm flex items-center space-x-2"><TrendingUp size={14} /> <span>Stable</span></div>
              </div>
              <div className="glass p-6 rounded-3xl space-y-4 border border-[var(--border)]">
                <p className="text-[var(--text-muted)] text-sm font-medium uppercase">{t('todayTasks')}</p>
                <div className="space-y-3">
                  {tasks.filter(t => !t.completed).slice(0, 3).map(tk => (
                    <div key={tk.id} className="flex items-center space-x-3 text-sm">
                      <div className="w-2 h-2 rounded-full bg-[#00E5FF]" />
                      <span className="truncate">{tk.title}</span>
                    </div>
                  ))}
                  {tasks.filter(t => !t.completed).length === 0 && <p className="text-gray-500 text-sm">{t('noTasks')}</p>}
                </div>
              </div>
              <div className="glass p-6 rounded-3xl space-y-4 border border-[var(--border)]">
                <p className="text-[var(--text-muted)] text-sm font-medium uppercase">{t('secretFiles')}</p>
                <div className="flex space-x-2 overflow-x-auto pb-2 hide-scrollbar">
                  {vault.slice(0, 4).map(v => (
                    <div key={v.id} onClick={() => handleOpenFile(v)} className="w-16 h-16 rounded-xl glass flex-shrink-0 overflow-hidden border border-[var(--border)] cursor-pointer hover:border-[#00E5FF] transition-all">
                      {v.type === 'image' ? <img src={v.data} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-[#00E5FF]"><FileText size={20} /></div>}
                    </div>
                  ))}
                  {vault.length === 0 && <div className="w-16 h-16 rounded-xl glass flex items-center justify-center opacity-30 border border-[var(--border)]"><ShieldCheck size={20} /></div>}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'finance' && (
          <div className="space-y-6 max-w-5xl mx-auto">
            {/* Sub-Navigation for Finance */}
            <div className="flex bg-gray-500/10 p-1 rounded-2xl border border-[var(--border)] mb-6">
              <button 
                onClick={() => setFinanceSubTab('ledger')} 
                className={`flex-1 py-3 rounded-xl text-sm font-bold flex items-center justify-center space-x-2 transition-all ${financeSubTab === 'ledger' ? 'bg-[#00E5FF] text-black shadow-md' : 'text-gray-400'}`}
              >
                <ReceiptText size={18} /><span>{t('ledger')}</span>
              </button>
              <button 
                onClick={() => setFinanceSubTab('debts')} 
                className={`flex-1 py-3 rounded-xl text-sm font-bold flex items-center justify-center space-x-2 transition-all ${financeSubTab === 'debts' ? 'bg-[#00E5FF] text-black shadow-md' : 'text-gray-400'}`}
              >
                <HandCoins size={18} /><span>{t('debtManager')}</span>
              </button>
            </div>

            {financeSubTab === 'ledger' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="glass p-8 rounded-[40px] text-center flex flex-col justify-center border border-[var(--border)]">
                    <p className="text-[var(--text-muted)] text-sm mb-2 uppercase">{t('balance')}</p>
                    <h2 className="text-5xl font-bold neon-text">৳{totalBalance.toLocaleString()}</h2>
                  </div>
                  <div className="glass p-6 rounded-[40px] space-y-4 border border-[var(--border)]">
                    <h3 className="font-semibold">{t('addRecord')}</h3>
                    <form className="space-y-3" onSubmit={(e) => {
                      e.preventDefault();
                      const form = e.target as any;
                      const amt = parseFloat(form.amount.value);
                      if (isNaN(amt)) return;
                      setFinance([{ 
                        id: Math.random().toString(36).substr(2, 9), 
                        type: form.type.value, 
                        amount: amt, 
                        category: form.category.value, 
                        description: form.description.value, 
                        date: new Date().toISOString() 
                      }, ...finance]);
                      form.reset();
                    }}>
                      <div className="flex space-x-2">
                        <select name="type" className="glass flex-1 text-xs">
                          <option value="expense">{t('expense')}</option>
                          <option value="income">{t('income')}</option>
                        </select>
                        <input name="amount" type="number" step="0.01" placeholder={t('amount')} className="glass flex-1 text-xs" required />
                      </div>
                      <input name="category" placeholder={t('placeholderCat')} className="w-full glass text-xs" required />
                      <input name="description" placeholder={t('placeholderDesc')} className="w-full glass text-xs" />
                      <button type="submit" className="w-full py-3 bg-[#00E5FF] text-black font-bold rounded-xl shadow-md hover:bg-[#00E5FF]/80 transition-colors">{t('save')}</button>
                    </form>
                  </div>
                </div>
                <div className="glass rounded-[40px] overflow-hidden divide-y divide-[var(--border)] border border-[var(--border)]">
                  {finance.length > 0 ? finance.map(f => (
                    <div key={f.id} className="p-4 flex items-center justify-between group hover:bg-gray-500/5 transition-colors">
                      <div className="flex items-center space-x-4">
                        <div className={`p-3 rounded-2xl ${f.type === 'income' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                          {f.type === 'income' ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
                        </div>
                        <div>
                          <p className="font-medium">{f.category}</p>
                          <p className="text-xs text-[var(--text-muted)]">{f.description || (new Date(f.date).toLocaleDateString())}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <p className={`font-bold ${f.type === 'income' ? 'text-emerald-400' : 'text-red-400'}`}>৳{f.amount.toLocaleString()}</p>
                        <button onClick={() => setFinance(finance.filter(x => x.id !== f.id))} className="opacity-0 group-hover:opacity-100 text-red-500 transition-opacity p-2 hover:bg-red-500/10 rounded-lg"><Trash2 size={16} /></button>
                      </div>
                    </div>
                  )) : (
                    <div className="p-10 text-center text-gray-500">{t('noFinance')}</div>
                  )}
                </div>
              </div>
            )}

            {financeSubTab === 'debts' && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
                {/* Add Debt Form */}
                <div className="glass p-8 rounded-[40px] border border-[var(--border)]">
                  <h3 className="text-xl font-bold mb-6 flex items-center space-x-2">
                    <HandCoins className="text-[#00E5FF]" />
                    <span>Manage Debt / Credit</span>
                  </h3>
                  <form className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" onSubmit={(e) => {
                    e.preventDefault();
                    const form = e.target as any;
                    const entry: DebtEntry = {
                      id: Date.now().toString(),
                      type: form.type.value,
                      contactName: form.contactName.value,
                      amount: parseFloat(form.amount.value),
                      transactionDate: form.transactionDate.value || new Date().toISOString().split('T')[0],
                      dueDate: form.dueDate.value,
                      description: form.description.value
                    };
                    setDebts([entry, ...debts]);
                    form.reset();
                  }}>
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase text-[var(--text-muted)] font-bold ml-1">Type</label>
                      <select name="type" className="w-full glass">
                        <option value="payable">{t('accountsPayable')}</option>
                        <option value="receivable">{t('accountsReceivable')}</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase text-[var(--text-muted)] font-bold ml-1">{t('contactName')}</label>
                      <input name="contactName" className="w-full glass" placeholder="e.g. Rahim, Bank" required />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase text-[var(--text-muted)] font-bold ml-1">{t('amount')}</label>
                      <input name="amount" type="number" className="w-full glass" placeholder="0.00" required />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase text-[var(--text-muted)] font-bold ml-1">{t('transactionDate')}</label>
                      <input name="transactionDate" type="date" className="w-full glass" defaultValue={new Date().toISOString().split('T')[0]} />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase text-[var(--text-muted)] font-bold ml-1">{t('dueDate')}</label>
                      <input name="dueDate" type="date" className="w-full glass" required />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase text-[var(--text-muted)] font-bold ml-1">{t('desc')}</label>
                      <input name="description" className="w-full glass" placeholder="Why?" />
                    </div>
                    <div className="md:col-span-2 lg:col-span-3 pt-2">
                      <button type="submit" className="w-full py-4 bg-[#00E5FF] text-black font-bold rounded-2xl shadow-lg hover:bg-[#00E5FF]/80 transition-all">Record Debt Entry</button>
                    </div>
                  </form>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Accounts Payable (I Owe) */}
                  <div className="space-y-4">
                    <h4 className="text-lg font-bold px-2 text-red-400 flex items-center space-x-2">
                      <Users size={20} />
                      <span>{t('accountsPayable')} ({t('iOwe')})</span>
                    </h4>
                    <div className="space-y-3">
                      {debts.filter(d => d.type === 'payable').length > 0 ? debts.filter(d => d.type === 'payable').map(d => (
                        <div key={d.id} className="glass p-5 rounded-3xl border border-red-500/20 hover:bg-red-500/5 transition-all group relative">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <p className="font-bold text-lg">{d.contactName}</p>
                              <p className="text-xs text-[var(--text-muted)]">{d.description}</p>
                            </div>
                            <p className="text-xl font-bold text-red-400">৳{d.amount.toLocaleString()}</p>
                          </div>
                          <div className="flex justify-between text-[10px] font-bold uppercase text-[var(--text-muted)] mt-4">
                            <span>{t('transactionDate')}: {d.transactionDate}</span>
                            <span className="text-red-300">Due: {d.dueDate}</span>
                          </div>
                          <button onClick={() => setDebts(debts.filter(x => x.id !== d.id))} className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-all"><Trash2 size={16} /></button>
                        </div>
                      )) : (
                        <div className="p-10 text-center glass rounded-3xl opacity-30">No Payable Accounts</div>
                      )}
                    </div>
                  </div>

                  {/* Accounts Receivable (Owes Me) */}
                  <div className="space-y-4">
                    <h4 className="text-lg font-bold px-2 text-emerald-400 flex items-center space-x-2">
                      <HandCoins size={20} />
                      <span>{t('accountsReceivable')} ({t('owesMe')})</span>
                    </h4>
                    <div className="space-y-3">
                      {debts.filter(d => d.type === 'receivable').length > 0 ? debts.filter(d => d.type === 'receivable').map(d => (
                        <div key={d.id} className="glass p-5 rounded-3xl border border-emerald-500/20 hover:bg-emerald-500/5 transition-all group relative">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <p className="font-bold text-lg">{d.contactName}</p>
                              <p className="text-xs text-[var(--text-muted)]">{d.description}</p>
                            </div>
                            <p className="text-xl font-bold text-emerald-400">৳{d.amount.toLocaleString()}</p>
                          </div>
                          <div className="flex justify-between text-[10px] font-bold uppercase text-[var(--text-muted)] mt-4">
                            <span>{t('transactionDate')}: {d.transactionDate}</span>
                            <span className="text-emerald-300">Due: {d.dueDate}</span>
                          </div>
                          <button onClick={() => setDebts(debts.filter(x => x.id !== d.id))} className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-all"><Trash2 size={16} /></button>
                        </div>
                      )) : (
                        <div className="p-10 text-center glass rounded-3xl opacity-30">No Receivable Accounts</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'scheduler' && (
          <div className="space-y-6 max-w-4xl">
            <div className="glass p-6 rounded-[40px] border border-[var(--border)]">
              <form className="space-y-4" onSubmit={(e) => {
                e.preventDefault();
                const form = e.target as any;
                const date = form.date.value || new Date().toISOString().split('T')[0];
                setTasks([{ id: Date.now().toString(), title: form.title.value, time: form.time.value, date: date, category: 'General', completed: false }, ...tasks]);
                form.reset();
              }}>
                <input name="title" placeholder={t('titleLabel')} className="w-full glass" required />
                <div className="flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-2">
                  <div className="flex-1 space-y-1">
                    <label className="text-[10px] uppercase text-[var(--text-muted)] font-bold ml-1">{t('dateLabel')}</label>
                    <input name="date" type="date" className="w-full glass" required defaultValue={new Date().toISOString().split('T')[0]} />
                  </div>
                  <div className="flex-1 space-y-1">
                    <label className="text-[10px] uppercase text-[var(--text-muted)] font-bold ml-1">{t('timeLabel')}</label>
                    <input name="time" type="time" className="w-full glass" required />
                  </div>
                  <div className="flex items-end">
                    <button className="w-full md:w-auto h-[46px] bg-[#00E5FF] text-black px-8 rounded-xl font-bold shadow-md hover:bg-[#00E5FF]/80 transition-all">{t('save')}</button>
                  </div>
                </div>
              </form>
            </div>
            <div className="space-y-4">
              {tasks.length > 0 ? tasks.sort((a,b) => b.date.localeCompare(a.date)).map(tk => (
                <div key={tk.id} className="glass p-5 rounded-3xl flex items-center justify-between group border border-[var(--border)] hover:bg-gray-500/5 transition-colors">
                  <div className="flex items-center space-x-4">
                    <button onClick={() => setTasks(tasks.map(x => x.id === tk.id ? {...x, completed: !x.completed} : x))}>
                      {tk.completed ? <CheckCircle2 className="text-emerald-500" /> : <Circle className="text-[#00E5FF]" />}
                    </button>
                    <div>
                      <h4 className={`font-bold ${tk.completed ? 'line-through opacity-40' : ''}`}>{tk.title}</h4>
                      <div className="flex items-center space-x-2 text-[var(--text-muted)] text-[10px] font-bold uppercase">
                        <Calendar size={10} /><span>{tk.date}</span>
                        <Clock size={10} className="ml-1" /><span>{tk.time}</span>
                      </div>
                    </div>
                  </div>
                  <button onClick={() => setTasks(tasks.filter(x => x.id !== tk.id))} className="opacity-0 group-hover:opacity-100 text-red-500 p-2 hover:bg-red-500/10 rounded-lg transition-all"><Trash2 size={18} /></button>
                </div>
              )) : (
                <div className="p-10 text-center text-gray-500 glass rounded-3xl border border-[var(--border)]">{t('noTasks')}</div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'vault' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold">{t('secretFiles')}</h2>
              <label className="glass px-4 py-2 rounded-xl text-sm flex items-center space-x-2 cursor-pointer hover:bg-gray-500/10 border border-[var(--border)] transition-colors">
                <PlusCircle size={18} /><span>{t('upload')}</span>
                <input type="file" className="hidden" onChange={e => {
                  const f = e.target.files?.[0];
                  if(f) {
                    const r = new FileReader();
                    r.onload = re => setVault([{ id: Date.now().toString(), name: f.name, type: f.type.startsWith('image') ? 'image' : 'pdf', data: re.target?.result as string, date: new Date().toISOString() }, ...vault]);
                    r.readAsDataURL(f);
                  }
                }} />
              </label>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {vault.map(v => (
                <div key={v.id} className="aspect-square glass rounded-[30px] overflow-hidden relative group border border-[var(--border)] shadow-sm">
                  {v.type === 'image' ? <img src={v.data} className="w-full h-full object-cover" /> : <div className="w-full h-full flex flex-col items-center justify-center"><FileText size={40} className="text-[#00E5FF] mb-2" /><p className="text-[10px] truncate w-full px-2 text-center">{v.name}</p></div>}
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-opacity space-y-2">
                    <button onClick={() => handleOpenFile(v)} className="bg-[#00E5FF] p-3 rounded-full text-black shadow-lg transform scale-90 group-hover:scale-100 transition-transform">
                      {v.type === 'pdf' ? <ExternalLink size={20} /> : <Eye size={20} />}
                    </button>
                    <button onClick={() => setVault(vault.filter(x => x.id !== v.id))} className="bg-red-500 p-3 rounded-full text-white shadow-lg transform scale-90 group-hover:scale-100 transition-transform"><Trash2 size={20} /></button>
                  </div>
                </div>
              ))}
              {vault.length === 0 && <div className="col-span-full py-20 text-center text-gray-500 opacity-50">{t('secretFiles')} (Empty)</div>}
            </div>
          </div>
        )}

        {activeTab === 'notes' && (
          <div className="space-y-6">
            <div className="flex space-x-2">
              <button onClick={addNote} className="flex-1 py-4 bg-[#00E5FF] text-black rounded-3xl font-bold flex items-center justify-center space-x-2 shadow-md hover:bg-[#00E5FF]/80 transition-all">
                <Plus size={20} />
                <span>{t('noteAction')}</span>
              </button>
            </div>
            <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
              {notes.length > 0 ? notes.map(n => (
                <div key={n.id} className="break-inside-avoid glass p-6 rounded-3xl relative group border border-[var(--border)] hover:border-[#00E5FF]/40 transition-all">
                  {editingNoteId === n.id ? (
                    <div className="space-y-4">
                      <textarea autoFocus value={n.content} onChange={e => setNotes(notes.map(x => x.id === n.id ? {...x, content: e.target.value} : x))} className="w-full bg-transparent p-0 border-none resize-none focus:ring-0 text-sm h-32" />
                      <button onClick={() => setEditingNoteId(null)} className="w-full py-2 bg-[#00E5FF]/10 text-[#00E5FF] rounded-xl font-bold hover:bg-[#00E5FF]/20 transition-all">{t('save')}</button>
                    </div>
                  ) : (
                    <>
                      <p className="text-sm whitespace-pre-wrap">{n.content || '...'}</p>
                      <div className="mt-4 pt-4 border-t border-[var(--border)] flex justify-between items-center text-[10px] text-[var(--text-muted)] font-bold uppercase tracking-widest">
                        <span>{new Date(n.date).toLocaleDateString()}</span>
                        <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => setEditingNoteId(n.id)} className="text-[#00E5FF] p-2 hover:bg-[#00E5FF]/10 rounded-lg"><Edit3 size={16} /></button>
                          <button onClick={() => setNotes(notes.filter(x => x.id !== n.id))} className="text-red-500 p-2 hover:bg-red-500/10 rounded-lg"><Trash2 size={16} /></button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )) : (
                <div className="col-span-full py-20 text-center text-gray-500 opacity-50">{t('noNotes')}</div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<App />);