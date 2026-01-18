import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Trophy, CheckCircle, XCircle, BarChart3, RotateCcw, Share2, Home } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { Link } from 'react-router-dom';

interface QuizResultsProps {
    score: number;
    total: number;
    onRetry: () => void;
}

export function QuizResults({ score, total, onRetry }: QuizResultsProps) {
    const { unlockAchievement, addActivity, updateUser, user } = useStore();
    const percentage = Math.round((score / total) * 100);
    const xpEarned = score * 10;

    useEffect(() => {
        // Log activity ONCE when component mounts
        addActivity({
            type: 'quiz',
            title: `Completed Practice Quiz`,
            score: `${percentage}%`
        });

        // Award XP
        updateUser({ xp: (user.xp || 0) + xpEarned });

        if (percentage === 100) {
            unlockAchievement('quiz-master');
        }

        // Simulating "Fast Learner" for any pass
        if (percentage >= 70) {
            unlockAchievement('fast-learner');
        }
    }, []); // Empty dependency array ensures it runs once

    return (
        <div className="max-w-2xl mx-auto text-center space-y-10 py-10">
            <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", duration: 0.8, bounce: 0.5 }}
                className="space-y-6 relative"
            >
                {/* Glow Effect */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-primary/20 rounded-full blur-3xl" />

                <div className={`relative w-32 h-32 rounded-full flex items-center justify-center mx-auto shadow-xl ring-4 ring-background ${percentage >= 70 ? "bg-gradient-to-br from-yellow-100 to-amber-200 text-yellow-600" : "bg-gradient-to-br from-red-100 to-rose-200 text-red-600"
                    }`}>
                    <Trophy size={64} className="drop-shadow-sm" />
                </div>

                <div>
                    <h1 className="text-4xl font-bold tracking-tight">{percentage >= 70 ? "Quiz Completed!" : "Keep Practicing"}</h1>
                    <p className="text-lg text-muted-foreground mt-3 max-w-sm mx-auto">
                        {percentage >= 70 ? "Fantastic work! You've mastered this topic." : "Don't give up! Review your notes and try again."}
                    </p>
                </div>
            </motion.div>

            <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="grid grid-cols-3 gap-4"
            >
                <div className="bg-card border border-border p-5 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex flex-col items-center gap-2">
                        <div className="p-2 bg-green-100 text-green-600 rounded-full">
                            <CheckCircle size={20} />
                        </div>
                        <span className="text-3xl font-bold mt-1">{percentage}%</span>
                        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Accuracy</span>
                    </div>
                </div>
                <div className="bg-card border border-border p-5 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex flex-col items-center gap-2">
                        <div className="p-2 bg-blue-100 text-blue-600 rounded-full">
                            <BarChart3 size={20} />
                        </div>
                        <span className="text-3xl font-bold mt-1">+{xpEarned}</span>
                        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">XP Earned</span>
                    </div>
                </div>
                <div className="bg-card border border-border p-5 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex flex-col items-center gap-2">
                        <div className="p-2 bg-red-100 text-red-600 rounded-full">
                            <XCircle size={20} />
                        </div>
                        <span className="text-3xl font-bold mt-1">{total - score}</span>
                        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Incorrect</span>
                    </div>
                </div>
            </motion.div>

            <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
            >
                <button
                    onClick={onRetry}
                    className="w-full sm:w-auto bg-primary text-primary-foreground px-8 py-3.5 rounded-xl font-bold hover:opacity-90 transition-opacity flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
                >
                    <RotateCcw size={18} /> New Quiz
                </button>
                <Link
                    to="/"
                    className="w-full sm:w-auto bg-card border border-border text-foreground px-8 py-3.5 rounded-xl font-bold hover:bg-muted transition-colors flex items-center justify-center gap-2"
                >
                    <Home size={18} /> Dashboard
                </Link>
            </motion.div>
        </div>
    );
}
