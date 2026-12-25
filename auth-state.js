// يتطلب تهيئة firebase.initializeApp(firebaseConfig) و auth = firebase.auth() و db = firebase.firestore()
window.DhafafAuth = {
currentUser: null,
currentRole: "user", // "user" | "trainer" | "editor" | "admin"

init(onReady) {
if (!window.firebase || !firebase.auth) return;
const auth = firebase.auth();
const db = firebase.firestore();

auth.onAuthStateChanged(async (user) => {
this.currentUser = user;
if (user) {
const docRef = db.collection("users").doc(user.uid);
const snap = await docRef.get();
if (snap.exists) {
this.currentRole = snap.data().role || "user";
window.appState = window.appState || {};
window.appState.profile = {
name: snap.data().name || user.email.split("@")[0],
bio: snap.data().bio || user.email
};
} else {
this.currentRole = "user";
}
this.applyPermissionsUI();
if (typeof renderProfile === "function") renderProfile();
this.closeModal();
} else {
this.currentRole = "user";
this.applyPermissionsUI();
this.openModal();
}
if (typeof onReady === "function") onReady(user, this.currentRole);
});
},

async register({ name, email, password, role }) {
const auth = firebase.auth();
const db = firebase.firestore();
const chosenRole = role === "trainer" ? "trainer" : "user";

const cred = await auth.createUserWithEmailAndPassword(email, password);
await cred.user.updateProfile({ displayName: name });

// ملاحظة أمنية: في الإنتاج يُفضّل اعتماد حساب المدرب عبر موافقة إدارية أو Cloud Function
await db.collection("users").doc(cred.user.uid).set({
uid: cred.user.uid,
name: name.trim(),
email: email.trim().toLowerCase(),
role: chosenRole,
bio: `${email.trim()} • عضو ضفاف`,
createdAt: firebase.firestore.FieldValue.serverTimestamp()
});

this.currentRole = chosenRole;
this.applyPermissionsUI();
this.closeModal();
},

async login(email, password) {
const auth = firebase.auth();
await auth.signInWithEmailAndPassword(email.trim(), password);
},

async logout() {
const auth = firebase.auth();
await auth.signOut();
},

applyPermissionsUI() {
const isTrainerOrAdmin = ["trainer", "editor", "admin"].includes(this.currentRole);

// إظهار/إخفاء أزرار المدرب والإدارة
document.querySelectorAll("[data-role-only='trainer']").forEach((el) => {
el.style.display = isTrainerOrAdmin ? "" : "none";
});

// مزامنة محاكي العرض القديم إن وُجد (للقراءة فقط أو الإخفاء)
const roleSelect = document.getElementById("role-select");
if (roleSelect) {
roleSelect.value = this.currentRole;
roleSelect.disabled = true; // منع التلاعب بالصلاحية من المتصفح
}

const badge = document.getElementById("auth-role-badge");
if (badge) {
const labels = {
user: "مستخدم / متدرب",
trainer: "مدرب (المكتب الإبداعي)",
editor: "محرر النشر",
admin: "المدير العام"
};
badge.textContent = this.currentUser ? labels[this.currentRole] : "زائر (غير مسجل)";
}

if (typeof changeUserRole === "function") {
window.currentRole = this.currentRole;
if (window.appState) window.appState.role = this.currentRole;
changeUserRole();
}
},

openModal() {
document.getElementById("df-auth-modal")?.classList.add("open");
},

closeModal() {
document.getElementById("df-auth-modal")?.classList.remove("open");
}
};
