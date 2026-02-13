import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDVQMhfLuFxNy82J_nBjvH12fMlw3w16gE",
  authDomain: "ogv-opportunities.firebaseapp.com",
  projectId: "ogv-opportunities",
  storageBucket: "ogv-opportunities.firebasestorage.app",
  messagingSenderId: "814311372418",
  appId: "1:814311372418:web:a01cea25e3631a4725a69b",
  measurementId: "G-CBGYJYJ32V"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);