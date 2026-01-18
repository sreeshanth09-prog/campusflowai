
import { Trophy, Flame, NotebookPen, Zap, Brain, BookOpen } from 'lucide-react';

export interface Achievement {
    id: string;
    title: string;
    description: string;
    icon: any;
    color: string;
    condition: string; // Description of how to unlock, for internal/UI reference
}

export const allAchievements: Achievement[] = [
    {
        id: 'quiz-master',
        title: 'Quiz Master',
        description: 'Score 100% in a quiz.',
        icon: Trophy,
        color: 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-500',
        condition: 'Score 100% on any quiz'
    },
    {
        id: 'streak-7',
        title: '7 Day Streak',
        description: 'Use the platform for 7 days in a row.',
        icon: Flame,
        color: 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-500',
        condition: 'Visit daily for 7 days'
    },
    {
        id: 'note-taker',
        title: 'Prolific Writer',
        description: 'Create 5+ study notes.',
        icon: NotebookPen,
        color: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-500',
        condition: 'Create 5 notes'
    },
    {
        id: 'fast-learner',
        title: 'Fast Learner',
        description: 'Complete a study session in under 20 mins.',
        icon: Zap,
        color: 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-500',
        condition: 'Finish quick styling'
    },
    {
        id: 'brainiac',
        title: 'Brainiac',
        description: 'Accumulate 100 knowledge points.',
        icon: Brain,
        color: 'bg-pink-100 text-pink-600 dark:bg-pink-900/30 dark:text-pink-500',
        condition: 'Points logic'
    },
    {
        id: 'organizer',
        title: 'Master Organizer',
        description: 'Create 3 custom folders.',
        icon: BookOpen,
        color: 'bg-teal-100 text-teal-600 dark:bg-teal-900/30 dark:text-teal-500',
        condition: 'Create 3 folders'
    }
];
