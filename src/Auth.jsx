import React, { useState, useEffect } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged
} from "firebase/auth";
import { auth, db } from "./firebase";
import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp
} from "firebase/firestore";

function Auth({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isSignup, setIsSignup] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      onLogin(user);
    });

    return () => unsubscribe();
  }, [onLogin]);

  const handleAuth = async () => {
    if (!email || !password) {
      setMessage("Email aur password bhariye.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      let user;

      if (isSignup) {
        const result = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );
        user = result.user;
      } else {
        const result = await signInWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );
        user = result.user;
      }

      const userRef = doc(db, "Users", user.uid);
      const userSnapshot = await getDoc(userRef);

      const userData = {
        uid: user.uid,
        email: user.email,
        lastLoginAt: serverTimestamp()
      };

      if (!userSnapshot.exists()) {
        userData.createdAt = serverTimestamp();
      }

      await setDoc(userRef, userData, { merge: true });

      setMessage(
        isSignup
          ? "Account created and saved successfully!"
          : "Login successful!"
      );

    } catch (error) {
      console.error("Firebase Error:", error);
      setMessage(error.code + ": " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-box">
      <h2>{isSignup ? "Create Account" : "Welcome Back"}</h2>
      <p>AI Video Generator</p>

      <input
        type="email"
        placeholder="Enter your email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <input
        type="password"
        placeholder="Enter password (minimum 6 characters)"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <button onClick={handleAuth} disabled={loading}>
        {loading
          ? "Please wait..."
          : isSignup
          ? "Create Account"
          : "Login"}
      </button>

      <p>{message}</p>

      <button
        onClick={() => {
          setIsSignup(!isSignup);
          setMessage("");
        }}
      >
        {isSignup
          ? "Already have an account? Login"
          : "New user? Sign Up"}
      </button>
    </div>
  );
}

export default Auth;
