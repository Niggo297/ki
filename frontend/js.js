const sendBtn = document.getElementById("send-btn");
const userInput = document.getElementById("user-input");
const chatBox = document.getElementById("chat-box");

function appendMessage(sender, text, id = null) {
  const msgDiv = document.createElement("div");
  msgDiv.classList.add("chat-message");
  msgDiv.classList.add(sender === "user" ? "user-msg" : "bot-msg");
  msgDiv.innerText = text;

  if (id) msgDiv.id = id; // für Loader
  chatBox.appendChild(msgDiv);
  chatBox.scrollTop = chatBox.scrollHeight;
}

// Loader mit animierten Punkten
function startLoader(id) {
  const elem = document.getElementById(id);
  if (!elem) return;
  let dots = 0;
  const interval = setInterval(() => {
    dots = (dots + 1) % 4; // 0,1,2,3 Punkte -> dots = (0 + 1) % 4 = 1 -> dots = (1 + 1) % 4 = 2 ...
    elem.innerText = "KI denkt" + ".".repeat(dots);
  }, 500);
  return interval;
}

function stopLoader(interval) {
  clearInterval(interval);
}

async function sendMessage() {
  const question = userInput.value.trim();
  if (!question) return;

  appendMessage("user", question);
  userInput.value = "";

  // Loader einfügen
  const loaderId = "loader-" + Date.now();
  appendMessage("bot", "KI denkt...", loaderId);
  const loaderInterval = startLoader(loaderId);

  try {
    const response = await fetch("http://localhost:5000/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    });
    const data = await response.json();

    // Loader stoppen und Antwort ersetzen
    stopLoader(loaderInterval);
    document.getElementById(loaderId).innerText = data.answer;
  } catch (error) {
    stopLoader(loaderInterval);
    document.getElementById(loaderId).innerText =
      "Fehler: Die KI konnte nicht antworten.";
    console.error(error);
  }
}

// Button klicken
sendBtn.addEventListener("click", sendMessage);

// Enter drücken (Shift+Enter für neue Zeile)
userInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});
