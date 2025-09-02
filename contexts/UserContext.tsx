

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../services/supabaseClient';
import type { User, Book } from '../types';
import type { Session, User as SupabaseUser } from '@supabase/supabase-js';
import { ALL_BOOKS } from '../constants';

interface UserContextType {
    user: User | null;
    savedBooks: Book[];
    isLoading: boolean;
    error: string | null;
    saveBook: (bookId: number) => Promise<void>;
    unsaveBook: (bookId: number) => Promise<void>;
    isBookSaved: (bookId: number) => boolean;
    logout: () => Promise<void>;
    updateUserProfile: (updatedProfileData: Partial<User>) => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [session, setSession] = useState<Session | null>(null);
    const [user, setUser] = useState<User | null>(null);
    const [savedBooks, setSavedBooks] = useState<Book[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
        });

        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
        });

        return () => subscription.unsubscribe();
    }, []);

    useEffect(() => {
        if (session?.user) {
            fetchUserData(session.user);
        } else {
            setUser(null);
            setSavedBooks([]);
            setIsLoading(false);
        }
    }, [session]);

    const fetchUserData = async (supabaseUser: SupabaseUser) => {
        setIsLoading(true);
        setError(null);
        try {
            const { data: profileData, error: profileError } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', supabaseUser.id)
                .single();

            if (profileError && profileError.code !== 'PGRST116') {
                throw profileError;
            }

            if (!profileData) {
                console.warn(`Profile for user ${supabaseUser.id} not found. Using fallback data.`);
                setUser({
                    id: supabaseUser.id,
                    email: supabaseUser.email || 'No email provided',
                    name: supabaseUser.user_metadata?.name || 'Welcome!',
                    avatar_url: `https://i.pravatar.cc/150?u=${supabaseUser.id}`,
                    student_id: 'N/A',
                    university: 'Not Set',
                    department: 'Computer Science and Engineering', // Default department
                    semester: 'Not Set',
                    annotations: [],
                });
                setSavedBooks([]);
            } else {
                setUser({ ...profileData, email: supabaseUser.email! });

                const { data: savedBookIdsData, error: savedBooksError } = await supabase
                    .from('saved_books')
                    .select('book_id')
                    .eq('user_id', supabaseUser.id);
                
                if (savedBooksError) throw savedBooksError;

                const bookIds = savedBookIdsData.map(item => item.book_id);
                if (bookIds.length > 0) {
                    const userSavedBooks = ALL_BOOKS.filter(book => bookIds.includes(book.id));
                    setSavedBooks(userSavedBooks);
                } else {
                    setSavedBooks([]);
                }
            }
        } catch (err: unknown) {
            console.error("Error loading user data:", err);
            
            let message: string;
            if (err instanceof Error) {
                message = err.message;
            } else if (err && typeof err === 'object' && 'message' in err && typeof (err as any).message === 'string') {
                message = (err as any).message;
            } else if (typeof err === 'string') {
                message = err;
            } else {
                try {
                    message = JSON.stringify(err);
                } catch {
                    message = "An unknown error occurred while loading user data.";
                }
            }
            
            setError(message);
        } finally {
            setIsLoading(false);
        }
    };

    const isBookSaved = (bookId: number): boolean => {
        return savedBooks.some(book => book.id === bookId);
    };

    const saveBook = async (bookId: number) => {
        if (!session?.user || isBookSaved(bookId)) return;

        const { error } = await supabase.from('saved_books').insert({ user_id: session.user.id, book_id: bookId });
        if (error) {
            console.error('Error saving book:', error);
        } else {
            const bookToAdd = ALL_BOOKS.find(b => b.id === bookId);
            if (bookToAdd) {
                setSavedBooks(prev => [...prev, bookToAdd]);
            }
        }
    };

    const unsaveBook = async (bookId: number) => {
        if (!session?.user || !isBookSaved(bookId)) return;

        const { error } = await supabase.from('saved_books').delete().match({ user_id: session.user.id, book_id: bookId });
        if (error) {
            console.error('Error unsaving book:', error);
        } else {
            setSavedBooks(prev => prev.filter(b => b.id !== bookId));
        }
    };
    
    const logout = async () => {
        const { error } = await supabase.auth.signOut();
        if (error) console.error('Error logging out:', error);
        setUser(null);
        setSavedBooks([]);
    };

    const updateUserProfile = async (updatedProfileData: Partial<User>) => {
        if (!session?.user) throw new Error("You must be logged in to update your profile.");

        const { id, annotations, email, ...updatableData } = updatedProfileData;
        
        // Safeguard: Prevent local blob URLs from being saved to the database.
        if (updatableData.avatar_url && updatableData.avatar_url.startsWith('blob:')) {
            console.warn("Attempted to save a local blob URL as avatar. The avatar URL will not be updated.");
            delete updatableData.avatar_url;
        }

        if (updatableData.avatar_url === '') {
            updatableData.avatar_url = `https://i.pravatar.cc/150?u=${session.user.id}`;
        }

        if (Object.keys(updatableData).length === 0) {
            return;
        }

        const { error } = await supabase
            .from('profiles')
            .update(updatableData)
            .eq('id', session.user.id);

        if (error) {
            console.error("Error updating profile:", error);
            throw new Error(`Failed to update profile: ${error.message}`);
        }
        await fetchUserData(session.user);
    };

    const contextValue = { user, savedBooks, isLoading, error, saveBook, unsaveBook, isBookSaved, logout, updateUserProfile };
    
    return (
        <UserContext.Provider value={contextValue}>
            {children}
        </UserContext.Provider>
    );
};

export const useUser = () => {
    const context = useContext(UserContext);
    if (context === undefined) {
        throw new Error('useUser must be used within a UserProvider');
    }
    return context;
};