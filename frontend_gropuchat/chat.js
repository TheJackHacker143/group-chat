// ══════════════════════════════════════════════════
//  NEXCHAT — chat.js
//  All original functionality preserved + enhanced
// ══════════════════════════════════════════════════

// ─── ELEMENTS ────────────────────────────────────
const messageInput  = document.getElementById("msgInput");
const fileInput     = document.getElementById("image");
const sendButton    = document.getElementById("sendBtn");
const chatMessages  = document.getElementById("chatMessages");
const aiSuggestions = document.getElementById("aiSuggestions");
const smartReplies  = document.getElementById("smartReplies");
const avatarEl      = document.getElementById("avtar1");
const statusText    = document.getElementById("statusText");
const emptyState    = document.getElementById("emptyState");
const fileNameChip  = document.getElementById("fileNameChip");

let roomName = "";
const currentUserId = localStorage.getItem("id");

const socket = io("http://localhost:3000", {
  auth: { token: localStorage.getItem("token") }
});

// ─── TIME ─────────────────────────────────────────
function getTime() {
  const now = new Date();
  let hours = now.getHours();
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  return `${hours}:${minutes} ${ampm}`;
}

// ─── SCROLL ───────────────────────────────────────
function scrollBottom() {
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

// ─── FILE PREVIEW ─────────────────────────────────
function getFilePreview(url) {
  const ext = url.split("?")[0].split(".").pop().toLowerCase();
  if (["jpg", "jpeg", "png", "gif", "webp"].includes(ext)) {
    return `<img src="${url}" onclick="openImagePreview('${url}')"
              style="max-width:200px;border-radius:8px;cursor:pointer;margin-top:4px;">`;
  }
  return `<a href="${url}" target="_blank"
            style="color:var(--accent);text-decoration:none;font-size:13px;">📄 Open File</a>`;
}

// ─── IMAGE PREVIEW OVERLAY ────────────────────────
const overlay = document.getElementById("imagePreviewOverlay");

function openImagePreview(url) {
  document.getElementById("previewImg").src = url;
  const dl = document.getElementById("downloadImage");
  dl.href = url;
  dl.download = "chat-image";
  overlay.style.display = "flex";
}

overlay.addEventListener("click", (e) => {
  if (e.target === overlay) overlay.style.display = "none";
});

// ─── FILE NAME CHIP ───────────────────────────────
fileInput.addEventListener("change", () => {
  const name = fileInput.files[0]?.name || "";
  if (name) {
    fileNameChip.textContent = name.length > 12 ? name.slice(0, 12) + "…" : name;
    fileNameChip.style.display = "inline-block";
  } else {
    fileNameChip.style.display = "none";
  }
});

// ─── CONTEXT MENU (right-click nickname) ─────────
const ctxMenu = document.getElementById("ctxMenu");
let selectedEmail = "";

document.addEventListener("contextmenu", (e) => {
  if (e.target.tagName === "BUTTON" && e.target.dataset.email) {
    e.preventDefault();
    selectedEmail = e.target.dataset.email;
    ctxMenu.style.top    = e.pageY + "px";
    ctxMenu.style.left   = e.pageX + "px";
    ctxMenu.style.display = "block";
  }
});

document.addEventListener("click", () => {
  ctxMenu.style.display = "none";
});

document.getElementById("ctxSave").addEventListener("click", () => {
  const nickname = prompt("Enter nickname for " + selectedEmail);
  if (nickname && selectedEmail) {
    localStorage.setItem("nick_" + selectedEmail, nickname);
    const btn = document.querySelector(`[data-email='${selectedEmail}']`);
    if (btn) {
      btn.querySelector(".cl-label").textContent = nickname;
    }
  }
});

// ─── AI PREDICTIVE TYPING ─────────────────────────
let typingTimer;

messageInput.addEventListener("input", () => {
  clearTimeout(typingTimer);
  const text = messageInput.value.trim();
  if (text.length < 3) {
    aiSuggestions.innerHTML = "";
    return;
  }
  typingTimer = setTimeout(async () => {
    try {
      const res = await fetch("http://localhost:3000/ai/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text })
      });
      const data = await res.json();
      aiSuggestions.innerHTML = "";
      data.suggestions.forEach(s => {
        const btn = document.createElement("button");
        btn.textContent = s;
        btn.addEventListener("click", () => {
          const words = messageInput.value.split(" ");
          words.pop();
          messageInput.value = words.join(" ") + " " + s;
          aiSuggestions.innerHTML = "";
          messageInput.focus();
        });
        aiSuggestions.appendChild(btn);
      });
    } catch (err) {
      console.log("AI predict error", err);
    }
  }, 500);
});

