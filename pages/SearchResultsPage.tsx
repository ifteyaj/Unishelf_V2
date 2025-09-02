

import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import BookCard from '../components/BookCard';
import SearchBar from '../components/SearchBar';
import { FilterIcon, UnishelfLogo } from '../components/Icons';
import type { Book } from '../types';
import { ALL_BOOKS } from '../constants';


const SearchResultsPage: React.FC = () => {
  const location = useLocation();
  const query = new URLSearchParams(location.search).get('q') || '';
  
  const [results, setResults] = useState<Book[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setIsLoading(true);
    setError(null);
    if (!query) {
      setResults([]);
      setIsLoading(false);
      return;
    }
    
    try {
      const lowerCaseQuery = query.toLowerCase();
      const searchResults = ALL_BOOKS.filter(book =>
          book.title.toLowerCase().includes(lowerCaseQuery) ||
          book.author.toLowerCase().includes(lowerCaseQuery) ||
          book.course_code.toLowerCase().includes(lowerCaseQuery) ||
          book.department.toLowerCase().includes(lowerCaseQuery)
      );
      setResults(searchResults);
    } catch (err: any) {
      console.error("Search error:", err);
      setError(err.message || "Failed to perform search.");
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, [query]);
  
  const subjects = [...new Set(results.map(b => b.subject))];

  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Search Results</h1>
      {query && !isLoading && <p className="text-slate-500 dark:text-slate-400 mb-6">Found {results.length} results for <span className="text-indigo-500 dark:text-indigo-400 font-semibold">"{query}"</span></p>}
      
      <div className="mb-8">
        <SearchBar />
      </div>

      <div className="flex items-center gap-4 mb-6">
          <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200">Filter Results</h2>
          <div className="relative">
              <FilterIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 dark:text-slate-400" />
              <select className="appearance-none bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg py-2 pl-9 pr-8 text-slate-800 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  <option>All Subjects</option>
                  {subjects.map(s => <option key={s}>{s}</option>)}
              </select>
          </div>
      </div>
      
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
            <UnishelfLogo className="h-12 w-12 text-indigo-500 animate-spin" />
        </div>
      ) : error ? (
        <div className="text-center py-16 bg-red-100 dark:bg-red-900/20 rounded-lg">
          <h3 className="text-xl font-semibold text-red-800 dark:text-red-300">Search Failed</h3>
          <p className="text-red-600 dark:text-red-400 mt-2">{error}</p>
        </div>
      ) : results.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
          {results.map(book => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-slate-100 dark:bg-slate-800 rounded-lg">
          <h3 className="text-xl font-semibold text-slate-800 dark:text-white">No results found</h3>
          <p className="text-slate-500 dark:text-slate-400 mt-2">Try adjusting your search or filters.</p>
        </div>
      )}
    </div>
  );
};

export default SearchResultsPage;