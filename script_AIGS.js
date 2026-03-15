
function loadProfile(){
  // Placeholder for profile loading logic (called from onload). No-op prevents JS errors when undefined.
}

function setupChat(){

  const input = document.getElementById("msg");
  const button = document.getElementById("sendBtn");
  const chatbox = document.getElementById("chatbox");

  button.addEventListener("click", sendMessage);

  // Allow sending the message by pressing Enter
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      sendMessage();
    }
  });

  async function sendMessage(){
    let message = input.value;

    if (message.trim() === "") return;

    // Display user message (use DOM methods to avoid breaking references between messages)
    const userRow = document.createElement("div");
    userRow.className = "chat-row";
    userRow.innerHTML = `<b>You:</b> ${message}`;
    chatbox.appendChild(userRow);
    chatbox.scrollTop = chatbox.scrollHeight;

    // Add an AI typing placeholder and animate dots
    const typingRow = document.createElement("div");
    typingRow.className = "chat-row chat-typing";
    typingRow.innerHTML = `<b>AI:</b> <span class="typing-dots">...</span>`;
    chatbox.appendChild(typingRow);
    chatbox.scrollTop = chatbox.scrollHeight;

    let dotCount = 0;
    const typingInterval = setInterval(() => {
      dotCount = (dotCount % 3) + 1;
      const dots = ".".repeat(dotCount);
      const span = typingRow.querySelector(".typing-dots");
      if (span) span.textContent = dots;
      chatbox.scrollTop = chatbox.scrollHeight;
    }, 400);

    // Reset input and disable button while awaiting response
    input.value = "";
    button.disabled = true;
    button.textContent = "Sending...";

    try {
      const response = await fetch("http://127.0.0.1:8000/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ message })
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(`Server responded with ${response.status} ${response.statusText}: ${text}`);
      }

      const data = await response.json();

      // Replace typing placeholder with final response
      clearInterval(typingInterval);
      typingRow.innerHTML = `<b>AI:</b> ${data.reply}`;
      chatbox.scrollTop = chatbox.scrollHeight;
    } catch (err) {
      clearInterval(typingInterval);

      // Show the error message in the chat UI (with a safe fallback)
      const message = err?.message ? err.message : "Sorry, there was an error sending your message.";
      typingRow.innerHTML = `<b>AI:</b> ${message}`;
      chatbox.scrollTop = chatbox.scrollHeight;

      console.error(err);
    } finally {
      button.disabled = false;
      button.textContent = "Send";
    }
  }
}
