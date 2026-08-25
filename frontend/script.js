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
    const message= messageInput.value;
    conversationHistory.push({
        role: "user",
        content: message
    });
    if (message.trim()===""){
        return;
    }
    //User message creation
    const userMessage = document.createElement("p");
    userMessage.textContent = message;
    userMessage.classList.add("user-message");
    chatBox.appendChild(userMessage);
    //Emptying the input box
    messageInput.value="";
    
    try{
        // Loading message     
        const loadingMessage = document.createElement("p");
        loadingMessage.textContent = "AI is thinking...";
        loadingMessage.classList.add("ai-message");
        chatBox.appendChild(loadingMessage);
        
        // Send request to FastAPI
        const response = await fetch("https://ai-chatbot-ifuw.onrender.com/chat", {
            method : "POST",
            headers : {
                "Content-Type" : "application/json"
            },
            body: JSON.stringify({
                message: message,
                history: conversationHistory.slice(-20)
                //slice(-20):The API receives the last 20 conversation messages
            })
        });

        // Server error check
        if (!response.ok) {
            throw new Error("Server error");
        }

        //Making Response JSON
        const data = await response.json();

        //Remove loading message
        loadingMessage.remove();

        //Show AI response
        addAIMessage(data.reply);
        //send AI response to api
        conversationHistory.push({
            role: "assistant",
            content: data.reply
        });
    } catch (error) {
        // Error message
        addAIMessage("Something went wrong. Please try again.");
        console.error(error);
    }

});


