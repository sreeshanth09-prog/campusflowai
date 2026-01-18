
import {
    Code,
    Database,
    Globe,
    Cpu,
    Briefcase,
    Scale,
    Stethoscope,
    Gavel,
    HeartPulse,
    TrendingUp,
    Trophy
} from 'lucide-react';

export type StreamType = 'cs' | 'business' | 'law' | 'medicine';

export interface Resource {
    title: string;
    url: string;
    type: 'video' | 'article' | 'course';
}

export interface RoadmapStep {
    id: string;
    title: string;
    description: string;
    semester: number;
    status: 'completed' | 'current' | 'locked' | 'upcoming';
    type: 'course' | 'project' | 'internship' | 'milestone';
    icon: any;
    resources?: Resource[];
    tips?: string[];
    timeline?: string; // e.g., "Month 1-3"
}

export interface StreamPath {
    id: StreamType;
    label: string;
    role: string;
    icon: any;
    steps: RoadmapStep[];
}

export const plannerData: StreamPath[] = [
    {
        id: 'cs',
        label: 'Computer Science',
        role: 'Software Engineer',
        icon: Code,
        steps: [
            {
                id: 'cs-1',
                title: 'Programming Fundamentals',
                description: 'Introduction to C++/Python, Logic Building, and basic syntax.',
                semester: 1,
                status: 'completed',
                type: 'course',
                icon: Code,
                timeline: 'Semester 1',
                resources: [
                    { title: 'CS50 Introduction to Computer Science', url: '#', type: 'course' },
                    { title: 'Python for Everybody', url: '#', type: 'video' }
                ]
            },
            {
                id: 'cs-2',
                title: 'Data Structures & Algorithms',
                description: 'Master Arrays, Linked Lists, Trees, Graphs, and Dynamic Programming.',
                semester: 2,
                status: 'completed',
                type: 'course',
                icon: Database,
                timeline: 'Semester 2'
            },
            {
                id: 'cs-3',
                title: 'Object Oriented Programming',
                description: 'Classes, Objects, Inheritance, Polymorphism in Java/C++.',
                semester: 3,
                status: 'completed',
                type: 'course',
                icon: Cpu,
                timeline: 'Semester 3'
            },
            {
                id: 'cs-4',
                title: 'Semester 3 Project',
                description: 'Build a full-stack web application using React and Node.js.',
                semester: 3,
                status: 'current',
                type: 'milestone',
                icon: Globe,
                timeline: 'Semester 3 (Final Month)',
                tips: [
                    'Focus on a clean UI/UX.',
                    'Ensure your backend API is RESTful.',
                    'Deploy your app to Vercel/Netlify.'
                ]
            },
            {
                id: 'cs-5',
                title: 'Database Management Systems',
                description: 'SQL, NoSQL, Normalization, and Indexing.',
                semester: 4,
                status: 'upcoming',
                type: 'course',
                icon: Database,
                timeline: 'Semester 4'
            },
            {
                id: 'cs-6',
                title: 'Internship Season',
                description: 'Apply for summer internships at top tech companies.',
                semester: 4,
                status: 'locked',
                type: 'internship',
                icon: Briefcase,
                timeline: 'Semester 4 (Summer)'
            }
        ]
    },
    {
        id: 'business',
        label: 'Business Admin',
        role: 'Product Manager / CEO',
        icon: TrendingUp,
        steps: [
            {
                id: 'bus-1',
                title: 'Microeconomics',
                description: 'Understanding supply, demand, and market structures.',
                semester: 1,
                status: 'completed',
                type: 'course',
                icon: TrendingUp,
                timeline: 'Semester 1'
            },
            {
                id: 'bus-2',
                title: 'Financial Accounting',
                description: 'Basics of balance sheets, income statements, and cash flow.',
                semester: 2,
                status: 'completed',
                type: 'course',
                icon: Briefcase,
                timeline: 'Semester 2'
            },
            {
                id: 'bus-3',
                title: 'Marketing Strategy',
                description: 'Market segmentation, targeting, and positioning.',
                semester: 3,
                status: 'current',
                type: 'course',
                icon: Globe,
                timeline: 'Semester 3',
                tips: [
                    'Analyze real-world case studies.',
                    'Understand the 4 Ps of marketing.'
                ]
            },
            {
                id: 'bus-4',
                title: 'Business Case Competition',
                description: 'Compete in a national level case study competition.',
                semester: 3,
                status: 'upcoming',
                type: 'milestone',
                icon: Trophy,
                timeline: 'Semester 3 (Mid)'
            }
        ]
    },
    {
        id: 'law',
        label: 'Law',
        role: 'Corporate Lawyer',
        icon: Scale,
        steps: [
            {
                id: 'law-1',
                title: 'Constitutional Law',
                description: 'Study of the fundamental principles of the constitution.',
                semester: 1,
                status: 'completed',
                type: 'course',
                icon: Scale,
                timeline: 'Semester 1'
            },
            {
                id: 'law-2',
                title: 'Contract Law',
                description: 'Understanding agreements, obligations, and breaches.',
                semester: 2,
                status: 'current',
                type: 'course',
                icon: Gavel,
                timeline: 'Semester 2'
            }
        ]
    },
    {
        id: 'medicine',
        label: 'Medicine',
        role: 'Surgeon',
        icon: Stethoscope,
        steps: [
            {
                id: 'med-1',
                title: 'Human Anatomy',
                description: 'Detailed study of the human body structure.',
                semester: 1,
                status: 'completed',
                type: 'course',
                icon: HeartPulse,
                timeline: 'Semester 1'
            },
            {
                id: 'med-2',
                title: 'Biochemistry',
                description: 'Chemical processes within and related to living organisms.',
                semester: 2,
                status: 'current',
                type: 'course',
                icon: Stethoscope,
                timeline: 'Semester 2'
            }
        ]
    }
];
