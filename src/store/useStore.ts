import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { allAchievements } from '../data/achievements';
import { useToast as useToastStore } from './useToastStore';

export interface Note {
    id: string;
    title: string;
    content: string;
    folderId: string;
    updated: string;
    tags: string[];
}

export interface Folder {
    id: string;
    name: string;
    type: 'subject' | 'papers' | 'other';
}

export interface UserProfile {
    name: string;
    role: string;
    university: string;
    email: string;
    location: string;
    semester: string;
    avatar: string;
    interests: string[];
    stats: { label: string; value: number; color: string }[];
    // New achievement system
    unlockedAchievementIds: string[];
    completedPlanSteps?: string[];
    xp: number;
    selectedMajor: string; // 'cs' | 'business' | 'law' etc.
}

const initialUserProfile: UserProfile = {
    name: "Sree",
    role: "Computer Science Student",
    university: "University Name",
    email: "sree@example.com",
    location: "California, USA",
    semester: "Semester 6",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sree",
    interests: ["React", "AI/ML", "System Design", "Cloud Computing"],
    stats: [
        { label: "Data Structures", value: 85, color: "bg-blue-500" },
        { label: "Web Development", value: 92, color: "bg-indigo-500" },
        { label: "Machine Learning", value: 65, color: "bg-emerald-500" }
    ],
    unlockedAchievementIds: ['streak-7'],
    completedPlanSteps: [],
    xp: 0,
    selectedMajor: 'cs'
};

const initialFolders: Folder[] = [
    { id: 'cs-algo', name: 'Algorithms', type: 'subject' },
    { id: 'cs-web', name: 'Web Engineering', type: 'subject' },
    { id: 'mba-strat', name: 'Business Strategy', type: 'subject' },
    { id: 'research', name: 'Research Papers', type: 'papers' },
];

interface UserSettings {
    theme: 'light' | 'dark' | 'system';
    notifications: boolean;
    marketingEmails: boolean;
    securityEmails: boolean;
    highContrast: boolean;
    reducedMotion: boolean;
    groqApiKey?: string;
}


export interface Activity {
    id: string;
    type: 'quiz' | 'note' | 'plan';
    title: string;
    timestamp: number; // Storing as number for easier sorting/formatting
    score?: string;
}

interface AppState {
    // User Profile State
    user: UserProfile;
    updateUser: (updates: Partial<UserProfile>) => void;
    togglePlanStep: (stepId: string) => void;
    addXp: (amount: number) => void;

    // Notes State
    notes: Note[];
    folders: Folder[];
    addNote: (note: Note) => void;
    updateNote: (id: string, updates: Partial<Note>) => void;
    deleteNote: (id: string) => void;

    // Activities Log
    activities: Activity[];
    addActivity: (activity: Omit<Activity, 'id' | 'timestamp'>) => void;

    // Settings State
    settings: UserSettings;
    updateSettings: (updates: Partial<UserSettings>) => void;

    // Achievement Logic
    unlockAchievement: (id: string) => void;

    // Folder State
    addFolder: (folder: Folder) => void;
    updateFolder: (id: string, updates: Partial<Folder>) => void;
    deleteFolder: (id: string) => void;

    // Reset Data
    resetData: () => void;
}

