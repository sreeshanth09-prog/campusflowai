import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { cn } from '../../lib/utils';

interface MarkdownTextProps {
    content: string;
    className?: string;
}

export function MarkdownText({ content, className }: MarkdownTextProps) {
    if (!content) return null;

    // Split by code blocks
    const parts = content.split(/(```[\w-]*\n[\s\S]*?```)/g);

    return (
        <div className={cn("space-y-3", className)}>
            {parts.map((part, index) => {
                if (part.startsWith('```')) {
                    // Extract language and code
                    const match = part.match(/```([\w-]*)\n([\s\S]*?)```/);
                    const lang = match?.[1] || '';
                    const code = match?.[2] || '';

                    return <CodeBlock key={index} language={lang} code={code} />;
                }

                // Regular text (handle newlines)
                return (
                    <p key={index} className="whitespace-pre-wrap leading-relaxed">
                        {part.trim()}
                    </p>
                );
            })}
        </div>
    );
}

function CodeBlock({ language, code }: { language: string; code: string }) {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="relative group rounded-lg overflow-hidden border border-border bg-slate-950 text-slate-50 my-2">
            <div className="flex items-center justify-between px-4 py-2 bg-slate-900 border-b border-slate-800">
                <span className="text-xs font-mono text-slate-400 lowercase">{language || 'code'}</span>
                <button
                    onClick={handleCopy}
                    className="text-slate-400 hover:text-white transition-colors"
                >
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                </button>
            </div>
            <pre className="p-4 overflow-x-auto font-mono text-sm">
                <code>{code}</code>
            </pre>
        </div>
    );
}
