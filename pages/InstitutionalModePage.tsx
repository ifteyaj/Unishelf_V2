

import React, { useState, useEffect, useCallback } from 'react';
import type { ReadingListItem, Book } from '../types';
import { EditIcon, TrashIcon, PlusCircleIcon, CloseIcon, UnishelfLogo } from '../components/Icons';
import { supabase } from '../services/supabaseClient';
import { ALL_BOOKS } from '../constants';


interface ReadingListItemWithBookTitle extends ReadingListItem {
    bookTitle: string;
}

interface AddItemModalProps {
    onClose: () => void;
    onAddItem: (item: { book_id: number; course_code: string; department: string; }) => void;
    books: Book[];
}

const AddItemModal: React.FC<AddItemModalProps> = ({onClose, onAddItem, books}) => {
    const [selectedBookId, setSelectedBookId] = useState(books[0]?.id?.toString() || '');
    const [courseCode, setCourseCode] = useState('');
    const [department, setDepartment] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const newItemData = {
            book_id: parseInt(selectedBookId, 10),
            course_code: courseCode,
            department,
        };
        onAddItem(newItemData);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center" onClick={onClose}>
            <div className="bg-white dark:bg-slate-800 rounded-lg p-8 w-full max-w-md" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Add to Reading List</h2>
                    <button onClick={onClose} className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white">
                        <CloseIcon className="h-6 w-6" />
                    </button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Book</label>
                         <select value={selectedBookId} onChange={e => setSelectedBookId(e.target.value)} className="w-full bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg p-2 text-slate-900 dark:text-slate-200">
                           {books.map(b => <option key={b.id} value={b.id}>{b.title}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Course Code</label>
                        <input type="text" value={courseCode} onChange={e => setCourseCode(e.target.value)} required className="w-full bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg p-2 text-slate-900 dark:text-slate-200" placeholder="e.g., CSE 101"/>
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Department</label>
                        <input type="text" value={department} onChange={e => setDepartment(e.target.value)} required className="w-full bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg p-2 text-slate-900 dark:text-slate-200" placeholder="e.g., Computer Science and Engineering"/>
                    </div>
                    <div className="pt-4 flex justify-end">
                        <button type="submit" className="bg-indigo-600 text-white font-semibold py-2 px-5 rounded-lg hover:bg-indigo-500">Add Item</button>
                    </div>
                </form>
            </div>
        </div>
    )
}

const InstitutionalModePage: React.FC = () => {
  const [readingList, setReadingList] = useState<ReadingListItemWithBookTitle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
        const { data: readingListData, error: readingListError } = await supabase
            .from('reading_list_items')
            .select('*')
            .order('created_at', { ascending: false });

        if (readingListError) throw readingListError;
        
        const formattedData = readingListData.map((item: any): ReadingListItemWithBookTitle => {
            const book = ALL_BOOKS.find(b => b.id === item.book_id);
            return {
                ...item,
                date_added: item.created_at,
                bookTitle: book?.title || 'Unknown Book',
            };
        });
        setReadingList(formattedData);
        
    } catch(e: any) {
        console.error("Error loading page data", e);
        setError(e.message || "Failed to load data.");
    } finally {
        setIsLoading(false);
    }
  }, []);
  
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleRemove = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this item?")) return;
    
    const { error } = await supabase
        .from('reading_list_items')
        .delete()
        .eq('id', id);
        
    if (error) {
        console.error("Error deleting item:", error);
        alert(`Error: ${error.message}`);
    } else {
        setReadingList(currentList => currentList.filter(item => item.id !== id));
    }
  };

  const handleAddItem = async (newItemData: { book_id: number; course_code: string; department: string; }) => {
    const itemToInsert = { ...newItemData, added_by: 'Admin' };
    const { error } = await supabase.from('reading_list_items').insert(itemToInsert);

    if (error) {
        console.error("Error adding item:", error);
        alert(`Error: ${error.message}`);
    } else {
        fetchData(); // Refetch the list to include the new item
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Institutional Mode</h1>
          <p className="text-slate-500 dark:text-slate-400">Manage official university and department reading lists.</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-indigo-500 transition-colors">
            <PlusCircleIcon className="h-5 w-5" />
            Add New
        </button>
      </div>
      
      <div className="bg-white dark:bg-slate-800 rounded-lg overflow-hidden ring-1 ring-slate-200 dark:ring-transparent">
        <table className="w-full text-left">
          <thead className="bg-slate-50 dark:bg-slate-900/50">
            <tr>
              <th className="p-4 font-semibold text-slate-600 dark:text-slate-300">Book Title</th>
              <th className="p-4 font-semibold text-slate-600 dark:text-slate-300">Course Code</th>
              <th className="p-4 font-semibold text-slate-600 dark:text-slate-300">Department</th>
              <th className="p-4 font-semibold text-slate-600 dark:text-slate-300">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
                <tr><td colSpan={4} className="text-center p-8 text-slate-500 dark:text-slate-400">
                    <div className="flex justify-center items-center">
                        <UnishelfLogo className="h-8 w-8 text-indigo-500 animate-spin" />
                    </div>
                </td></tr>
            ) : error ? (
                <tr><td colSpan={4} className="text-center p-8 text-red-500 dark:text-red-400">
                    Error loading data: {error}
                </td></tr>
            ) : readingList.map(item => (
              <tr key={item.id} className="border-t border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50">
                <td className="p-4 text-slate-800 dark:text-slate-200 font-medium">{item.bookTitle}</td>
                <td className="p-4 text-slate-600 dark:text-slate-300">{item.course_code}</td>
                <td className="p-4 text-slate-600 dark:text-slate-300">{item.department}</td>
                <td className="p-4">
                  <div className="flex items-center space-x-4">
                    <button className="text-slate-500 dark:text-slate-400 hover:text-indigo-500 dark:hover:text-indigo-400" title="Edit Item (Not Implemented)">
                        <EditIcon className="h-5 w-5" />
                    </button>
                    <button onClick={() => handleRemove(item.id)} className="text-slate-500 dark:text-slate-400 hover:text-red-500 dark:hover:text-red-400" title="Delete Item">
                        <TrashIcon className="h-5 w-5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!isLoading && !error && readingList.length === 0 && (
                <tr><td colSpan={4} className="text-center p-8 text-slate-500 dark:text-slate-400">No items in the reading list.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      {isModalOpen && <AddItemModal onClose={() => setIsModalOpen(false)} onAddItem={handleAddItem} books={ALL_BOOKS} />}
    </div>
  );
};

export default InstitutionalModePage;