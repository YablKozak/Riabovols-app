import React, { useEffect, useState } from 'react';
import { MEMBERS, getDaysToBirthday } from '../constants';
import { Bell, Cake, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Notifications({ userData, onClose }: { userData: any, onClose: () => void }) {
  const [upcoming, setUpcoming] = useState<any[]>([]);
  const threshold = userData?.notificationDaysBefore || 3;

  useEffect(() => {
    const list = MEMBERS.filter(m => {
      const d = getDaysToBirthday(m.birthday);
      return d >= 0 && d <= threshold;
    }).sort((a, b) => getDaysToBirthday(a.birthday) - getDaysToBirthday(b.birthday));
    
    setUpcoming(list);

    // Trigger browser notification for the closest one if not already notified today
    if (Notification.permission === 'granted' && list.length > 0) {
      const closest = list[0];
      const days = getDaysToBirthday(closest.birthday);
      const storageKey = `notified-${closest.name}-${new Date().toDateString()}`;
      
      if (!localStorage.getItem(storageKey)) {
        new Notification("Наближається День Народження! 🎉", {
          body: days === 0 
            ? `Сьогодні святкує ${closest.name}! 🎂` 
            : `Через ${days} дні(в) у ${closest.name} День Народження!`,
          icon: "/favicon.ico"
        });
        localStorage.setItem(storageKey, 'true');
      }
    }
  }, [userData, threshold]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="absolute top-16 right-0 w-80 bg-white dark:bg-stone-900 rounded-3xl shadow-2xl border border-stone-200 dark:border-stone-800 z-[60] overflow-hidden"
    >
      <div className="p-4 bg-orange-500 text-white flex justify-between items-center">
        <div className="flex items-center gap-2 font-bold">
          <Bell size={18} />
          Сповіщення
        </div>
        <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-lg transition-colors">
          <X size={18} />
        </button>
      </div>

      <div className="max-h-96 overflow-y-auto p-4 space-y-3">
        {upcoming.length === 0 ? (
          <p className="text-center text-stone-400 py-8 text-sm italic">
            На найближчі {threshold} дні(в) свят не заплановано
          </p>
        ) : (
          upcoming.map((m) => {
            const days = getDaysToBirthday(m.birthday);
            return (
              <div key={m.name} className="flex items-center gap-3 p-3 bg-stone-50 dark:bg-stone-800 rounded-2xl border border-stone-100 dark:border-stone-700">
                <div className="w-10 h-10 rounded-full bg-orange-100 dark:bg-orange-500/10 flex items-center justify-center text-orange-600 dark:text-orange-400">
                  <Cake size={20} />
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-sm dark:text-stone-100">{m.name}</h4>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    {days === 0 ? 'Сьогодні святкує! 🎉' : `Через ${days} дні(в)`}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="p-4 bg-stone-50 dark:bg-stone-800/50 border-t border-stone-100 dark:border-stone-800">
        <p className="text-[10px] text-stone-400 uppercase font-bold tracking-widest text-center">
          Налаштування у профілі
        </p>
      </div>
    </motion.div>
  );
}
