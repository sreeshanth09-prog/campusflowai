import { type LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';

interface StatCardProps {
    title: string;
    value: string | number;
    subValue?: string;
    icon: LucideIcon;
    colorClass?: string;
    delay?: number;
}

export function StatCard({ title, value, subValue, icon: Icon, colorClass = "bg-primary", delay = 0 }: StatCardProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay }}
            className="p-6 rounded-2xl bg-card border border-border shadow-sm hover:shadow-md transition-shadow group"
        >
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm font-medium text-muted-foreground">{title}</p>
                    <h3 className="text-2xl font-bold mt-1 group-hover:scale-105 transition-transform origin-left">{value}</h3>
                    {subValue && <p className="text-xs text-muted-foreground mt-1">{subValue}</p>}
                </div>
                <div className={cn("p-3 rounded-xl bg-opacity-10", colorClass)}>
                    <Icon size={20} className={cn("text-opacity-100", colorClass.replace('bg-', 'text-'))} />
                </div>
            </div>
        </motion.div>
    );
}
