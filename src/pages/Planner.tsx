import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    ArrowRight,
    Trophy,
    GraduationCap,
    Briefcase,
    ChevronDown,
    ChevronUp,
    ExternalLink,
    Clock,
    CheckCircle,
    Circle
} from 'lucide-react';
import { cn } from '../lib/utils';
import { plannerData } from '../data/plannerData';
import type { StreamType } from '../data/plannerData';
import { useStore } from '../store/useStore';
import { useToast } from '../store/useToastStore';

export default function Planner() {
    const navigate = useNavigate();
    const { user, togglePlanStep, updateUser } = useStore();
    const { addToast } = useToast();
    // Default to 'cs' if somehow undefined, but store has default.
    const selectedPathId = (user.selectedMajor as StreamType) || 'cs';

    const [expandedStep, setExpandedStep] = useState<string | null>(null);

    const currentPath = plannerData.find(p => p.id === selectedPathId) || plannerData[0];

    const completedSteps = user.completedPlanSteps || [];
    const completedCount = currentPath.steps.filter(s => completedSteps.includes(s.id)).length;
    const progressPercent = Math.round((completedCount / currentPath.steps.length) * 100);

    const toggleStep = (id: string) => {
        setExpandedStep(expandedStep === id ? null : id);
    };

    const handleStepToggle = (stepId: string, currentStatus: boolean) => {
        togglePlanStep(stepId);
        if (!currentStatus) {
            addToast("Step marked as complete! 🎉 +50 XP", "success");
        } else {
            addToast("Step marked as incomplete", "info");
        }
    };

    const handlePathSelect = (id: string) => {
        updateUser({ selectedMajor: id });
    };

    return (
        <div className="max-w-6xl mx-auto space-y-8 pb-12">
            {/* Header & Goal Selection */}
            <div className="flex flex-col gap-6">
                <div className="space-y-2 text-center md:text-left">
                    <h1 className="text-3xl font-bold flex items-center gap-3 justify-center md:justify-start">
                        <GraduationCap className="text-primary" size={32} />
                        CampusFlow Roadmap
                    </h1>
                    <p className="text-muted-foreground">Select your major to see your personalized university journey.</p>
                </div>

                <div className="flex flex-wrap gap-2 justify-center md:justify-start bg-muted/30 p-2 rounded-xl border border-border w-fit">
                    {plannerData.map(path => (
                        <button
                            key={path.id}
                            onClick={() => handlePathSelect(path.id)}
                            className={cn(
                                "px-4 py-2 text-sm font-medium rounded-lg transition-all flex items-center gap-2",
                                selectedPathId === path.id
                                    ? "bg-background shadow-sm text-foreground ring-1 ring-border"
                                    : "text-muted-foreground hover:text-foreground hover:bg-background/50"
                            )}
                        >
                            <path.icon size={14} />
                            {path.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid lg:grid-cols-12 gap-8">
                {/* Sidebar Info */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="bg-card border border-border rounded-2xl p-6 shadow-sm sticky top-6">
                        <h3 className="font-semibold mb-4 text-lg">Career Goal: {currentPath.role}</h3>
                        <div className="space-y-4">
                            <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                <div className="p-2 bg-green-100 dark:bg-green-900/30 text-green-600 rounded-lg"><Trophy size={16} /></div>
                                <span>{completedCount} Steps Completed</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-lg"><Briefcase size={16} /></div>
                                <span>{currentPath.steps.filter(s => s.type === 'milestone').length} Key Milestones</span>
                            </div>

                            <div className="pt-4 border-t border-border mt-4">
                                <p className="text-xs text-muted-foreground mb-2">Overall Progress</p>
                                <div className="h-2 bg-muted rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-primary transition-all duration-1000"
                                        style={{ width: `${progressPercent}%` }}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Recent Insights / Tips */}
                        <div className="mt-8 pt-6 border-t border-border">
                            <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
                                <Clock size={14} /> Quick Tips
                            </h4>
                            <div className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-xl border border-border">
                                {selectedPathId === 'cs' ? "Build projects consistently. GitHub contributions matter!" :
                                    selectedPathId === 'business' ? "Network aggressively. LinkedIn is your friend." :
                                        "Consistency is key. Review notes daily."}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Roadmap Timeline */}
                <div className="lg:col-span-8 relative space-y-8">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={selectedPathId}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.3 }}
                            className="relative pl-4 md:pl-0"
                        >
                            {/* Vertical Line */}
                            <div className="absolute left-6 top-4 bottom-0 w-0.5 bg-border -translate-x-1/2" />

                            {currentPath.steps.map((step, index) => {
                                const isCompleted = completedSteps.includes(step.id);
                                const isCurrent = !isCompleted && (index === 0 || completedSteps.includes(currentPath.steps[index - 1].id));
                                // Make next step current if previous is completed.

                                const status = isCompleted ? 'completed' : isCurrent ? 'current' : 'locked';

                                return (
                                    <motion.div
                                        key={step.id}
                                        initial={{ opacity: 0, y: 30 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.1 }}
                                        className="relative flex items-start gap-6 mb-8 last:mb-0"
                                    >
                                        {/* Timeline Node */}
                                        <button
                                            onClick={() => handleStepToggle(step.id, isCompleted)}
                                            className={cn(
                                                "absolute left-0 -translate-x-1/2 flex items-center justify-center w-12 h-12 rounded-full border-4 border-background z-10 shadow-sm transition-all text-white mt-0 cursor-pointer hover:scale-110",
                                                isCompleted ? "bg-emerald-500 hover:bg-emerald-600" :
                                                    status === 'current' ? "bg-blue-600 ring-4 ring-blue-100 dark:ring-blue-900/30" :
                                                        "bg-muted-foreground/30 hover:bg-muted-foreground/50"
                                            )}
                                        >
                                            {isCompleted ? <CheckCircle size={20} /> : status === 'current' ? <Circle size={20} /> : <step.icon size={20} />}
                                        </button>

                                        {/* Content */}
                                        <div className={cn(
                                            "w-full ml-10 p-5 rounded-2xl border transition-all relative overflow-hidden group",
                                            status === 'current' ? "bg-card border-primary shadow-lg shadow-primary/5" :
                                                "bg-card border-border shadow-sm hover:shadow-md",
                                            status === 'locked' && "opacity-70 bg-muted/20"
                                        )}>
                                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-3 relative z-10">
                                                <div className="flex flex-wrap gap-2 items-center">
                                                    <span className={cn(
                                                        "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border",
                                                        isCompleted ? "bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-900/20 dark:border-emerald-800 dark:text-emerald-400" :
                                                            status === 'current' ? "bg-blue-50 border-blue-200 text-blue-700 dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-400" :
                                                                "bg-muted border-border text-muted-foreground"
                                                    )}>
                                                        {status}
                                                    </span>
                                                    {step.timeline && (
                                                        <span className="text-[10px] font-medium text-muted-foreground flex items-center gap-1">
                                                            <Clock size={10} /> {step.timeline}
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => handleStepToggle(step.id, isCompleted)}
                                                        className="text-xs font-semibold hover:underline text-primary"
                                                    >
                                                        {isCompleted ? "Mark Incomplete" : "Mark Complete"}
                                                    </button>
                                                    <span className="text-xs text-muted-foreground font-mono font-bold opacity-50">STEP {index + 1}</span>
                                                </div>
                                            </div>

                                            <h3 className="text-lg font-bold mb-1 relative z-10 group-hover:text-primary transition-colors">{step.title}</h3>
                                            <p className="text-muted-foreground text-sm relative z-10 mb-4">{step.description}</p>

                                            {(step.resources || step.tips) && (
                                                <button
                                                    onClick={() => toggleStep(step.id)}
                                                    className="text-xs font-medium flex items-center gap-1 text-primary hover:underline mb-3"
                                                >
                                                    {expandedStep === step.id ? "Hide Details" : "Show Resources & Tips"}
                                                    {expandedStep === step.id ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                                                </button>
                                            )}

                                            <AnimatePresence>
                                                {expandedStep === step.id && (
                                                    <motion.div
                                                        initial={{ opacity: 0, height: 0 }}
                                                        animate={{ opacity: 1, height: 'auto' }}
                                                        exit={{ opacity: 0, height: 0 }}
                                                        className="overflow-hidden"
                                                    >
                                                        <div className="pt-2 pb-2 border-t border-border border-dashed space-y-3">
                                                            {step.tips && step.tips.length > 0 && (
                                                                <div>
                                                                    <p className="text-xs font-bold uppercase text-muted-foreground mb-1">💡 Tips</p>
                                                                    <ul className="text-sm list-disc pl-4 space-y-1 text-muted-foreground">
                                                                        {step.tips.map((tip, i) => <li key={i}>{tip}</li>)}
                                                                    </ul>
                                                                </div>
                                                            )}
                                                            {step.resources && step.resources.length > 0 && (
                                                                <div>
                                                                    <p className="text-xs font-bold uppercase text-muted-foreground mb-1">📚 Resources</p>
                                                                    <div className="flex flex-wrap gap-2">
                                                                        {step.resources.map((res, i) => (
                                                                            <a
                                                                                key={i}
                                                                                href={res.url}
                                                                                target="_blank"
                                                                                rel="noopener noreferrer"
                                                                                className="text-xs flex items-center gap-1 px-2 py-1 bg-muted rounded-md hover:bg-primary/10 hover:text-primary transition-colors"
                                                                            >
                                                                                {res.title} <ExternalLink size={10} />
                                                                            </a>
                                                                        ))}
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>

                                            {status === 'current' && !isCompleted && (
                                                <button
                                                    onClick={() => {
                                                        addToast("Starting module...", "info");
                                                        navigate('/notes');
                                                    }}
                                                    className="w-full sm:w-auto mt-2 flex items-center justify-center gap-2 text-sm font-semibold bg-primary text-primary-foreground px-4 py-2 rounded-xl hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
                                                >
                                                    Start Module <ArrowRight size={16} />
                                                </button>
                                            )}
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
}