export const useStore = create<AppState>()(
    persist(
        (set, get) => ({
            // Initial User State
            user: initialUserProfile,
            updateUser: (updates) => set((state) => ({ user: { ...state.user, ...updates } })),

            addXp: (amount) => {
                set((state) => {
                    const newXp = (state.user.xp || 0) + amount;
                    // Check for level up? (Simple logic: every 1000xp)
                    const oldLevel = Math.floor((state.user.xp || 0) / 1000);
                    const newLevel = Math.floor(newXp / 1000);

                    if (newLevel > oldLevel) {
                        useToastStore.getState().addToast(`🎉 Level Up! You are now Level ${newLevel + 1}!`, "success");
                    }

                    return { user: { ...state.user, xp: newXp } };
                });
            },

            togglePlanStep: (stepId) => set((state) => {
                const current = state.user.completedPlanSteps || [];
                const newSteps = current.includes(stepId)
                    ? current.filter(id => id !== stepId)
                    : [...current, stepId];

                // Log activity if completing and award XP
                if (!current.includes(stepId)) {
                    const { addActivity, addXp } = get();
                    addActivity({ type: 'plan', title: 'Completed Study Step' });
                    addXp(50); // Award 50 XP
                }

                return {
                    user: {
                        ...state.user,
                        completedPlanSteps: newSteps
                    }
                };
            }),

            // Activities
            activities: [],
            addActivity: (activity) => set((state) => {
                const newActivity = {
                    ...activity,
                    id: Date.now().toString(),
                    timestamp: Date.now()
                };
                return { activities: [newActivity, ...state.activities].slice(0, 50) };
            }),

            // Initial Notes State
            notes: [],
            folders: initialFolders,
            addNote: (note) => {
                set((state) => {
                    const newNotes = [note, ...state.notes];
                    // Check "Prolific Writer" achievement (5+ notes)
                    if (newNotes.length >= 5) {
                        setTimeout(() => get().unlockAchievement('note-taker'), 0);
                    }
                    return { notes: newNotes };
                });
                // Log activity & Award XP
                const { addActivity, addXp } = get();
                addActivity({ type: 'note', title: `Created "${note.title}"` });
                addXp(20);
            },
            updateNote: (id, updates) => set((state) => ({
                notes: state.notes.map((n) => n.id === id ? { ...n, ...updates } : n)
            })),
            deleteNote: (id) => set((state) => ({
                notes: state.notes.filter((n) => n.id !== id)
            })),

            // Folder Actions
            addFolder: (folder) => set((state) => ({
                folders: [...state.folders, folder]
            })),
            updateFolder: (id, updates) => set((state) => ({
                folders: state.folders.map((f) => f.id === id ? { ...f, ...updates } : f)
            })),
            deleteFolder: (id) => set((state) => {
                // Return if trying to delete a required folder type or something, mostly safe though.
                // Move notes from this folder to 'general' (or first available folder if general doesn't exist, but we assume it might not? Let's just create a general if needed or use 'general' ID)
                // Actually, let's look for a safe fallback.
                const fallbackFolderId = state.folders.find(f => f.id !== id)?.id || 'general';

                return {
                    folders: state.folders.filter((f) => f.id !== id),
                    notes: state.notes.map(n => n.folderId === id ? { ...n, folderId: fallbackFolderId } : n)
                };
            }),

            // Settings
            settings: {
                theme: 'light',
                notifications: true,
                marketingEmails: false,
                securityEmails: true,
                highContrast: false,
                reducedMotion: false
            },
            updateSettings: (updates) => set((state) => ({
                settings: { ...state.settings, ...updates }
            })),

            // Achievement Action
            unlockAchievement: (id) => {
                const { user } = get();
                const currentIds = user.unlockedAchievementIds || [];

                if (!currentIds.includes(id)) {
                    set((state) => ({
                        user: {
                            ...state.user,
                            unlockedAchievementIds: [...(state.user.unlockedAchievementIds || []), id]
                        }
                    }));

                    const achievement = allAchievements.find(a => a.id === id);
                    if (achievement) {
                        useToastStore.getState().addToast(`🏆 Achievement Unlocked: ${achievement.title}!`, 'success');
                    }
                }
            },

            // Reset Data
            resetData: () => set({
                user: {
                    ...initialUserProfile,
                    unlockedAchievementIds: [],
                    completedPlanSteps: [],
                    xp: 0
                },
                notes: [],
                activities: [],
                settings: {
                    theme: 'light',
                    notifications: true,
                    marketingEmails: false,
                    securityEmails: true,
                    highContrast: false,
                    reducedMotion: false
                }
            })
        }),
        {
            name: 'campus-flow-storage-v2',
        }
    )
);
