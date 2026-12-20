
/**
 * AryAI Frontend
 * Chat history, IndexedDB storage, user profile,
 * text attachments and streaming responses.
 */

(() => {
  "use strict";

  const API_URL = "/api/chat";
  const DB_NAME = "AryAI_Database";
  const DB_VERSION = 1;
  const MAX_ATTACHMENT_SIZE = 1024 * 1024;

  const chatMessages = document.getElementById("chat-messages");
  const userInput = document.getElementById("user-input");
  const sendButton = document.getElementById("send-button");
  const typingIndicator = document.getElementById("typing-indicator");

  if (!chatMessages || !userInput || !sendButton) {
    console.error("AryAI: Required chat elements were not found.");
    return;
  }

  let db = null;
  let chatHistory = [];
  let conversations = [];
  let currentChatId = null;
  let pendingAttachmentContext = "";
  let pendingAttachmentName = "";
  let isSending = false;

  let profile = {
    name: "",
    language: "auto"
  };

  // --------------------------------------------------
  // Utilities
  // --------------------------------------------------

  function createId() {
    return (
      Date.now().toString(36) +
      Math.random().toString(36).slice(2, 10)
    );
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);
  }

  function formatDate(timestamp) {
    try {
      return new Date(timestamp).toLocaleString();
    } catch {
      return "";
    }
  }

  function setBusy(value) {
    isSending = value;
    sendButton.disabled = value;
    userInput.disabled = value;

    if (typingIndicator) {
      typingIndicator.style.display = value ? "block" : "none";
    }
  }

  function scrollToBottom() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  // --------------------------------------------------
  // IndexedDB
  // --------------------------------------------------

  function openDatabase() {
    return new Promise((resolve, reject) => {
      if (!("indexedDB" in window)) {
        reject(new Error("IndexedDB is not supported."));
        return;
      }

      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = event => {
        const database = event.target.result;

        if (!database.objectStoreNames.contains("conversations")) {
          database.createObjectStore("conversations", {
            keyPath: "id"
          });
        }

        if (!database.objectStoreNames.contains("settings")) {
          database.createObjectStore("settings", {
            keyPath: "key"
          });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  function dbRequest(storeName, mode, action) {
    return new Promise((resolve, reject) => {
      if (!db) {
        reject(new Error("Database is not ready."));
        return;
      }

      const transaction = db.transaction(storeName, mode);
      const store = transaction.objectStore(storeName);
      const request = action(store);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async function saveConversation() {
    if (!currentChatId || !db) return;

    const existing = conversations.find(
      chat => chat.id === currentChatId
    );

    const conversation = {
      id: currentChatId,
      title: existing?.title || getConversationTitle(),
      messages: chatHistory,
      updatedAt: Date.now()
    };

    await dbRequest(
      "conversations",
      "readwrite",
      store => store.put(conversation)
    );

    const index = conversations.findIndex(
      chat => chat.id === currentChatId
    );

    if (index >= 0) {
      conversations[index] = conversation;
    } else {
      conversations.unshift(conversation);
    }

    updateConversationSelector();
  }

  async function loadConversations() {
    conversations = await dbRequest(
      "conversations",
      "readonly",
      store => store.getAll()
    );

    conversations.sort(
      (a, b) => b.updatedAt - a.updatedAt
    );

    updateConversationSelector();
  }

  async function saveSetting(key, value) {
    if (!db) return;

    await dbRequest(
      "settings",
      "readwrite",
      store => store.put({ key, value })
    );
  }

  async function loadSetting(key) {
    if (!db) return undefined;

    const result = await dbRequest(
      "settings",
      "readonly",
      store => store.get(key)
    );

    return result?.value;
  }

  // --------------------------------------------------
  // Chat UI
  // --------------------------------------------------

  function addMessageToChat(role, content) {
    const message = document.createElement("div");

    message.className =
      role === "user"
        ? "message user-message"
        : "message assistant-message";

    const contentElement = document.createElement("div");
    contentElement.className = "message-content";
    contentElement.textContent = content;

    message.appendChild(contentElement);
    chatMessages.appendChild(message);

    scrollToBottom();

    return contentElement;
  }

  function renderChat() {
    chatMessages.innerHTML = "";

    if (chatHistory.length === 0) {
      const welcome = document.createElement("div");
      welcome.className = "aryai-welcome";
      welcome.textContent = "Hello! I am AryAI. How can I help you?";
      chatMessages.appendChild(welcome);
      return;
    }

    for (const message of chatHistory) {
      if (
        message.role === "user" ||
        message.role === "assistant"
      ) {
        addMessageToChat(message.role, message.content);
      }
    }

    scrollToBottom();
  }

  function getConversationTitle() {
    const firstMessage = chatHistory.find(
      message => message.role === "user"
    );

    if (!firstMessage) return "New chat";

    const title = firstMessage.content.trim();

    return title.length > 45
      ? title.slice(0, 45) + "..."
      : title || "New chat";
  }

  async function newConversation() {
    if (isSending) return;

    currentChatId = createId();
    chatHistory = [];
    pendingAttachmentContext = "";
    pendingAttachmentName = "";

    if (attachmentStatus) {
      attachmentStatus.textContent = "";
    }

    renderChat();
    updateConversationSelector();
    await saveConversation();
  }

  async function selectConversation(id) {
    if (isSending) return;

    const conversation = conversations.find(
      chat => chat.id === id
    );

    if (!conversation) return;

    currentChatId = conversation.id;
    chatHistory = Array.isArray(conversation.messages)
      ? conversation.messages
      : [];

    pendingAttachmentContext = "";
    pendingAttachmentName = "";

    if (attachmentStatus) {
      attachmentStatus.textContent = "";
    }

    renderChat();
    updateConversationSelector();
  }

  async function deleteCurrentConversation() {
    if (isSending || !currentChatId) return;

    const id = currentChatId;

    await dbRequest(
      "conversations",
      "readwrite",
      store => store.delete(id)
    );

    conversations = conversations.filter(
      chat => chat.id !== id
    );

    currentChatId = null;
    chatHistory = [];

    if (conversations.length > 0) {
      await selectConversation(conversations[0].id);
    } else {
      await newConversation();
    }

    updateConversationSelector();
  }

  // --------------------------------------------------
  // Extra controls
  // --------------------------------------------------

  let conversationSelector;
  let attachmentStatus;
  let languageSelector;
  let nameInput;

  function addControls() {
    const controls = document.createElement("div");
    controls.id = "aryai-controls";

    controls.innerHTML = `
      <div class="aryai-toolbar">
        <button type="button" id="aryai-new-chat">New chat</button>

        <select id="aryai-conversation-list"
                aria-label="Select conversation">
          <option value="">Conversations</option>
        </select>

        <button type="button" id="aryai-delete-chat">
          Delete chat
        </button>
      </div>

      <div class="aryai-settings">
        <input
          type="text"
          id="aryai-user-name"
          placeholder="Your name"
          maxlength="80"
        />

        <select id="aryai-language">
          <option value="auto">Automatic language</option>
          <option value="en">English</option>
          <option value="fa">فارسی</option>
          <option value="ar">العربية</option>
          <option value="zh">中文</option>
          <option value="es">Español</option>
          <option value="fr">Français</option>
          <option value="de">Deutsch</option>
          <option value="ru">Русский</option>
          <option value="tr">Türkçe</option>
          <option value="ja">日本語</option>
          <option value="ko">한국어</option>
        </select>

        <button type="button" id="aryai-save-profile">
          Save profile
        </button>

        <label class="aryai-attach-button">
          Attach text file
          <input
            type="file"
            id="aryai-file-input"
            accept=".txt,.md,.csv,.json,.html,.css,.js,.ts,.py,.bat,.cmd,.log,.xml"
            hidden
          />
        </label>
      </div>

      <div id="aryai-attachment-status"></div>
    `;

    const style = document.createElement("style");

    style.textContent = `
      #aryai-controls {
        width: 100%;
        box-sizing: border-box;
        padding: 10px;
        margin-bottom: 10px;
        border-radius: 10px;
        background: rgba(120, 180, 150, 0.10);
        font-family: inherit;
      }

      .aryai-toolbar,
      .aryai-settings {
        display: flex;
        flex-wrap: wrap;
        gap: 7px;
        align-items: center;
        margin-bottom: 8px;
      }

      #aryai-controls button,
      #aryai-controls select,
      #aryai-controls input[type="text"],
      .aryai-attach-button {
        font: inherit;
        padding: 8px 10px;
        border-radius: 7px;
        border: 1px solid #9995;
        background: transparent;
        color: inherit;
      }

      #aryai-controls button,
      .aryai-attach-button {
        cursor: pointer;
      }

      #aryai-controls button:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }

      #aryai-controls select {
        max-width: 190px;
      }

      #aryai-attachment-status {
        font-size: 13px;
        overflow-wrap: anywhere;
      }

      .aryai-welcome {
        padding: 15px;
        opacity: 0.8;
      }

      .message {
        padding: 10px 13px;
        margin: 8px 0;
        border-radius: 10px;
        overflow-wrap: anywhere;
        white-space: pre-wrap;
      }

      .user-message {
        background: rgba(100, 170, 140, 0.15);
      }

      .assistant-message {
        background: rgba(130, 130, 130, 0.10);
      }

      .message-content {
        white-space: pre-wrap;
      }
    `;

    document.head.appendChild(style);

    const parent = chatMessages.parentElement || document.body;
    parent.insertBefore(controls, chatMessages);

    conversationSelector = document.getElementById(
      "aryai-conversation-list"
    );

    attachmentStatus = document.getElementById(
      "aryai-attachment-status"
    );

    languageSelector = document.getElementById(
      "aryai-language"
    );

    nameInput = document.getElementById(
      "aryai-user-name"
    );

    document.getElementById("aryai-new-chat")
      .addEventListener("click", newConversation);

    document.getElementById("aryai-delete-chat")
      .addEventListener("click", deleteCurrentConversation);

    conversationSelector.addEventListener("change", event => {
      if (event.target.value) {
        selectConversation(event.target.value);
      }
    });

    document.getElementById("aryai-save-profile")
      .addEventListener("click", saveProfile);

    document.getElementById("aryai-file-input")
      .addEventListener("change", handleAttachment);
  }

  function updateConversationSelector() {
    if (!conversationSelector) return;

    conversationSelector.innerHTML =
      '<option value="">Conversations</option>';

    for (const conversation of conversations) {
      const option = document.createElement("option");

      option.value = conversation.id;
      option.textContent =
        conversation.title || "New chat";

      option.selected =
        conversation.id === currentChatId;

      conversationSelector.appendChild(option);
    }
  }

  // --------------------------------------------------
  // User profile
  // --------------------------------------------------

  async function saveProfile() {
    profile.name = nameInput.value.trim();
    profile.language = languageSelector.value || "auto";

    await saveSetting("profile", profile);

    const button = document.getElementById(
      "aryai-save-profile"
    );

    const oldText = button.textContent;
    button.textContent = "Saved!";

    setTimeout(() => {
      button.textContent = oldText;
    }, 1200);
  }

  async function loadProfile() {
    const saved = await loadSetting("profile");

    if (saved && typeof saved === "object") {
      profile = {
        name: String(saved.name || ""),
        language: String(saved.language || "auto")
      };
    }

    nameInput.value = profile.name;
    languageSelector.value = profile.language;
  }

  // --------------------------------------------------
  // Attachments
  // --------------------------------------------------

  async function handleAttachment(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    pendingAttachmentContext = "";
    pendingAttachmentName = "";

    if (file.size > MAX_ATTACHMENT_SIZE) {
      attachmentStatus.textContent =
        "File is too large. Maximum size: 1 MB.";

      event.target.value = "";
      return;
    }

    try {
      const content = await file.text();

      pendingAttachmentContext = content;
      pendingAttachmentName = file.name;

      attachmentStatus.textContent =
        "Attached: " + file.name +
        " (" + file.size + " bytes)";
    } catch (error) {
      attachmentStatus.textContent =
        "Could not read this file.";

      console.error(error);
    }

    event.target.value = "";
  }

  // --------------------------------------------------
  // Streaming API
  // --------------------------------------------------

  async function readStreamingResponse(response, outputElement) {
    if (!response.ok) {
      let errorMessage = "Server error: " + response.status;

      try {
        const data = await response.json();
        errorMessage =
          data.error?.message ||
          data.error ||
          errorMessage;
      } catch {
        // Keep the default message.
      }

      throw new Error(errorMessage);
    }

    if (!response.body) {
      throw new Error("The server returned no response stream.");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    let buffer = "";
    let fullResponse = "";

    function processEvent(eventText) {
      const lines = eventText.split(/\r?\n/);

      for (const line of lines) {
        if (!line.startsWith("data:")) continue;

        const data = line.slice(5).trim();

        if (!data || data === "[DONE]") continue;

        let parsed;

        try {
          parsed = JSON.parse(data);
        } catch {
          continue;
        }

        if (parsed.error) {
          throw new Error(
            parsed.error.message || "Streaming error."
          );
        }

        const text = parsed.response;

        if (typeof text === "string" && text.length > 0) {
          fullResponse += text;
          outputElement.textContent = fullResponse;
          scrollToBottom();
        }
      }
    }

    try {
      while (true) {
        const { value, done } = await reader.read();

        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        const events = buffer.split(/\r?\n\r?\n/);
        buffer = events.pop() || "";

        for (const eventText of events) {
          processEvent(eventText);
        }
      }

      buffer += decoder.decode();

      if (buffer.trim()) {
        processEvent(buffer);
      }
    } finally {
      reader.releaseLock();
    }

    if (!fullResponse.trim()) {
      throw new Error("AryAI returned an empty response.");
    }

    return fullResponse;
  }

  // --------------------------------------------------
  // Send message
  // --------------------------------------------------

  async function sendMessage() {
    if (isSending) return;

    const userMessage = userInput.value.trim();

    if (!userMessage && !pendingAttachmentContext) return;

    const messageText = userMessage ||
      "Please read the attached file.";

    const attachmentForRequest = pendingAttachmentContext;

    const displayedMessage = attachmentForRequest
      ? messageText + "\n\n[Attached: " + pendingAttachmentName + "]"
      : messageText;

    userInput.value = "";

    chatHistory.push({
      role: "user",
      content: displayedMessage
    });

    addMessageToChat("user", displayedMessage);

    const assistantElement = addMessageToChat(
      "assistant",
      ""
    );

    setBusy(true);

    try {
      const payload = {
        messages: chatHistory,
        profile,
        attachmentContext: attachmentForRequest
      };

      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const answer = await readStreamingResponse(
        response,
        assistantElement
      );

      chatHistory.push({
        role: "assistant",
        content: answer
      });

      pendingAttachmentContext = "";
      pendingAttachmentName = "";

      if (attachmentStatus) {
        attachmentStatus.textContent = "";
      }

      await saveConversation();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unknown error.";

      assistantElement.textContent =
        "Error: " + message;

      chatHistory.push({
        role: "assistant",
        content: "Error: " + message
      });

      await saveConversation();

      console.error("AryAI error:", error);
    } finally {
      setBusy(false);
      userInput.focus();
    }
  }

  // --------------------------------------------------
  // Event listeners
  // --------------------------------------------------

  sendButton.addEventListener("click", sendMessage);

  userInput.addEventListener("keydown", event => {
    if (
      event.key === "Enter" &&
      !event.shiftKey
    ) {
      event.preventDefault();
      sendMessage();
    }
  });

  // --------------------------------------------------
  // Initialization
  // --------------------------------------------------

  async function initialize() {
    addControls();

    try {
      db = await openDatabase();

      await loadProfile();
      await loadConversations();

      if (conversations.length > 0) {
        await selectConversation(conversations[0].id);
      } else {
        await newConversation();
      }
    } catch (error) {
      console.error("AryAI database error:", error);

      currentChatId = createId();
      chatHistory = [];

      renderChat();

      if (attachmentStatus) {
        attachmentStatus.textContent =
          "Warning: Chat history storage is unavailable.";
      }
    }

    console.log("AryAI initialized.");
  }

  initialize();
})();
