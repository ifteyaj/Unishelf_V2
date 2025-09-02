

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EditIcon, KeyIcon, LogoutIcon, TrashIcon, BookOpenIcon, SettingsIcon, AcademicCapIcon, ShieldCheckIcon, UnishelfLogo } from '../components/Icons';
import { useUser } from '../contexts/UserContext';
import { useTheme } from '../contexts/ThemeContext';

type SVGComponent = React.FC<React.SVGProps<SVGSVGElement>>;

interface ProfileCardProps {
  children: React.ReactNode;
  title: string;
  icon: SVGComponent;
  className?: string;
  headerAction?: React.ReactNode;
}

const ProfileCard: React.FC<ProfileCardProps> = ({ children, title, icon: Icon, headerAction, className = '' }) => (
  <div className={`bg-white/50 dark:bg-slate-800/50 backdrop-blur-lg rounded-2xl shadow-lg ring-1 ring-slate-200 dark:ring-slate-700/50 overflow-hidden flex flex-col ${className}`}>
    <div className="p-5 border-b border-slate-200/50 dark:border-slate-700/50 flex items-center justify-between gap-4 flex-shrink-0">
        <div className="flex items-center gap-4">
            <Icon className="w-6 h-6 text-indigo-500 dark:text-indigo-400" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">{title}</h2>
        </div>
        {headerAction && <div>{headerAction}</div>}
    </div>
    <div className="p-5 flex flex-col flex-grow gap-4">
      {children}
    </div>
  </div>
);


interface ToggleSwitchProps {
    label: string;
    enabled: boolean;
    setEnabled: (enabled: boolean) => void;
}

