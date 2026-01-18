import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    MessageSquare,
    BookOpen,
    BrainCircuit,
    Calendar,
    Settings,
    LogOut,
    PanelLeftClose,
    PanelLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../lib/utils';
import { useStore } from '../../store/useStore';

export function Sidebar() {
    const [collapsed, setCollapsed] = useState(false);
    const { user } = useStore();

    const navItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
        { icon: MessageSquare, label: 'AI Chat', path: '/chat' },
        { icon: BookOpen, label: 'Notes', path: '/notes' },
        { icon: BrainCircuit, label: 'Quiz', path: '/quiz' },
        { icon: Calendar, label: 'Planner', path: '/planner' },
    ];

    return (
        <motion.aside
            initial={false}
            animate={{ width: collapsed ? 80 : 280 }}
            className="h-screen bg-card border-r border-border relative flex flex-col z-20"
        >
            {/* Header */}
            <div className="p-6 flex items-center justify-between">
                <AnimatePresence>
                    {!collapsed && (
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0 }}
                            className="flex items-center gap-3 overflow-hidden"
                        >
                            <div className="bg-gradient-to-tr from-primary to-blue-600 p-2 rounded-lg text-white shadow-lg shadow-primary/25 shrink-0">
                                <BrainCircuit size={20} className="stroke-[2.5px]" />
                            </div>
                            <span className="font-bold text-xl tracking-tight whitespace-nowrap">
                                <span className="text-foreground">Campus</span>
                                <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-blue-600">Flow</span>
                                <span className="text-foreground ml-1">AI</span>
                            </span>
                        </motion.div>
                    )}
                </AnimatePresence>
                <button
                    onClick={() => setCollapsed(!collapsed)}
                    className="p-2 hover:bg-muted rounded-full transition-colors"
                >
                    {collapsed ? <PanelLeft size={20} /> : <PanelLeftClose size={20} />}
                </button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-4 py-4 space-y-2 overflow-y-auto">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) => cn(
                            "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative overflow-hidden",
                            isActive
                                ? "bg-primary/10 text-primary font-medium"
                                : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        )}
                    >
                        <item.icon size={22} className="flex-shrink-0" />
                        <AnimatePresence>
                            {!collapsed && (
                                <motion.span
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -10 }}
                                    className="whitespace-nowrap"
                                >
                                    {item.label}
                                </motion.span>
                            )}
                        </AnimatePresence>

                        {/* Active Indicator */}
                        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary rounded-r-full opacity-0 transition-opacity duration-200 group-[.active]:opacity-100" />
                    </NavLink>
                ))}
            </nav>

            {/* Footer Actions */}
            <div className="p-4 border-t border-border space-y-1">
                <button
                    onClick={() => document.documentElement.classList.toggle('dark')}
                    className="flex w-full items-center gap-3 px-4 py-3 rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground transition-all duration-200"
                >
                    <div className="w-5 h-5 rounded-full border border-current flex items-center justify-center">
                        <div className="w-3 h-3 rounded-full bg-current dark:bg-transparent" />
                    </div>
                    {!collapsed && <span>Toggle Theme</span>}
                </button>

                <NavLink
                    to="/settings"
                    className={({ isActive }) => cn(
                        "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200",
                        isActive ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                >
                    <Settings size={22} />
                    {!collapsed && <span>Settings</span>}
                </NavLink>

                <div className="pt-2 mt-2 border-t border-border flex items-center gap-3 px-4 py-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
                        {user.avatar ? <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" /> : user.name.charAt(0)}
                    </div>
                    {!collapsed && (
                        <NavLink to="/profile" className="flex-1 overflow-hidden hover:opacity-80 transition-opacity text-left">
                            <p className="text-sm font-medium truncate">{user.name}</p>
                            <p className="text-xs text-muted-foreground truncate">{user.role}</p>
                        </NavLink>
                    )}
                    {!collapsed && (
                        <button className="text-muted-foreground hover:text-destructive transition-colors">
                            <LogOut size={18} />
                        </button>
                    )}
                </div>
            </div>
        </motion.aside>
    );
}
