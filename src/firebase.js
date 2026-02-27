// // src/firebase.js

// import { initializeApp } from "firebase/app";
// import { getAuth } from "firebase/auth";

// const firebaseConfig = {
//   apiKey: "AIzaSyCf_51mOu2Rj-YdaRNL2UCXeKiahXu0MCw",
//   authDomain: "resumeiq-d55ab.firebaseapp.com",
//   projectId: "resumeiq-d55ab",
//   storageBucket: "resumeiq-d55ab.firebasestorage.app",
//   messagingSenderId: "1037356899225",
//   appId: "1:1037356899225:web:1cb85d34c4a5d9b8711108",
//   measurementId: "G-KYN25KW4FV"
// };

// const app = initializeApp(firebaseConfig);

// // 🔥 AUTH (THIS IS WHAT MAKES LOGIN WORK)
// export const auth = getAuth(app);

// export default app;
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDkiMpYQqOZIhbYggXdsxkiDsqMNHxKuL0",
  authDomain: "resumeiq-d55ab.firebaseapp.com",
  projectId: "resumeiq-d55ab",
  storageBucket: "resumeiq-d55ab.firebasestorage.app",
  messagingSenderId: "1037356899225",
  appId: "1:1037356899225:web:0fab247f737956cd711108",
  measurementId: "G-FWWQK5XHTK"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);