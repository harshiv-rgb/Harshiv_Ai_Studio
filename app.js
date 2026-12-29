// ======================================
// HARSHIV AI STUDIO
// AUTHENTICATION AND FRONTEND
// ======================================

let currentUser = null;
let conversations = [];

const pages = {
    chat: "chatPage",
    images: "imagesPage",
    videos: "videosPage",
    admin: "adminPage",
    premium: "premiumPage",
    account: "accountPage"
};

// ======================================
// AUTHENTICATION
// ======================================

function showSignup() {
    document.getElementById("loginForm").style.display = "none";
    document.getElementById("signupForm").style.display = "block";
    document.getElementById("authSubtitle").textContent =
        "Create your account";
    document.getElementById("authMessage").textContent = "";
}

function showLogin() {
    document.getElementById("signupForm").style.display = "none";
    document.getElementById("loginForm").style.display = "block";
    document.getElementById("authSubtitle").textContent =
        "Sign in to continue";
    document.getElementById("authMessage").textContent = "";
}

async function signupUser() {
    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim();
    const password = document.getElementById("signupPassword").value;

    const message = document.getElementById("authMessage");

    if (!name || !email || !password) {
        message.textContent = "Please fill in all fields.";
        return;
    }

    if (password.length < 6) {
        message.textContent =
            "Password must contain at least 6 characters.";
        return;
    }

    try {
        message.textContent = "Creating your account...";

        const result = await auth.createUserWithEmailAndPassword(
            email,
            password
        );

        await result.user.updateProfile({
            displayName: name
        });

        message.textContent = "Account created successfully!";

    } catch (error) {
        message.textContent = error.message;
    }
}

async function loginUser() {
    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    const message = document.getElementById("authMessage");

    if (!email || !password) {
        message.textContent = "Enter your email and password.";
        return;
    }

    try {
        message.textContent = "Signing in...";

        await auth.signInWithEmailAndPassword(email, password);

    } catch (error) {
        message.textContent = error.message;
    }
}

async function resetPassword() {
    const email = document.getElementById("loginEmail").value.trim();

    const message = document.getElementById("authMessage");

    if (!email) {
        message.textContent =
            "Enter your email address first.";
        return;
    }

    try {
        await auth.sendPasswordResetEmail(email);

        message.textContent =
            "Password reset email sent. Check your inbox.";

    } catch (error) {
        message.textContent = error.message;
    }
}

async function logoutUser() {
    try {
        await auth.signOut();
    } catch (error) {
        alert(error.message);
    }
}

// ======================================
// LOGIN STATE
// ======================================

auth.onAuthStateChanged(user => {

    currentUser = user;

    const authScreen = document.getElementById("authScreen");

    if (user) {

        authScreen.style.display = "none";

        document.getElementById("planBadge").textContent =
            "FREE PLAN";

        document.getElementById("accountStatus").textContent =
            "Signed in as: " + user.email +
            "\nMembership: Free";

        document.getElementById("sidebar").classList.remove("open");

        addLogoutButton();
        checkAdminAccess();

    } else {
        isAdmin = false;
        const adminButton = document.getElementById("adminMenuItem");
        if (adminButton) adminButton.style.display = "none";

        authScreen.style.display = "flex";

        document.getElementById("planBadge").textContent =
            "FREE PLAN";

        document.getElementById("accountStatus").textContent =
            "You are currently using the Free Plan.";

    }
});

// ======================================
// LOGOUT BUTTON
// ======================================

function addLogoutButton() {

    const accountCard = document.querySelector(
        "#accountPage .generator-card"
    );

    if (!accountCard) return;

    if (document.getElementById("logoutButton")) return;

    const button = document.createElement("button");

    button.id = "logoutButton";
    button.className = "generate-button";
    button.textContent = "Sign Out";
    button.onclick = logoutUser;

    accountCard.appendChild(button);
}

// ======================================
// NAVIGATION
// ======================================

