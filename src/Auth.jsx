import React, { useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut
} from "firebase/auth";
import { auth } from "./firebase";

function Auth() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState(auth.currentUser);
  const [message, setMessage] = useState("");

  const signup = async () => {
    try {
      const result = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      setUser(result.user);
      setMessage("Account successfully created!");
    } catch (error) {
      setMessage(error.message);
    }
  };

  const login = async () => {
    try {
      const result = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
      setUser(result.user);
      setMessage("Login successful!");
    } catch (error) {
      setMessage(error.message);
    }
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
    setMessage("Logged out successfully!");
  };

  if (user) {
    return (
      <div>
        <h2>Welcome!</h2>
        <p>{user.email}</p>
        <button onClick={logout}>Logout</button>
      </div>
    );
  }

  return (
    <div className="auth-box">
      <h2>Login / Signup</h2>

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

      <button onClick={login}>Login</button>
      <button onClick={signup}>Create Account</button>

      <p>{message}</p>
    </div>
  );
}

export default Auth;
