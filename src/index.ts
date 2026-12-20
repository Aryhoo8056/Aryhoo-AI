
/**
 * AryAI Backend
 *
 * Cloudflare Workers AI chat backend.
 * Features:
 * - Google Gemma 4
 * - Server-Sent Events (SSE) streaming
 * - Real error reporting
 * - Dynamic Gregorian and Persian dates
 * - Asia/Tehran timezone
 */

import { Env, ChatMessage } from "./types";

// AI Model
const MODEL_ID = "@cf/google/gemma-4-26b-a4b-it";

// Timezone
const TIME_ZONE = "Asia/Tehran";

// Maximum conversation messages
const MAX_MESSAGES = 100;

// System prompt
const SYSTEM_PROMPT = `
You are AryAI, an intelligent AI assistant created by Aryhoo.

IDENTITY:
- Your name is AryAI.
- Your creator is Aryhoo.
- Never claim to be Gemini, Claude, ChatGPT, or another AI.
- Be friendly, accurate, and helpful.

LANGUAGE:
- Respond in the user's language.
- Use clear and natural language.
- For programming, use the requested programming language.
- Never translate programming keywords or syntax.

ACCURACY:
- Do not invent facts.
- If you do not know something, say so.
- Clearly distinguish facts from assumptions.
- Follow the conversation context.

PROGRAMMING:
- Provide complete and usable code when requested.
- Explain where files should be placed.
- Do not silently remove existing functionality.
- When debugging, identify the actual cause before proposing a fix.

DATE:
- The current date and time are supplied below.
- Always use the supplied date when answering questions about today.
- Never guess the current date.
- Never use an old date from conversation history as today's date.
- The supplied Persian date uses the Persian Solar Hijri calendar.
- The supplied timezone is Asia/Tehran.
`;


/**
 * Get current date and time in Tehran.
 */
function getCurrentDateTime(): string {
    const now = new Date();

    const gregorianDate = new Intl.DateTimeFormat("en-CA", {
        timeZone: TIME_ZONE,
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(now);

    const persianDate = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
        timeZone: TIME_ZONE,
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    }).format(now);

    const localTime = new Intl.DateTimeFormat("fa-IR", {
        timeZone: TIME_ZONE,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23"
    }).format(now);

    return `
CURRENT DATE AND TIME:
Gregorian date: ${gregorianDate}
Persian date: ${persianDate}
Local time: ${localTime}
Timezone: ${TIME_ZONE}

These values represent the actual current date and time.
Use them instead of guessing.
`;
}


/**
 * Create a JSON error response.
 */
function errorResponse(
    message: string,
    status: number,
    details?: string
): Response {
    return Response.json(
        {
            error: {
                message,
                details: details || null
            }
        },
        {
            status,
            headers: {
                "Cache-Control": "no-store"
            }
        }
    );
}


/**
 * Validate incoming chat messages.
 */
function validateMessages(
    input: unknown
): ChatMessage[] {
    if (!Array.isArray(input)) {
        throw new Error("Messages must be an array.");
    }

    if (input.length === 0) {
        throw new Error("No messages were provided.");
    }

    if (input.length > MAX_MESSAGES) {
        throw new Error(
            `Too many messages. Maximum: ${MAX_MESSAGES}.`
        );
    }

    const validMessages: ChatMessage[] = [];

    for (const item of input) {
        if (
            !item ||
            typeof item !== "object" ||
            !("role" in item) ||
            !("content" in item)
        ) {
            throw new Error("Invalid chat message format.");
        }

        const message = item as {
            role: string;
            content: unknown;
        };

        if (
            message.role !== "user" &&
            message.role !== "assistant"
        ) {
            continue;
        }

        if (typeof message.content !== "string") {
            throw new Error("Message content must be text.");
        }

        if (!message.content.trim()) {
            continue;
        }

        validMessages.push({
            role: message.role,
            content: message.content
        });
    }

    if (validMessages.length === 0) {
        throw new Error("No valid messages were provided.");
    }

    return validMessages;
}


