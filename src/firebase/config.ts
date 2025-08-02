// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth, createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import type { UserCredential } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBOFaBvFR7mUFBBSiMlNNtgrLQMgnnvBME",
  authDomain: "wassup-8bb1c.firebaseapp.com",
  projectId: "wassup-8bb1c",
  storageBucket: "wassup-8bb1c.firebasestorage.app",
  messagingSenderId: "574727813558",
  appId: "1:574727813558:web:ae95b7270500b94f83e917",
  measurementId: "G-BECCD1PNYW"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);
const db = getFirestore(app);

// Function to handle user registration
export const registerWithEmailAndPassword = async (
  name: string,
  email: string,
  password: string
): Promise<UserCredential> => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    // Update the user's profile with their name
    await updateProfile(userCredential.user, {
      displayName: name
    });
    return userCredential;
  } catch (error) {
    console.error("Error registering user:", error);
    throw error;
  }
};

export { app, analytics, auth, db };