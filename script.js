const WEBHOOK_URL = "https://yash018.app.n8n.cloud/webhook/9e58bcdb-2f9c-4430-87c3-a9d413165a5f/chat";

const sessionId = "health-user-" + Date.now();
let isSending = false;

function addMessage(message, type) {
  const messages = document.getElementById("messages");
  const div = document.createElement("div");

  div.className = "message " + type;
  div.textContent = message;

  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;

  return div;
}

function clearChat() {
  if (isSending) return;

  const messages = document.getElementById("messages");

  messages.innerHTML = "";

  addMessage(
    "Hello! I am your health awareness assistant. Ask me anything about healthy living.",
    "bot"
  );
}

async function sendMessage() {
  if (isSending) return;

  const input = document.getElementById("userInput");
  const sendBtn = document.getElementById("sendBtn");

  const question = input.value.trim();

  if (!question) return;

  if (WEBHOOK_URL === "PASTE_YOUR_N8N_CHAT_URL_HERE") {
    addMessage("Please add your n8n Chat URL in the JavaScript code.", "bot");
    return;
  }

  addMessage(question, "user");
  input.value = "";

  isSending = true;
  sendBtn.disabled = true;

  const typing = addMessage("AI is typing...", "typing");

  try {
    const response = await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        action: "sendMessage",
        sessionId: sessionId,
        chatInput: question
      })
    });

    if (!response.ok) {
      throw new Error("HTTP error: " + response.status);
    }

    const data = await response.json();

    typing.remove();

    const answer =
      data.output ||
      data.text ||
      data.response ||
      "No answer received from AI Agent.";

    addMessage(answer, "bot");

  } catch (error) {
    typing.remove();

    addMessage(
      "Connection failed. Please check your n8n workflow and internet connection.",
      "bot"
    );

    console.error(error);

  } finally {
    isSending = false;
    sendBtn.disabled = false;
    input.focus();
  }
}

function ask(question) {
  if (isSending) return;

  document.getElementById("userInput").value = question;
  sendMessage();
}

document.getElementById("userInput")
  .addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
      sendMessage();
    }
  });
