import { initializeApp } from "firebase/app";
import { 
  getFirestore, collection, onSnapshot, query, orderBy, doc, updateDoc, getDocs, deleteDoc 
} from "firebase/firestore"; 

const firebaseConfig = {
    apiKey: "AIzaSyBh61ojc2HU3BJZ9cXYvHlz1Bg3mUHcj2E",
    authDomain: "bjm-backend.firebaseapp.com",
    databaseURL: "https://bjm-backend-default-rtdb.firebaseio.com",
    projectId: "bjm-backend",
    storageBucket: "bjm-backend.firebasestorage.app",
    messagingSenderId: "519321552790",
    appId: "1:519321552790:web:4302f551b2de3c505cffb7",
    measurementId: "G-12T9YC07J6"
  };

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db, collection, onSnapshot, query, orderBy, doc, updateDoc, getDocs, deleteDoc };
