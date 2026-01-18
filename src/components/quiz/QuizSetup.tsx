import { useState } from 'react';
import { Sliders, Clock, HelpCircle, Sparkles, Loader2, FileText, Upload, X, Check, BrainCircuit, Library, Code2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { generateQuiz, generateCodingChallenge } from '../../lib/quizGenerator';
import type { Question, CodingQuestion } from '../../lib/quizGenerator';
import { useStore } from '../../store/useStore';
import { cn } from '../../lib/utils';

interface QuizSetupProps {
    onStart: (questions: Question[]) => void;
    onStartCoding: (question: CodingQuestion) => void;
}

export function QuizSetup({ onStart, onStartCoding }: QuizSetupProps) {
    const { notes } = useStore();
    const [topic, setTopic] = useState("");
    const [difficulty, setDifficulty] = useState("Medium");
    const [count, setCount] = useState("5");
    const [mode, setMode] = useState<'mcq' | 'coding'>('mcq');
    const [language, setLanguage] = useState("Python");
    const [isGenerating, setIsGenerating] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [showNoteSelector, setShowNoteSelector] = useState(false);
    const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);

    const handleFileSelect = () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.pdf,.doc,.docx,.txt';
        input.onchange = (e) => {
            const file = (e.target as HTMLInputElement).files?.[0];
            if (file) {
                setSelectedFile(file);
                setTopic("");
                setSelectedNoteId(null);
            }
        };
        input.click();
    };

    const handleNoteSelect = (noteId: string) => {
        setSelectedNoteId(noteId);
        setSelectedFile(null);
        setTopic("");
        setShowNoteSelector(false);
    };

    const handleGenerate = async () => {
        if (!topic && !selectedFile && !selectedNoteId) return alert("Please enter a topic, select a note, or upload content.");

        setIsGenerating(true);
        try {
            let searchContext = topic;
            if (selectedFile) {
                searchContext = selectedFile.name;
            } else if (selectedNoteId) {
                const note = notes.find(n => n.id === selectedNoteId);
                if (note) searchContext = note.title;
            }

            if (mode === 'mcq') {
                const questionCount = parseInt(count);
                const questions = await generateQuiz(searchContext, questionCount, difficulty);
                onStart(questions);
            } else {
                const codingQuestion = await generateCodingChallenge(searchContext, language, difficulty);
                onStartCoding(codingQuestion);
            }

        } catch (error) {
            alert("Failed to generate quiz. Please try again.");
            setIsGenerating(false);
        }
    };

    const selectedNote = notes.find(n => n.id === selectedNoteId);

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const item = {
        hidden: { opacity: 0, y: 10 },
        show: { opacity: 1, y: 0 }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 relative pb-10">
            <div className="text-center space-y-3 mb-8">
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-medium"
                >
                    <BrainCircuit size={16} /> AI-Powered Assessment
                </motion.div>
                <h1 className="text-4xl font-bold tracking-tight">Quiz Studio</h1>
                <p className="text-muted-foreground text-lg max-w-lg mx-auto">Generate personalized quizzes from your notes, documents, or any topic instantly.</p>
            </div>

            <motion.div
                variants={container}
                initial="hidden"
                animate="show"
                className="grid gap-6"
            >
                {/* Mode Selection */}
                <motion.div variants={item} className="flex justify-center">
                    <div className="bg-muted p-1 rounded-xl flex gap-1">
                        <button
                            onClick={() => setMode('mcq')}
                            className={cn(
                                "px-6 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2",
                                mode === 'mcq' ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"
                            )}
                        >
                            <Check size={16} /> Multiple Choice
                        </button>
                        <button
                            onClick={() => setMode('coding')}
                            className={cn(
                                "px-6 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2",
                                mode === 'coding' ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"
                            )}
                        >
                            <Code2 size={16} /> Coding Challenge
                        </button>
                    </div>
                </motion.div>

                {/* Source Selection Cards */}
                <motion.div variants={item} className="grid md:grid-cols-3 gap-4">
                    {/* Manual Topic */}
                    <div
                        onClick={() => { setSelectedFile(null); setSelectedNoteId(null); }}
                        className={cn(
                            "relative p-6 rounded-2xl border cursor-pointer transition-all hover:shadow-lg group overflow-hidden",
                            !selectedFile && !selectedNoteId ? "bg-primary/5 border-primary shadow-sm" : "bg-card border-border hover:border-primary/50"
                        )}
                    >
                        <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                            <Sparkles size={64} className="text-primary" />
                        </div>
                        <div className="relative z-10 flex flex-col h-full">
                            <div className="bg-background w-10 h-10 rounded-xl flex items-center justify-center shadow-sm mb-4 group-hover:scale-110 transition-transform text-primary">
                                <Sparkles size={20} />
                            </div>
                            <h3 className="font-semibold text-lg mb-1">Custom Topic</h3>
                            <p className="text-sm text-muted-foreground mb-4">Type any subject</p>

                            <input
                                type="text"
                                placeholder={mode === 'coding' ? "E.g., Two Sum, Recursion" : "E.g., Quantum Physics"}
                                value={topic}
                                onChange={(e) => setTopic(e.target.value)}
                                disabled={!!selectedFile || !!selectedNoteId}
                                className="w-full bg-background/50 border border-border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium mt-auto"
                            />
                        </div>
                    </div>

                    {/* Upload File */}
                    <div
                        onClick={handleFileSelect}
                        className={cn(
                            "relative p-6 rounded-2xl border cursor-pointer transition-all hover:shadow-lg group overflow-hidden",
                            selectedFile ? "bg-primary/5 border-primary shadow-sm" : "bg-card border-border hover:border-primary/50"
                        )}
                    >
                        <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                            <Upload size={64} className="text-blue-500" />
                        </div>
                        <div className="relative z-10 flex flex-col h-full">
                            <div className="bg-background w-10 h-10 rounded-xl flex items-center justify-center shadow-sm mb-4 group-hover:scale-110 transition-transform text-blue-500">
                                <Upload size={20} />
                            </div>
                            <h3 className="font-semibold text-lg mb-1">Upload File</h3>
                            <p className="text-sm text-muted-foreground mb-4">PDF, DOCX, TXT</p>

                            <div className="mt-auto">
                                {selectedFile ? (
                                    <div className="px-3 py-2 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium truncate flex items-center gap-2">
                                        <FileText size={14} /> {selectedFile.name}
                                    </div>
                                ) : (
                                    <div className="px-3 py-2 border border-dashed border-border rounded-lg text-sm text-center text-muted-foreground group-hover:text-primary transition-colors">
                                        Click to upload
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Select Note */}
                    <div
                        onClick={() => setShowNoteSelector(true)}
                        className={cn(
                            "relative p-6 rounded-2xl border cursor-pointer transition-all hover:shadow-lg group overflow-hidden",
                            selectedNoteId ? "bg-primary/5 border-primary shadow-sm" : "bg-card border-border hover:border-primary/50"
                        )}
                    >
                        <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                            <Library size={64} className="text-amber-500" />
                        </div>
                        <div className="relative z-10 flex flex-col h-full">
                            <div className="bg-background w-10 h-10 rounded-xl flex items-center justify-center shadow-sm mb-4 group-hover:scale-110 transition-transform text-amber-500">
                                <Library size={20} />
                            </div>
                            <h3 className="font-semibold text-lg mb-1">From Notes</h3>
                            <p className="text-sm text-muted-foreground mb-4">Your knowledge base</p>

                            <div className="mt-auto">
                                {selectedNote ? (
                                    <div className="px-3 py-2 bg-amber-50 text-amber-700 rounded-lg text-sm font-medium truncate flex items-center gap-2">
                                        <FileText size={14} /> {selectedNote.title}
                                    </div>
                                ) : (
                                    <div className="px-3 py-2 border border-dashed border-border rounded-lg text-sm text-center text-muted-foreground group-hover:text-primary transition-colors">
                                        Select a note
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Settings Row */}
                <motion.div variants={item} className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-card border border-border p-6 rounded-2xl shadow-sm">
                    <div className="space-y-3">
                        <label className="text-sm font-semibold flex items-center gap-2"><Sliders size={16} className="text-primary" /> Difficulty</label>
                        <div className="flex bg-muted p-1 rounded-xl">
                            {['Easy', 'Medium', 'Hard'].map((diff) => (
                                <button
                                    key={diff}
                                    onClick={() => setDifficulty(diff)}
                                    className={cn(
                                        "flex-1 py-1.5 text-sm font-medium rounded-lg transition-all",
                                        difficulty === diff ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"
                                    )}
                                >
                                    {diff}
                                </button>
                            ))}
                        </div>
                    </div>

                    {mode === 'mcq' ? (
                        <div className="space-y-3">
                            <label className="text-sm font-semibold flex items-center gap-2"><HelpCircle size={16} className="text-primary" /> Questions</label>
                            <select
                                value={count}
                                onChange={(e) => setCount(e.target.value)}
                                className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20 appearance-none cursor-pointer hover:bg-muted/50 transition-colors"
                            >
                                <option value="5">5 Questions</option>
                                <option value="10">10 Questions</option>
                                <option value="15">15 Questions</option>
                                <option value="20">20 Questions</option>
                            </select>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            <label className="text-sm font-semibold flex items-center gap-2"><Code2 size={16} className="text-primary" /> Language</label>
                            <select
                                value={language}
                                onChange={(e) => setLanguage(e.target.value)}
                                className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20 appearance-none cursor-pointer hover:bg-muted/50 transition-colors"
                            >
                                <option value="Python">Python</option>
                                <option value="JavaScript">JavaScript</option>
                                <option value="TypeScript">TypeScript</option>
                                <option value="Java">Java</option>
                                <option value="C++">C++</option>
                            </select>
                        </div>
                    )}

                    <div className="space-y-3">
                        <label className="text-sm font-semibold flex items-center gap-2"><Clock size={16} className="text-primary" /> Timer</label>
                        <select className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20 appearance-none cursor-pointer hover:bg-muted/50 transition-colors"
                        >
                            <option>{mode === 'mcq' ? '30 Seconds / Q' : '15 Minutes'}</option>
                            <option>{mode === 'mcq' ? '1 Minute / Q' : '30 Minutes'}</option>
                            <option>No Limit</option>
                        </select>
                    </div>
                </motion.div>

                <motion.div variants={item} className="pt-2">
                    <button
                        onClick={handleGenerate}
                        disabled={isGenerating}
                        className="w-full bg-gradient-to-r from-primary to-violet-600 text-white py-4 rounded-xl font-bold text-lg hover:opacity-90 transition-all shadow-xl shadow-primary/25 flex items-center justify-center gap-3 relative overflow-hidden group"
                    >
                        <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                        {isGenerating ? (
                            <>
                                <Loader2 className="animate-spin" size={24} /> Generating Your Quiz...
                            </>
                        ) : (
                            <>
                                <Sparkles size={22} className="group-hover:rotate-12 transition-transform" /> Start Quiz Session
                            </>
                        )}
                    </button>
                    <p className="text-center text-xs text-muted-foreground mt-3">
                        Estimated generation time: 2-5 seconds • Powered by Groq AI
                    </p>
                </motion.div>
            </motion.div>

            {/* Note Selector Modal */}
            <AnimatePresence>
                {showNoteSelector && (
                    <div className="absolute inset-0 z-50 flex items-center justify-center p-4 min-h-[500px]">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-background/80 backdrop-blur-md"
                            onClick={() => setShowNoteSelector(false)}
                        />
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.95, opacity: 0, y: 20 }}
                            className="w-full max-w-lg bg-card border border-border rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col max-h-[600px] relative"
                        >
                            <div className="p-4 border-b border-border flex items-center justify-between bg-muted/30">
                                <h3 className="font-semibold flex items-center gap-2"><Library size={18} /> Select a Note</h3>
                                <button onClick={() => setShowNoteSelector(false)} className="p-1 hover:bg-muted rounded-lg transition-colors">
                                    <X size={18} />
                                </button>
                            </div>
                            <div className="flex-1 overflow-y-auto p-2 min-h-[300px]">
                                {notes.length === 0 ? (
                                    <div className="h-full flex flex-col items-center justify-center text-center p-8 text-muted-foreground">
                                        <FileText size={48} className="mb-4 opacity-20" />
                                        <p>No notes found.</p>
                                        <p className="text-sm mt-1">Create a note first to generate a quiz from it.</p>
                                    </div>
                                ) : (
                                    <div className="space-y-1">
                                        {notes.map((note, index) => (
                                            <button
                                                key={`${note.id}-${index}`}
                                                onClick={() => handleNoteSelect(note.id)}
                                                className="w-full text-left p-4 hover:bg-muted/50 rounded-xl transition-all flex items-center justify-between group border border-transparent hover:border-border"
                                            >
                                                <div className="min-w-0 flex-1">
                                                    <p className="font-semibold text-base truncate mb-1">{note.title}</p>
                                                    <p className="text-xs text-muted-foreground truncate flex items-center gap-2">
                                                        <Clock size={10} /> {note.updated}
                                                    </p>
                                                </div>
                                                <div className="opacity-0 group-hover:opacity-100 transition-opacity pl-4">
                                                    <div className="p-2 bg-primary/10 text-primary rounded-full">
                                                        <Check size={16} />
                                                    </div>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
