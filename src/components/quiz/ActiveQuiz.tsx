import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Timer, CheckCircle2, XCircle } from 'lucide-react';
import type { Question } from '../../lib/quizGenerator';
import { cn } from '../../lib/utils';

interface ActiveQuizProps {
    questions: Question[];
    onComplete: (result: { score: number; total: number }) => void;
}

export function ActiveQuiz({ questions, onComplete }: ActiveQuizProps) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [answers, setAnswers] = useState<number[]>(new Array(questions.length).fill(-1));
    const [timeLeft, setTimeLeft] = useState(30); // 30 seconds per question default

    const currentQuestion = questions[currentIndex];
    const hasAnswered = answers[currentIndex] !== -1;

    useEffect(() => {
        if (hasAnswered) return;

        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    // Time's up!
                    handleAnswer(-2); // -2 indicates timeout
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [currentIndex, hasAnswered]);

    const handleAnswer = (optionIndex: number) => {
        if (hasAnswered) return;

        const newAnswers = [...answers];
        newAnswers[currentIndex] = optionIndex;
        setAnswers(newAnswers);

        // Optional: play sound effect
    };

    const handleNext = () => {
        if (currentIndex < questions.length - 1) {
            setCurrentIndex(currentIndex + 1);
            setTimeLeft(30); // Reset timer
        } else {
            // Finish Quiz
            const score = answers.reduce((acc, ans, idx) => {
                return acc + (ans === questions[idx].correct ? 1 : 0);
            }, 0);
            onComplete({ score, total: questions.length });
        }
    };

    const progress = ((currentIndex + 1) / questions.length) * 100;

    return (
        <div className="max-w-3xl mx-auto pb-12">
            {/* Header / Progress */}
            <div className="mb-8 space-y-4">
                <div className="flex items-center justify-between text-sm font-medium text-muted-foreground">
                    <span>Question {currentIndex + 1} of {questions.length}</span>
                    <div className={cn("flex items-center gap-2 px-3 py-1 rounded-full", timeLeft < 10 ? "bg-red-100 text-red-600" : "bg-muted text-foreground")}>
                        <Timer size={16} /> {timeLeft}s
                    </div>
                </div>
                <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                    <motion.div
                        className="h-full bg-primary"
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 0.5 }}
                    />
                </div>
            </div>

            {/* Question Card */}
            <div className="relative min-h-[400px]">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentIndex}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.3 }}
                        className="bg-card border border-border rounded-3xl p-8 shadow-lg"
                    >
                        <h2 className="text-2xl font-bold mb-8 leading-relaxed">
                            {currentQuestion.question}
                        </h2>

                        <div className="grid gap-4">
                            {currentQuestion.options.map((option, idx) => {
                                const isSelected = answers[currentIndex] === idx;
                                const isCorrect = currentQuestion.correct === idx;
                                const showResult = hasAnswered;

                                let variant = "border-border hover:border-primary/50 hover:bg-muted/50";
                                if (showResult) {
                                    if (isCorrect) variant = "border-green-500 bg-green-50 text-green-900";
                                    else if (isSelected) variant = "border-red-500 bg-red-50 text-red-900";
                                    else variant = "border-border opacity-50";
                                } else if (isSelected) {
                                    variant = "border-primary bg-primary/10";
                                }

                                return (
                                    <button
                                        key={idx}
                                        onClick={() => handleAnswer(idx)}
                                        disabled={hasAnswered}
                                        className={cn(
                                            "w-full text-left p-4 rounded-xl border-2 transition-all flex items-center justify-between group",
                                            variant
                                        )}
                                    >
                                        <span className="font-medium text-lg">{option}</span>

                                        {showResult && isCorrect && <CheckCircle2 className="text-green-600" />}
                                        {showResult && isSelected && !isCorrect && <XCircle className="text-red-600" />}
                                        {!showResult && <div className="w-5 h-5 rounded-full border-2 border-muted-foreground/30 group-hover:border-primary transition-colors" />}
                                    </button>
                                );
                            })}
                        </div>
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Footer / Controls */}
            <div className="mt-8 flex justify-end">
                <button
                    onClick={handleNext}
                    disabled={!hasAnswered}
                    className={cn(
                        "px-8 py-3 rounded-xl font-bold text-lg flex items-center gap-2 transition-all",
                        hasAnswered
                            ? "bg-primary text-primary-foreground hover:scale-105 shadow-lg shadow-primary/25"
                            : "bg-muted text-muted-foreground cursor-not-allowed"
                    )}
                >
                    {currentIndex === questions.length - 1 ? "Finish Quiz" : "Next Question"} <ChevronRight size={20} />
                </button>
            </div>
        </div>
    );
}
