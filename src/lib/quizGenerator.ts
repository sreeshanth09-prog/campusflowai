import { sendMessageToGroq } from '../services/groqService';

export interface Question {
    id: number;
    question: string;
    options: string[];
    correct: number;
}

export interface CodingQuestion {
    id: number;
    title: string;
    description: string;
    language: string;
    starterCode: string;
    testCases: {
        input: string;
        expectedOutput: string;
    }[];
    hints: string[];
    solution?: string;
}

export async function generateQuiz(topic: string, count: number, difficulty: string): Promise<Question[]> {
    try {
        const prompt = `
Generate ${count} ${difficulty} level multiple-choice questions about "${topic}".
Format the output as a STRICT JSON array of objects with this schema:
[
  {
    "id": number,
    "question": "string",
    "options": ["string", "string", "string", "string"], (4 options)
    "correct": number (0-3 index of the correct answer)
  }
]
Ensure the questions are accurate and relevant to the topic. Do not include duplicates.
`;

        const response = await sendMessageToGroq([{ role: 'user', content: prompt }], 'Quiz');

        // Clean response if it contains markdown code blocks
        const cleanedResponse = response.replace(/```json\n?|\n?```/g, '').trim();

        const questions: Question[] = JSON.parse(cleanedResponse);

        // Validate and ensure IDs are correct, and SLICE to exact count
        return questions.slice(0, count).map((q, i) => ({
            ...q,
            id: i + 1,
            // Ensure 4 options just in case
            options: q.options.slice(0, 4),
            // Ensure correct index is within bounds
            correct: Math.min(Math.max(q.correct, 0), 3)
        }));

    } catch (error) {
        console.error("Quiz Generation Failed:", error);
        // Fallback for demo/offline purposes or API errors
        return Array.from({ length: count }).map((_, i) => ({
            id: i + 1,
            question: `Failed to generate AI quiz for ${topic}. (Error Fallback)`,
            options: ["Try Again", "Check API Key", "Check Connection", "Generic Option"],
            correct: 0
        }));
    }
}

export async function generateCodingChallenge(topic: string, language: string, difficulty: string): Promise<CodingQuestion> {
    try {
        const prompt = `
Generate a single ${difficulty} level coding challenge about "${topic}" in ${language}.
Return ONLY the raw JSON object. Do not use markdown formatting (no \`\`\`json).
Ensure all strings are properly escaped.
Format:
{
  "id": 1,
  "title": "Problem Title",
  "description": "Problem description",
  "language": "${language}",
  "starterCode": "code...",
  "testCases": [{"input": "...", "expectedOutput": "..."}],
  "hints": ["..."],
  "solution": "..."
}
`;

        const response = await sendMessageToGroq([{ role: 'user', content: prompt }], 'Quiz');

        // Robust JSON extraction: Find first { and last }
        const firstOpen = response.indexOf('{');
        const lastClose = response.lastIndexOf('}');

        if (firstOpen === -1 || lastClose === -1) {
            throw new Error("No JSON object found in response");
        }

        const jsonString = response.substring(firstOpen, lastClose + 1);
        return JSON.parse(jsonString);

    } catch (error) {
        console.error("Coding Challenge Generation Failed:", error);
        // Fallback with more info for debugging
        return {
            id: 1,
            title: "Generation Error",
            description: `We encountered an issue generating your challenge. \n\nTechnical Details: ${error instanceof Error ? error.message : "Unknown error"}`,
            language: language,
            starterCode: "# Please try refreshing or checking your API key settings.",
            testCases: [],
            hints: ["Check network connection"]
        };
    }
}
