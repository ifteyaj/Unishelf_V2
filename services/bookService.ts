
import { supabase } from './supabaseClient';
import type { Book } from '../types';

// NOTE: For this service to work, you must have a 'books' table in your Supabase project
// with columns that match the 'Book' type definition. RLS policies should be set
// to allow read access for authenticated users and write access for admins.

/**
 * Fetches all books from the database.
 */
export const getAllBooks = async (): Promise<Book[]> => {
    const { data, error } = await supabase
        .from('books')
        .select('*')
        .order('id', { ascending: true });
    
    if (error) {
        console.error('Error fetching all books:', error);
        throw new Error(error.message);
    }
    return data;
};

/**
 * Fetches a single book by its ID.
 * @param id The ID of the book to fetch.
 */
export const getBookById = async (id: number): Promise<Book> => {
    const { data, error } = await supabase
        .from('books')
        .select('*')
        .eq('id', id)
        .single();
    
    if (error) {
        console.error(`Error fetching book with id ${id}:`, error);
        throw new Error(error.message);
    }
    return data;
};

/**
 * Searches for books based on a query string.
 * The query searches title, author, and course code.
 * @param query The search term.
 */
export const searchBooks = async (query: string): Promise<Book[]> => {
    const { data, error } = await supabase
        .from('books')
        .select('*')
        .or(`title.ilike.%${query}%,author.ilike.%${query}%,course_code.ilike.%${query}%`);
        
    if (error) {
        console.error('Error searching books:', error);
        throw new Error(error.message);
    }
    return data;
};

/**
 * Adds a new book to the database.
 * @param bookData The data for the new book.
 */
export const addBook = async (bookData: Omit<Book, 'id'>): Promise<Book> => {
    const { data, error } = await supabase
        .from('books')
        .insert([bookData])
        .select()
        .single();
        
    if (error) {
        console.error('Error adding book:', error);
        throw new Error(error.message);
    }
    return data;
};

/**
 * Updates an existing book in the database.
 * @param id The ID of the book to update.
 * @param bookData The new data for the book.
 */
export const updateBook = async (id: number, bookData: Partial<Book>): Promise<Book> => {
    const { data, error } = await supabase
        .from('books')
        .update(bookData)
        .eq('id', id)
        .select()
        .single();
        
    if (error) {
        console.error(`Error updating book with id ${id}:`, error);
        throw new Error(error.message);
    }
    return data;
};

/**
 * Deletes a book from the database.
 * @param id The ID of the book to delete.
 */
export const deleteBook = async (id: number): Promise<void> => {
    const { error } = await supabase
        .from('books')
        .delete()
        .eq('id', id);
        
    if (error) {
        console.error(`Error deleting book with id ${id}:`, error);
        throw new Error(error.message);
    }
};
