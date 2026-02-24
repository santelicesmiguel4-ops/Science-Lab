// ==========================
// SCIENCE LAB INVENTORY SYSTEM - CLEAN VERSION
// ==========================

document.addEventListener("DOMContentLoaded", () => {

  const ADMIN_PASSWORD = "admin123";

  const add = document.getElementById("add1");
  const login = document.getElementById("login1");
  const adminLink = document.getElementById("admincontrol");
  const inventoryContainer = document.getElementById("inventory");
  const float = document.getElementById("floating2");
  const cancel = document.getElementById("cancel");
  const save = document.getElementById("save");
  const reqform = document.getElementById("reqform");
  const cancelreq = document.getElementById("cancelreq");
  const submitreq = document.getElementById("submitreq");

  let currentIndex = null;

  // ==========================
  // STORAGE HELPERS
  // ==========================
  function getItems() {
    return JSON.parse(localStorage.getItem("inventory")) || [];
  }

  function saveItems(items) {
    localStorage.setItem("inventory", JSON.stringify(items));
  }

  function getRequests() {
    return JSON.parse(localStorage.getItem("requests")) || [];
  }

  function saveRequests(requests) {
    localStorage.setItem("requests", JSON.stringify(requests));
  }

  // ==========================
  // ROLE UI UPDATE
  // ==========================
  function updateUI() {
    const role = localStorage.getItem("role");

    if (role === "admin") {
      if (add) add.style.display = "inline-block";
      if (adminLink) adminLink.style.display = "inline-block";
      login.textContent = "Logout (Admin)";
    } else {
      if (add) add.style.display = "none";
      if (adminLink) adminLink.style.display = "none";
      login.textContent = "Login as Admin";
    }

    displayItems(getItems());
  }

  // ==========================
  // LOGIN / LOGOUT
  // ==========================
  login.addEventListener("click", () => {
    const role = localStorage.getItem("role");

    if (role === "admin") {
      localStorage.removeItem("role");
      alert("Logged out");
      updateUI();
    } else {
      const pw = prompt("Enter admin password:");
      if (pw === ADMIN_PASSWORD) {
        localStorage.setItem("role", "admin");
        alert("Logged in as admin");
        updateUI();
      } else {
        alert("Wrong password");
      }
    }
  });

  // ==========================
  // ADD ITEM
  // ==========================
  if (add) {
    add.addEventListener("click", () => {
      if (localStorage.getItem("role") !== "admin") {
        alert("Admin only");
        return;
      }
      float.style.display = "flex";
    });
  }

  if (cancel) {
    cancel.addEventListener("click", () => {
      float.style.display = "none";
    });
  }

  if (save) {
    save.addEventListener("click", () => {
      const fileInput = document.getElementById("img");
      const name = document.getElementById("name").value;
      const type = document.getElementById("type").value;
      const quantity = parseInt(document.getElementById("quantity").value);

      if (!name || !type || !quantity || !fileInput.files[0]) {
        alert("Please complete all fields");
        return;
      }

      const reader = new FileReader();
      reader.onload = function (e) {
        const items = getItems();
        items.push({
          image: e.target.result,
          name,
          type,
          quantity
        });

        saveItems(items);
        displayItems(items);
        float.style.display = "none";
      };

      reader.readAsDataURL(fileInput.files[0]);
    });
  }

  // ==========================
  // DISPLAY ITEMS
  // ==========================
  function displayItems(items) {
    inventoryContainer.innerHTML = "";

    items.forEach((item, index) => {
      const div = document.createElement("div");
      div.classList.add("item-card");

      div.innerHTML = `
        <img src="${item.image}" width="100%">
        <h4>${item.name}</h4>
        <p>Type: ${item.type}</p>
        <p>Qty: ${item.quantity}</p>
      `;

      // Borrow Button (Student)
      const borrowBtn = document.createElement("button");
      borrowBtn.textContent = item.quantity === 0 ? "Out of Stock" : "Borrow";
      borrowBtn.disabled = item.quantity === 0;

      borrowBtn.addEventListener("click", () => {
        currentIndex = index;
        reqform.style.display = "flex";
      });

      div.appendChild(borrowBtn);

      // Admin Buttons
      if (localStorage.getItem("role") === "admin") {

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.style.background = "red";
        deleteBtn.style.color = "white";

        deleteBtn.addEventListener("click", () => {
          const items = getItems();
          items.splice(index, 1);
          saveItems(items);
          displayItems(items);
        });

        div.appendChild(deleteBtn);
      }

      inventoryContainer.appendChild(div);
    });
  }

  // ==========================
  // REQUEST FORM
  // ==========================
  if (cancelreq) {
    cancelreq.addEventListener("click", () => {
      reqform.style.display = "none";
    });
  }

  if (submitreq) {
    submitreq.addEventListener("click", () => {

      const name = document.getElementById("reqname").value;
      const section = document.getElementById("section").value;
      const qty = parseInt(document.getElementById("quantity1").value);
      const days = parseInt(document.getElementById("days").value);

      const items = getItems();

      if (!name || !section || !qty || !days) {
        alert("Please fill all fields");
        return;
      }

      if (qty > items[currentIndex].quantity) {
        alert("Not enough stock available.");
        return;
      }

      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + days);

      const requests = getRequests();

      requests.push({
        itemIndex: currentIndex,
        itemName: items[currentIndex].name,
        student: name,
        section: section,
        quantity: qty,
        due: dueDate.toISOString(),
        status: "Pending"
      });

      saveRequests(requests);

      alert("Request submitted! Waiting for admin approval.");
      reqform.style.display = "none";
    });
  }

  // ==========================
  // INITIAL LOAD
  // ==========================
  updateUI();
});