
/**
 * AryAI Frontend
 *
 * Handles chat UI interactions and communication with the backend API.
 */

// DOM elements
const chatMessages = document.getElementById("chat-messages");
const userInput = document.getElementById("user-input");
const sendButton = document.getElementById("send-button");
const typingIndicator = document.getElementById("typing-indicator");

// Validate required elements
if (!chatMessages || !userInput || !sendButton || !typingIndicator) {
    throw new Error("AryAI: Required HTML elements were not found.");
}

// Chat state
let chatHistory = [
    {
        role: "assistant",
        content: "Hello! I'm AryAI, created by Aryhoo. How can I help you today?"
    }
];

let isProcessing = false;

// Auto-resize textarea
userInput.addEventListener("input", function () {
    this.style.height = "auto";
    this.style.height = this.scrollHeight + "px";
});

// Send message on Enter (without Shift)
userInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
});

// Send button
sendButton.addEventListener("click", sendMessage);


/**
 * Extract a readable error message from an API response.
 */
async function getApiError(response) {
    let message = `HTTP ${response.status}: ${response.statusText}`;

    try {
        const contentType = response.headers.get("content-type") || "";

        if (contentType.includes("application/json")) {
            const data = await response.json();

            message =
                data.error?.message ||
                data.error ||
                data.message ||
                data.detail ||
                message;

            if (typeof message !== "string") {
                message = JSON.stringify(message);
            }
        } else {
            const text = await response.text();

            if (text.trim()) {
                message = text.trim().slice(0, 2000);
            }
        }
    } catch (error) {
        console.error("Could not read API error:", error);
    }

    return message;
}


/**
 * Sends a message to the chat API.
 */
async function sendMessage() {
    const message = userInput.value.trim();

    if (!message || isProcessing) return;

    isProcessing = true;

    userInput.disabled = true;
    sendButton.disabled = true;

    addMessageToChat("user", message);

    userInput.value = "";
    userInput.style.height = "auto";

    typingIndicator.classList.add("visible");

    chatHistory.push({
        role: "user",
        content: message
    });

    let assistantMessageEl = null;
    let responseText = "";
    let responseCompleted = false;

    try {
        // Create assistant message element
        assistantMessageEl = document.createElement("div");
        assistantMessageEl.className = "message assistant-message";

        const assistantTextEl = document.createElement("p");

        assistantMessageEl.appendChild(assistantTextEl);
        chatMessages.appendChild(assistantMessageEl);

        scrollToBottom();

        // Send request
        const response = await fetch("/api/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "text/event-stream, application/json"
            },
            body: JSON.stringify({
                messages: chatHistory
            })
        });

        // Handle HTTP errors
        if (!response.ok) {
            const errorMessage = await getApiError(response);
            throw new Error(errorMessage);
        }

        if (!response.body) {
            throw new Error("The server returned an empty response stream.");
        }

        // Streaming response
        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        let buffer = "";
        let sawDone = false;

        function appendContent(content) {
            if (typeof content !== "string" || !content) return;

            responseText += content;
            assistantTextEl.textContent = responseText;

            scrollToBottom();
        }

        function processSseData(data) {
            if (data === "[DONE]") {
                sawDone = true;
                return;
            }

            let jsonData;

            try {
                jsonData = JSON.parse(data);
            } catch (error) {
                console.error("Invalid SSE JSON:", data, error);
                return;
            }

            // Workers AI response format
            if (typeof jsonData.response === "string") {
                appendContent(jsonData.response);
                return;
            }

            // OpenAI-compatible response format
            const openAIContent = jsonData.choices?.[0]?.delta?.content;

            if (typeof openAIContent === "string") {
                appendContent(openAIContent);
                return;
            }

            // API error event
            if (jsonData.error) {
                const errorMessage =
                    jsonData.error.message ||
                    jsonData.error ||
                    "Unknown streaming API error";

                throw new Error(
                    typeof errorMessage === "string"
                        ? errorMessage
                        : JSON.stringify(errorMessage)
                );
            }
        }

        while (!sawDone) {
            const { done, value } = await reader.read();

            if (done) {
                buffer += decoder.decode();
                break;
            }

            buffer += decoder.decode(value, {
                stream: true
            });

            const parsed = consumeSseEvents(buffer);

            buffer = parsed.buffer;

            for (const data of parsed.events) {
                processSseData(data);

                if (sawDone) break;
            }
        }

        // Process remaining buffered event
        if (buffer.trim() && !sawDone) {
            const parsed = consumeSseEvents(buffer + "\n\n");

            for (const data of parsed.events) {
                processSseData(data);
            }
        }

        if (!responseText.trim()) {
            throw new Error(
                "The server completed the request but returned no text."
            );
        }

        // Save assistant response
        chatHistory.push({
            role: "assistant",
            content: responseText
        });

        responseCompleted = true;

    } catch (error) {
        console.error("AryAI Error:", error);

        // Remove incomplete assistant response
        if (assistantMessageEl && !responseCompleted) {
            assistantMessageEl.remove();
        }

        const errorMessage =
            error instanceof Error
                ? error.message
                : String(error);

        addMessageToChat(
            "assistant",
            `⚠️ AryAI Error:\n${errorMessage}`
        );

        // Remove the failed user message from history
        chatHistory.pop();

    } finally {
        typingIndicator.classList.remove("visible");

        isProcessing = false;

        userInput.disabled = false;
        sendButton.disabled = false;

        userInput.focus();

        scrollToBottom();
    }
}


/**
 * Safely adds a message to the chat.
 */
function addMessageToChat(role, content) {
    const messageEl = document.createElement("div");

    messageEl.className = `message ${role}-message`;

    const paragraph = document.createElement("p");

    paragraph.textContent = content;

    messageEl.appendChild(paragraph);
    chatMessages.appendChild(messageEl);

    scrollToBottom();

    return messageEl;
}


/**
 * Scroll chat to bottom.
 */
function scrollToBottom() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
}


/**
 * Parses Server-Sent Events.
 */
function consumeSseEvents(buffer) {
    let normalized = buffer.replace(/\r\n/g, "\n").replace(/\r/g, "\n");

    const events = [];

    let eventEndIndex;

    while ((eventEndIndex = normalized.indexOf("\n\n")) !== -1) {
        const rawEvent = normalized.slice(0, eventEndIndex);

        normalized = normalized.slice(eventEndIndex + 2);

        const lines = rawEvent.split("\n");

        const dataLines = [];

        for (const line of lines) {
            if (line.startsWith("data:")) {
                dataLines.push(
                    line.slice("data:".length).trimStart()
                );
            }
        }

        if (dataLines.length === 0) continue;

        events.push(dataLines.join("\n"));
    }

    return {
        events,
        buffer: normalized
    };
}