// ─── SEND MESSAGE ─────────────────────────────────
async function sendMessage() {
  if (!roomName) {
    alert("Select a chat first");
    return;
  }

  let message;
  const time = getTime();

  try {
    if (fileInput.files.length > 0) {
      const formData = new FormData();
      formData.append("file", fileInput.files[0]);
      formData.append("roomName", roomName);
      formData.append("time", time);

      const res = await axios.post("http://localhost:3000/messages/fileupload", formData, {
        headers: { authorization: localStorage.getItem("token") }
      });
      const fileKey = res.data.fileKey;

      const urlRes = await axios.get(`http://localhost:3000/messages/file?key=${fileKey}`, {
        headers: { authorization: localStorage.getItem("token") }
      });
      message = urlRes.data.url;

    } else {
      message = messageInput.value.trim();
      if (!message) {
        alert("Enter a message");
        return;
      }
    }

    const idofuser = localStorage.getItem("idofuser");
    socket.emit("new-message", { data: { message, time, idofuser }, roomName });

    messageInput.value = "";
    fileInput.value = "";
    fileNameChip.style.display = "none";
    aiSuggestions.innerHTML = "";

  } catch (err) {
    console.log("send error", err);
  }
}

sendButton.addEventListener("click", sendMessage);

messageInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    sendMessage();
  }
});

// ─── RECEIVE MESSAGE ──────────────────────────────
socket.on("new-message", (res) => {
  emptyState.style.display = "none";

  const msg = document.createElement("div");
  const isAI = res.userid === "ai-bot";
  msg.classList.add("message",
    isAI ? "ai-msg" : (res.userid == currentUserId ? "sent" : "received")
  );

  const content = res.message.startsWith("http")
    ? getFilePreview(res.message)
    : `<div class="text">${res.message}</div>`;

  msg.innerHTML = `${content}<div class="time">${res.time}</div>`;
  chatMessages.appendChild(msg);
  scrollBottom();
});

// ─── OLD MESSAGES ─────────────────────────────────
socket.on("old-messages", (messages) => {
  chatMessages.innerHTML = "";

  if (messages.length === 0) {
    chatMessages.appendChild(emptyState);
    emptyState.style.display = "flex";
    return;
  }

  emptyState.style.display = "none";

  messages.forEach(msg => {
    const div = document.createElement("div");
    const isAI = msg.UserId === "ai-bot";
    div.classList.add("message",
      isAI ? "ai-msg" : (msg.UserId == currentUserId ? "sent" : "received")
    );

    const content = msg.message.startsWith("http")
      ? getFilePreview(msg.message)
      : `<div class="text">${msg.message}</div>`;

    div.innerHTML = `${content}<div class="time">${msg.time}</div>`;
    chatMessages.appendChild(div);
  });

  scrollBottom();
});

// ─── SEARCH USER ──────────────────────────────────
async function search(event) {
  try {
    const myEmail = localStorage.getItem("email");
    let email;

    if (event.id === "searchButton") {
      email = document.getElementById("searchEmail").value.trim();
      if (!email) { alert("Enter email"); return; }
    } else {
      email = event.dataset.email;
    }

    const res = await axios.post("http://localhost:3000/users/emailverify", { email });
    localStorage.setItem("idofuser", res.data.idofuser);

    if (!res.data.success) { alert("User does not exist"); return; }

    // Add to sidebar if not already there
    const listUsers = document.getElementById("listusers");
    if (!document.getElementById("user-" + email) && event.id === "searchButton") {
      const btn = document.createElement("button");
      const initial = res.data.name.charAt(0).toUpperCase();
      const savedNick = localStorage.getItem("nick_" + email) || res.data.name;

      btn.id = "user-" + email;
      btn.dataset.email = email;
      btn.dataset.initial = initial;
      btn.innerHTML = `<span class="cl-label">${savedNick}</span>`;
      btn.addEventListener("click", function () { search(this); });
      listUsers.appendChild(btn);
    }

    // Highlight active
    document.querySelectorAll(".chat-list button").forEach(b => b.classList.remove("active"));
    const activeBtn = document.getElementById("user-" + email);
    if (activeBtn) activeBtn.classList.add("active");

    // Update header
    document.getElementById("name").textContent = res.data.name;
    avatarEl.textContent = res.data.name.charAt(0).toUpperCase();
    statusText.textContent = "online";

    // Join room
    chatMessages.innerHTML = "";
    roomName = [myEmail, email].sort().join("-");
    socket.emit("join-room", roomName);

  } catch (err) {
    console.log("search error", err);
  }
}