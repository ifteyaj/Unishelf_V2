import React from 'react';
import { Link } from 'react-router-dom';
import type { Book } from '../types';

interface BookCardProps {
  book: Book;
}

const BookCard: React.FC<BookCardProps> = ({ book }) => {
  return (
    <Link
      to={`/book/${book.id}`}
      // Set the card to be a flex column and fill the height of its parent.
      className="flex flex-col h-full bg-white dark:bg-slate-800 ring-1 ring-slate-200 dark:ring-transparent rounded-lg overflow-hidden transition-all duration-300 ease-in-out hover:shadow-lg hover:shadow-indigo-500/20 hover:-translate-y-1"
    >
      <img src={book.cover_image} alt={book.title} className="w-full h-auto aspect-[4/3] object-cover flex-shrink-0" />
      <div className="p-4 flex flex-col flex-grow">
        {/* This div grows to push the author to the bottom */}
        <div className="flex-grow">
          {/* We set a fixed height for the title area to accommodate two lines, and hide any overflow. */}
          {/* text-base line-height is 1.5rem, h-12 is 3rem, so it fits exactly two lines. */}
          <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base h-12 overflow-hidden">
            {book.title}
          </h3>
        </div>
        
        {/* Author is truncated to a single line */}
        <p className="text-sm text-slate-500 dark:text-slate-400 truncate">{book.author}</p>
      </div>
    </Link>
  );
};

export default BookCard;