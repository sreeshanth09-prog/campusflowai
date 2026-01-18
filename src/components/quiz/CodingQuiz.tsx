import { useState } from 'react';
import { motion } from 'framer-motion';
import { Play, CheckCircle2, XCircle, Lightbulb, Code2 } from 'lucide-react';
import type { CodingQuestion } from '../../lib/quizGenerator';
import { cn } from '../../lib/utils';
import { sendMessageToGroq } from '../../services/groqService';

interface CodingQuizProps {
    question: CodingQuestion;
    onComplete: (result: { score: number; total: number }) => void;
}

export function CodingQuiz({ question, onComplete }: CodingQuizProps) {
    const [code, setCode] = useState(question.starterCode);
    const [isRunning, setIsRunning] = useState(false);
    const [result, setResult] = useState<{ passed: boolean; output: string } | null>(null);
    const [showHint, setShowHint] = useState(false);
    const [hintIndex, setHintIndex] = useState(0);

    const handleRunCode = async () => {
        setIsRunning(true);
        setResult(null);

        try {
            // We use the AI to evaluate the code since we can't safely run arbitrary code in browser
            // efficiently for all languages without a backend.
            const prompt = `
You are a code grader.
User Code (${question.language}):
\`\`\`${question.language}
${code}
\`\`\`

Problem: ${question.description}

Test Cases:
${JSON.stringify(question.testCases)}

Evaluate the user's code. 
Did it pass all test cases?
Return a strictly JSON object:
{
  "passed": boolean,
  "output": "A brief summary of the execution results or error message. If failed, say which test case failed."
}
`;
            const response = await sendMessageToGroq([{ role: 'user', content: prompt }], 'Quiz');
            const cleanedResponse = response.replace(/```json\n?|\n?```/g, '').trim();
            const evaluation = JSON.parse(cleanedResponse);

            setResult(evaluation);

            if (evaluation.passed) {
                // Wait a bit then finish
                setTimeout(() => {
                    onComplete({ score: 1, total: 1 });
                }, 2000);
            }

        } catch (error) {
            setResult({ passed: false, output: "Error evaluating code. Please try again." });
        } finally {
            setIsRunning(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto h-[calc(100vh-140px)] flex gap-6 pb-6">
            {/* Left Panel: Problem Description */}
            <div className="w-1/3 flex flex-col gap-6">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-card border border-border rounded-2xl p-6 flex-1 overflow-y-auto shadow-sm"
                >
                    <div className="flex items-center gap-2 text-primary mb-4">
                        <Code2 size={20} />
                        <span className="font-semibold text-sm uppercase tracking-wider">{question.language} Challenge</span>
                    </div>

                    <h2 className="text-2xl font-bold mb-4">{question.title}</h2>
                    <div className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground">
                        <p className="whitespace-pre-wrap">{question.description}</p>
                    </div>

                    <div className="mt-8 space-y-4">
                        <h3 className="font-semibold text-foreground">Test Cases:</h3>
                        <div className="space-y-2">
                            {question.testCases.map((tc, i) => (
                                <div key={i} className="bg-muted/50 p-3 rounded-lg text-xs font-mono">
                                    <div className="text-muted-foreground">Input: <span className="text-foreground">{tc.input}</span></div>
                                    <div className="text-muted-foreground">Expect: <span className="text-foreground">{tc.expectedOutput}</span></div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Hints */}
                    <div className="mt-8">
                        {!showHint ? (
                            <button
                                onClick={() => setShowHint(true)}
                                className="flex items-center gap-2 text-sm text-yellow-600 hover:text-yellow-500 transition-colors"
                            >
                                <Lightbulb size={16} /> Need a hint?
                            </button>
                        ) : (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-yellow-500/10 border border-yellow-500/20 p-4 rounded-xl text-sm text-yellow-600">
                                <div className="flex justify-between items-start mb-2">
                                    <span className="font-semibold flex items-center gap-2"><Lightbulb size={14} /> Hint {hintIndex + 1}</span>
                                    {hintIndex < question.hints.length - 1 && (
                                        <button onClick={() => setHintIndex(h => h + 1)} className="text-xs hover:underline">Next Hint</button>
                                    )}
                                </div>
                                <p>{question.hints[hintIndex]}</p>
                            </motion.div>
                        )}
                    </div>
                </motion.div>
            </div>

            {/* Right Panel: Code Editor */}
            <div className="w-2/3 flex flex-col gap-4">
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex-1 bg-zinc-950 border border-border rounded-2xl overflow-hidden shadow-lg flex flex-col"
                >
                    <div className="bg-zinc-900 px-4 py-2 border-b border-border flex items-center justify-between">
                        <span className="text-xs text-zinc-400 font-mono">main.{question.language === 'Python' ? 'py' : question.language === 'JavaScript' ? 'js' : 'c'}</span>
                        <span className="text-xs text-zinc-500">Auto-saved</span>
                    </div>
                    <textarea
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        className="flex-1 w-full bg-transparent text-zinc-300 font-mono text-sm p-6 outline-none resize-none leading-relaxed"
                        spellCheck={false}
                    />
                </motion.div>

                {/* Console / Output */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="h-40 bg-card border border-border rounded-2xl p-4 shadow-sm flex flex-col"
                >
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Output / Console</span>
                        {result && (
                            <span className={cn("text-xs font-bold flex items-center gap-1", result.passed ? "text-green-500" : "text-red-500")}>
                                {result.passed ? <CheckCircle2 size={14} /> : <XCircle size={14} />} {result.passed ? "All Passed" : "Failed"}
                            </span>
                        )}
                    </div>
                    <div className="flex-1 bg-muted/30 rounded-lg p-3 font-mono text-xs overflow-y-auto">
                        {isRunning ? (
                            <span className="text-muted-foreground animate-pulse">Running code...</span>
                        ) : result ? (
                            <span className={result.passed ? "text-green-600" : "text-red-500"}>{result.output}</span>
                        ) : (
                            <span className="text-muted-foreground/50">Results will appear here...</span>
                        )}
                    </div>
                </motion.div>

                <div className="flex justify-end">
                    <button
                        onClick={handleRunCode}
                        disabled={isRunning}
                        className={cn(
                            "px-8 py-3 rounded-xl font-bold text-lg flex items-center gap-2 transition-all shadow-lg",
                            isRunning ? "bg-muted text-muted-foreground cursor-not-allowed" : "bg-primary text-primary-foreground hover:opacity-90 shadow-primary/20 hover:scale-105"
                        )}
                    >
                        <Play size={18} className={isRunning ? "" : "fill-current"} /> {isRunning ? "Running..." : "Run Code"}
                    </button>
                </div>
            </div>
        </div>
    );
}
