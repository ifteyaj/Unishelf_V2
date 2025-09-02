
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { SearchIcon, FilterIcon, ChevronDownIcon, AcademicCapIcon } from './Icons';
import { ACADEMIC_DATA } from '../constants';

interface SearchBarProps {
  courseFilter?: string;
  onCourseFilterChange?: (value: string) => void;
  departmentFilter?: string;
  onDepartmentFilterChange?: (value: string) => void;
}

const SearchBar: React.FC<SearchBarProps> = ({
  courseFilter,
  onCourseFilterChange,
  departmentFilter,
  onDepartmentFilterChange,
}) => {
    const [query, setQuery] = useState('');
    const [internalCourseFilter, setInternalCourseFilter] = useState('');
    const [internalDepartmentFilter, setInternalDepartmentFilter] = useState('');
    
    const navigate = useNavigate();

    const departments = ACADEMIC_DATA.map(d => d.name);
    const [courseOptions, setCourseOptions] = useState<{ code: string; title: string }[]>([]);

    const isDepartmentControlled = departmentFilter !== undefined && onDepartmentFilterChange !== undefined;
    const currentDepartmentFilterValue = isDepartmentControlled ? departmentFilter : internalDepartmentFilter;

    // FIX: Moved `isCourseControlled` declaration before its use in `useEffect`.
    const isCourseControlled = courseFilter !== undefined && onCourseFilterChange !== undefined;

    useEffect(() => {
        let coursesToShow: { code: string; title: string }[] = [];
        if (currentDepartmentFilterValue) {
            const deptData = ACADEMIC_DATA.find(d => d.name === currentDepartmentFilterValue);
            coursesToShow = deptData ? deptData.courses : [];
        } else {
            // In uncontrolled mode with no department selected, show all courses
            coursesToShow = ACADEMIC_DATA.flatMap(d => d.courses);
        }
        
        const uniqueCourses = Array.from(new Map(coursesToShow.map(item => [item.code, item])).values())
            .sort((a, b) => a.code.localeCompare(b.code));

        setCourseOptions(uniqueCourses);

        // Reset course filter if it's not in the new list of options
        const currentCourseValue = isCourseControlled ? courseFilter : internalCourseFilter;
        if (currentCourseValue && !uniqueCourses.some(c => c.code === currentCourseValue)) {
            if (isCourseControlled) {
                onCourseFilterChange!('');
            } else {
                setInternalCourseFilter('');
            }
        }

    }, [currentDepartmentFilterValue, courseFilter, internalCourseFilter, isCourseControlled, onCourseFilterChange]);


    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (query.trim()) {
            navigate(`/search?q=${encodeURIComponent(query.trim())}`);
        }
    };
    
    const currentCourseFilterValue = isCourseControlled ? courseFilter : internalCourseFilter;
    

    const handleCourseFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const value = e.target.value;
        if (isCourseControlled) {
            onCourseFilterChange(value);
        } else {
            setInternalCourseFilter(value);
        }
    };

    const handleDepartmentFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const value = e.target.value;
        if (isDepartmentControlled) {
            onDepartmentFilterChange(value);
        } else {
            setInternalDepartmentFilter(value);
        }
    };

    return (
        <div className="bg-slate-100 dark:bg-slate-800/50 rounded-xl p-6 flex items-center">
            <form onSubmit={handleSearch} className="w-full flex flex-col md:flex-row items-center gap-4">
                <div className="relative w-full">
                    <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-500 dark:text-slate-400" />
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search by title, author, course code..."
                        className="w-full bg-white dark:bg-slate-700/50 border border-slate-300 dark:border-slate-600 rounded-lg py-3 pl-12 pr-4 text-slate-900 dark:text-slate-200 placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                </div>
                <div className="flex items-center gap-2 w-full md:w-auto">
                    {departments.length > 0 && (
                        <div className="relative w-full md:w-auto">
                            <AcademicCapIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 dark:text-slate-400 pointer-events-none" />
                            <select
                                value={currentDepartmentFilterValue}
                                onChange={handleDepartmentFilterChange}
                                className="appearance-none w-full md:w-auto bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg py-3 pl-10 pr-10 text-slate-800 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            >
                                <option value="">All Departments</option>
                                {departments.map(d => <option key={d} value={d}>{d}</option>)}
                            </select>
                            <ChevronDownIcon className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-500 dark:text-slate-400 pointer-events-none" />
                        </div>
                    )}
                    <div className="relative w-full md:w-auto">
                        <FilterIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 dark:text-slate-400 pointer-events-none" />
                        <select 
                            value={currentCourseFilterValue}
                            onChange={handleCourseFilterChange}
                            className="appearance-none w-full md:w-auto bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg py-3 pl-10 pr-10 text-slate-800 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                            <option value="">All Courses</option>
                            {courseOptions.map(c => <option key={c.code} value={c.code}>{`${c.code} - ${c.title}`}</option>)}
                        </select>
                        <ChevronDownIcon className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-500 dark:text-slate-400 pointer-events-none" />
                    </div>
                     <button type="submit" className="bg-indigo-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-indigo-500 transition-colors w-full md:w-auto">
                        Search
                    </button>
                </div>
            </form>
        </div>
    );
};

export default SearchBar;
