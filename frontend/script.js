let conversationHistory = [];

const messageInput = document.getElementById("message");
const sendButton = document.getElementById("send-btn");
const chatBox = document.getElementById("chat-box");

function addAIMessage(message) {
  const aiMessage = document.createElement("p");
  aiMessage.textContent = message;
  aiMessage.classList.add("ai-message");
  chatBox.appendChild(aiMessage);
}

//press enter key to send message
messageInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    sendButton.click();
  }
});

sendButton.addEventListener("click", async function () {
  const message = messageInput.value;

  if (message.trim() === "") {
    return;
  }

  conversationHistory.push({
    role: "user",
    content: message,
  });

  //User message creation
  const userMessage = document.createElement("p");
  userMessage.textContent = message;
  userMessage.classList.add("user-message");
  chatBox.appendChild(userMessage);

  //Emptying the input box
  messageInput.value = "";

  try {
    // Loading message
    const loadingMessage = document.createElement("p");
    loadingMessage.textContent = "AI is thinking...";
    loadingMessage.classList.add("ai-message");
    chatBox.appendChild(loadingMessage);

    // Send request to FastAPI
    const response = await fetch("https://ai-chatbot-ifuw.onrender.com/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: message,
        history: conversationHistory.slice(-20),
      }),
    });

    // Server error check
    if (!response.ok) {
      throw new Error("Server error");
    }

    // Remove loading message
    loadingMessage.remove();

    // Create AI message
    const aiMessage = document.createElement("p");
    aiMessage.classList.add("ai-message");
    chatBox.appendChild(aiMessage);

    // Read streaming response
    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    let fullResponse = "";

    while (true) {
      const { value, done } = await reader.read();

      if (done) {
        break;
      }

      const chunk = decoder.decode(value, {
        stream: true,
      });

      fullResponse += chunk;

      aiMessage.innerHTML = marked.parse(fullResponse);
    }

    // Save AI response
    conversationHistory.push({
      role: "assistant",
      content: fullResponse,
    });
  } catch (error) {
    // Error message
    addAIMessage("Something went wrong. Please try again.");
    console.error(error);
  }
});
