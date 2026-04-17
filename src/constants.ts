import { format, differenceInDays, addYears, isBefore, startOfDay, parse } from 'date-fns';
import { uk } from 'date-fns/locale';

export type Branch = 'znamyanska' | 'ryashivska' | 'portugalska';
export type Role = 'child' | 'parent' | 'dog';

export interface FamilyMember {
  name: string;
  birthday: string; // "DD.MM.YYYY"
  branch: Branch;
  role: Role;
}

export const MEMBERS: FamilyMember[] = [
  { name: 'Олександр', birthday: '13.06.2009', branch: 'znamyanska', role: 'child' },
  { name: 'Гліб', birthday: '24.03.2015', branch: 'znamyanska', role: 'child' },
  { name: 'Оскар', birthday: '01.01.2020', branch: 'znamyanska', role: 'dog' },
  
  { name: 'Софія', birthday: '07.12.2009', branch: 'ryashivska', role: 'child' },
  { name: 'Соломія', birthday: '10.12.2011', branch: 'ryashivska', role: 'child' },
  { name: 'Яків (Яша)', birthday: '18.05.2014', branch: 'ryashivska', role: 'child' },
  
  { name: 'Меланія', birthday: '10.04.2024', branch: 'portugalska', role: 'child' },

  // Батьки Знам'янка
  { name: 'Женя-тато', birthday: '18.08.1979', branch: 'znamyanska', role: 'parent' },
  { name: 'Галя-мама', birthday: '08.02.1985', branch: 'znamyanska', role: 'parent' },

  // Батьки Ряшів
  { name: 'Сергій-тато', birthday: '11.04.1977', branch: 'ryashivska', role: 'parent' },
  { name: 'Ганна-мама', birthday: '24.05.1981', branch: 'ryashivska', role: 'parent' },

  // Батьки Португалія
  { name: 'Павло-тато', birthday: '01.01.1980', branch: 'portugalska', role: 'parent' }, 
  { name: 'Олена-мама', birthday: '24.02.1992', branch: 'portugalska', role: 'parent' },
];

export const BRANCH_NAMES: Record<Branch, string> = {
  znamyanska: "Знам'янська гілка",
  ryashivska: "Ряшівська гілка",
  portugalska: "Португальська гілка"
};

export const getNextBirthday = (birthdayStr: string) => {
  const today = startOfDay(new Date());
  const [day, month, year] = birthdayStr.split('.').map(Number);
  
  let nextBday = new Date(today.getFullYear(), month - 1, day);
  
  if (isBefore(nextBday, today)) {
    nextBday = addYears(nextBday, 1);
  }
  
  return nextBday;
};

export const getDaysToBirthday = (birthdayStr: string) => {
  const next = getNextBirthday(birthdayStr);
  const today = startOfDay(new Date());
  return differenceInDays(next, today);
};
