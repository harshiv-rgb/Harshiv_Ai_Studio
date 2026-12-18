const pages = {
    chat: "chatPage",
    images: "imagesPage",
    videos: "videosPage"
};

let conversations = [];

function openPage(page) {
    document.querySelectorAll(".page").forEach(p => {
        p.classList.remove("active");
    });

    document.querySelectorAll(".menu-item").forEach(b => {
        b.classList.remove("active");
    });

    const pageId = pages[page] || page + "Page";
    document.getElementById(pageId).classList.add("active");

    const button = document.querySelector(`[data-page="${page}"]`);
    if (button) button.classList.add("active");

    const titles = {
        chat: "AI Chat",
        images: "Image Studio",
        videos: "Video Studio",
        premium: "Get Premium",
        account: "My Account"
    };

    document.getElementById("pageTitle").textContent =
        titles[page] || "Harshiv AI Studio";

    document.getElementById("sidebar").classList.remove("open");
}

document.querySelectorAll(".menu-item").forEach(button => {
    button.addEventListener("click", () => {
        openPage(button.dataset.page);
    });
});

function toggleSidebar() {
    document.getElementById("sidebar").classList.toggle("open");
}

function showPremium() {
    openPage("premium");
}

function showAccount() {
    openPage("account");
}

function newChat() {
    document.getElementById("messages").innerHTML = "";
    document.getElementById("welcome").style.display = "block";
    document.getElementById("messageInput").value = "";
    openPage("chat");
}

function suggest(text) {
    document.getElementById("messageInput").value = text;
    sendMessage();
}

function handleEnter(event) {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
}

function sendMessage() {
    const input = document.getElementById("messageInput");
    const text = input.value.trim();

    if (!text) return;

    document.getElementById("welcome").style.display = "none";

    const messages = document.getElementById("messages");

    const userMessage = document.createElement("div");
    userMessage.className = "message user";
    userMessage.textContent = text;
    messages.appendChild(userMessage);

    const reply = document.createElement("div");
    reply.className = "message assistant";
    reply.textContent =
        "AI Chat is not connected yet. We'll connect the real AI model in the next development step.";

    messages.appendChild(reply);

    input.value = "";

    document.getElementById("chatContent").scrollTop =
        document.getElementById("chatContent").scrollHeight;
}

function generateImage() {
    const prompt = document.getElementById("imagePrompt").value.trim();

    if (!prompt) {
        alert("Please describe the image you want.");
        return;
    }

    document.getElementById("imageResult").textContent =
        "Image generation API will be connected in a later step.";
}

function generateVideo() {
    const prompt = document.getElementById("videoPrompt").value.trim();

    if (!prompt) {
        alert("Please describe your video.");
        return;
    }

    document.getElementById("videoResult").textContent =
        "Video generation API will be connected in a later step.";
}

function redeemCode() {
    document.getElementById("codeMessage").textContent =
        "Premium code verification will be connected securely in a later step.";
}
