import React, { useState } from 'react';
import { auth, loginEmail, registerEmail, db } from '../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { MEMBERS, Branch, Role } from '../constants';
import { motion } from 'motion/react';
import { KeyRound, Mail, Sparkles, UserPlus } from 'lucide-react';

export default function Login() {
  const [birthday, setBirthday] = useState(''); 
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const cleanBday = birthday.trim();
    const email = `${cleanBday.replace(/\./g, '')}@family.com`;
    
    try {
      if (isRegistering) {
        // Find if user data exists in constants
        const member = MEMBERS.find(m => m.birthday === cleanBday);
        if (!member) {
          setError('Член сім\'ї з такою датою народження не знайдений у списку');
          setLoading(false);
          return;
        }

        const userCredential = await registerEmail(email, password);
        // Create Firestore profile
        await setDoc(doc(db, 'users', userCredential.user.uid), {
          uid: userCredential.user.uid,
          name: member.name,
          birthday: member.birthday,
          branch: member.branch,
          role: member.role,
          avatarUrl: ''
        });
      } else {
        await loginEmail(email, password);
      }
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/email-already-in-use') {
        setError('Цей акаунт вже зареєстрований. Спробуйте увійти.');
      } else if (err.code === 'auth/weak-password') {
        setError('Пароль занадто короткий (мін. 6 символів)');
      } else {
        setError('Невірний пароль або дата народження');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f5f0] dark:bg-stone-950 flex items-center justify-center p-6 transition-colors duration-300">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full bg-white dark:bg-stone-900 rounded-[40px] shadow-2xl p-8 border border-stone-200 dark:border-stone-800"
      >
        <div className="w-16 h-16 bg-orange-100 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400 rounded-2xl mx-auto flex items-center justify-center mb-6">
          {isRegistering ? <UserPlus size={32} /> : <KeyRound size={32} />}
        </div>
        <h1 className="text-3xl font-serif font-bold text-center text-stone-800 dark:text-stone-100 mb-2">Організація Шести</h1>
        <p className="text-stone-500 dark:text-stone-400 text-center mb-8 italic text-sm">
          {isRegistering ? 'Реєстрація вашого сімейного акаунту' : 'Введіть свою дату народження як юзернейм'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-stone-400 dark:text-stone-500 mb-1 ml-1 block">Дата народження (DD.MM.YYYY)</label>
            <input
              type="text"
              placeholder="напр. 13.06.2009"
              value={birthday}
              onChange={(e) => setBirthday(e.target.value)}
              className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-400 font-mono dark:text-stone-100"
              required
            />
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-stone-400 dark:text-stone-500 mb-1 ml-1 block">Пароль</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-400 dark:text-stone-100"
              required
              minLength={6}
            />
          </div>
          
          {error && <p className="text-red-500 text-xs text-center font-bold px-2">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-stone-900 dark:bg-orange-500 text-white rounded-2xl py-4 font-bold hover:bg-stone-800 dark:hover:bg-orange-600 transition-colors disabled:opacity-50 shadow-lg"
          >
            {loading ? 'Обробка...' : isRegistering ? 'Зареєструватись' : 'Увійти'}
          </button>
        </form>

        <button 
          onClick={() => setIsRegistering(!isRegistering)}
          className="w-full mt-4 text-xs font-bold text-orange-600 dark:text-orange-400 uppercase tracking-widest hover:underline"
        >
          {isRegistering ? 'Вже є акаунт? Увійти' : 'Перший раз? Реєстрація'}
        </button>

        <div className="mt-8 pt-6 border-t border-stone-100 dark:border-stone-800 text-center">
          <p className="text-[10px] text-stone-400 dark:text-stone-500 leading-relaxed uppercase tracking-tighter">
            Пароль можна змінити після входу у профілі
          </p>
        </div>
      </motion.div>
    </div>
  );
}
