(function () {
let currentUser = null;
let currentRole = "user";

function applyRoleUI() {
const select = document.getElementById("role-select");
if (select) {
select.value = currentRole;
select.disabled = true;
}
const pubBox = document.getElementById("admin-publish-box");
if (pubBox) {
pubBox.style.display = ["admin", "editor"].includes(currentRole) ? "block" : "none";
}
const commBar = document.getElementById("community-admin-bar");
if (commBar) {
commBar.style.display = currentRole === "admin" ? "flex" : "none";
}
}

function initAuth() {
if (!window.firebaseReady || !window.auth) return;
window.auth.onAuthStateChanged(async (user) => {
currentUser = user;
const modal = document.getElementById("auth-modal");
if (!user) {
currentRole = "user";
applyRoleUI();
modal?.classList.add("open");
return;
}
modal?.classList.remove("open");
const snap = await window.db.collection("users").doc(user.uid).get();
currentRole = snap.exists ? (snap.data().role || "user") : "user";
applyRoleUI();
if (typeof loadPostsFromFirestore === "function") loadPostsFromFirestore();
});
}

window.addEventListener("DOMContentLoaded", initAuth);
})();
