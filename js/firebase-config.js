import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyC_NPqUGd0AeTS-6KcuY28QlGai4CkqT9Q",
  authDomain: "credencia-af229.firebaseapp.com",
  projectId: "credencia-af229",
  appId: "1:833202066269:web:cbeebe778f7b555af28eb4",
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);