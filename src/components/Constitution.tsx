import React, { useState, useEffect } from 'react';
import { db, auth, OperationType, handleFirestoreError } from '../firebase';
import { doc, onSnapshot, setDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import Markdown from 'react-markdown';
import { motion } from 'motion/react';
import { Edit2, Save, X } from 'lucide-react';

export default function Constitution() {
  const [content, setContent] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState('');

  useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, 'constitution', 'main'), (docSnap) => {
      if (docSnap.exists()) {
        setContent(docSnap.data().content);
        setEditContent(docSnap.data().content);
      } else {
        const initial = "# Конституція Організації Шести\n\n1. Всі брати та сестри рівні.\n2. Оскар - абсолютний гарант конституції.\n\n*Тут можна вносити зміни...*";
        setContent(initial);
        setEditContent(initial);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'constitution/main');
    });

    return () => unsubscribe();
  }, []);

  const saveConstitution = async () => {
    try {
      await setDoc(doc(db, 'constitution', 'main'), {
        content: editContent,
        updatedBy: auth.currentUser?.uid,
        updatedAt: serverTimestamp(),
      });
      setIsEditing(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'constitution/main');
    }
  };

  return (
    <div className="bg-white dark:bg-stone-900 rounded-3xl shadow-sm border border-stone-200 dark:border-stone-800 p-6 min-h-[500px] transition-colors duration-300">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-serif font-bold text-stone-800 dark:text-stone-100">📜 Конституція</h2>
        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400 hover:text-orange-700 dark:hover:text-orange-300"
          >
            <Edit2 size={16} /> Редагувати
          </button>
        ) : (
          <div className="flex gap-4">
            <button
              onClick={saveConstitution}
              className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300"
            >
              <Save size={16} /> Зберегти
            </button>
            <button
              onClick={() => {
                setIsEditing(false);
                setEditContent(content);
              }}
              className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300"
            >
              <X size={16} /> Скасувати
            </button>
          </div>
        )}
      </div>

      {isEditing ? (
        <textarea
          value={editContent}
          onChange={(e) => setEditContent(e.target.value)}
          className="w-full h-[400px] p-4 font-mono text-sm border border-stone-200 dark:border-stone-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 bg-stone-50 dark:bg-stone-800 dark:text-stone-100"
        />
      ) : (
        <div className="prose prose-orange dark:prose-invert max-w-none prose-p:leading-relaxed prose-headings:font-serif">
          <Markdown>{content}</Markdown>
        </div>
      )}
    </div>
  );
}
