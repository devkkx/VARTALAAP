// let selectedUser=null;
// // Login Safety

// let username = localStorage.getItem("username");
// if (username) {
//   username = username.trim();
// }

// // Prevent direct access without login
// if (!username) {
//   window.location.href = "login.html";
// }


// // User Color (NEW - SAFE)

// let userColor = localStorage.getItem("chatColor") || "";


// // WebSocket Connection

// let socket = new WebSocket("wss://chartable-nonfuturistic-jeff.ngrok-free.dev/chat");

// // Register user
// socket.onopen = () => {
//   console.log("WebSocket connected");
//   socket.send("JOIN:" + username);
// };

// socket.onerror = (e) => {
//   console.error("WebSocket error", e);
// };

// socket.onclose = () => {
//   console.warn("WebSocket connection closed");
// };


// // Receive Messages

// socket.onmessage = e => {

//   // Online users
//   if (e.data.startsWith("USERS:")) {
//     let users = e.data.replace("USERS:", "").split(",");
//     document.getElementById("users").innerHTML =
//       "<b>Online Users</b><br>" + users.join("<br>");
//     return;
//   }

//   // System messages
//   if (e.data.startsWith("SYSTEM|")) {
//     let div = document.createElement("div");
//     div.classList.add("message", "left");
//     div.innerText = e.data.split("|")[1];
//     document.getElementById("messages").appendChild(div);
//     div.scrollIntoView();
//     return;
//   }

//   // Chat messages: MODE|username|message
//   let parts = e.data.split("|");
//   if (parts.length !== 3) return;

//   let mode = parts[0];
//   let sender = parts[1];
//   let text = parts[2];

//   // Ignore own echoed message
//   if (sender === username) return;

//   let div = document.createElement("div");
//   div.classList.add("message", "left", mode.toLowerCase());
//   div.setAttribute("data-mode", mode);
//   div.innerText = sender + ": " + text + " (" + mode + ")";

//   // Optional AI highlight
//   if (mode === "AI") {
//     div.style.background = "#ede7f6";
//   }

//   document.getElementById("messages").appendChild(div);
//   div.scrollIntoView();
// };



// function sendMessage() {

//   if (socket.readyState !== WebSocket.OPEN) {
//     alert("Not connected to server");
//     return;
//   }

//   let input = document.getElementById("message");
//   let msg = input.value.trim();
//   let mode = document.getElementById("mode").value;

//   let colorSelect = document.getElementById("color");
//   let selectedColor = colorSelect ? colorSelect.value : "";

//   // 🔥 NEW: receiver (for PERSONAL)
//   let receiver = "";
//   if (mode === "PERSONAL") {
//     let userSelect = document.getElementById("targetUser");
//     receiver = userSelect ? userSelect.value : "";

//     if (!receiver) {
//       alert("Select a user for personal chat");
//       return;
//     }
//   }

//   if (!msg) return;

//   // Save color
//   if (selectedColor) {
//     userColor = selectedColor;
//     localStorage.setItem("chatColor", selectedColor);
//   }

//   // 🔥 UPDATED MESSAGE FORMAT
//   // mode|sender|receiver|message
//   let payload = mode + "|" + username + "|" + receiver + "|" + msg;

//   socket.send(payload);

//   // 🔥 UI MESSAGE (right side)
//   let div = document.createElement("div");
//   div.classList.add("message", "right", mode.toLowerCase());
//   div.setAttribute("data-mode", mode);

//   // Show receiver in PERSONAL
//   if (mode === "PERSONAL") {
//     div.innerText = msg + " (to " + receiver + ")";
//   } else {
//     div.innerText = msg + " (" + mode + ")";
//   }

//   // Apply color
//   if (userColor) {
//     div.style.background = userColor;
//   }

//   document.getElementById("messages").appendChild(div);

//   input.value = "";
//   div.scrollIntoView({ behavior: "smooth" });
// }

// function loadMessages() {

//   const currentUser = localStorage.getItem("username");
//   const selectedUser = document.getElementById("targetUser")?.value;
//   const mode = document.getElementById("mode").value;

//   fetch("/messages")
//     .then(res => res.json())
//     .then(data => {

//       let filtered = data;

//       // 🔥 PERSONAL FILTER
//       if (mode === "PERSONAL" && selectedUser) {
//         filtered = data.filter(msg =>
//           (msg.sender === currentUser && msg.receiver === selectedUser) ||
//           (msg.sender === selectedUser && msg.receiver === currentUser)
//         );
//       }

//       displayMessages(filtered);
//     });
// }


// // Logout

// function logout() {
//   localStorage.removeItem("username");
//   localStorage.removeItem("chatColor");
//   window.location.href = "login.html";
// }


// // Filter Messages by Mode

// function filterMode(mode) {
//   let messages = document.querySelectorAll("#messages .message");

//   messages.forEach(msg => {
//     let msgMode = msg.getAttribute("data-mode");

//     if (mode === "ALL" || msgMode === mode || !msgMode) {
//       msg.style.display = "block";
//     } else {
//       msg.style.display = "none";
//     }
//   });
// }

// function updateUserDropdown(users){
//   const select = document.getElementById("targetUser");
//   select.innerHTML = "";

//   users.forEach(user => {
//     if(user!=localStorage.getItem("username")){
//       let option = document.createElement("option");
//       option.value = user;
//       option.textContent = user;
//       select.appendChild(option);
//     }
//   });
// }

// function filterMode(mode) {
//   let messages = document.querySelectorAll("#messages .message");

