
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UnishelfLogo } from '../components/Icons';
import { supabase } from '../services/supabaseClient';
import { useUser } from '../contexts/UserContext';
import { DEPARTMENTS } from '../constants';

const AuthPage: React.FC = () => {
    const { user } = useUser();
    const navigate = useNavigate();
    const [formType, setFormType] = useState<'login' | 'signup'>('login');
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        student_id: '',
        department: DEPARTMENTS[0],
    });
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (user) {
            navigate('/');
        }
    }, [user, navigate]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleLoginSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccessMessage('');
        setLoading(true);

        const { error: signInError } = await supabase.auth.signInWithPassword({
            email: formData.email,
            password: formData.password,
        });

        if (signInError) {
            setError(signInError.message);
        } else {
            navigate('/');
        }
        setLoading(false);
    };

    const handleSignupSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccessMessage('');
        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match.');
            return;
        }
        setLoading(true);

        const { data: existingStudentProfile, error: studentIdCheckError } = await supabase
            .from('profiles')
            .select('student_id')
            .eq('student_id', formData.student_id)
            .single();

        if (studentIdCheckError && studentIdCheckError.code !== 'PGRST116') {
            console.error('Error checking for existing student ID:', studentIdCheckError.message);
            setError(`Signup check failed: ${studentIdCheckError.message}`);
            setLoading(false);
            return;
        }

        if (existingStudentProfile) {
            setError('This Student ID is already registered. Please try to log in.');
            setLoading(false);
            return;
        }

        const { error: signUpError } = await supabase.auth.signUp({
            email: formData.email,
            password: formData.password,
            options: {
                data: {
                    name: formData.name,
                    student_id: formData.student_id,
                    department: formData.department,
                }
            }
        });

        if (signUpError) {
            setLoading(false);
            if (signUpError.message.toLowerCase().includes('user already registered')) {
                setError("This email address is already in use. Please try to log in.");
            } else {
                setError(signUpError.message);
            }
            return;
        }
        
        // With profile data passed in signUp options, a backend trigger should handle profile creation.
        // The client-side insert is removed to prevent RLS errors.

        await supabase.auth.signOut();
        setLoading(false);
        setSuccessMessage('Account created! Please check your email for a verification link, then log in.');
        setFormType('login');
        setFormData(prev => ({ ...prev, name: '', password: '', confirmPassword: '' }));
    };
    
    const formToRender = formType === 'login' ? (
        <form onSubmit={handleLoginSubmit} className="space-y-6">
            <div>
                <label htmlFor="email" className="block text-sm font-medium text-slate-600 dark:text-slate-300">
                    University Email
                </label>
                <div className="mt-1">
                    <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="name@university.edu"
                        className="w-full bg-slate-100 dark:bg-slate-700/50 border border-slate-300 dark:border-slate-600 rounded-lg py-2 px-4 text-slate-900 dark:text-slate-200 placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                </div>
            </div>

            <div>
                 <label htmlFor="password" className="block text-sm font-medium text-slate-600 dark:text-slate-300">
                    Password
                </label>
                <div className="mt-1">
                    <input
                        id="password"
                        name="password"
                        type="password"
                        autoComplete="current-password"
                        required
                        value={formData.password}
                        onChange={handleInputChange}
                        placeholder="********"
                        className="w-full bg-slate-100 dark:bg-slate-700/50 border border-slate-300 dark:border-slate-600 rounded-lg py-2 px-4 text-slate-900 dark:text-slate-200 placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                </div>
            </div>
            
            <div className="text-right text-sm">
                <a href="#" className="font-medium text-indigo-500 dark:text-indigo-400 hover:text-indigo-400 dark:hover:text-indigo-300">
                    Forgot password?
                </a>
            </div>

            <div>
                <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-50 dark:focus:ring-offset-slate-800 focus:ring-indigo-500 transition-colors disabled:bg-indigo-400"
                >
                    {loading ? 'Logging in...' : 'Login'}
                </button>
            </div>
        </form>
    ) : (
        <form onSubmit={handleSignupSubmit} className="space-y-4">
             <div>
                <label htmlFor="name" className="block text-sm font-medium text-slate-600 dark:text-slate-300">Full Name</label>
                <input id="name" name="name" type="text" required value={formData.name} onChange={handleInputChange} placeholder="Ifteyaj Ahmed"
                    className="mt-1 w-full bg-slate-100 dark:bg-slate-700/50 border border-slate-300 dark:border-slate-600 rounded-lg py-2 px-4 text-slate-900 dark:text-slate-200" />
            </div>
            <div>
                <label htmlFor="student_id_signup" className="block text-sm font-medium text-slate-600 dark:text-slate-300">Student ID</label>
                <input id="student_id_signup" name="student_id" type="text" required value={formData.student_id} onChange={handleInputChange} placeholder="e.g., 2021331001"
                    className="mt-1 w-full bg-slate-100 dark:bg-slate-700/50 border border-slate-300 dark:border-slate-600 rounded-lg py-2 px-4 text-slate-900 dark:text-slate-200" />
            </div>
            <div>
                <label htmlFor="department" className="block text-sm font-medium text-slate-600 dark:text-slate-300">Department</label>
                <select id="department" name="department" required value={formData.department} onChange={handleInputChange}
                    className="mt-1 w-full bg-slate-100 dark:bg-slate-700/50 border border-slate-300 dark:border-slate-600 rounded-lg py-2 px-4 text-slate-900 dark:text-slate-200">
                    {DEPARTMENTS.map(dep => <option key={dep} value={dep}>{dep}</option>)}
                </select>
            </div>
            <div>
                <label htmlFor="email-signup" className="block text-sm font-medium text-slate-600 dark:text-slate-300">University Email</label>
                <input id="email-signup" name="email" type="email" required value={formData.email} onChange={handleInputChange} placeholder="name@university.edu"
                    className="mt-1 w-full bg-slate-100 dark:bg-slate-700/50 border border-slate-300 dark:border-slate-600 rounded-lg py-2 px-4 text-slate-900 dark:text-slate-200" />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label htmlFor="password-signup" className="block text-sm font-medium text-slate-600 dark:text-slate-300">Password</label>
                    <input id="password-signup" name="password" type="password" required value={formData.password} onChange={handleInputChange} placeholder="Create a strong password"
                        className="mt-1 w-full bg-slate-100 dark:bg-slate-700/50 border border-slate-300 dark:border-slate-600 rounded-lg py-2 px-4 text-slate-900 dark:text-slate-200" />
                </div>
                <div>
                    <label htmlFor="confirmPassword" className="block text-sm font-medium text-slate-600 dark:text-slate-300">Confirm Password</label>
                    <input id="confirmPassword" name="confirmPassword" type="password" required value={formData.confirmPassword} onChange={handleInputChange} placeholder="Re-enter password"
                        className="mt-1 w-full bg-slate-100 dark:bg-slate-700/50 border border-slate-300 dark:border-slate-600 rounded-lg py-2 px-4 text-slate-900 dark:text-slate-200" />
                </div>
            </div>
            <div>
                <button type="submit" disabled={loading}
                    className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-50 dark:focus:ring-offset-slate-800 focus:ring-indigo-500 transition-colors disabled:bg-indigo-400">
                    {loading ? 'Creating account...' : 'Sign Up'}
                </button>
            </div>
        </form>
    );

    return (
        <main className="min-h-screen flex flex-col items-center justify-center px-4">
            <div className="w-full max-w-md space-y-8">
                <div className="text-center">
                    <UnishelfLogo className="mx-auto h-12 w-auto text-indigo-500" />
                    <h2 className="mt-6 text-3xl font-extrabold text-slate-900 dark:text-white">
                        UniShelf
                    </h2>
                    <p className="mt-2 text-slate-500 dark:text-slate-400">Your Academic eBook Library</p>
                </div>

                <div className="bg-white/50 dark:bg-slate-800/50 backdrop-blur-lg rounded-2xl shadow-lg ring-1 ring-slate-200 dark:ring-slate-700/50 p-8">
                    <div>
                        <div className="flex border-b border-slate-200 dark:border-slate-700">
                            <button onClick={() => { setFormType('login'); setError(''); setSuccessMessage(''); }} className={`w-1/2 py-3 font-semibold text-center transition-colors ${formType === 'login' ? 'text-indigo-500 dark:text-indigo-400 border-b-2 border-indigo-500 dark:border-indigo-400' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}>
                                Login
                            </button>
                             <button onClick={() => { setFormType('signup'); setError(''); setSuccessMessage(''); }} className={`w-1/2 py-3 font-semibold text-center transition-colors ${formType === 'signup' ? 'text-indigo-500 dark:text-indigo-400 border-b-2 border-indigo-500 dark:border-indigo-400' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}>
                                Sign Up
                            </button>
                        </div>
                    </div>

                    <div className="mt-8">
                        {error && (
                            <div className="mb-4 text-center text-sm p-3 rounded-lg bg-red-500/10 dark:bg-red-900/20">
                                <p className="font-medium text-red-600 dark:text-red-400">{error}</p>
                            </div>
                        )}
                        {successMessage && <p className="mb-4 text-center text-sm text-green-600 dark:text-green-400 bg-green-500/10 dark:bg-green-900/20 p-3 rounded-lg">{successMessage}</p>}
                        {formToRender}
                    </div>
                </div>
            </div>
        </main>
    );
};

export default AuthPage;