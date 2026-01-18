import { motion } from 'framer-motion';
import { CheckCircle2, Clock, FileText } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { formatTimeAgo } from '../../lib/utils';

export function RecentActivity() {
    const { activities } = useStore();

    if (activities.length === 0) {
        return (
            <div className="bg-card border border-border rounded-2xl p-6 shadow-sm flex flex-col items-center justify-center text-center h-full min-h-[200px]">
                <Clock className="text-muted-foreground mb-4" size={32} />
                <h3 className="text-lg font-semibold">No recent activity</h3>
                <p className="text-muted-foreground text-sm max-w-[200px]">
                    Complete quizzes, create notes, or update your plan to see activity here.
                </p>
            </div>
        );
    }

    return (
        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm h-full max-h-[400px] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4 sticky top-0 bg-card z-10 pb-2">Recent Activity</h3>
            <div className="space-y-4">
                {activities.slice(0, 10).map((item, index) => (
                    <motion.div
                        key={item.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-start gap-4 p-3 rounded-xl hover:bg-muted/50 transition-colors"
                    >
                        <div className={`p-2 rounded-full flex-shrink-0 ${item.type === 'quiz' ? 'bg-green-100 text-green-600' :
                                item.type === 'note' ? 'bg-blue-100 text-blue-600' :
                                    'bg-purple-100 text-purple-600'
                            }`}>
                            {item.type === 'quiz' ? <CheckCircle2 size={16} /> :
                                item.type === 'note' ? <FileText size={16} /> :
                                    <Clock size={16} />}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm truncate">{item.title}</p>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                                <span>{formatTimeAgo(item.timestamp)}</span>
                                {item.score && (
                                    <>
                                        <span>•</span>
                                        <span className="font-semibold text-green-600">Score: {item.score}</span>
                                    </>
                                )}
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
