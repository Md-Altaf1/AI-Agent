const API_BASE = "http://localhost:8080/api";

const loginView = document.getElementById("loginView");
const actionView = document.getElementById("actionView");
const statusEl = document.getElementById("status");

function setStatus(msg, isError = false) {
    statusEl.textContent = msg;
    statusEl.style.color = isError ? "#f87171" : "#34d399";
}

async function init() {
    const { jwtToken } = await chrome.storage.local.get("jwtToken");
    if (jwtToken) {
        loginView.classList.add("hidden");
        actionView.classList.remove("hidden");
        setStatus("Connected to Job Agent backend.");
    }
}

document.getElementById("loginBtn").addEventListener("click", async () => {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (!email || !password) {
        setStatus("Enter both email and password.", true);
        return;
    }

    try {
        setStatus("Signing in...");
        const res = await fetch(`${API_BASE}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });

        if (!res.ok) {
            throw new Error(`Login failed (${res.status})`);
        }

        const data = await res.json();
        const token = data.accessToken || data.token;
        if (!token) {
            throw new Error("No token returned by backend.");
        }

        await chrome.storage.local.set({ jwtToken: token });
        loginView.classList.add("hidden");
        actionView.classList.remove("hidden");
        setStatus("Logged in! Open any job form and click Auto-Fill.");
    } catch (err) {
        setStatus(err.message, true);
    }
});

document.getElementById("fillBtn").addEventListener("click", async () => {
    try {
        const { jwtToken } = await chrome.storage.local.get("jwtToken");
        if (!jwtToken) {
            setStatus("Session expired. Please sign in again.", true);
            return;
        }

        setStatus("Fetching profile payload...");
        const res = await fetch(`${API_BASE}/profile/autofill-payload`, {
            headers: { Authorization: `Bearer ${jwtToken}` }
        });

        if (res.status === 401 || res.status === 403) {
            await chrome.storage.local.remove("jwtToken");
            actionView.classList.add("hidden");
            loginView.classList.remove("hidden");
            setStatus("Token expired. Please sign in again.", true);
            return;
        }

        if (!res.ok) {
            throw new Error(`Failed to fetch payload (${res.status})`);
        }

        const payload = await res.json();
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

        const results = await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            files: ["content.js"]
        });

        const response = await chrome.tabs.sendMessage(tab.id, {
            type: "AUTOFILL_FORM",
            payload
        });

        setStatus(`Filled ${response?.filledCount ?? 0} field(s). Review before submitting!`);
    } catch (err) {
        setStatus(err.message, true);
    }
});

document.getElementById("logoutBtn").addEventListener("click", async () => {
    await chrome.storage.local.remove("jwtToken");
    actionView.classList.add("hidden");
    loginView.classList.remove("hidden");
    setStatus("Signed out.");
});

init();