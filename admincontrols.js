// ==========================
// Admincontrols.js - Cleaned & Full
// ==========================

if (localStorage.getItem("role") !== "admin") {
  alert("Access denied. Admin only.");
  window.location.href = "inventory.html"; // redirect
}

const ADMIN_PASSWORD = "admin123";

// --------------------------
// ADMIN LOGIN (Optional Form can replace prompt)
// --------------------------
function adminLogin() {
  const pw = prompt("Enter admin password:");
  if (pw === ADMIN_PASSWORD) {
    localStorage.setItem("role", "admin");
    alert("Admin logged in");
    loadData();
  } else {
    alert("Wrong password");
  }
}

// --------------------------
// ADD ITEM
// --------------------------
function openAdd() {
  if (localStorage.getItem("role") !== "admin") {
    alert("Admin only");
    return;
  }

  const name = prompt("Item name:");
  const type = prompt("Type:");
  const qty = parseInt(prompt("Quantity:"));

  if (!name || !type || isNaN(qty) || qty < 1) return;

  const items = JSON.parse(localStorage.getItem("inventory")) || [];
  items.push({ image: "https://via.placeholder.com/150", name, type, quantity: qty });
  localStorage.setItem("inventory", JSON.stringify(items));
  loadData();
}

// --------------------------
// LOAD DASHBOARD & REQUESTS
// --------------------------
function loadData() {
  loadDashboard();
  loadRequests();
}

function loadDashboard() {
  const items = JSON.parse(localStorage.getItem("inventory")) || [];
  const requests = JSON.parse(localStorage.getItem("requests")) || [];

  const pending = requests.filter(r => r.status === "Pending").length;
  const approved = requests.filter(r => r.status === "Approved").length;
  const overdue = requests.filter(r => r.status === "Approved" && new Date() > new Date(r.due)).length;

  document.getElementById("dashboard").innerHTML = `
    Total Items: ${items.length} <br>
    Pending Requests: ${pending} <br>
    Approved: ${approved} <br>
    Overdue: ${overdue}
  `;
}

// --------------------------
// DISPLAY BORROW REQUESTS
// --------------------------
function loadRequests() {
  const requests = JSON.parse(localStorage.getItem("requests")) || [];
  const items = JSON.parse(localStorage.getItem("inventory")) || [];
  const container = document.getElementById("requests");
  container.innerHTML = "";

  requests.forEach((r, index) => {
    const div = document.createElement("div");
    div.classList.add("item-card");

    const item = items[r.itemIndex];
    const itemName = item ? item.name : r.itemName || "Unknown Item";

    div.innerHTML = `
      <b>${itemName}</b><br>
      Student: ${r.student}<br>
      Qty: ${r.quantity}<br>
      Status: ${r.status}<br>
      Due: ${r.due ? new Date(r.due).toDateString() : "N/A"}<br>
      Overdue: ${r.status === "Approved" && r.due && new Date() > new Date(r.due) ? "YES" : "NO"}<br>
      ${item ? `<img src="${item.image}" width="100">` : ""}
      <br><br>
    `;

    // Pending → Approve / Reject
    if (r.status === "Pending") {
      const approve = document.createElement("button");
      approve.textContent = "Approve";
      approve.onclick = () => approveRequest(index);

      const reject = document.createElement("button");
      reject.textContent = "Reject";
      reject.onclick = () => rejectRequest(index);

      div.appendChild(approve);
      div.appendChild(reject);
    }

    // Approved → Mark Returned
    if (r.status === "Approved" && item) {
      const returnBtn = document.createElement("button");
      returnBtn.textContent = "Mark Returned";
      returnBtn.onclick = () => markReturned(index);
      div.appendChild(returnBtn);
    }

    // Returned or Rejected → Delete
    if (r.status === "Returned" || r.status === "Rejected") {
      const deleteBtn = document.createElement("button");
      deleteBtn.textContent = "Delete";
      deleteBtn.style.background = "red";
      deleteBtn.style.color = "white";
      deleteBtn.style.marginLeft = "5px";
      deleteBtn.onclick = () => deleteRequest(index);
      div.appendChild(deleteBtn);
    }

    container.appendChild(div);
  });
}

// --------------------------
// REQUEST ACTIONS
// --------------------------
function approveRequest(index) {
  const requests = JSON.parse(localStorage.getItem("requests")) || [];
  const items = JSON.parse(localStorage.getItem("inventory")) || [];

  const r = requests[index];
  const item = items[r.itemIndex];
  if (!item) return alert("Item not found!");
  if (r.quantity > item.quantity) return alert("Not enough stock!");

  // Only decrease quantity when approved
  item.quantity -= r.quantity;
  r.status = "Approved";

  localStorage.setItem("inventory", JSON.stringify(items));
  localStorage.setItem("requests", JSON.stringify(requests));

  loadData();
}

function rejectRequest(index) {
  const requests = JSON.parse(localStorage.getItem("requests")) || [];
  requests[index].status = "Rejected";
  localStorage.setItem("requests", JSON.stringify(requests));
  loadData();
}

function markReturned(index) {
  const requests = JSON.parse(localStorage.getItem("requests")) || [];
  const items = JSON.parse(localStorage.getItem("inventory")) || [];

  const r = requests[index];
  const item = items[r.itemIndex];
  if (!item) return alert("Item not found!");

  item.quantity += r.quantity;
  r.status = "Returned";

  localStorage.setItem("inventory", JSON.stringify(items));
  localStorage.setItem("requests", JSON.stringify(requests));
  loadData();
}

function deleteRequest(index) {
  const requests = JSON.parse(localStorage.getItem("requests")) || [];
  requests.splice(index, 1);
  localStorage.setItem("requests", JSON.stringify(requests));
  loadRequests();
}

// --------------------------
// INITIAL LOAD
// --------------------------
window.onload = loadData;