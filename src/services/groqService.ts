import { useStore } from '../store/useStore';

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

export interface ChatMessage {
    role: 'user' | 'assistant' | 'system';
    content: string;
}

export async function sendMessageToGroq(messages: ChatMessage[], mode: string = 'Basic', imageUrl?: string) {
    const apiKey = useStore.getState().settings.groqApiKey?.trim();

    if (!apiKey) {
        throw new Error("Groq API Key is missing. Please set it in Settings.");
    }

    try {
        // Construct System Context
        const user = useStore.getState().user;
        const recentActivities = useStore.getState().activities.slice(0, 10);

        let modeInstructions = "";
        switch (mode) {
            case 'Basic':
                modeInstructions = "RESPONSE STYLE: VERY CONCISE & SIMPLE. Limit response to 2-3 sentences. No technical jargon. No complex formatting. Just the facts in plain English.";
                break;
            case 'Detailed':
                modeInstructions = "RESPONSE STYLE: IN-DEPTH & STRUCTURED. Use Markdown headers, bullet points, and code examples. Explain concepts thoroughly, including 'why' and 'how'. Cover edge cases.";
                break;
            case 'Code':
                modeInstructions = "RESPONSE STYLE: PURE CODE. Provide the solution as a high-quality code block. Minimize text explanation (max 1 sentence). Focus entirely on the implementation details.";
                break;
            case 'Quiz':
                modeInstructions = "RESPONSE STYLE: STRICT JSON ONLY. Output a valid JSON array of objects. Do not include markdown formatting (like ```json), intro text, or outro text. Just the raw JSON array.";
                break;
            default:
                modeInstructions = "RESPONSE STYLE: Informative and helpful.";
        }

        const systemContext = `
You are CampusFlow AI, a smart study assistant for a university student named ${user.name}.
CONTEXT ABOUT THE USER:
- Major: ${user.role || 'University Student'}
- University: ${user.university}
- Current Semester: ${user.semester}
- Interests: ${user.interests.join(', ')}
- XP: ${user.xp}

RECENT ACTIONS (User has done these recently, use this to be aware):
${recentActivities.map(a => `- [${new Date(a.timestamp).toLocaleTimeString()}] ${a.type.toUpperCase()}: ${a.title} ${a.score ? `(Score: ${a.score})` : ''}`).join('\n')}

INSTRUCTIONS:
- Be helpful, encouraging, and concise.
- Use the recent actions to personalize your response. If they just failed a quiz, offer help on that topic. If they finished a plan step, congratulate them.
- You can explain topics, summarize notes, or generate quiz questions.
- Format responses in clean Markdown.
- ${modeInstructions}
        `.trim();

        // Check if messages already have system prompt, if not prepend it
        // Note: We always reconstruct system prompt to capture latest mode/context changes
        // So we filter out old system messages if any
        const userMessages = messages.filter(m => m.role !== 'system');

        // If there's an image, the last user message needs to be formatted for vision
        // We assume the image is part of the *current* request (the last message in the list)
        // However, the UI might send it separately. 
        // A better approach for the stateless service: if imageUrl is provided, add it to the LAST user message.

        let finalMessages: any[] = [{ role: 'system', content: systemContext }, ...userMessages];

        let model = 'llama-3.1-8b-instant';

        if (imageUrl && finalMessages.length > 0) {
            model = 'llama-3.2-11b-vision-preview';
            const lastMsgIndex = finalMessages.length - 1;
            const lastMsg = finalMessages[lastMsgIndex];

            // Convert string content to array content for vision
            if (lastMsg.role === 'user') {
                finalMessages[lastMsgIndex] = {
                    role: 'user',
                    content: [
                        { type: "text", text: lastMsg.content },
                        { type: "image_url", image_url: { url: imageUrl } }
                    ]
                };
            }
        }

        const response = await fetch(GROQ_API_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: model,
                messages: finalMessages,
                temperature: 0.7,
                max_tokens: 1024
            })
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            const errorMessage = errorData.error?.message || `HTTP Error ${response.status}: ${response.statusText}`;
            console.error("Groq API Error Detail:", errorData);
            throw new Error(errorMessage);
        }

        const data = await response.json();
        return data.choices[0].message.content;

    } catch (error) {
        console.error("Groq API Error:", error);
        throw error;
    }
}
