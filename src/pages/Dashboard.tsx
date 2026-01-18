import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { StatCard } from '../components/dashboard/StatCard';
import { RecentActivity } from '../components/dashboard/RecentActivity';
import { plannerData } from '../data/plannerData';
import { Sparkles, Target, BookOpen, BrainCircuit, Zap } from 'lucide-react';
import { useStore } from '../store/useStore';

export default function Dashboard() {
    const navigate = useNavigate();
    const { user, notes } = useStore();

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    // Calculate Exam Readiness based on quiz average
    const quizActivities = useStore.getState().activities.filter(a => a.type === 'quiz');
    const avgScore = quizActivities.length > 0
        ? Math.round(quizActivities.reduce((acc, curr) => acc + parseInt(curr.score || '0'), 0) / quizActivities.length)
        : 0;

    const dashboardStats = [
        {
            title: "Exam Readiness",
            value: `${avgScore}%`,
            icon: Target,
            trend: quizActivities.length > 0 ? "+2%" : "0%",
            trendUp: true,
            description: "Based on quiz average"
        },
        {
            title: "Active Notes",
            value: notes.length.toString(),
            icon: BookOpen,
            trend: "+3",
            trendUp: true,
            description: "New notes added"
        },
        {
            title: "Total XP",
            value: (user.xp || 0).toLocaleString(),
            icon: Zap,
            trend: "+120",
            trendUp: true,
            description: "Lifetime earnings"
        },
        {
            title: "AI Quizzes",
            value: quizActivities.length.toString(),
            icon: BrainCircuit,
            trend: "+5",
            trendUp: true,
            description: "Completed"
        }
    ];

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="space-y-8 max-w-7xl mx-auto"
        >
            <header className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Welcome back, {user.name.split(' ')[0]} 👋</h1>
                    <p className="text-muted-foreground mt-1">Ready to continue your learning journey?</p>
                </div>
                <div className="hidden md:block">
                    <span className="text-sm font-medium px-3 py-1 bg-muted rounded-full text-muted-foreground border border-border">
                        {user.semester}
                    </span>
                </div>
            </header>

            <motion.div
                variants={container}
                initial="hidden"
                animate="show"
                className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"
            >
                {dashboardStats.map((stat, i) => {
                    // Determine route based on title
                    const route =
                        stat.title === "Active Notes" ? "/notes" :
                            stat.title === "AI Quizzes" ? "/quiz" :
                                stat.title === "Exam Readiness" ? "/planner" : "/";

                    return (
                        <div key={i} onClick={() => navigate(route)} className="cursor-pointer">
                            <StatCard {...stat} delay={i * 0.1} />
                        </div>
                    );
                })}
            </motion.div>

            <div className="grid gap-8 md:grid-cols-3">
                <div className="md:col-span-2 space-y-6">
                    {/* Motivation & Overview Section */}
                    <div className="bg-card border border-border rounded-3xl p-8 relative overflow-hidden shadow-sm group">
                        <div className="relative z-10 flex flex-col h-full justify-between">
                            <div>
                                <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-medium mb-4">
                                    <Sparkles size={12} /> Daily Inspiration
                                </div>
                                <h2 className="text-2xl font-bold mb-3 italic">"The beautiful thing about learning is that no one can take it away from you."</h2>
                                <p className="text-muted-foreground text-sm font-medium">— B.B. King</p>
                            </div>

                            <div className="mt-8 pt-6 border-t border-border/50">
                                <h3 className="font-semibold text-foreground flex items-center gap-2 mb-2">
                                    <Zap size={18} className="text-yellow-500" /> Weekly Impact
                                </h3>
                                <p className="text-muted-foreground text-sm leading-relaxed">
                                    You're on a roll! You've completed <span className="text-foreground font-bold">{quizActivities.length} quizzes</span> this week and added <span className="text-foreground font-bold">{notes.length} new notes</span> to your knowledge base. Keep pushing!
                                </p>
                            </div>
                        </div>

                        {/* Decorative Background */}
                        <div className="absolute right-0 top-0 w-48 h-48 bg-primary/5 rounded-full -translate-y-1/3 translate-x-1/3 blur-3xl" />
                        <div className="absolute bottom-0 left-0 w-32 h-32 bg-yellow-500/5 rounded-full translate-y-1/3 -translate-x-1/3 blur-2xl" />
                    </div>

                    <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
                        <h3 className="font-semibold text-lg mb-4">Next Study Steps</h3>
                        <div className="space-y-3">
                            {(() => {
                                // Dynamic Planner Integration
                                const selectedMajor = user.selectedMajor || 'cs';
                                const currentPath = plannerData.find(p => p.id === selectedMajor) || plannerData[0];
                                const completed = user.completedPlanSteps || [];
                                const nextSteps = currentPath.steps
                                    .filter(step => !completed.includes(step.id))
                                    .slice(0, 3);

                                if (nextSteps.length === 0) {
                                    return (
                                        <div className="p-4 text-center text-muted-foreground bg-muted/30 rounded-xl">
                                            <Sparkles className="mx-auto mb-2 opacity-50" />
                                            <p>All steps completed! You're ready!</p>
                                        </div>
                                    );
                                }

                                return nextSteps.map((step, i) => (
                                    <motion.div
                                        key={step.id}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.3 + (i * 0.1) }}
                                        className="flex items-center gap-4 p-4 rounded-xl hover:bg-muted/50 transition-colors border border-transparent hover:border-border cursor-pointer"
                                        onClick={() => navigate('/planner')}
                                    >
                                        <div className={`p-3 rounded-xl bg-primary/10 text-primary`}>
                                            <step.icon size={20} />
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="font-semibold line-clamp-1">{step.title}</h4>
                                            <p className="text-sm text-muted-foreground line-clamp-1">{step.description}</p>
                                        </div>
                                        <button className="text-sm font-medium text-primary hover:underline">Start</button>
                                    </motion.div>
                                ));
                            })()}
                        </div>
                    </div>
                </div>

                <div>
                    <RecentActivity />
                </div>
            </div>
        </motion.div>
    );
}