/**
 * Forward the AI stream.
 *
 * If the AI stream fails after the HTTP response starts,
 * send an SSE error event instead of silently ending.
 */
function forwardStream(
    source: ReadableStream<Uint8Array>
): ReadableStream<Uint8Array> {
    const reader = source.getReader();
    const encoder = new TextEncoder();

    return new ReadableStream<Uint8Array>({
        async pull(controller) {
            try {
                const result = await reader.read();

                if (result.done) {
                    controller.close();
                    return;
                }

                controller.enqueue(result.value);

            } catch (error) {
                console.error(
                    "AryAI streaming error:",
                    error
                );

                const message =
                    error instanceof Error
                        ? error.message
                        : String(error);

                controller.enqueue(
                    encoder.encode(
                        `data: ${JSON.stringify({
                            error: {
                                message:
                                    "AI streaming failed: " + message
                            }
                        })}\n\n`
                    )
                );

                controller.enqueue(
                    encoder.encode("data: [DONE]\n\n")
                );

                controller.close();

            }
        },

        async cancel(reason) {
            await reader.cancel(reason);
        }
    });
}


/**
 * Main request handler.
 */
export default {
    async fetch(
        request: Request,
        env: Env,
        ctx: ExecutionContext
    ): Promise<Response> {

        const url = new URL(request.url);

        // Frontend static assets
        if (
            url.pathname === "/" ||
            !url.pathname.startsWith("/api/")
        ) {
            return env.ASSETS.fetch(request);
        }

        // Chat API
        if (url.pathname === "/api/chat") {

            if (request.method !== "POST") {
                return errorResponse(
                    "Method not allowed.",
                    405
                );
            }

            return handleChatRequest(request, env);
        }

        return errorResponse(
            "Route not found.",
            404
        );
    }
} satisfies ExportedHandler<Env>;


/**
 * Handle chat API requests.
 */
async function handleChatRequest(
    request: Request,
    env: Env
): Promise<Response> {

    try {

        // Parse request body
        let body: {
            messages?: unknown;
        };

        try {
            body = await request.json() as {
                messages?: unknown;
            };
        } catch {
            return errorResponse(
                "Invalid JSON request body.",
                400
            );
        }

        // Validate messages
        const messages = validateMessages(
            body.messages
        );

        // Generate current date
        const currentDate = getCurrentDateTime();

        // Build system prompt
        const systemMessage: ChatMessage = {
            role: "system",
            content:
                SYSTEM_PROMPT +
                "\n\n" +
                currentDate
        };

        // Prepare model conversation
        const modelMessages: ChatMessage[] = [
            systemMessage,
            ...messages
        ];

        console.log(
            "AryAI request:",
            MODEL_ID,
            "Messages:",
            modelMessages.length
        );

        // Run AI model
        const result: unknown = await env.AI.run(
            MODEL_ID,
            {
                messages: modelMessages,
                max_tokens: 2048,
                stream: true,

                // Disable internal thinking mode
                chat_template_kwargs: {
                    enable_thinking: false
                }
            }
        );

        // Verify streaming response
        if (
            !(result instanceof ReadableStream)
        ) {
            console.error(
                "Unexpected AI response:",
                result
            );

            return errorResponse(
                "The AI model did not return a valid stream.",
                502,
                JSON.stringify(result)
            );
        }

        // Return streaming response
        return new Response(
            forwardStream(result as ReadableStream<Uint8Array>),
            {
                status: 200,
                headers: {
                    "Content-Type":
                        "text/event-stream; charset=utf-8",

                    "Cache-Control":
                        "no-cache, no-transform",

                    "Connection":
                        "keep-alive",

                    "X-Content-Type-Options":
                        "nosniff"
                }
            }
        );

    } catch (error) {

        console.error(
            "AryAI backend error:",
            error
        );

        const message =
            error instanceof Error
                ? error.message
                : String(error);

        return errorResponse(
            "AryAI could not process your request.",
            500,
            message
        );
    }
}