function openPage(page) {

    if (page === "admin" && !isAdmin) {
        alert("Administrator access required.");
        return;
    }

    document.querySelectorAll(".page").forEach(p => {
        p.classList.remove("active");
    });

    document.querySelectorAll(".menu-item").forEach(b => {
        b.classList.remove("active");
    });

    const pageId = pages[page];

    if (!pageId) return;

    document.getElementById(pageId).classList.add("active");

    const button = document.querySelector(
        `[data-page="${page}"]`
    );

    if (button) button.classList.add("active");

    const titles = {
        chat: "AI Chat",
        images: "Image Studio",
        videos: "Video Studio",
        admin: "Admin Panel",
        premium: "Get Premium",
        account: "My Account"
    };

    document.getElementById("pageTitle").textContent =
        titles[page];

    document.getElementById("sidebar").classList.remove("open");

    if (page === "admin") {
        loadAdminStats();
    }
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

// ======================================
// NEW CHAT
// ======================================

function newChat() {

    document.getElementById("messages").innerHTML = "";

    document.getElementById("welcome").style.display = "block";

    document.getElementById("messageInput").value = "";

    openPage("chat");

}

// ======================================
// CHAT INPUT
// ======================================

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

async function sendMessage() {

    if (!currentUser) {
        alert("Please log in first.");
        return;
    }

    const input = document.getElementById("messageInput");
    const text = input.value.trim();

    if (!text) return;

    const messages = document.getElementById("messages");

    document.getElementById("welcome").style.display = "none";

    const userMessage = document.createElement("div");
    userMessage.className = "message user";
    userMessage.textContent = text;
    messages.appendChild(userMessage);

    const reply = document.createElement("div");
    reply.className = "message assistant";
    reply.textContent = "Checking your account...";
    messages.appendChild(reply);

    input.value = "";

    document.getElementById("chatContent").scrollTop =
        document.getElementById("chatContent").scrollHeight;

    try {

        const token = await currentUser.getIdToken();

        const response = await fetch(
            "https://harshiv-ai-backend.harshivnadya.workers.dev/api/me",
            {
                method: "GET",
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Authentication failed.");
        }

        reply.textContent =
            "Firebase authentication verified successfully! Your account is connected to Harshiv AI Studio.";

    } catch (error) {

        console.error(error);

        reply.textContent =
            "Connection error: " + error.message;

    }

    document.getElementById("chatContent").scrollTop =
        document.getElementById("chatContent").scrollHeight;

}

// ======================================
// IMAGE GENERATION PLACEHOLDER
// ======================================

async function generateImage() {
    const prompt = document.getElementById("imagePrompt").value.trim();
    const style = document.getElementById("imageStyle").value;
    const resultArea = document.getElementById("imageResult");

    if (!currentUser) {
        alert("Please log in first.");
        return;
    }

    if (!prompt) {
        alert("Please describe your image.");
        return;
    }

    const button = document.querySelector(
        '#imagesPage .generate-button'
    );

    button.disabled = true;
    button.textContent = "Generating Image...";

    resultArea.textContent = "Creating your image. Please wait...";

    try {
        const token = await currentUser.getIdToken();

        const response = await fetch(
            "https://harshiv-ai-backend.harshivnadya.workers.dev/api/image/generate",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + token
                },
                body: JSON.stringify({
                    prompt: prompt + ". Artistic style: " + style
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Image generation failed.");
        }

        resultArea.replaceChildren();

        const image = document.createElement("img");

        image.src = data.image;
        image.alt = "AI generated image";

        image.style.maxWidth = "100%";
        image.style.borderRadius = "12px";

        resultArea.appendChild(image);

        const remaining = document.createElement("p");

        remaining.textContent =
            "Images remaining today: " + data.remaining;

        remaining.style.marginTop = "15px";

        resultArea.appendChild(remaining);

        const download = document.createElement("a");

        download.href = data.image;
        download.download = "harshiv-ai-image.jpg";
        download.textContent = "Download Image";

        download.style.display = "inline-block";
        download.style.marginTop = "15px";
        download.style.color = "white";

        resultArea.appendChild(download);

    } catch (error) {
        resultArea.textContent = error.message;
        console.error("Image generation error:", error);

    } finally {
        button.disabled = false;
        button.textContent = "✦ Generate Image";
    }
}

// ======================================
// VIDEO GENERATION PLACEHOLDER
// ======================================

function generateVideo() {

    const prompt = document.getElementById("videoPrompt").value.trim();

    if (!currentUser) return;

    if (!prompt) {
        alert("Please describe your video.");
        return;
    }

    document.getElementById("videoResult").textContent =
        "Video generation service is being connected.";

}

// ======================================
// PREMIUM CODE PLACEHOLDER
// ======================================

function redeemCode() {

    if (!currentUser) return;

    document.getElementById("codeMessage").textContent =
        "Secure Premium code verification will be connected through our backend.";

}


// ======================================
// ADMIN PANEL
// The Worker verifies the admin UID.
// Never place ADMIN_UID in frontend code.
// ======================================

const API_BASE = "https://harshiv-ai-backend.harshivnadya.workers.dev";
let isAdmin = false;

async function checkAdminAccess() {
    const adminButton = document.getElementById("adminMenuItem");
    if (adminButton) adminButton.style.display = "none";
    isAdmin = false;

    if (!currentUser) return;

    try {
        const token = await currentUser.getIdToken();
        const response = await fetch(API_BASE + "/api/admin/check", {
            method: "GET",
            headers: { "Authorization": "Bearer " + token }
        });

        const result = await response.json();

        if (response.ok && result.isAdmin === true) {
            isAdmin = true;
            if (adminButton) adminButton.style.display = "block";
            const notice = document.getElementById("adminNotice");
            if (notice) notice.textContent = "Administrator verified.";
        }
    } catch (error) {
        console.error("Admin verification failed:", error);
    }
}

async function loadAdminStats() {
    const notice = document.getElementById("adminNotice");

    if (!currentUser || !isAdmin) {
        if (notice) notice.textContent = "Administrator access required.";
        return;
    }

    const refreshButton = document.getElementById("refreshAdminStats");
    if (refreshButton) {
        refreshButton.disabled = true;
        refreshButton.textContent = "Loading...";
    }
    if (notice) notice.textContent = "Loading dashboard statistics...";

    try {
        const token = await currentUser.getIdToken();
        const response = await fetch(API_BASE + "/api/admin/stats", {
            method: "GET",
            headers: { "Authorization": "Bearer " + token }
        });
        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.error || "Could not load statistics.");
        }

        document.getElementById("adminUsersWithUsage").textContent =
            Number(result.stats.usersWithImageUsage || 0).toLocaleString();
        document.getElementById("adminTotalImages").textContent =
            Number(result.stats.totalImages || 0).toLocaleString();
        document.getElementById("adminImagesToday").textContent =
            Number(result.stats.imagesToday || 0).toLocaleString();
        document.getElementById("adminActiveToday").textContent =
            Number(result.stats.activeImageUsersToday || 0).toLocaleString();
        document.getElementById("adminStatsDate").textContent =
            "Date: " + (result.date || "—") + " (India Standard Time)";
        if (notice) notice.textContent = "Dashboard statistics loaded successfully.";
    } catch (error) {
        console.error("Admin statistics error:", error);
        if (notice) notice.textContent = error.message;
    } finally {
        if (refreshButton) {
            refreshButton.disabled = false;
            refreshButton.textContent = "Refresh statistics";
        }
    }
}

