

import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import type { Book } from '../types';
import { DownloadIcon, HighlightIcon, NoteIcon, SaveIcon, ChevronLeftIcon, ChevronRightIcon, UnishelfLogo, CheckCircleIcon } from '../components/Icons';
import { useUser } from '../contexts/UserContext';
import { ALL_BOOKS } from '../constants';
import { getBookPageContent } from '../services/bookContentService';


const PDFViewer: React.FC<{ book: Book }> = ({ book }) => {
    const [currentPage, setCurrentPage] = useState(1);
    const bookPages = Math.min(book.pages, 50);

    const goToNextPage = () => setCurrentPage(prev => Math.min(prev + 1, bookPages));
    const goToPrevPage = () => setCurrentPage(prev => Math.max(prev - 1, 1));

    // Generate content for the current page
    const content = getBookPageContent(book, currentPage);

    return (
        <div className="relative bg-slate-200 dark:bg-slate-950 rounded-lg h-[85vh] flex items-center justify-center p-2 group">
            {/* Actual Book Page Representation */}
            <div className="w-full h-full max-w-[210mm] max-h-[297mm] aspect-[210/297] bg-white text-slate-900 shadow-2xl rounded-md p-12 overflow-hidden flex flex-col font-serif">
                {/* Header */}
                <div className="flex justify-between items-center border-b border-slate-300 pb-2 mb-6 text-sm flex-shrink-0">
                    <h2 className="font-sans font-semibold truncate" title={book.title}>{book.title}</h2>
                    <span className="flex-shrink-0">Page {currentPage}</span>
                </div>

                {/* Page Content */}
                <div className="text-base leading-relaxed overflow-y-auto no-scrollbar">
                    {content.type === 'title' && (
                        <div className="h-full flex flex-col justify-center items-center text-center">
                            <h1 className="text-4xl font-bold font-sans">{content.title}</h1>
                            <p className="mt-4 text-xl text-slate-700">{content.author}</p>
                            <div className="mt-24">
                                <p className="text-slate-500">{content.course}</p>
                                <p className="text-slate-500">{book.department || 'University Press'}</p>
                            </div>
                        </div>
                    )}

                    {content.type === 'toc' && (
                         <div>
                            <h3 className="text-3xl font-bold mb-8 font-sans text-center">{content.title}</h3>
                            <ul className="space-y-4">
                                {content.toc?.map((item, index) => (
                                    <li key={index} className="flex justify-between items-baseline border-b border-dotted border-slate-300 pb-1">
                                        <span className="truncate pr-4">{item}</span>
                                        <span className="font-sans font-medium text-slate-600">{index * 8 + 3}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {content.type === 'chapter' && (
                        <div className="space-y-5 text-justify">
                            <h3 className="text-2xl font-bold !mb-6 font-sans">{content.chapterTitle}</h3>
                            {content.paragraphs?.map((p, index) => <p key={index}>{p}</p>)}
                        </div>
                    )}
                </div>
            </div>
            
            {/* Navigation Controls */}
            <button 
                onClick={goToPrevPage} 
                disabled={currentPage === 1} 
                className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-black/40 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-black/60 disabled:opacity-0 disabled:cursor-not-allowed"
                aria-label="Previous Page"
            >
                <ChevronLeftIcon className="h-7 w-7" />
            </button>
            
            <button 
                onClick={goToNextPage} 
                disabled={currentPage === bookPages} 
                className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-black/40 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-black/60 disabled:opacity-0 disabled:cursor-not-allowed"
                aria-label="Next Page"
            >
                <ChevronRightIcon className="h-7 w-7" />
            </button>
            
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/50 text-white text-sm font-medium py-1.5 px-4 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <span>Page {currentPage} of {bookPages}</span>
            </div>
        </div>
    );
};

const AnnotationTools: React.FC = () => (
    <div className="bg-white dark:bg-slate-800 p-4 rounded-lg flex flex-col space-y-4 ring-1 ring-slate-200 dark:ring-transparent">
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 border-b border-slate-200 dark:border-slate-700 pb-2">Annotation Tools</h3>
        <button className="flex items-center space-x-3 text-left p-3 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors w-full">
            <HighlightIcon className="h-5 w-5 text-yellow-400"/>
            <span className="font-medium text-slate-700 dark:text-slate-200">Highlight Text</span>
        </button>
        <button className="flex items-center space-x-3 text-left p-3 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors w-full">
            <NoteIcon className="h-5 w-5 text-blue-400"/>
            <span className="font-medium text-slate-700 dark:text-slate-200">Add Note</span>
        </button>
    </div>
);

const BookDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [book, setBook] = useState<Book | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { saveBook, unsaveBook, isBookSaved } = useUser();

  useEffect(() => {
    setIsLoading(true);
    setError(null);
    if (!id) {
      setError("No book ID provided.");
      setIsLoading(false);
      return;
    }

    try {
      const bookId = parseInt(id, 10);
      if (isNaN(bookId)) {
        throw new Error("Invalid book ID format.");
      }
      const foundBook = ALL_BOOKS.find(b => b.id === bookId);
      if (foundBook) {
        setBook(foundBook);
      } else {
        throw new Error(`Book with ID ${id} not found.`);
      }
    } catch (err) {
      console.error("Error finding book details:", err);
      setError(err instanceof Error ? err.message : `Book not found.`);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  const handleDownload = () => {
    if (book) {
      const fileContent = `This is a mock file for the book "${book.title}" by ${book.author}.\n\nIn a real application, this would be the actual PDF or EPUB file.`;
      const blob = new Blob([fileContent], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const fileName = `${book.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.txt`;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[80vh]">
        <UnishelfLogo className="h-12 w-12 text-indigo-500 animate-spin" />
      </div>
    );
  }

  if (error || !book) {
    return <div className="text-center text-xl text-red-400">Error: {error || "Book not found."}</div>;
  }

  const isSaved = isBookSaved(book.id!);

  const handleSaveToggle = async () => {
    if (isSaved) {
        await unsaveBook(book.id!);
    } else {
        await saveBook(book.id!);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2">
        <PDFViewer book={book} />
      </div>
      <div>
        <div className="bg-white dark:bg-slate-800 p-6 rounded-lg ring-1 ring-slate-200 dark:ring-transparent">
          <span className="py-1 px-3 bg-indigo-500/20 text-indigo-300 rounded-full text-sm font-semibold border border-indigo-500/30">{book.subject}</span>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mt-4">{book.title}</h1>
          <p className="text-lg text-slate-600 dark:text-slate-300 mt-1">{book.author}</p>
          <div className="flex items-center space-x-4 text-sm text-slate-500 dark:text-slate-400 mt-4 border-y border-slate-200 dark:border-slate-700 py-3">
            <span>PDF</span>
            <span className="w-1 h-1 bg-slate-400 dark:bg-slate-500 rounded-full"></span>
            <span>{Math.min(book.pages, 50)} Pages</span>
            <span className="w-1 h-1 bg-slate-400 dark:bg-slate-500 rounded-full"></span>
            <span>{book.course_code}</span>
          </div>
          <p className="mt-4 text-slate-600 dark:text-slate-400">{book.description}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
                onClick={handleSaveToggle}
                className={`flex-1 min-w-[120px] font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2 ${
                    isSaved 
                        ? 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600' 
                        : 'bg-indigo-600 text-white hover:bg-indigo-500'
                }`}
            >
                {isSaved ? <CheckCircleIcon className="h-5 w-5"/> : <SaveIcon className="h-5 w-5"/>}
                {isSaved ? 'Saved to Library' : 'Save to Library'}
            </button>
             <button
                onClick={handleDownload}
                className="flex-1 min-w-[120px] bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold py-3 px-4 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors flex items-center justify-center gap-2"
            >
                <DownloadIcon className="h-5 w-5"/>
                Download PDF
            </button>
          </div>
        </div>
        <div className="mt-6">
          <AnnotationTools />
        </div>
      </div>
    </div>
  );
};

export default BookDetailPage;