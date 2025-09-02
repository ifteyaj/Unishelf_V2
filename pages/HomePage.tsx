

import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import BookCard from '../components/BookCard';
import SearchBar from '../components/SearchBar';
import { ChevronLeftIcon, ChevronRightIcon, UnishelfLogo } from '../components/Icons';
import type { Book } from '../types';
import { ACADEMIC_DATA, ALL_BOOKS } from '../constants';


const HeroBanner: React.FC<{ book: Book }> = ({ book }) => (
  <div className="relative rounded-xl overflow-hidden mb-12 h-[50vh] flex items-end p-8 bg-cover bg-center" style={{ backgroundImage: `url(${book.cover_image})` }}>
    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
    <div className="relative z-10 max-w-xl">
      <span className="py-1 px-3 bg-indigo-500/20 text-indigo-300 rounded-full text-sm font-semibold border border-indigo-500/30">{book.course_code}</span>
      <h1 className="text-4xl md:text-5xl font-extrabold text-white mt-4 leading-tight tracking-tight">{book.title}</h1>
      <p className="mt-2 text-slate-300 text-lg">{book.author}</p>
      <p className="mt-4 text-slate-400 line-clamp-3">{book.description}</p>
      <Link to={`/book/${book.id}`} className="mt-6 inline-block bg-indigo-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-indigo-500 transition-transform duration-300 hover:scale-105">
        Read Now
      </Link>
    </div>
  </div>
);

const BookCarousel: React.FC<{ title: string; books: Book[] }> = ({ title, books }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const scrollTo = direction === 'left' ? scrollLeft - clientWidth : scrollLeft + clientWidth;
      scrollRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };
  
  if (books.length === 0) return null;

  return (
    <div className="mb-10 relative group">
      <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-4">{title}</h2>
      <button onClick={() => scroll('left')} className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white/50 dark:bg-slate-800/50 p-2 rounded-full text-slate-800 dark:text-white opacity-0 group-hover:opacity-100 transition-opacity -translate-x-4 hover:bg-white/80 dark:hover:bg-slate-700">
        <ChevronLeftIcon className="h-6 w-6" />
      </button>
      <div ref={scrollRef} className="flex space-x-4 overflow-x-auto pb-4 no-scrollbar">
        {books.map((book) => (
          <div key={book.id} className="flex-shrink-0 w-48 md:w-56">
             <BookCard book={book} />
          </div>
        ))}
      </div>
      <button onClick={() => scroll('right')} className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white/50 dark:bg-slate-800/50 p-2 rounded-full text-slate-800 dark:text-white opacity-0 group-hover:opacity-100 transition-opacity translate-x-4 hover:bg-white/80 dark:hover:bg-slate-700">
        <ChevronRightIcon className="h-6 w-6" />
      </button>
    </div>
  );
};

const HomePage: React.FC = () => {
  const [allBooks] = useState<Book[]>(ALL_BOOKS);
  const [featuredBook, setFeaturedBook] = useState<Book | null>(null);
  const [groupedBooks, setGroupedBooks] = useState<Record<string, Book[]>>({});
  const [sortedGroupKeys, setSortedGroupKeys] = useState<string[]>([]);
  const [courseFilter, setCourseFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  
  useEffect(() => {
    if (allBooks.length > 0) {
        setFeaturedBook(allBooks[Math.floor(Math.random() * allBooks.length)]);
    }
  }, [allBooks]);
  
  useEffect(() => {
    const processBookData = () => {
        if (departmentFilter) { // A specific department is selected
            const departmentBooks = allBooks.filter(book => book.department === departmentFilter);

            if (departmentBooks.length === 0) {
                setGroupedBooks({});
                setSortedGroupKeys([]);
                return;
            }
            
            const groupedByCourse: Record<string, Book[]> = {};
            for (const book of departmentBooks) {
                if (!groupedByCourse[book.course_code]) {
                    groupedByCourse[book.course_code] = [];
                }
                groupedByCourse[book.course_code].push(book);
            }

            setGroupedBooks(groupedByCourse);
            setSortedGroupKeys(Object.keys(groupedByCourse).sort());

        } else { // "All Departments" is selected (default view)
            if (allBooks.length === 0) {
               setGroupedBooks({});
               setSortedGroupKeys([]);
               return;
            }
            
            const groupedByDepartment: Record<string, Book[]> = {};
            for (const book of allBooks) {
                if (!groupedByDepartment[book.department]) {
                    groupedByDepartment[book.department] = [];
                }
                groupedByDepartment[book.department].push(book);
            }
            
            setGroupedBooks(groupedByDepartment);
            const orderedDepartments = ACADEMIC_DATA.map(d => d.name);
            setSortedGroupKeys(orderedDepartments.filter(dept => groupedByDepartment[dept]));
        }
    };

    processBookData();
  }, [departmentFilter, allBooks]);
  
  let finalKeysToRender: string[];
  if (departmentFilter) {
      // Department is selected, keys are course codes. We can filter by course.
      finalKeysToRender = courseFilter 
          ? sortedGroupKeys.filter(code => code === courseFilter) 
          : sortedGroupKeys;
  } else {
      // All departments, keys are department names. Ignore course filter for this view.
      finalKeysToRender = sortedGroupKeys;
  }

  if (allBooks.length === 0) {
    return (
        <div className="text-center py-16 bg-slate-100 dark:bg-slate-800 rounded-lg mt-8">
            <h3 className="text-xl font-semibold text-slate-800 dark:text-white">No books available in the library</h3>
            <p className="text-slate-500 dark:text-slate-400 mt-2">Please check back later.</p>
        </div>
    );
  }
  
  return (
    <div>
      {featuredBook ? <HeroBanner book={featuredBook} /> : <div className="h-12"></div>}
      <div className="mb-8">
        <SearchBar 
            courseFilter={courseFilter}
            onCourseFilterChange={setCourseFilter}
            departmentFilter={departmentFilter}
            onDepartmentFilterChange={setDepartmentFilter}
        />
      </div>
      
      {finalKeysToRender.length > 0 ? (
        finalKeysToRender.map(key => {
          const books = groupedBooks[key];
          let carouselTitle = "";
          if (departmentFilter) {
            const courseName = books.length > 0 ? books[0].course_name : "Course Books";
            carouselTitle = `${key} - ${courseName}`;
          } else {
            carouselTitle = key;
          }
          return (
              <BookCarousel
                key={key}
                title={carouselTitle}
                books={books}
              />
          );
        })
      ) : sortedGroupKeys.length > 0 && courseFilter && departmentFilter ? (
        <div className="text-center py-16 bg-slate-100 dark:bg-slate-800 rounded-lg mt-8">
            <h3 className="text-xl font-semibold text-slate-800 dark:text-white">No books found for this course</h3>
            <p className="text-slate-500 dark:text-slate-400 mt-2">Select "All Courses" to browse other subjects in this department.</p>
        </div>
      ) : (
        <div className="text-center py-16 bg-slate-100 dark:bg-slate-800 rounded-lg mt-8">
            <h3 className="text-xl font-semibold text-slate-800 dark:text-white">
                {departmentFilter ? "No books found for this department" : "No books available in the library"}
            </h3>
            <p className="text-slate-500 dark:text-slate-400 mt-2">
                 {departmentFilter ? "Please check back later or try another department." : "Please check back later."}
            </p>
        </div>
      )}
    </div>
  );
};

export default HomePage;