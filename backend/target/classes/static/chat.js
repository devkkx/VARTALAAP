let selectedUser = localStorage.getItem("selectedUser") || null;

// ================= LOGIN =================
let username = localStorage.getItem("username");
if (username) username = username.trim();

if (!username) {
  window.location.href = "login.html";
}

// ================= COLOR =================
let userColor = localStorage.getItem("chatColor") || "";

// ================= SOCKET =================
let socket = new WebSocket(
  "wss://chartable-nonfuturistic-jeff.ngrok-free.dev/chat",
);

socket.onopen = () => {
  console.log("WebSocket connected");
  socket.send("JOIN:" + username);
};

socket.onerror = (e) => console.error("WebSocket error", e);
socket.onclose = () => console.warn("WebSocket closed");

// ================= RECEIVE =================
socket.onmessage = (e) => {
  // ✅ USERS LIST (CLICKABLE)
  if (e.data.startsWith("USERS:")) {
    let users = e.data.replace("USERS:", "").split(",");
    let usersDiv = document.getElementById("users");

    usersDiv.innerHTML = "<b>Online Users</b><br>";

    users.forEach((u) => {
      if (u === username) return;

      let el = document.createElement("div");
      el.innerText = u;
      el.classList.add("user-item");

      el.style.cursor = "pointer";
      el.style.padding = "5px";
      el.style.borderRadius = "6px";

      // 🔥 RESTORE HIGHLIGHT AFTER REFRESH
      if (u === selectedUser) {
        el.style.background = "#d1f0ff";
      }

      el.onclick = () => {
        selectedUser = u;

        // 🔥 SAVE USER (VERY IMPORTANT)
        localStorage.setItem("selectedUser", u);

        // highlight
        document.querySelectorAll(".user-item").forEach((x) => {
          x.style.background = "transparent";
        });

        el.style.background = "#d1f0ff";

        // 🔥 LOAD PERSONAL CHAT IMMEDIATELY
        loadMessages();
      };

      usersDiv.appendChild(el);
    });

    return;
  }

  // ✅ SYSTEM MESSAGE
  if (e.data.startsWith("SYSTEM|")) {
    let div = document.createElement("div");
    div.classList.add("message", "left");
    div.innerText = e.data.split("|")[1];

    document.getElementById("messages").appendChild(div);
    div.scrollIntoView();
    return;
  }

  // ✅ NORMAL MESSAGE
  let parts = e.data.split("|");

  // PERSONAL → 4 parts
  if (parts.length === 4) {
    let mode = parts[0];
    let sender = parts[1];
    let receiver = parts[2];
    let text = parts[3];

    // show only if relevant
    if (mode === "PERSONAL") {
      if (!(sender === username || receiver === username)) return;
    }

    if (sender === username) return;

    let div = document.createElement("div");
    div.classList.add("message", "left");
    div.setAttribute("data-mode", mode);

    div.innerText =
      sender + ": " + text + (mode === "PERSONAL" ? " (private)" : "");

    document.getElementById("messages").appendChild(div);
    div.scrollIntoView();
    return;
  }

  // GROUP / NORMAL → 3 parts
  if (parts.length === 3) {
    let mode = parts[0];
    let sender = parts[1];
    let text = parts[2];

    if (sender === username) return;

    let div = document.createElement("div");
    div.classList.add("message", "left");
    div.setAttribute("data-mode", mode);

    div.innerText = sender + ": " + text + " (" + mode + ")";

    if (mode === "AI") {
      div.style.background = "#ede7f6";
    }

    document.getElementById("messages").appendChild(div);
    div.scrollIntoView();
  }
};

// ================= SEND =================
function sendMessage() {
  if (socket.readyState !== WebSocket.OPEN) {
    alert("Not connected to server");
    return;
  }

  let input = document.getElementById("message");
  let msg = input.value.trim();
  let mode = document.getElementById("mode").value;
  let colorSelect = document.getElementById("color");
  let selectedColor = colorSelect ? colorSelect.value : "";

  if (!msg) return;

  // ✅ PERSONAL CHECK
  if (mode === "PERSONAL" && !selectedUser) {
    alert("Select a user for personal chat");
    return;
  }

  // save color
  if (selectedColor) {
    userColor = selectedColor;
    localStorage.setItem("chatColor", selectedColor);
  }

  let payload;

  if (mode === "PERSONAL") {
    payload = mode + "|" + username + "|" + selectedUser + "|" + msg;
  } else {
    payload = mode + "|" + username + "|" + msg;
  }

  socket.send(payload);

  // UI (RIGHT)
  let div = document.createElement("div");
  div.classList.add("message", "right");
  div.setAttribute("data-mode", mode);

  if (mode === "PERSONAL") {
    div.innerText = msg + " (to " + selectedUser + ")";
  } else {
    div.innerText = msg + " (" + mode + ")";
  }

  if (userColor) {
    div.style.background = userColor;
  }

  document.getElementById("messages").appendChild(div);

  input.value = "";
  div.scrollIntoView({ behavior: "smooth" });
}

