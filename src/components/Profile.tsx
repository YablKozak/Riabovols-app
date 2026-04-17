import React, { useState } from 'react';
import { auth, db } from '../firebase';
import { updateProfile, updatePassword } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';
import { motion } from 'motion/react';
import { Camera, Lock, Bell, BellOff, CheckCircle } from 'lucide-react';

export default function Profile({ userData }: { userData: any }) {
  const [newAvatar, setNewAvatar] = useState(userData?.avatarUrl || '');
  const [newPassword, setNewPassword] = useState('');
  const [notifDays, setNotifDays] = useState(userData?.notificationDaysBefore || 3);
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const updateAvatar = async () => {
    if (!auth.currentUser) return;
    setLoading(true);
    try {
      await updateProfile(auth.currentUser, { photoURL: newAvatar });
      await updateDoc(doc(db, 'users', auth.currentUser.uid), { avatarUrl: newAvatar });
      setMsg('Аватарку оновлено!');
    } catch (e) {
      setMsg('Помилка оновлення аватарки');
    } finally {
      setLoading(false);
    }
  };

  const updateNotifDays = async (val: number) => {
    if (!auth.currentUser) return;
    setNotifDays(val);
    try {
      await updateDoc(doc(db, 'users', auth.currentUser.uid), { notificationDaysBefore: val });
    } catch (e) {
      console.error(e);
    }
  };

  const requestPermission = () => {
    if (!("Notification" in window)) return;
    Notification.requestPermission().then(permission => {
      if (permission === 'granted') {
        setMsg('Тепер ви будете отримувати браузерні сповіщення!');
      }
    });
  };

  const changePass = async () => {
    if (!auth.currentUser || !newPassword) return;
    setLoading(true);
    try {
      await updatePassword(auth.currentUser, newPassword);
      setMsg('Пароль змінено!');
      setNewPassword('');
    } catch (e) {
      setMsg('Помилка! Спробуйте перелогінитись перед заміною пароля.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-stone-900 rounded-3xl p-6 shadow-sm border border-stone-200 dark:border-stone-800 transition-colors duration-300">
      <h2 className="text-2xl font-serif font-bold mb-6 dark:text-stone-100">👤 Ваш Профіль</h2>
      
      <div className="space-y-8">
        <div className="space-y-4">
          <label className="text-xs font-bold uppercase tracking-widest text-stone-400 dark:text-stone-500">Avatar URL</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={newAvatar}
              onChange={(e) => setNewAvatar(e.target.value)}
              className="flex-1 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl px-4 py-2 text-sm dark:text-stone-100"
              placeholder="https://..."
            />
            <button 
              onClick={updateAvatar}
              className="bg-orange-500 text-white p-2 rounded-xl hover:bg-orange-600 transition-colors shadow-lg shadow-orange-500/20"
            >
              <Camera size={20} />
            </button>
          </div>
          {newAvatar && (
            <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-orange-200 dark:border-orange-500/50 mx-auto">
              <img src={newAvatar} alt="preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
          )}
        </div>

        <div className="space-y-4 pt-6 border-t border-stone-100 dark:border-stone-800">
          <label className="text-xs font-bold uppercase tracking-widest text-stone-400 dark:text-stone-500 flex items-center gap-2">
            <Bell size={14} /> Сповіщення про дні народження
          </label>
          <div className="space-y-3">
            <p className="text-sm text-stone-600 dark:text-stone-400">
              Нагадувати мені за <span className="font-bold text-orange-500">{notifDays}</span> {notifDays === 1 ? 'день' : 'дні(в)'} до події.
            </p>
            <input 
              type="range" 
              min="1" 
              max="14" 
              value={notifDays} 
              onChange={(e) => updateNotifDays(parseInt(e.target.value))}
              className="w-full h-2 bg-stone-100 dark:bg-stone-800 rounded-lg appearance-none cursor-pointer accent-orange-500"
            />
            <button 
              onClick={requestPermission}
              className="w-full py-2 px-4 rounded-xl border border-orange-200 dark:border-stone-700 text-sm font-bold text-orange-600 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-500/10 transition-colors"
            >
              Увімкнути браузерні сповіщення
            </button>
          </div>
        </div>

        <div className="space-y-4 pt-6 border-t border-stone-100 dark:border-stone-800">
          <div className="flex gap-2">
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="flex-1 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl px-4 py-2 text-sm dark:text-stone-100"
              placeholder="Новий пароль"
            />
            <button 
              onClick={changePass}
              className="bg-stone-900 dark:bg-stone-950 text-white p-2 rounded-xl hover:bg-black transition-colors"
            >
              <Lock size={20} />
            </button>
          </div>
        </div>

        {msg && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} className="text-center text-sm font-bold text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-500/10 p-2 rounded-lg">
            {msg}
          </motion.div>
        )}
      </div>
    </div>
  );
}
