import React, { useState, useEffect } from 'react';
import { auth, signIn, signOut } from './firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import Chat from './components/Chat';
import Birthdays from './components/Birthdays';
import Constitution from './components/Constitution';
import Login from './components/Login';
import Profile from './components/Profile';
import Notifications from './components/Notifications';
import { motion, AnimatePresence } from 'motion/react';
import { Users, MessageCircle, FileText, Gift, LogOut, Shield, User as UserIcon, Moon, Sun, Bell } from 'lucide-react';
import { doc, getDoc, onSnapshot as fsOnSnapshot } from 'firebase/firestore';
import { db } from './firebase';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showNotifications, setShowNotifications] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'birthdays' | 'constitution' | 'profile'>('birthdays');
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('family-dark-mode') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('family-dark-mode', darkMode.toString());
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (!u) {
        setUserData(null);
        setLoading(false);
      }
    });
  }, []);

  useEffect(() => {
    if (user) {
      const unsubscribe = fsOnSnapshot(doc(db, 'users', user.uid), (docSnap) => {
        setUserData(docSnap.data());
        setLoading(false);
      });
      return () => unsubscribe();
    }
  }, [user]);

  if (loading) return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center">
      <div className="animate-pulse text-stone-400 font-serif">Завантаження...</div>
    </div>
  );

  if (!user) return <Login />;

  return (
    <div className={`min-h-screen bg-[#f5f5f0] dark:bg-stone-950 transition-colors duration-300 pb-24 md:pb-6 ${darkMode ? 'dark' : ''}`}>
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 bg-white/80 dark:bg-stone-900/80 backdrop-blur-md border-b border-stone-200 dark:border-stone-800 z-50 px-6 py-4 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center text-white font-serif font-bold text-xl shadow-lg shadow-orange-500/20">6</div>
          <div className="hidden sm:block">
            <h1 className="text-xl font-serif font-bold text-stone-800 dark:text-stone-100">Організація Шести</h1>
            {userData && <p className="text-[10px] text-orange-600 dark:text-orange-400 uppercase font-black tracking-widest leading-none mt-0.5">{userData.branch} • {userData.role}</p>}
          </div>
        </div>
        <div className="flex items-center gap-2 md:gap-4 relative">
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className={`p-2 transition-colors relative ${showNotifications ? 'text-orange-500' : 'text-stone-400 hover:text-orange-500'}`}
          >
            <Bell size={20} />
            {/* Simple dot badge if there are upcoming birthdays would be nice, but let's keep it clean */}
          </button>
          
          <AnimatePresence>
            {showNotifications && (
              <Notifications userData={userData} onClose={() => setShowNotifications(false)} />
            )}
          </AnimatePresence>

          <button 
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 text-stone-400 hover:text-orange-500 dark:hover:text-orange-400 transition-colors"
            title="Переключити тему"
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button onClick={() => setActiveTab('profile')} className="w-10 h-10 rounded-full overflow-hidden border-2 border-orange-200 dark:border-orange-500/50 bg-stone-100 dark:bg-stone-800 flex items-center justify-center">
            {userData?.avatarUrl ? <img src={userData.avatarUrl} className="w-full h-full object-cover" referrerPolicy="no-referrer" /> : <UserIcon size={20} className="text-stone-400 dark:text-stone-500" />}
          </button>
          <button 
            onClick={signOut}
            className="p-2 text-stone-400 hover:text-red-500 transition-colors"
          >
            <LogOut size={20} />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto pt-28 px-4 pb-20">
        <AnimatePresence mode="wait">
          {activeTab === 'chat' && (
            <motion.div key="chat" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <Chat userData={userData} />
            </motion.div>
          )}
          {activeTab === 'birthdays' && (
            <motion.div key="birthdays" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <Birthdays />
            </motion.div>
          )}
          {activeTab === 'constitution' && (
            <motion.div key="constitution" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <Constitution />
            </motion.div>
          )}
          {activeTab === 'profile' && (
            <motion.div key="profile" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <Profile userData={userData} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Navigation Rail / Bottom Nav */}
      <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-stone-900 dark:bg-stone-800 rounded-full px-4 py-2 flex items-center gap-2 shadow-2xl border border-white/10 z-50">
        <button
          onClick={() => setActiveTab('birthdays')}
          className={`flex items-center gap-2 px-4 py-3 rounded-full transition-all ${
            activeTab === 'birthdays' ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/30' : 'text-stone-400 hover:text-white'
          }`}
        >
          <Gift size={20} />
          {activeTab === 'birthdays' && <span className="font-bold text-sm">Дні Н.</span>}
        </button>
        <button
          onClick={() => setActiveTab('chat')}
          className={`flex items-center gap-2 px-4 py-3 rounded-full transition-all ${
            activeTab === 'chat' ? 'bg-orange-500 text-white' : 'text-stone-400 hover:text-white'
          }`}
        >
          <MessageCircle size={20} />
          {activeTab === 'chat' && <span className="font-bold text-sm">Чат</span>}
        </button>
        <button
          onClick={() => setActiveTab('constitution')}
          className={`flex items-center gap-2 px-4 py-3 rounded-full transition-all ${
            activeTab === 'constitution' ? 'bg-orange-500 text-white' : 'text-stone-400 hover:text-white'
          }`}
        >
          <FileText size={20} />
          {activeTab === 'constitution' && <span className="font-bold text-sm">Право</span>}
        </button>
      </nav>
    </div>
  );
}