// ================= FILTER =================
function filterMode() {
  loadMessages();
}

// ================= LOGOUT =================
function logout() {
  localStorage.removeItem("username");
  localStorage.removeItem("chatColor");
  window.location.href = "login.html";
}
async function loadMessages() {
  const currentUser = localStorage.getItem("username");
  const activeUser = selectedUser;
  const currentMode = document.getElementById("mode")?.value || "WORK";
  const currentFilter = document.getElementById("filter")?.value || "ALL";

  fetch("/messages")
    .then((res) => res.json())
    .then((data) => {
      let container = document.getElementById("messages");
      container.innerHTML = "";

      data.forEach((msg) => {
        // 🔥 STEP 1: FILTER (TOP DROPDOWN)
        if (currentFilter !== "ALL") {
          if (msg.mode !== currentFilter) return;
        }

        // 🔥 STEP 2: MODE LOGIC (BOTTOM DROPDOWN)

        // PERSONAL MODE
        if (currentMode === "PERSONAL") {
          if (!activeUser) {
            if (msg.mode !== "PERSONAL") return;
          } // no user selected

          if (
            !(
              (msg.sender === currentUser && msg.receiver === activeUser) ||
              (msg.sender === activeUser && msg.receiver === currentUser)
            )
          )
            return;
        } else {
          // hide personal messages in non-personal mode
          if (msg.mode === "PERSONAL") return;

          // match selected mode
          if (msg.mode !== currentMode) return;
        }

        // 🔥 CREATE MESSAGE UI
        let div = document.createElement("div");

        if (msg.sender === currentUser) {
          div.classList.add("message", "right");
        } else {
          div.classList.add("message", "left");
        }

        div.innerText = msg.sender + ": " + msg.content + " (" + msg.mode + ")";

        container.appendChild(div);
      });

      container.scrollTop = container.scrollHeight;
    });
}

// ================= ENTER SEND =================
document.getElementById("message").addEventListener("keydown", function (e) {
  if (e.key === "Enter") {
    e.preventDefault();
    sendMessage();
  }
});

const emojiBtn = document.getElementById("emojiBtn");
const emojiBox = document.getElementById("emojiBox");
const input = document.getElementById("message");

// 🔥 FULL LARGE EMOJI PACK (CLEAN + WORKING)
const emojis = [
  "😀",
  "😃",
  "😄",
  "😁",
  "😆",
  "😅",
  "😂",
  "🤣",
  "😊",
  "😇",
  "🙂",
  "🙃",
  "😉",
  "😍",
  "😘",
  "😗",
  "😙",
  "😚",
  "😋",
  "😛",
  "😝",
  "😜",
  "🤪",
  "🤨",
  "🧐",
  "🤓",
  "😎",
  "🥳",
  "😏",
  "😒",
  "😞",
  "😔",
  "😟",
  "😕",
  "🙁",
  "☹️",
  "😣",
  "😖",
  "😫",
  "😩",
  "🥺",
  "😢",
  "😭",
  "😤",
  "😠",
  "😡",
  "🤬",
  "🤯",
  "😳",
  "🥵",
  "🥶",
  "😱",
  "😨",
  "😰",
  "😥",
  "😓",
  "🤗",
  "🤔",
  "🤭",
  "🤫",
  "🤥",
  "😶",
  "😐",
  "😑",
  "😬",
  "🙄",
  "😴",
  "🤤",
  "😪",
  "😵",
  "🤐",
  "🥴",
  "🤢",
  "🤮",
  "🤧",
  "😷",
  "🤒",
  "🤕",
  "👍",
  "👎",
  "👊",
  "✊",
  "🤛",
  "🤜",
  "👏",
  "🙌",
  "👐",
  "🤝",
  "🙏",
  "💪",
  "👀",
  "👂",
  "👃",
  "🧠",
  "🫀",
  "❤️",
  "🧡",
  "💛",
  "💚",
  "💙",
  "💜",
  "🖤",
  "🤍",
  "🤎",
  "💔",
  "❣️",
  "💕",
  "💞",
  "💓",
  "💗",
  "💖",
  "💘",
  "💝",
  "🔥",
  "✨",
  "🌟",
  "💫",
  "⭐",
  "🎉",
  "🎊",
  "🎈",
  "🎁",
  "🎂",
  "🍕",
  "🍔",
  "🍟",
  "🍩",
  "🍺",
  "☕",
  "🍎",
  "🍓",
  "⚽",
  "🏀",
  "🏏",
  "🎮",
  "🚗",
  "✈️",
  "🌍",
  "🌈",
  "⛅",
  "☀️",
  "🌙",
];
// toggle
emojiBtn.onclick = () => {
  emojiBox.style.display =
    emojiBox.style.display === "block" ? "none" : "block";
};

