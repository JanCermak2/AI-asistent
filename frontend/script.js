const form = document.getElementById("chat-form");
const input = document.getElementById("message-input");
const chatLog = document.getElementById("chat-log");
const chatInner = document.getElementById("chat-inner");
const resetButton = document.getElementById("reset-chat");
const newChatButton = document.getElementById("new-chat");
const conversationsContainer = document.getElementById("conversations");
const modeButtons = document.querySelectorAll(".mode-button");
const suggestionsContainer = document.getElementById("prompt-suggestions");

const STORAGE_KEY = "ai-assistent-conversations-v1";

// návrhy promptů pro jednotlivé režimy
const SUGGESTIONS = {
    assistant: [
        "Vysvětli mi, jak mi můžeš pomoct s Pythonem.",
        "Pomoz mi rozplánovat studium programování na 3 měsíce.",
        "Jak se mám učit efektivněji z dokumentace a tutoriálů?",
    ],
    programmer: [
        "Napiš mi ukázkový FastAPI endpoint pro CRUD operace.",
        "Vysvětli mi krok za krokem, jak funguje async/await v Pythonu.",
        "Pomoz mi zoptimalizovat tento kus kódu v Pythonu.",
    ],
    teacher: [
        "Vysvětli mi, co je proměnná v Pythonu jako úplnému začátečníkovi.",
        "Nauč mě, jak funguje for cyklus v Pythonu, krok za krokem.",
        "Dej mi cvičení na podmínky (if/else) v Pythonu.",
    ],
};

// stav aplikace
let conversations = [];
let currentConversationId = null;
let currentMode = "assistant";
let isWaitingForReply = false;
let loadingElement = null;

// ---------- Pomocné funkce pro localStorage ----------

function loadConversations() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        return JSON.parse(raw);
    } catch (e) {
        console.error("Chyba při čtení konverzací z localStorage:", e);
        return [];
    }
}

function saveConversations() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
    } catch (e) {
        console.error("Chyba při ukládání konverzací:", e);
    }
}

function getCurrentConversation() {
    return conversations.find((c) => c.id === currentConversationId) || null;
}

// ---------- Vykreslování UI ----------

function clearChat() {
    chatInner.innerHTML = "";
}

function addMessageToUI(text, sender) {
    const msg = document.createElement("div");
    msg.classList.add("message", sender);

    if (sender === "bot") {
        try {
            msg.innerHTML = marked.parse(text);
        } catch (e) {
            console.error("Markdown parsing error:", e);
            msg.textContent = text;
        }
    } else {
        msg.textContent = text;
    }

    chatInner.appendChild(msg);
    chatLog.scrollTop = chatLog.scrollHeight;
}

function showLoading() {
    if (loadingElement) return;
    loadingElement = document.createElement("div");
    loadingElement.classList.add("message", "bot", "loading");
    loadingElement.textContent = "AI přemýšlí…";
    chatInner.appendChild(loadingElement);
    chatLog.scrollTop = chatLog.scrollHeight;
}

function hideLoading() {
    if (loadingElement && loadingElement.parentNode) {
        loadingElement.parentNode.removeChild(loadingElement);
    }
    loadingElement = null;
}

function renderConversation(conv) {
    clearChat();
    if (!conv) return;
    conv.messages.forEach((m) => {
        addMessageToUI(m.text, m.sender);
    });
}

function renderConversationList() {
    conversationsContainer.innerHTML = "";
    conversations.forEach((conv) => {
        const item = document.createElement("div");
        item.classList.add("conversation-item");
        if (conv.id === currentConversationId) {
            item.classList.add("active");
        }

        const titleSpan = document.createElement("span");
        titleSpan.classList.add("conversation-title");
        titleSpan.textContent = conv.title || "Nový chat";

        const actions = document.createElement("div");
        actions.classList.add("conversation-actions");

        const renameBtn = document.createElement("button");
        renameBtn.type = "button";
        renameBtn.classList.add("icon-button");
        renameBtn.textContent = "✏️";
        renameBtn.title = "Přejmenovat";
        renameBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            const newTitle = prompt(
                "Zadej nový název konverzace:",
                conv.title || "Nový chat"
            );
            if (newTitle && newTitle.trim()) {
                conv.title = newTitle.trim();
                saveConversations();
                renderConversationList();
            }
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.classList.add("icon-button");
        deleteBtn.textContent = "🗑️";
        deleteBtn.title = "Smazat";
        deleteBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            const confirmed = confirm("Opravdu chceš tuto konverzaci smazat?");
            if (!confirmed) return;

            conversations = conversations.filter((c) => c.id !== conv.id);

            if (currentConversationId === conv.id) {
                if (conversations.length > 0) {
                    currentConversationId = conversations[0].id;
                    currentMode = conversations[0].mode || "assistant";
                } else {
                    currentConversationId = null;
                }
            }

            saveConversations();
            renderConversationList();
            const currConv = getCurrentConversation();
            renderConversation(currConv);
            updateModeButtons();
        });

        actions.appendChild(renameBtn);
        actions.appendChild(deleteBtn);

        item.addEventListener("click", () => {
            currentConversationId = conv.id;
            currentMode = conv.mode || "assistant";
            updateModeButtons();
            renderConversationList();
            renderConversation(conv);
        });

        item.appendChild(titleSpan);
        item.appendChild(actions);
        conversationsContainer.appendChild(item);
    });
}

