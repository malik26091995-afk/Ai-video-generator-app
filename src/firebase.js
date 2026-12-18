import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBA-WdUsclC4ufrzmrDql4diEbAkwRYCJE",
  authDomain: "ai-video-generator-bd123.firebaseapp.com",
  projectId: "ai-video-generator-bd123",
  storageBucket: "ai-video-generator-bd123.firebasestorage.app",
  messagingSenderId: "498052638606",
  appId: "1:498052638606:web:ba359ac029a353b73d26df"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;
