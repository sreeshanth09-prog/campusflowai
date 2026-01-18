import { useState } from 'react';
import { Moon, Sun, Monitor, Bell, Lock, Trash2, Bot } from 'lucide-react';
import { motion } from 'framer-motion';
import { useStore } from '../store/useStore';
import { useToast as useToastStore } from '../store/useToastStore';

export default function Settings() {
    const [isVerifying, setIsVerifying] = useState(false);
    const settings = useStore(state => state.settings);
    const updateSettings = useStore(state => state.updateSettings);

    const handleVerifyKey = async () => {
        const key = settings.groqApiKey?.trim();
        if (!key) return;

        setIsVerifying(true);
        try {
            // Try a lightweight chat completion instead of models list
            const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${key}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: 'llama-3.1-8b-instant', // Use a standard model
                    messages: [{ role: 'user', content: 'ping' }],
                    max_tokens: 1
                })
            });

            if (response.ok) {
                useToastStore.getState().addToast("API Key verified successfully!", "success");
                if (key !== settings.groqApiKey) {
                    updateSettings({ groqApiKey: key });
                }
            } else {
                const errorData = await response.json();
                console.error("Verification failed:", errorData);
                throw new Error(errorData.error?.message || "Invalid API Key");
            }
        } catch (error: any) {
            console.error("Verification Error:", error);
            const msg = error.name === 'TypeError' ? "Network/CORS Error. Check console." : (error.message || "Failed to verify key");
            useToastStore.getState().addToast(msg, "error");
        } finally {
            setIsVerifying(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div>
                <h1 className="text-3xl font-bold">Settings</h1>
                <p className="text-muted-foreground">Manage your preferences and account settings.</p>
            </div>

            <div className="grid gap-6">
                {/* Appearance */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-card border border-border rounded-2xl p-6 shadow-sm"
                >
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-primary/10 text-primary rounded-lg">
                            <Monitor size={20} />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold">Appearance</h2>
                            <p className="text-sm text-muted-foreground">Customize how CampusFlow looks on your device.</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                        <button
                            onClick={() => document.documentElement.classList.remove('dark')}
                            className="flex flex-col items-center gap-3 p-4 border rounded-xl hover:bg-muted/50 hover:border-primary/50 transition-all text-muted-foreground hover:text-foreground"
                        >
                            <Sun size={24} />
                            <span className="font-medium">Light</span>
                        </button>
                        <button
                            onClick={() => document.documentElement.classList.add('dark')}
                            className="flex flex-col items-center gap-3 p-4 border rounded-xl hover:bg-muted/50 hover:border-primary/50 transition-all text-muted-foreground hover:text-foreground"
                        >
                            <Moon size={24} />
                            <span className="font-medium">Dark</span>
                        </button>
                        <button className="flex flex-col items-center gap-3 p-4 border rounded-xl hover:bg-muted/50 hover:border-primary/50 transition-all text-muted-foreground hover:text-foreground">
                            <Monitor size={24} />
                            <span className="font-medium">System</span>
                        </button>
                    </div>
                </motion.div>

                {/* API Settings */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    className="bg-card border border-border rounded-2xl p-6 shadow-sm"
                >
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-orange-100 text-orange-600 rounded-lg">
                            <Bot size={20} />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold">Groq AI Connection</h2>
                            <p className="text-sm text-muted-foreground">Enter your API key to enable smart chat features.</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Groq API Key</label>
                            <div className="flex gap-2">
                                <div className="relative flex-1">
                                    <input
                                        type="password"
                                        placeholder="gsk_..."
                                        value={settings.groqApiKey || ''}
                                        onChange={(e) => updateSettings({ groqApiKey: e.target.value })}
                                        className="w-full bg-background border border-border rounded-lg pl-3 pr-10 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/20 font-mono"
                                    />
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                                        <Lock size={14} />
                                    </div>
                                </div>
                                <button
                                    onClick={handleVerifyKey}
                                    disabled={isVerifying || !settings.groqApiKey}
                                    className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    {isVerifying ? 'Verifying...' : 'Verify'}
                                </button>
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Your key is stored locally in your browser. <a href="https://console.groq.com" target="_blank" rel="noreferrer" className="text-primary hover:underline">Get API Key</a>
                            </p>
                        </div>
                    </div>
                </motion.div>

                {/* Placeholder Sections */}
                <div className="grid md:grid-cols-2 gap-6">
                    <button
                        onClick={() => useToastStore.getState().addToast("Notification settings saved!", "success")}
                        className="bg-card border border-border rounded-2xl p-6 shadow-sm hover:border-primary/50 transition-colors text-left"
                    >
                        <div className="flex items-center gap-3 mb-4">
                            <Bell size={20} className="text-muted-foreground" />
                            <h3 className="font-semibold">Notifications</h3>
                        </div>
                        <p className="text-sm text-muted-foreground">Manage email and push notifications.</p>
                    </button>
                    <button
                        onClick={() => useToastStore.getState().addToast("Privacy settings updated!", "success")}
                        className="bg-card border border-border rounded-2xl p-6 shadow-sm hover:border-primary/50 transition-colors text-left"
                    >
                        <div className="flex items-center gap-3 mb-4">
                            <Lock size={20} className="text-muted-foreground" />
                            <h3 className="font-semibold">Privacy</h3>
                        </div>
                        <p className="text-sm text-muted-foreground">Data controls and visibility.</p>
                    </button>
                </div>

                {/* Account Actions */}
                <div className="pt-6 border-t border-border flex justify-end gap-4">
                    <button
                        onClick={() => useToastStore.getState().addToast("Logged out successfully!", "info")}
                        className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                    >
                        Sign Out
                    </button>
                    <button
                        onClick={() => useToastStore.getState().addToast("Changes saved successfully", "success")}
                        className="bg-primary text-primary-foreground px-6 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
                    >
                        Save Changes
                    </button>
                </div>

                {/* Danger Zone */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-900/30 rounded-2xl p-6 shadow-sm"
                >
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-red-100 dark:bg-red-900/30 text-red-600 rounded-lg">
                            <Lock size={20} />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold text-red-900 dark:text-red-200">Danger Zone</h2>
                            <p className="text-sm text-red-700 dark:text-red-400">Irreversible actions for your account.</p>
                        </div>
                    </div>

                    <button
                        onClick={() => {
                            if (confirm("⚠️ Are you sure you want to RESET ALL DATA? This will delete all notes, quiz history, and progress. This action cannot be undone.")) {
                                useStore.getState().resetData();
                                useToastStore.getState().addToast("All data has been reset to factory defaults.", "info");
                                window.location.reload(); // Force reload to clear any local state/cache issues
                            }
                        }}
                        className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-red-700 transition-colors shadow-lg shadow-red-500/20"
                    >
                        <Trash2 size={16} /> Reset All Data
                    </button>
                </motion.div>
            </div>
        </div>
    );
}