//   messages.forEach(msg => {
//     let msgMode = msg.getAttribute("data-mode");

//     if (mode === "ALL" || msgMode === mode || !msgMode) {
//       msg.style.display = "block";
//     } else {
//       msg.style.display = "none";
//     }
//   });
// }

// // Enter key to send message

// document.getElementById("message").addEventListener("keydown", function (e) {
//   if (e.key === "Enter") {
//     e.preventDefault();
//     sendMessage();
//   }
// });

// let loading = document.createElement("div");
// loading.innerText = "🤖 Thinking...";
// loading.classList.add("message", "left");
// document.getElementById("messages").appendChild(loading);
// function toggleUserSelect(){
//   const mode=document.getElementById("mode").value;
//   const userSelect=document.getElementById("targetUser");
//   if(mode==="PERSONAL"){
//     userSelect.style.display="block";
//   }else{
//     userSelect.style.display="none";
//   }
// }
let selectedUser = null;

// ================= LOGIN =================
let username = localStorage.getItem("username");
if (username) username = username.trim();

if (!username) {
  window.location.href = "login.html";
}

// ================= COLOR =================
let userColor = localStorage.getItem("chatColor") || "";

// ================= SOCKET =================
let socket = new WebSocket("wss://chartable-nonfuturistic-jeff.ngrok-free.dev/chat");

socket.onopen = () => {
  console.log("WebSocket connected");
  socket.send("JOIN:" + username);
};

socket.onerror = (e) => console.error("WebSocket error", e);
socket.onclose = () => console.warn("WebSocket closed");

// ================= RECEIVE =================
socket.onmessage = e => {

  // ✅ USERS LIST (CLICKABLE)
  if (e.data.startsWith("USERS:")) {
    let users = e.data.replace("USERS:", "").split(",");
    let usersDiv = document.getElementById("users");

    usersDiv.innerHTML = "<b>Online Users</b><br>";

    users.forEach(u => {
      if (u === username) return;

      let el = document.createElement("div");
      el.innerText = u;
      el.classList.add("user-item");

      el.style.cursor = "pointer";
      el.style.padding = "5px";
      el.style.borderRadius = "6px";

      el.onclick = () => {
        selectedUser = u;

        // highlight
        document.querySelectorAll(".user-item").forEach(x => {
          x.style.background = "transparent";
        });

        el.style.background = "#d1f0ff";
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

    div.innerText = sender + ": " + text + (mode === "PERSONAL" ? " (private)" : "");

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
function filterMode(mode) {
  let messages = document.querySelectorAll("#messages .message");

  messages.forEach(msg => {
    let msgMode = msg.getAttribute("data-mode");

    if (mode === "ALL" || msgMode === mode || !msgMode) {
      msg.style.display = "block";
    } else {
      msg.style.display = "none";
    }
  });
}

// ================= LOGOUT =================
function logout() {
  localStorage.removeItem("username");
  localStorage.removeItem("chatColor");
  window.location.href = "login.html";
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
"😀","😃","😄","😁","😆","😅","😂","🤣","😊","😇","🙂","🙃","😉","😍","😘","😗","😙","😚",
"😋","😛","😝","😜","🤪","🤨","🧐","🤓","😎","🥳","😏","😒","😞","😔","😟","😕","🙁","☹️",
"😣","😖","😫","😩","🥺","😢","😭","😤","😠","😡","🤬","🤯","😳","🥵","🥶","😱","😨","😰",
"😥","😓","🤗","🤔","🤭","🤫","🤥","😶","😐","😑","😬","🙄","😴","🤤","😪","😵","🤐","🥴",
"🤢","🤮","🤧","😷","🤒","🤕",
"👍","👎","👊","✊","🤛","🤜","👏","🙌","👐","🤝","🙏","💪","👀","👂","👃","🧠","🫀",
"❤️","🧡","💛","💚","💙","💜","🖤","🤍","🤎","💔","❣️","💕","💞","💓","💗","💖","💘","💝",
"🔥","✨","🌟","💫","⭐","🎉","🎊","🎈","🎁","🎂","🍕","🍔","🍟","🍩","🍺","☕","🍎","🍓",
"⚽","🏀","🏏","🎮","🚗","✈️","🌍","🌈","⛅","☀️","🌙"
];
// toggle
emojiBtn.onclick = () => {
  emojiBox.style.display =
    emojiBox.style.display === "block" ? "none" : "block";
};

// load emojis
emojis.forEach(e => {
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
// document.addEventListener("DOMContentLoaded", () => {

//   const emojiBtn = document.getElementById("emojiBtn");
//   const emojiBox = document.getElementById("emojiBox");
//   const input = document.getElementById("message");

//   if (!emojiBtn || !emojiBox) {
//     console.error("Emoji elements not found");
//     return;
//   }

//   const emojis = ["😀","😂","😍","😎","😭","😡","👍","🙏","🔥","❤️","🎉","😴"];

//   // Toggle
//   emojiBtn.addEventListener("click", (e) => {
//     e.stopPropagation();
//     emojiBox.style.display =
//       emojiBox.style.display === "block" ? "none" : "block";
//   });

//   // Load emojis
//   emojis.forEach(e => {
//     let span = document.createElement("span");
//     span.innerText = e;

//     span.onclick = () => {
//       input.value += e;
//       input.focus();
//     };

//     emojiBox.appendChild(span);
//   });

//   // Close on outside click
//   document.addEventListener("click", (e) => {
//     if (!emojiBox.contains(e.target) && e.target !== emojiBtn) {
//       emojiBox.style.display = "none";
//     }
//   });

// });