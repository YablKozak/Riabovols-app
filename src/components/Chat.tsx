import React, { useState, useEffect, useRef } from 'react';
import { db, auth, OperationType, handleFirestoreError } from '../firebase';
import { collection, addDoc, query, where, orderBy, limit, onSnapshot, serverTimestamp, Timestamp } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { Send, User as UserIcon } from 'lucide-react';

interface Message {
  id: string;
  text: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  channel: string;
  createdAt: Timestamp | null;
}

export default function Chat({ userData }: { userData: any }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [channel, setChannel] = useState<'kids' | 'parents' | 'branch'>('kids');
  const scrollRef = useRef<HTMLDivElement>(null);

  const activeChannel = channel === 'branch' ? userData?.branch : channel;

  useEffect(() => {
    const q = query(
      collection(db, 'messages'), 
      where('channel', '==', activeChannel),
      orderBy('createdAt', 'desc'), 
      limit(50)
    );
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Message[];
      setMessages(msgs.reverse());
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'messages');
    });

    return () => unsubscribe();
  }, [activeChannel]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !auth.currentUser) return;

    try {
      // Small delay loop to ensure user profile is fetched? No, we use auth.currentUser
      await addDoc(collection(db, 'messages'), {
        text: newMessage,
        senderId: auth.currentUser.uid,
        senderName: userData?.name || 'Анонім',
        senderAvatar: userData?.avatarUrl || '',
        channel: activeChannel,
        createdAt: serverTimestamp(),
      });
      setNewMessage('');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'messages');
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] bg-white dark:bg-stone-900 rounded-3xl shadow-sm border border-orange-100 dark:border-stone-800 overflow-hidden transition-colors duration-300">
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth"
      >
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-2 ${msg.senderId === auth.currentUser?.uid ? 'justify-end' : 'justify-start'}`}
            >
              {msg.senderId !== auth.currentUser?.uid && (
                <div className="w-8 h-8 rounded-full overflow-hidden bg-stone-100 dark:bg-stone-800 flex-shrink-0 mt-auto border border-stone-200 dark:border-stone-700">
                   {msg.senderAvatar ? <img src={msg.senderAvatar} className="w-full h-full object-cover" referrerPolicy="no-referrer" /> : <UserIcon size={16} className="m-auto text-stone-400 dark:text-stone-500" />}
                </div>
              )}
              <div className={`max-w-[70%] rounded-2xl px-4 py-2 ${
                msg.senderId === auth.currentUser?.uid 
                  ? 'bg-orange-500 text-white rounded-tr-none' 
                  : 'bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-100 rounded-tl-none'
              }`}>
                {msg.senderId !== auth.currentUser?.uid && (
                  <p className="text-[10px] font-bold uppercase tracking-wider mb-1 opacity-70">
                    {msg.senderName}
                  </p>
                )}
                <p className="text-sm leading-relaxed">{msg.text}</p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="flex border-t border-orange-100 dark:border-stone-800 bg-orange-50/50 dark:bg-stone-900/50">
        <button onClick={() => setChannel('kids')} className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors ${channel === 'kids' ? 'text-orange-600 dark:text-orange-400 bg-white dark:bg-stone-800' : 'text-stone-400'}`}>Children</button>
        <button onClick={() => setChannel('parents')} className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors ${channel === 'parents' ? 'text-orange-600 dark:text-orange-400 bg-white dark:bg-stone-800' : 'text-stone-400'}`}>Parents</button>
        <button onClick={() => setChannel('branch')} className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors ${channel === 'branch' ? 'text-orange-600 dark:text-orange-400 bg-white dark:bg-stone-800' : 'text-stone-400'}`}>Branch</button>
      </div>

      <form onSubmit={sendMessage} className="p-4 bg-stone-50 dark:bg-stone-900/80 border-t border-orange-100 dark:border-stone-800 flex gap-2">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Напишіть щось сестрам і братам..."
          className="flex-1 bg-white dark:bg-stone-800 border border-orange-200 dark:border-stone-700 rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400 text-sm dark:text-stone-100 text-stone-900"
        />
        <button
          type="submit"
          disabled={!newMessage.trim()}
          className="bg-orange-500 text-white p-2 rounded-full hover:bg-orange-600 transition-colors disabled:opacity-50 shadow-lg shadow-orange-500/20"
        >
          <Send size={20} />
        </button>
      </form>
    </div>
  );
}
