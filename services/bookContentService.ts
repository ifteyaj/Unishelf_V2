import type { Book } from '../types';

// LOREM IPSUM text for variety
const LOREM_IPSUM = [
    'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
    'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
    'Curabitur pretium tincidunt lacus. Nulla gravida orci a odio. Nullam varius, turpis et commodo pharetra, est eros bibendum elit, nec luctus magna felis sollicitudin mauris. Integer in mauris eu nibh euismod gravida.',
    'Duis ac tellus et risus vulputate vehicula. Donec lobortis risus a elit. Etiam tempor. Ut ullamcorper, ligula eu tempor congue, eros est euismod turpis, id tincidunt sapien risus a quam. Maecenas fermentum consequat mi.',
    'Donec nec lacus vel tortor ultrices commodo. Nulla et erat vel eros blandit tincidunt. Aliquam erat volutpat. Praesent Viverra, est vitae efficitur Cursus, elit enim consectetuer est, et mattis odio Viverra, est vitae efficitur Cursus.',
    'Aenean Viverra, est vitae efficitur Cursus, elit enim consectetuer est, et mattis odio Viverra, est vitae efficitur Cursus. In hac habitasse platea dictumst. Morbi vestibulum, velit id pretium iaculis, diam erat fermentum justo, nec condimentum neque sapien placerat ante.',
    'Fusce pellentesque, felis eu tincidunt lacinia, sapien quam ultrices turpis, a rhoncus est Viverra, est vitae efficitur Cursus. Maecenas Viverra, est vitae efficitur Cursus, elit enim consectetuer est, et mattis odio Viverra, est vitae efficitur Cursus.',
    'Pellentesque habitant morbi tristique senectus et netus et malesuada fames ac turpis egestas. Vestibulum tortor quam, feugiat vitae, ultricies eget, tempor sit amet, ante. Donec eu libero sit amet quam egestas semper.',
];

// Helper to get a seeded random number generator
const seededRandom = (seed: number) => {
    let s = Math.sin(seed) * 10000;
    return s - Math.floor(s);
};

// Generates a single paragraph based on book and page
const generateParagraph = (book: Book, page: number, index: number): string => {
    const seed = book.id * 100 + page * 10 + index;
    const randomIndex = Math.floor(seededRandom(seed) * LOREM_IPSUM.length);
    return LOREM_IPSUM[randomIndex];
};

// Generates a chapter title
const generateChapterTitle = (book: Book, chapter: number): string => {
    const titles = {
        'Computer Science & Engineering': ['Introduction to Algorithms', 'Data Structures', 'Complexity Theory', 'Advanced Topics', 'System Design'],
        'Business Administration': ['Market Fundamentals', 'Strategic Planning', 'Financial Analysis', 'Organizational Leadership', 'Case Studies'],
        'Electrical and Electronic Engineering': ['Circuit Analysis', 'Signal Processing', 'Electromagnetism', 'Control Systems', 'Advanced Projects'],
        'English': ['Early Works', 'The Modernists', 'Critical Interpretations', 'Literary Theory', 'Conclusion'],
        'Pharmacy': ['Foundations of Pharmacology', 'Medicinal Chemistry', 'Clinical Applications', 'Toxicology and Therapeutics', 'Regulatory Affairs'],
        'LAW': ['Principles of Justice', 'Constitutional Frameworks', 'Criminal Procedure', 'International Law and Governance', 'Corporate Law in Practice'],
    };
    const subjectTitles = titles[book.subject as keyof typeof titles] || ['Chapter'];
    const seed = book.id * 10 + chapter;
    const randomIndex = Math.floor(seededRandom(seed) * subjectTitles.length);
    return `Chapter ${chapter}: ${subjectTitles[randomIndex]}`;
};

interface PageContent {
    type: 'title' | 'toc' | 'chapter';
    title: string;
    author?: string;
    course?: string;
    toc?: string[];
    chapterTitle?: string;
    paragraphs?: string[];
}

export const getBookPageContent = (book: Book, page: number): PageContent => {
    const bookPages = Math.min(book.pages, 50);

    if (page === 1) {
        return {
            type: 'title',
            title: book.title,
            author: book.author,
            course: `${book.course_code} - ${book.course_name}`,
        };
    }

    if (page === 2) {
        const toc = Array.from({ length: 5 }, (_, i) => generateChapterTitle(book, i + 1));
        return {
            type: 'toc',
            title: 'Table of Contents',
            toc: toc,
        };
    }

    const chapterNumber = Math.floor((page - 3) / 8) + 1; // New chapter every 8 pages
    const chapterTitle = generateChapterTitle(book, chapterNumber);
    const paragraphs = Array.from({ length: 3 + (page % 3) }, (_, i) => generateParagraph(book, page, i));

    return {
        type: 'chapter',
        title: book.title,
        chapterTitle: chapterTitle,
        paragraphs: paragraphs,
    };
};