const ToggleSwitch: React.FC<ToggleSwitchProps> = ({ label, enabled, setEnabled }) => (
    <div className="flex items-center justify-between py-2">
        <span className="text-slate-800 dark:text-slate-200 font-medium">{label}</span>
        <button
            onClick={() => setEnabled(!enabled)}
            className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-50 dark:focus:ring-offset-slate-900 focus:ring-indigo-500 ${enabled ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-600'}`}
        >
            <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform duration-300 ease-in-out ${enabled ? 'translate-x-6' : 'translate-x-1'}`}
            />
        </button>
    </div>
);

interface EditableFieldProps {
    label: string;
    name: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    isEditing: boolean;
    displayOnly?: boolean;
    className?: string;
}

const EditableField: React.FC<EditableFieldProps> = ({ label, name, value, onChange, isEditing, displayOnly = false, className = '' }) => {
    if (isEditing && !displayOnly) {
        return (
            <div className={className}>
                <label htmlFor={name} className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">{label}</label>
                <input
                    type={name === 'avatar_url' ? 'url' : 'text'}
                    id={name}
                    name={name}
                    value={value}
                    onChange={onChange}
                    className="w-full bg-slate-100 dark:bg-slate-700/50 border border-slate-300 dark:border-slate-600 rounded-lg py-2 px-3 text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
            </div>
        );
    }
    return (
        <div className={className}>
            <label className="text-sm text-slate-500 dark:text-slate-400">{label}</label>
            <p className="font-semibold text-slate-800 dark:text-slate-100 text-lg mt-1 truncate">{value}</p>
        </div>
    );
};


const ProfilePage: React.FC = () => {
  const { user, savedBooks, logout, updateUserProfile } = useUser();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [isEditing, setIsEditing] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateError, setUpdateError] = useState<string | null>(null);
  const [updateSuccess, setUpdateSuccess] = useState('');

  const [formData, setFormData] = useState({
      name: '',
      avatar_url: '',
      student_id: '',
      university: '',
      department: '',
      semester: '',
  });
  
  const [offlineMode, setOfflineMode] = useState(true);
  const [autoAdd, setAutoAdd] = useState(false);
  
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name,
        avatar_url: user.avatar_url,
        student_id: user.student_id,
        university: user.university,
        department: user.department,
        semester: user.semester,
      });
    }
  }, [user, isEditing]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCancel = () => {
    setIsEditing(false);
    setUpdateError(null);
    setUpdateSuccess('');
  }

  const handleSaveChanges = async () => {
    if (!user) return;
    setIsUpdating(true);
    setUpdateError(null);
    setUpdateSuccess('');
    try {
        await updateUserProfile({ id: user.id, ...formData });
        setIsEditing(false);
        setUpdateSuccess('Profile updated successfully!');
        setTimeout(() => setUpdateSuccess(''), 3000);
    } catch (err: any) {
        setUpdateError(err.message || 'An unexpected error occurred.');
    } finally {
        setIsUpdating(false);
    }
  }

  const handleLogout = async () => {
    await logout();
    navigate('/auth');
  }
  
  if (!user) {
    return null; // App router will handle redirect
  }

  const activeCourses = [...new Set(savedBooks.map(b => b.course_code))].sort();
  const avatarSrc = isEditing ? formData.avatar_url : user.avatar_url;

  return (
    <div className="space-y-8">
      {/* Top User Info Card */}
      <div className="bg-white/50 dark:bg-slate-800/50 backdrop-blur-lg rounded-2xl p-6 sm:p-8 shadow-lg ring-1 ring-slate-200 dark:ring-slate-700/50">
        <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative group flex-shrink-0">
                <img 
                    src={avatarSrc} 
                    alt={user.name} 
                    className="h-24 w-24 rounded-full ring-4 ring-indigo-500/50 object-cover"
                    onError={(e) => { e.currentTarget.src = `https://i.pravatar.cc/150?u=${user.id}` }}
                />
            </div>

          <div className="flex-grow text-center sm:text-left">
            {isEditing ? (
              <input
                type="text" name="name" value={formData.name} onChange={handleInputChange}
                className="text-3xl font-bold text-slate-900 dark:text-white bg-transparent border-b-2 border-slate-300 dark:border-slate-600 focus:border-indigo-500 focus:outline-none w-full"/>
            ) : (
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white">{user.name}</h1>
            )}
             {isEditing ? (
              <input
                type="text" name="university" value={formData.university} onChange={handleInputChange}
                className="text-lg text-slate-600 dark:text-slate-300 bg-transparent border-b-2 border-slate-300 dark:border-slate-600 focus:border-indigo-500 focus:outline-none w-full mt-1"/>
            ) : (
              <p className="text-lg text-slate-600 dark:text-slate-300">{user.university}</p>
            )}
            <div className="flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-x-4 gap-y-1 text-sm text-slate-500 dark:text-slate-400 mt-2">
              <EditableField label="Student ID" name="student_id" value={isEditing ? formData.student_id : user.student_id} onChange={handleInputChange} isEditing={isEditing}/>
              <span className="hidden sm:inline text-slate-300 dark:text-slate-600">|</span>
              <EditableField label="Email" name="email" value={user.email} onChange={() => {}} isEditing={false} displayOnly={true} />
            </div>
          </div>
          <div className="flex-shrink-0 flex items-center gap-2">
            {isEditing ? (
              <>
                <button onClick={handleCancel} className="font-semibold text-slate-600 dark:text-slate-300 py-2 px-4 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">Cancel</button>
                <button onClick={handleSaveChanges} disabled={isUpdating} className="font-semibold bg-indigo-600 text-white py-2 px-4 rounded-lg hover:bg-indigo-500 transition-colors disabled:bg-indigo-400 disabled:cursor-not-allowed">
                  {isUpdating ? 'Saving...' : 'Save'}
                </button>
              </>
            ) : (
              <button onClick={() => setIsEditing(true)} className="flex items-center gap-2 font-semibold text-indigo-500 dark:text-indigo-400 py-2 px-4 rounded-lg hover:bg-indigo-500/10 transition-colors">
                <EditIcon className="w-4 h-4" /> Edit Profile
              </button>
            )}
          </div>
        </div>
        
        {updateError && <p className="mt-4 text-center text-red-500 bg-red-500/10 p-3 rounded-lg">{updateError}</p>}
        {updateSuccess && <p className="mt-4 text-center text-green-500 bg-green-500/10 p-3 rounded-lg">{updateSuccess}</p>}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        
        <div className="flex flex-col gap-8 h-full">
          <ProfileCard title="Academic Details" icon={AcademicCapIcon}>
             <EditableField label="Department" name="department" value={isEditing ? formData.department : user.department} onChange={handleInputChange} isEditing={isEditing}/>
             <EditableField label="Current Semester" name="semester" value={isEditing ? formData.semester : user.semester} onChange={handleInputChange} isEditing={isEditing}/>
             <EditableField label="Avatar URL" name="avatar_url" value={isEditing ? formData.avatar_url : user.avatar_url} onChange={handleInputChange} isEditing={isEditing}/>
             <div>
                <label className="text-sm text-slate-500 dark:text-slate-400">Active Courses</label>
                <div className="flex flex-wrap gap-2 mt-2">
                    {activeCourses.length > 0 ? activeCourses.map(code => (
                        <span key={code} className="py-1 px-3 bg-slate-100 dark:bg-slate-700/50 text-indigo-600 dark:text-indigo-300 rounded-full text-sm font-semibold border border-slate-200 dark:border-slate-600">{code}</span>
                    )) : <p className="text-slate-500 dark:text-slate-400 text-sm">No active courses found from your saved books.</p>}
                </div>
             </div>
          </ProfileCard>
          
          <ProfileCard 
            title="Bookshelf Overview" 
            icon={BookOpenIcon} 
            className="flex-grow"
            headerAction={
              <Link to="/library" className="font-semibold text-indigo-500 dark:text-indigo-400 hover:text-indigo-400 dark:hover:text-indigo-300 transition-colors text-sm">
                View Full Shelf &rarr;
              </Link>
            }
          >
            <div className="flex space-x-4 overflow-x-auto pb-4 no-scrollbar flex-grow items-start">
               {savedBooks.map(book => (
                    <div key={book.id} className="flex-shrink-0 w-32">
                        <Link to={`/book/${book.id}`} className="group block">
                            <img src={book.cover_image} alt={book.title} className="rounded-lg aspect-[3/4] object-cover w-full transition-transform duration-300 group-hover:scale-105"/>
                            <p className="text-sm font-medium text-slate-800 dark:text-slate-200 mt-2 h-10 line-clamp-2 group-hover:text-indigo-500 dark:group-hover:text-indigo-400">{book.title}</p>
                        </Link>
                    </div>
               ))}
                {savedBooks.length === 0 && <p className="text-slate-500 dark:text-slate-400 self-center mx-auto">No books saved yet.</p>}
            </div>
          </ProfileCard>
        </div>

        <div className="flex flex-col gap-8 h-full">
            <ProfileCard title="Account Preferences" icon={SettingsIcon}>
                <ToggleSwitch label={`Theme: ${theme.charAt(0).toUpperCase() + theme.slice(1)}`} enabled={theme === 'dark'} setEnabled={(_) => toggleTheme()} />
                <ToggleSwitch label="Offline Mode" enabled={offlineMode} setEnabled={setOfflineMode} />
                <ToggleSwitch label="Auto-Add New Books" enabled={autoAdd} setEnabled={setAutoAdd} />
            </ProfileCard>

            <ProfileCard title="Security & Actions" icon={ShieldCheckIcon} className="flex-grow">
              <div className="flex flex-col justify-between h-full">
                <div className="space-y-2">
                  <button className="w-full text-left flex items-center gap-4 p-3 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors">
                      <KeyIcon className="w-5 h-5 text-slate-500 dark:text-slate-400"/>
                      <span className="font-medium text-slate-800 dark:text-slate-200">Change Password</span>
                  </button>
                  <button onClick={handleLogout} className="w-full text-left flex items-center gap-4 p-3 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors">
                      <LogoutIcon className="w-5 h-5 text-slate-500 dark:text-slate-400"/>
                      <span className="font-medium text-slate-800 dark:text-slate-200">Logout</span>
                  </button>
                </div>
                 <button className="w-full text-left flex items-center gap-4 p-3 mt-4 rounded-lg bg-red-500/10 dark:bg-red-900/20 hover:bg-red-500/20 dark:hover:bg-red-900/50 transition-colors">
                    <TrashIcon className="w-5 h-5 text-red-500"/>
                    <span className="font-medium text-red-500 dark:text-red-400">Delete Account</span>
                </button>
              </div>
            </ProfileCard>
        </div>

      </div>
    </div>
  );
};

export default ProfilePage;