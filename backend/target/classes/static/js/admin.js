// LOAD STATS
fetch("/admin/stats")
  .then(res => res.json())
  .then(data => {
    document.getElementById("stats").innerHTML =
      "Users: " + data.totalUsers +
      " | Messages: " + data.totalMessages;
  });

// LOAD USERS
fetch("/admin/users")
  .then(res => res.json())
  .then(users => {

    let div = document.getElementById("users");

    users.forEach(u => {

      let el = document.createElement("div");

      el.innerHTML = `
        ${u.username} 
        ${u.blocked ? "(Blocked)" : ""}
        <button onclick="blockUser('${u.username}')">Block</button>
      `;

      div.appendChild(el);
    });
  });

// BLOCK USER
// function blockUser(username) {
//   fetch("/admin/block/" + username, {
//     method: "POST"
//   }).then(() => location.reload());
// }
function loadUsers() {
    fetch("/admin/users")
        .then(res => res.json())
        .then(data => {

            let usersDiv = document.getElementById("users");
            usersDiv.innerHTML = "";

            data.forEach(user => {

                let buttonText = user.blocked ? "Unblock" : "Block";
                let buttonClass = user.blocked ? "unblock-btn" : "block-btn";
                let action = user.blocked
                    ? `unblockUser('${user.username}')`
                    : `blockUser('${user.username}')`;

                usersDiv.innerHTML += `
                    <div class="user-row">
                        <span class="user-name">${user.username}</span>
                        <button class="${buttonClass}" onclick="${action}">
                            ${buttonText}
                        </button>
                    </div>
                `;
            });
        });
}
function unblockUser(username) {
    fetch(`/admin/unblock/${username}`, {
        method: "POST"
    })
    .then(res => res.text())
    .then(msg => {
        alert(msg);
        loadUsers();
    });
}
function blockUser(username) {
    fetch(`/admin/block/${username}`, {
        method: "POST"
    })
    .then(res => res.text())
    .then(msg => {
        alert(msg);
        loadUsers();
    });
}