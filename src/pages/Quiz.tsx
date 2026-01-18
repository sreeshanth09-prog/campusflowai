import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { QuizSetup } from '../components/quiz/QuizSetup';
import { ActiveQuiz } from '../components/quiz/ActiveQuiz';
import { CodingQuiz } from '../components/quiz/CodingQuiz';
import { QuizResults } from '../components/quiz/QuizResults';
import type { Question, CodingQuestion } from '../lib/quizGenerator';
import { useToast } from '../store/useToastStore';

type QuizState = 'setup' | 'active' | 'coding' | 'results';

export default function Quiz() {
    const [state, setState] = useState<QuizState>('setup');
    const [questions, setQuestions] = useState<Question[]>([]);
    const [codingQuestion, setCodingQuestion] = useState<CodingQuestion | null>(null);
    const { addToast } = useToast();

    const [scoreData, setScoreData] = useState<{ score: number; total: number } | null>(null);

    const handleStart = (generatedQuestions: Question[]) => {
        setQuestions(generatedQuestions);
        setState('active');
        addToast("Quiz started! Good luck.", "info");
    };

    const handleStartCoding = (question: CodingQuestion) => {
        setCodingQuestion(question);
        setState('coding');
        addToast("Coding Challenge Started!", "info");
    };

    const handleComplete = (result: { score: number; total: number }) => {
        setScoreData(result);
        setState('results');
        addToast("Session completed! Results saved.", "success");
    };

    return (
        <div className="h-full flex flex-col">
            <AnimatePresence mode="wait">
                {state === 'setup' && (
                    <motion.div
                        key="setup"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="flex-1 flex flex-col justify-center"
                    >
                        <QuizSetup onStart={handleStart} onStartCoding={handleStartCoding} />
                    </motion.div>
                )}

                {state === 'active' && (
                    <motion.div
                        key="active"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="flex-1 pt-8"
                    >
                        <ActiveQuiz
                            questions={questions}
                            onComplete={handleComplete}
                        />
                    </motion.div>
                )}

                {state === 'coding' && codingQuestion && (
                    <motion.div
                        key="coding"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="flex-1 pt-8"
                    >
                        <CodingQuiz
                            question={codingQuestion}
                            onComplete={handleComplete}
                        />
                    </motion.div>
                )}

                {state === 'results' && scoreData && (
                    <motion.div
                        key="results"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="flex-1 pt-8"
                    >
                        <QuizResults
                            score={scoreData.score}
                            total={scoreData.total}
                            onRetry={() => setState('setup')}
                        />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
