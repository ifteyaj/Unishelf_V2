import React, { useState } from 'react';
import type { Book } from '../types';
import BookCard from '../components/BookCard';
import { FilterIcon, NoteIcon, UnishelfLogo } from '../components/Icons';
import { useUser } from '../contexts/UserContext';

const LibraryPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'books' | 'annotations'>('books');
  const { user, savedBooks, isLoading } = useUser();

  const annotations = user?.annotations || [];

  const getBookForAnnotation = (book_id: number): Book | undefined => {
    return savedBooks.find(book => book.id === book_id);
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[80vh]">
        <UnishelfLogo className="h-12 w-12 text-indigo-500 animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">My Library</h1>
      <p className="text-slate-500 dark:text-slate-400 mb-8">Your collection of saved books and annotations.</p>
      
      <div className="flex border-b border-slate-200 dark:border-slate-700 mb-6">
        <button 
          onClick={() => setActiveTab('books')}
          className={`px-4 py-2 font-semibold ${activeTab === 'books' ? 'text-indigo-500 dark:text-indigo-400 border-b-2 border-indigo-500 dark:border-indigo-400' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}
        >
          Saved Books ({savedBooks.length})
        </button>
        <button 
          onClick={() => setActiveTab('annotations')}
          className={`px-4 py-2 font-semibold ${activeTab === 'annotations' ? 'text-indigo-500 dark:text-indigo-400 border-b-2 border-indigo-500 dark:border-indigo-400' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}
        >
          Annotations ({annotations.length})
        </button>
      </div>

      {activeTab === 'books' && (
        <div>
            <div className="flex items-center gap-4 mb-6">
                <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200">Your Saved Books</h2>
                <div className="relative">
                    <FilterIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 dark:text-slate-400" />
                    <select className="appearance-none bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg py-2 pl-9 pr-8 text-slate-800 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                        <option>Filter by Subject</option>
                        {[...new Set(savedBooks.map(b => b.subject))].map(s => <option key={s}>{s}</option>)}
                    </select>
                </div>
            </div>
          {savedBooks.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
              {savedBooks.map(book => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-slate-100 dark:bg-slate-800 rounded-lg">
                <h3 className="text-xl font-semibold text-slate-800 dark:text-white">No books saved yet</h3>
                <p className="text-slate-500 dark:text-slate-400 mt-2">Start browsing and save books to see them here.</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'annotations' && (
        <div className="space-y-4">
             <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200">Your Annotations</h2>
             {annotations.length > 0 ? (
                annotations.map(annotation => {
                    const book = getBookForAnnotation(annotation.book_id);
                    return (
                        <div key={annotation.id} className="bg-white dark:bg-slate-800 p-4 rounded-lg ring-1 ring-slate-200 dark:ring-transparent">
                            <div className="flex items-start space-x-4">
                                <NoteIcon className="h-6 w-6 text-blue-400 mt-1 flex-shrink-0" />
                                <div>
                                    <p className="text-slate-500 dark:text-slate-400 italic">"{annotation.highlighted_content}"</p>
                                    <p className="mt-2 text-slate-800 dark:text-slate-200 font-medium">Your note: <span className="font-normal">{annotation.text}</span></p>
                                    {book && (
                                        <p className="text-sm text-slate-600 dark:text-slate-500 mt-2">
                                            From <span className="font-semibold text-slate-700 dark:text-slate-400">{book.title}</span>, page {annotation.page_number}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })
             ) : (
                <div className="text-center py-16 bg-slate-100 dark:bg-slate-800 rounded-lg">
                    <h3 className="text-xl font-semibold text-slate-800 dark:text-white">No annotations made</h3>
                    <p className="text-slate-500 dark:text-slate-400 mt-2">Highlight text and add notes while reading to see them here.</p>
                </div>
             )}
        </div>
      )}
    </div>
  );
};

export default LibraryPage;