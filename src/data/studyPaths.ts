import { Book, Code, TrendingUp, Gavel, Stethoscope, Microscope, Megaphone } from 'lucide-react';

export interface StudyStep {
    id: string;
    title: string;
    description: string;
    status: 'completed' | 'current' | 'locked';
    type: 'course' | 'milestone' | 'exam';
    icon: any;
}

export interface StudyPath {
    id: string;
    label: string;
    role: string;
    steps: StudyStep[];
}

export const studyPaths: StudyPath[] = [
    {
        id: 'cs',
        label: 'Computer Science',
        role: 'Software Engineer',
        steps: [
            { id: 'cs-1', title: 'Programming Fundamentals', description: 'Intro to C++/Python, Logic Building', status: 'completed', type: 'course', icon: Code },
            { id: 'cs-2', title: 'Data Structures & Algo', description: 'Arrays, Trees, Graphs, DP', status: 'completed', type: 'course', icon: Code },
            { id: 'cs-3', title: 'Semester 3 Project', description: 'Build a full-stack web application', status: 'current', type: 'milestone', icon: Code },
            { id: 'cs-4', title: 'Internship Season', description: 'Apply to Tech Giants & Startups', status: 'locked', type: 'milestone', icon: TrendingUp },
            { id: 'cs-5', title: 'System Design', description: 'Scalability, Microservices, LLD/HLD', status: 'locked', type: 'course', icon: Code },
            { id: 'cs-6', title: 'Final Year Thesis', description: 'AI/ML Research Paper Implementation', status: 'locked', type: 'milestone', icon: Book },
        ]
    },
    {
        id: 'mba',
        label: 'Business Admin',
        role: 'Product Manager',
        steps: [
            { id: 'mba-1', title: 'Principles of Management', description: 'Organizational Behavior, Ethics', status: 'completed', type: 'course', icon: TrendingUp },
            { id: 'mba-2', title: 'Financial Accounting', description: 'Balance Sheets, P&L Analysis', status: 'completed', type: 'course', icon: TrendingUp },
            { id: 'mba-3', title: 'Marketing Strategy', description: '4Ps, Market Research, Branding', status: 'current', type: 'course', icon: Megaphone },
            { id: 'mba-4', title: 'Summer Internship', description: 'Corporate Strategy Role', status: 'locked', type: 'milestone', icon: TrendingUp },
            { id: 'mba-5', title: 'Strategic Case Studies', description: 'Harvard Business Review Analysis', status: 'locked', type: 'course', icon: Book },
            { id: 'mba-6', title: 'Capstone Project', description: 'Launch a Mock Startup', status: 'locked', type: 'milestone', icon: TrendingUp },
        ]
    },
    {
        id: 'law',
        label: 'Law',
        role: 'Corporate Lawyer',
        steps: [
            { id: 'law-1', title: 'Constitutional Law', description: 'Rights, Duties, Governance', status: 'completed', type: 'course', icon: Gavel },
            { id: 'law-2', title: 'Contract Law', description: 'Agreements, Liability, Breach', status: 'current', type: 'course', icon: Gavel },
            { id: 'law-3', title: 'Moot Court', description: 'Mock Trial Competition', status: 'locked', type: 'milestone', icon: Gavel },
            { id: 'law-4', title: 'Corporate Governance', description: 'Mergers, Acquisitions, Compliance', status: 'locked', type: 'course', icon: Book },
            { id: 'law-5', title: 'Bar Exam Prep', description: 'Intensive Revision & Mock Tests', status: 'locked', type: 'exam', icon: Book },
        ]
    },
    {
        id: 'med',
        label: 'Medicine',
        role: 'General Physician',
        steps: [
            { id: 'med-1', title: 'Anatomy & Physiology', description: 'Human Body Systems', status: 'completed', type: 'course', icon: Stethoscope },
            { id: 'med-2', title: 'Biochemistry', description: 'Metabolism, Enzymes, Genetics', status: 'completed', type: 'course', icon: Microscope },
            { id: 'med-3', title: 'Clinical Rotations', description: 'Internal Medicine, Surgery', status: 'current', type: 'milestone', icon: Stethoscope },
            { id: 'med-4', title: 'Pathology', description: 'Disease Mechanisms', status: 'locked', type: 'course', icon: Microscope },
            { id: 'med-5', title: 'Medical Licensing Exam', description: 'USMLE / NEET PG', status: 'locked', type: 'exam', icon: Book },
        ]
    }
];
