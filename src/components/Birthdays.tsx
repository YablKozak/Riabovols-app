import { MEMBERS, getDaysToBirthday } from '../constants';
import { motion } from 'motion/react';
import { Cake, Dog } from 'lucide-react';

export default function Birthdays() {
  const sortedMembers = [...MEMBERS].sort((a, b) => getDaysToBirthday(a.birthday) - getDaysToBirthday(b.birthday));

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-serif font-bold text-stone-800 dark:text-stone-100 mb-6 px-2">📅 Дні Народження</h2>
      <div className="grid gap-4">
        {sortedMembers.map((member, index) => {
          const daysLeft = getDaysToBirthday(member.birthday);
          return (
            <motion.div
              key={member.name}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`p-4 rounded-2xl flex items-center justify-between border transition-all duration-300 ${
                daysLeft === 0 
                  ? 'bg-orange-500 text-white border-orange-600 shadow-lg shadow-orange-500/30' 
                  : 'bg-white dark:bg-stone-900 border-stone-100 dark:border-stone-800 shadow-sm'
              }`}
            >
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
                  daysLeft === 0 ? 'bg-white text-orange-500' : 'bg-orange-50 dark:bg-orange-500/10 text-orange-500'
                }`}>
                  {member.isDog ? <Dog size={24} /> : <Cake size={24} />}
                </div>
                <div>
                  <h3 className="font-bold text-lg dark:text-stone-100">{member.name}</h3>
                  <p className={`text-xs ${daysLeft === 0 ? 'text-orange-100' : 'text-stone-500 dark:text-stone-400'}`}>
                    {member.birthday.slice(0, 5)} {member.role === 'dog' && "(Гарант)"}
                  </p>
                </div>
              </div>
              
              <div className="text-right">
                {daysLeft === 0 ? (
                  <span className="font-bold text-xl animate-bounce inline-block">СЬОГОДНІ! 🎉</span>
                ) : (
                  <div className="flex flex-col items-end">
                    <span className="text-2xl font-serif font-bold leading-none dark:text-orange-400">{daysLeft}</span>
                    <span className="text-[10px] uppercase font-bold tracking-widest opacity-60 dark:text-stone-500">днів залишилось</span>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
