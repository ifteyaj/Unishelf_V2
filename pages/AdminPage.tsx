

import React, { useState, useEffect, useCallback } from 'react';
import type { Book } from '../types';
import { EditIcon, TrashIcon, PlusCircleIcon, CloseIcon, UnishelfLogo, BookOpenIcon } from '../components/Icons';
import { getAllBooks, addBook, updateBook, deleteBook } from '../services/bookService';
import { ACADEMIC_DATA, ALL_COURSES } from '../constants';

const initialBookState: Book = {
  // FIX: Added a placeholder ID to satisfy the Book type. `0` indicates a new, unsaved book.
  id: 0,
  title: '',
  author: '',
  subject: ACADEMIC_DATA[0]?.name || '',
  cover_image: '',
  file_type: 'PDF',
  description: '',
  course_code: ACADEMIC_DATA[0]?.courses[0]?.code || '',
  course_name: ACADEMIC_DATA[0]?.courses[0]?.title || '',
  department: ACADEMIC_DATA[0]?.name || '',
  pages: 0,
};

interface BookFormModalProps {
    onClose: () => void;
    onSave: () => void;
    book: Book | null;
}

const BookFormModal: React.FC<BookFormModalProps> = ({ onClose, onSave, book }) => {
    const [formData, setFormData] = useState<Book>(book || initialBookState);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState('');
    const [availableCourses, setAvailableCourses] = useState(ALL_COURSES.filter(c => c.department === formData.department));

    useEffect(() => {
        // FIX: The `availableCourses` state expects an array of course objects that include a `department` property.
        // The original code was creating a list of courses from `ACADEMIC_DATA` which was missing this property, causing a type mismatch.
        // Filtering the correctly-structured `ALL_COURSES` constant instead ensures the state receives data of the correct type.
        const courses = ALL_COURSES.filter(c => c.department === formData.department);
        setAvailableCourses(courses);

        // If the current course is not in the new list, reset it
        if (!courses.some(c => c.code === formData.course_code)) {
            const firstCourse = courses[0] || { code: '', title: '' };
            setFormData(prev => ({ ...prev, course_code: firstCourse.code, course_name: firstCourse.title }));
        }
    }, [formData.department]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        if (name === 'department') {
            setFormData(prev => ({ ...prev, [name]: value, course_code: '' })); // Reset course when department changes
        } else if (name === 'course_code') {
            const selectedCourse = availableCourses.find(c => c.code === value);
            setFormData(prev => ({ ...prev, course_code: value, course_name: selectedCourse?.title || '' }));
        } else {
            setFormData(prev => ({ ...prev, [name]: name === 'pages' ? parseInt(value, 10) : value }));
        }
    };
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        setError('');
        try {
            if (formData.id) { // Editing existing book
                await updateBook(formData.id, formData);
            } else { // Adding new book
                const { id, ...newBookData } = formData;
                await addBook(newBookData);
            }
            onSave();
            onClose();
        } catch (err: any) {
            setError(err.message || 'An error occurred while saving.');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
                 <div className="flex justify-between items-center p-4 border-b border-slate-200 dark:border-slate-700">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">{formData.id ? 'Edit Book' : 'Add New Book'}</h2>
                    <button onClick={onClose} className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white">
                        <CloseIcon className="h-6 w-6" />
                    </button>
                </div>
                <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto no-scrollbar">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <InputField label="Title" name="title" value={formData.title} onChange={handleChange} required />
                        <InputField label="Author" name="author" value={formData.author} onChange={handleChange} required />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <SelectField label="Department" name="department" value={formData.department} onChange={handleChange} options={ACADEMIC_DATA.map(d => d.name)} />
                        <SelectField label="Course" name="course_code" value={formData.course_code} onChange={handleChange} options={availableCourses.map(c => ({ value: c.code, label: `${c.code} - ${c.title}` }))} />
                    </div>
                    <InputField label="Cover Image URL" name="cover_image" value={formData.cover_image} onChange={handleChange} placeholder="https://picsum.photos/seed/..." />
                    <TextAreaField label="Description" name="description" value={formData.description} onChange={handleChange} />
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         <InputField label="Pages" name="pages" type="number" value={formData.pages.toString()} onChange={handleChange} />
                         <SelectField label="File Type" name="file_type" value={formData.file_type} onChange={handleChange} options={['PDF', 'EPUB']} />
                    </div>
                    {error && <p className="text-red-500 text-sm">{error}</p>}
                    <div className="pt-4 flex justify-end gap-3 border-t border-slate-200 dark:border-slate-700">
                        <button type="button" onClick={onClose} className="font-semibold text-slate-600 dark:text-slate-300 py-2 px-4 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">Cancel</button>
                        <button type="submit" disabled={isSaving} className="font-semibold bg-indigo-600 text-white py-2 px-5 rounded-lg hover:bg-indigo-500 transition-colors disabled:bg-indigo-400">
                            {isSaving ? 'Saving...' : 'Save Book'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// Helper components for form fields
const InputField = (props: any) => (
    <div>
        <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">{props.label}</label>
        <input {...props} className="w-full bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg p-2 text-slate-900 dark:text-slate-200" />
    </div>
);
const TextAreaField = (props: any) => (
     <div>
        <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">{props.label}</label>
        <textarea {...props} rows={3} className="w-full bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg p-2 text-slate-900 dark:text-slate-200" />
    </div>
);
const SelectField = ({ label, name, value, onChange, options }: any) => (
    <div>
        <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">{label}</label>
        <select name={name} value={value} onChange={onChange} className="w-full bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg p-2 text-slate-900 dark:text-slate-200">
            {options.map((opt: any) => (
                <option key={typeof opt === 'string' ? opt : opt.value} value={typeof opt === 'string' ? opt : opt.value}>
                    {typeof opt === 'string' ? opt : opt.label}
                </option>
            ))}
        </select>
    </div>
);


const AdminPage: React.FC = () => {
    const [books, setBooks] = useState<Book[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingBook, setEditingBook] = useState<Book | null>(null);

    const fetchBooks = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const data = await getAllBooks();
            setBooks(data);
        } catch (e: any) {
            setError(e.message || "Failed to load books.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchBooks();
    }, [fetchBooks]);

    const handleOpenAddModal = () => {
        setEditingBook(null);
        setIsModalOpen(true);
    };

    const handleOpenEditModal = (book: Book) => {
        setEditingBook(book);
        setIsModalOpen(true);
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm("Are you sure you want to permanently delete this book?")) return;
        try {
            await deleteBook(id);
            fetchBooks();
        } catch (err: any) {
            alert(`Error deleting book: ${err.message}`);
        }
    };
    
    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
                        <BookOpenIcon className="h-8 w-8" /> Book Catalog Management
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400">Add, edit, or remove books from the library.</p>
                </div>
                <button onClick={handleOpenAddModal} className="flex items-center gap-2 bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-indigo-500 transition-colors">
                    <PlusCircleIcon className="h-5 w-5" />
                    Add New Book
                </button>
            </div>
      
            <div className="bg-white dark:bg-slate-800 rounded-lg overflow-hidden ring-1 ring-slate-200 dark:ring-transparent">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 dark:bg-slate-900/50">
                            <tr>
                                <th className="p-4 font-semibold text-slate-600 dark:text-slate-300">Title</th>
                                <th className="p-4 font-semibold text-slate-600 dark:text-slate-300">Author</th>
                                <th className="p-4 font-semibold text-slate-600 dark:text-slate-300">Department</th>
                                <th className="p-4 font-semibold text-slate-600 dark:text-slate-300">Course Code</th>
                                <th className="p-4 font-semibold text-slate-600 dark:text-slate-300">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr><td colSpan={5} className="text-center p-8 text-slate-500 dark:text-slate-400">
                                    <div className="flex justify-center items-center"><UnishelfLogo className="h-8 w-8 text-indigo-500 animate-spin" /></div>
                                </td></tr>
                            ) : error ? (
                                <tr><td colSpan={5} className="text-center p-8 text-red-500 dark:text-red-400">Error: {error}</td></tr>
                            ) : books.map(book => (
                            <tr key={book.id} className="border-t border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50">
                                <td className="p-4 text-slate-800 dark:text-slate-200 font-medium">{book.title}</td>
                                <td className="p-4 text-slate-600 dark:text-slate-300">{book.author}</td>
                                <td className="p-4 text-slate-600 dark:text-slate-300">{book.department}</td>
                                <td className="p-4 text-slate-600 dark:text-slate-300">{book.course_code}</td>
                                <td className="p-4">
                                <div className="flex items-center space-x-4">
                                    <button onClick={() => handleOpenEditModal(book)} className="text-slate-500 dark:text-slate-400 hover:text-indigo-500 dark:hover:text-indigo-400" title="Edit Book">
                                        <EditIcon className="h-5 w-5" />
                                    </button>
                                    <button onClick={() => handleDelete(book.id!)} className="text-slate-500 dark:text-slate-400 hover:text-red-500 dark:hover:text-red-400" title="Delete Book">
                                        <TrashIcon className="h-5 w-5" />
                                    </button>
                                </div>
                                </td>
                            </tr>
                            ))}
                            {!isLoading && !error && books.length === 0 && (
                                <tr><td colSpan={5} className="text-center p-8 text-slate-500 dark:text-slate-400">No books found in the database. Add one to get started.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            {isModalOpen && <BookFormModal onClose={() => setIsModalOpen(false)} onSave={fetchBooks} book={editingBook} />}
        </div>
    );
};

export default AdminPage;
