import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBuRwokLK-0LD1A_omB-8PQB43dAUsfqG4",
  authDomain: "my-react-app-36798.firebaseapp.com",
  projectId: "my-react-app-36798",
  storageBucket: "my-react-app-36798.firebasestorage.app",
  messagingSenderId: "241789829178",
  appId: "1:241789829178:web:9b3f6128af91835ea53503"
};

const app = initializeApp(firebaseConfig);

// ✅ Firestore connection
export const db = getFirestore(app);
