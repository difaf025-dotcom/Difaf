const firebaseConfig = {
apiKey: "YOUR_API_KEY",
authDomain: "difaf-banks.firebaseapp.com",
projectId: "difaf-banks",
storageBucket: "difaf-banks.appspot.com",
messagingSenderId: "YOUR_SENDER_ID",
appId: "YOUR_APP_ID"
};

window.firebaseReady = false;
window.auth = null;
window.db = null;

if (window.firebase && firebaseConfig.apiKey !== "YOUR_API_KEY") {
firebase.initializeApp(firebaseConfig);
window.auth = firebase.auth();
window.db = firebase.firestore();
window.firebaseReady = true;
}