// load emojis
emojis.forEach((e) => {
  let span = document.createElement("span");
  span.innerText = e;

  span.onclick = () => {
    input.value += e;
    input.focus();
  };

  emojiBox.appendChild(span);
});
document.addEventListener("click", (e) => {
  if (!emojiBox.contains(e.target) && e.target !== emojiBtn) {
    emojiBox.style.display = "none";
  }
});

const fileBtn = document.getElementById("fileBtn");
const fileInput = document.getElementById("fileInput");

fileBtn.onclick = () => {
  fileInput.click();
};

fileInput.onchange = async () => {
  const file = fileInput.files[0];

  if (!file) return;

  let mode = document.getElementById("mode").value;

  let formData = new FormData();

  formData.append("file", file);
  formData.append("sender", username);
  formData.append("receiver", selectedUser || "");
  formData.append("mode", document.getElementById("mode").value);

  try {
    let response = await fetch("/upload", {
      method: "POST",
      body: formData,
    });

    let text = await response.text();
    console.log(text);
    let data = JSON.parse(text);
    if (!data.success) {
      alert("File upload failed: " + data.message);
      return;
    }
    showFileMessage(data, true);
  } catch (err) {
    console.error(err);
    alert("File upload failed");
  }
};

document.getElementById("mode").addEventListener("change", loadMessages);

const filterEl = document.getElementById("filter");
if (filterEl) {
  filterEl.addEventListener("change", loadMessages);
}

const userEl = document.getElementById("targetUser");
if (userEl) {
  userEl.addEventListener("change", loadMessages);
}

document.getElementById("mode").addEventListener("change", function () {
  const m = this.value;
  const userEl = document.getElementById("targetUser");

  if (userEl) {
    userEl.style.display = m === "PERSONAL" ? "block" : "none";
  }

  loadMessages();
});

function showFileMessage(file, mine) {
  let div = document.createElement("div");

  div.classList.add("message");

  if (mine) {
    div.classList.add("right");
  } else {
    div.classList.add("left");
  }

  let html = "";

  // IMAGE PREVIEW
  if (file.fileType && file.fileType.startsWith("image")) {
    html += `
            <img src="${file.filePath}"
                 class="chat-image">
        `;
  }

  html += `
        <div class="file-box">
            <div>📄 ${file.fileName}</div>

            <a href="${file.filePath}"
               target="_blank"
               download>
               Download
            </a>
        </div>
    `;

  div.innerHTML = html;

  document.getElementById("messages").appendChild(div);

  div.scrollIntoView({ behavior: "smooth" });
}
function loadFiles() {
  fetch("/files")
    .then((res) => res.json())
    .then((files) => {
      files.forEach((file) => {
        // WORK MODE
        if (file.mode !== "PERSONAL") {
          showFileMessage(file, file.sender === username);
        }
      });
    });
}

async function loadAllChats() {
  let container = document.getElementById("messages");

  // CLEAR ONCE ONLY
  container.innerHTML = "";

  // LOAD TEXT MESSAGES
  await fetch("/messages")
    .then((res) => res.json())
    .then((data) => {
      data.forEach((msg) => {
        let div = document.createElement("div");

        if (msg.sender === username) {
          div.classList.add("message", "right");
        } else {
          div.classList.add("message", "left");
        }

        div.innerText = msg.sender + ": " + msg.content;

        container.appendChild(div);
      });
    });

  // LOAD FILES
  await fetch("/files")
    .then((res) => res.json())
    .then((files) => {
      files.forEach((file) => {
        let currentMode = document.getElementById("mode").value;

        // ================= PERSONAL =================
        if (file.mode === "PERSONAL") {
          if (!selectedUser) return;

          if (
            !(
              (file.sender === username && file.receiver === selectedUser) ||
              (file.sender === selectedUser && file.receiver === username)
            )
          ) {
            return;
          }
        }

        // ================= NORMAL MODES =================
        else {
          if (file.mode !== currentMode) {
            return;
          }
        }

        // SHOW FILE
        showFileMessage(file, file.sender === username);
      });
    });

  container.scrollTop = container.scrollHeight;
}

window.onload = function () {
  // Load messages on page load
  loadAllChats();
};
