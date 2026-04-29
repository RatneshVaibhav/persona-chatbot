const personaButtons = document.querySelector("#personaButtons");
const activePersona = document.querySelector("#activePersona");
const personaAccent = document.querySelector("#personaAccent");
const suggestions = document.querySelector("#suggestions");
const messagesEl = document.querySelector("#messages");
const typing = document.querySelector("#typing");
const chatForm = document.querySelector("#chatForm");
const messageInput = document.querySelector("#messageInput");
const sendButton = document.querySelector("#sendButton");
const resetButton = document.querySelector("#resetButton");

let personas = {};
let activePersonaId = "anshuman";
let messages = [];
let isSending = false;

function addMessage(role, content) {
  messages.push({ role, content });
  renderMessages();
}

function renderMessages() {
  messagesEl.innerHTML = "";

  if (messages.length === 0) {
    const intro = document.createElement("div");
    intro.className = "message assistant";
    intro.textContent = `Hi, I am ready as ${personas[activePersonaId].name}. Pick a suggestion or ask your own question.`;
    messagesEl.appendChild(intro);
    return;
  }

  for (const message of messages) {
    const bubble = document.createElement("div");
    bubble.className = `message ${message.role}`;
    bubble.textContent = message.content;
    messagesEl.appendChild(bubble);
  }

  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function renderPersonas() {
  personaButtons.innerHTML = "";

  for (const persona of Object.values(personas)) {
    const button = document.createElement("button");
    button.className = `persona-button ${persona.id === activePersonaId ? "active" : ""}`;
    button.type = "button";
    button.innerHTML = `<strong>${persona.name}</strong><span>${persona.role}</span>`;
    button.addEventListener("click", () => switchPersona(persona.id));
    personaButtons.appendChild(button);
  }
}

function renderSuggestions() {
  suggestions.innerHTML = "";

  for (const suggestionText of personas[activePersonaId].suggestions) {
    const chip = document.createElement("button");
    chip.className = "suggestion";
    chip.type = "button";
    chip.textContent = suggestionText;
    chip.addEventListener("click", () => {
      messageInput.value = suggestionText;
      messageInput.focus();
    });
    suggestions.appendChild(chip);
  }
}

function switchPersona(personaId) {
  activePersonaId = personaId;
  messages = [];
  activePersona.textContent = personas[personaId].name;
  personaAccent.textContent = personas[personaId].accent;
  renderPersonas();
  renderSuggestions();
  renderMessages();
}

function setSending(value) {
  isSending = value;
  sendButton.disabled = value;
  messageInput.disabled = value;
  typing.classList.toggle("hidden", !value);
}

async function sendMessage(content) {
  addMessage("user", content);
  setSending(true);

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        personaId: activePersonaId,
        messages
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "The request failed.");
    }

    addMessage("assistant", data.reply);
  } catch (error) {
    addMessage("assistant", error.message || "Something went wrong. Please try again.");
  } finally {
    setSending(false);
    messageInput.focus();
  }
}

chatForm.addEventListener("submit", event => {
  event.preventDefault();

  if (isSending) return;

  const content = messageInput.value.trim();
  if (!content) return;

  messageInput.value = "";
  sendMessage(content);
});

messageInput.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    chatForm.requestSubmit();
  }
});

resetButton.addEventListener("click", () => {
  messages = [];
  renderMessages();
  messageInput.focus();
});

async function init() {
  const response = await fetch("/api/personas");
  const data = await response.json();
  personas = data.personas;
  switchPersona(activePersonaId);
}

init().catch(error => {
  activePersona.textContent = "Could not load personas";
  personaAccent.textContent = error.message;
});
