import { useState } from "react";
import { auth, db } from "../firebase";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [isLogin, setIsLogin] = useState(true);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isLogin) {
      await signInWithEmailAndPassword(auth, email, password);
    } else {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);

      await setDoc(doc(db, "users", userCredential.user.uid), {
        email,
        role
      });
    }
  };

  return (
    <div className="flex flex-col items-center mt-20">
      <h2 className="text-2xl mb-4">{isLogin ? "Login" : "Register"}</h2>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 w-80">
        <input
          type="email"
          placeholder="Email"
          className="border p-2"
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          className="border p-2"
          onChange={(e) => setPassword(e.target.value)}
        />

        {!isLogin && (
          <select
            className="border p-2"
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="student">Student</option>
            <option value="recruiter">Recruiter</option>
          </select>
        )}

        <button className="bg-blue-500 text-white p-2">
          {isLogin ? "Login" : "Register"}
        </button>
      </form>

      <button
        className="mt-4 text-blue-600"
        onClick={() => setIsLogin(!isLogin)}
      >
        {isLogin ? "Create Account" : "Already have account?"}
      </button>
    </div>
  );
}