// ---------- Režimy & suggestions ----------

function renderPromptSuggestions() {
    if (!suggestionsContainer) return;
    suggestionsContainer.innerHTML = "";

    const list = SUGGESTIONS[currentMode] || [];
    list.forEach((text) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.classList.add("suggestion-chip");
        btn.textContent = text;
        btn.addEventListener("click", () => {
            input.value = text;
            input.focus();
            // kurzor na konec
            const len = input.value.length;
            input.setSelectionRange(len, len);
        });
        suggestionsContainer.appendChild(btn);
    });
}

function updateModeButtons() {
    modeButtons.forEach((btn) => {
        const mode = btn.dataset.mode;
        if (mode === currentMode) {
            btn.classList.add("active");
        } else {
            btn.classList.remove("active");
        }
    });
    renderPromptSuggestions();
}

modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
        const mode = btn.dataset.mode;
        currentMode = mode;
        const conv = getCurrentConversation();
        if (conv) {
            conv.mode = currentMode;
            saveConversations();
        }
        updateModeButtons();
    });
});

// ---------- Konverzace ----------

function createNewConversation() {
    const id = Date.now().toString();
    const conv = {
        id,
        title: "Nový chat",
        mode: currentMode,
        messages: [],
    };
    conversations.unshift(conv);
    currentConversationId = id;
    saveConversations();
    renderConversationList();
    renderConversation(conv);
}

newChatButton.addEventListener("click", () => {
    createNewConversation();
});

// Reset – smaže zprávy v aktuální konverzaci
resetButton.addEventListener("click", () => {
    const conv = getCurrentConversation();
    if (conv) {
        conv.messages = [];
        saveConversations();
    }
    clearChat();
    input.focus();
});

// Enter = odeslat, Shift+Enter = nový řádek,
// šipka nahoru = poslední user zpráva v aktuální konverzaci
input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        form.requestSubmit();
        return;
    }

    if (
        event.key === "ArrowUp" &&
        !event.shiftKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !input.value
    ) {
        const conv = getCurrentConversation();
        if (!conv) return;
        const lastUserMsg = [...conv.messages]
            .reverse()
            .find((m) => m.sender === "user");
        if (lastUserMsg) {
            event.preventDefault();
            input.value = lastUserMsg.text;
            const len = input.value.length;
            setTimeout(() => {
                input.setSelectionRange(len, len);
            }, 0);
        }
    }
});

// ---------- Odesílání zprávy ----------

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const text = input.value.trim();
    if (!text) {
        return;
    }

    if (isWaitingForReply) {
        return;
    }

    if (!currentConversationId) {
        createNewConversation();
    }

    const conv = getCurrentConversation();
    if (!conv) {
        return;
    }

    if (conv.title === "Nový chat") {
        conv.title = text.length > 40 ? text.slice(0, 40) + "…" : text;
    }

    addMessageToUI(text, "user");
    conv.messages.push({
        sender: "user",
        text,
        timestamp: new Date().toISOString(),
    });
    saveConversations();
    renderConversationList();

    input.value = "";
    input.focus();

    isWaitingForReply = true;
    form.querySelector('button[type="submit"]').disabled = true;
    showLoading();

    try {
        const response = await fetch("http://127.0.0.1:8000/api/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                message: text,
                mode: currentMode,
            }),
        });

        if (!response.ok) {
            throw new Error("Server vrátil chybu: " + response.status);
        }

        const data = await response.json();

        hideLoading();
        isWaitingForReply = false;
        form.querySelector('button[type="submit"]').disabled = false;

        const reply = data.reply ?? "AI nevrátila žádný text.";
        addMessageToUI(reply, "bot");
        conv.messages.push({
            sender: "bot",
            text: reply,
            timestamp: new Date().toISOString(),
        });
        saveConversations();
    } catch (error) {
        console.error(error);
        hideLoading();
        isWaitingForReply = false;
        form.querySelector('button[type="submit"]').disabled = false;
        addMessageToUI("Nastala chyba při komunikaci se serverem.", "bot");
    }
});

// ---------- Inicializace po načtení stránky ----------

function init() {
    conversations = loadConversations();
    if (conversations.length > 0) {
        currentConversationId = conversations[0].id;
        currentMode = conversations[0].mode || "assistant";
        updateModeButtons();
        renderConversationList();
        renderConversation(conversations[0]);
    } else {
        renderConversationList();
        updateModeButtons();
    }
}

init();
