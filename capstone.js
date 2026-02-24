
//if (localStorage.getItem("isAdminLoggedIn") !== "true") {
//  window.location.href = "login.html";}
document.addEventListener("DOMContentLoaded", () => {

  const login = document.getElementById("login");

  if (!login) return; // prevents error if button not on page

  const isLoggedIn = localStorage.getItem("isAdminLoggedIn") === "true";

  // Change button text
  login.textContent = isLoggedIn ? "Logout" : "Login";

  // Button behavior
  login.addEventListener("click", () => {
    if (localStorage.getItem("isAdminLoggedIn") === "true") {
      localStorage.removeItem("isAdminLoggedIn");
      window.location.href = "login.html";
    } else {
      window.location.href = "login.html";
    }
  });

});