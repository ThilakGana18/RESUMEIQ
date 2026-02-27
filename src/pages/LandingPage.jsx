import { doc, setDoc } from "firebase/firestore";
import { db } from "../firebase";



import React, { useEffect, useState } from "react";
import { Github, Mail, Lock, User } from "lucide-react";

import {
  GoogleAuthProvider,
  GithubAuthProvider,
  OAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword
} from "firebase/auth";

import { auth } from "../firebase";

export default function LandingPage({ onStartDemo }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("student");
  const [mode, setMode] = useState("login");
  // ✅ ADD-ON: Clear fields when switching Login / Signup
useEffect(() => {
  setEmail("");
  setPassword("");
}, [mode]);


  useEffect(() => {
    const handleMove = (e) => {
      document.documentElement.style.setProperty(
        "--mx",
        `${(e.clientX / window.innerWidth) * 2 - 1}`
      );
      document.documentElement.style.setProperty(
        "--my",
        `${(e.clientY / window.innerHeight) * 2 - 1}`
      );
    };
    window.addEventListener("mousemove", handleMove);
    return () => window.removeEventListener("mousemove", handleMove);
  }, []);
  <div className="scanline" />


  // ================= OAUTH =================
  const handleOAuth = async (providerName) => {
    try {
      let provider;

      if (providerName === "Google") provider = new GoogleAuthProvider();
      if (providerName === "GitHub") provider = new GithubAuthProvider();
      if (providerName === "Microsoft") provider = new OAuthProvider("microsoft.com");

      await signInWithPopup(auth, provider);

      const result = await signInWithPopup(auth, provider);

await setDoc(doc(db, "users", result.user.uid), {
  email: result.user.email,
  role: role
}, { merge: true });

      // ✅ MOVE TO DASHBOARD (YOUR STATE NAVIGATION)
      onStartDemo();

    } catch (error) {
      console.error(error);
      alert(error.message);
    }
  };

  // ================= EMAIL LOGIN =================
  const handleLogin = async () => {
    try {
      await signInWithEmailAndPassword(auth, email, password);

      // ✅ MOVE TO DASHBOARD
      onStartDemo();

    } catch (error) {
      console.error(error);
      alert(error.message);
    }
  };

  // ================= EMAIL SIGNUP =================
  const handleSignup = async () => {
    try {
      await createUserWithEmailAndPassword(auth, email, password);

      // ✅ MOVE TO DASHBOARD
      onStartDemo();

    } catch (error) {
      console.error(error);
      alert(error.message);
    }
  };
  <div className="stars" />
  

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-black text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,#0a0a1f_0%,#000_70%)]" />



      {[...Array(30)].map((_, i) => (
  <div
    key={i}
    className="particle"
    style={{
      left: `${Math.random() * 100}%`,
      bottom: `${Math.random() * 100}%`,
      animationDuration: `${8 + Math.random() * 12}s`,
      animationDelay: `${Math.random() * 10}s`,
      color: i % 3 === 0 ? "#22d3ee" : i % 3 === 1 ? "#a855f7" : "#ec4899"
    }}
  />
))}


      {[...Array(24)].map((_, i) => (
        <div
          key={i}
          className={`orbit orbit-${i % 3}`}
          style={{
            animationDelay: `${i * 0.6}s`,
            transform: `rotate(${i * 15}deg)`,
          }}
        >
          <div
            className={`square square-${i % 3}`}
            style={{
              width: `${14 + (i % 4) * 10}px`,
              height: `${14 + (i % 4) * 10}px`,
            }}
          />
        </div>




        
      ))}

       <div
  className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 text-center backdrop-blur-2xl"
  style={{
    transform:
      "perspective(1600px) rotateY(calc(var(--mx) * 10deg)) rotateX(calc(var(--my) * -10deg)) translateZ(30px)",
  }}
>

        <h1 className="text-7xl md:text-8xl font-black tracking-[0.25em] bg-gradient-to-r from-cyan-300 via-purple-400 to-pink-400 bg-clip-text text-transparent
drop-shadow-[0_0_80px_rgba(168,85,247,0.9)]
animate-pulse">

          RESUMEIQ
        </h1>

         <p className="mt-4 text-lg md:text-xl text-gray-300 animate-[pulse_4s_ease-in-out_infinite]">

          AI-Powered Resume Intelligence for the Future of Hiring
        </p>

        {/* MODE SWITCH */}

        <div className="aurora" />


        <div className="holo-ring" style={{width: "500px", height: "500px", top:"50%", left:"50%", marginLeft:"-250px", marginTop:"-250px"}} />
<div className="holo-ring" style={{width: "800px", height: "800px", top:"50%", left:"50%", marginLeft:"-400px", marginTop:"-400px", animationDuration:"70s"}} />





        <div className="mt-8 flex gap-4">
          <button onClick={() => setMode("login")} className="neon-btn">
            Login
          </button>
          <button onClick={() => setMode("signup")} className="neon-btn alt">
            Sign Up
          </button>
        </div>

        {/* OAUTH */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-xl">
          <button onClick={() => handleOAuth("GitHub")} className="oauth-btn github">
            <Github className="w-5 h-5" /> GitHub
          </button>

          <button onClick={() => handleOAuth("Google")} className="oauth-btn google">
            <Mail className="w-5 h-5" /> Google
          </button>

          <button onClick={() => handleOAuth("Microsoft")} className="oauth-btn microsoft">
            <User className="w-5 h-5" /> Microsoft
          </button>
        </div>
        

         

        {/* EMAIL FORM */}
          <div className="mt-10 w-full max-w-md backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-8
shadow-[0_0_120px_rgba(168,85,247,0.45)]
relative overflow-hidden"

        





>

          
          {/* ROLE SELECTOR */}
<div className="flex gap-4 mb-4 justify-center">
  <button
    type="button"
    onClick={() => setRole("student")}
    className={`px-4 py-2 rounded-lg ${
      role === "student" ? "bg-cyan-500 text-black" : "bg-gray-700 text-white"
    }`}
  >
    👨‍🎓 Student
  </button>

  <button
    type="button"
    onClick={() => setRole("recruiter")}
    className={`px-4 py-2 rounded-lg ${
      role === "recruiter" ? "bg-purple-500 text-black" : "bg-gray-700 text-white"
    }`}
  >
    👨‍💼 Recruiter
  </button>
</div>
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2 bg-black/40 rounded-lg px-3 py-2">
              <Mail className="w-4 h-4 text-cyan-400" />
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-transparent outline-none"
                placeholder="Email"
              />
            </div>

             <div className="flex items-center gap-2 bg-black/40 rounded-lg px-3 py-2">
  <Lock className="w-4 h-4 text-purple-400" />

  <input
    type={showPassword ? "text" : "password"}
    value={password}
    onChange={(e) => setPassword(e.target.value)}
    className="w-full bg-transparent outline-none"
    placeholder="Password"
  />

  <button
    type="button"
    onClick={() => setShowPassword(!showPassword)}
    className="text-gray-400 hover:text-cyan-400 transition"
  >
    {showPassword ? "🙈" : "👁️"}
  </button>
</div>


            {mode === "login" ? (
              <button onClick={handleLogin} className="neon-btn w-full mt-2">
                Login to RESUMEIQ
              </button>
            ) : (
              <button onClick={handleSignup} className="neon-btn w-full mt-2">
                Create RESUMEIQ Account
              </button>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .orbit { position:absolute; top:50%; left:50%; width:420px; height:420px; margin:-210px; animation:spin 18s linear infinite; pointer-events:none; }
        .orbit-1 { width:600px; height:600px; margin:-300px; animation-duration:26s; }
        .orbit-2 { width:780px; height:780px; margin:-390px; animation-duration:36s; }

        .square-0 { background:#22d3ee; box-shadow:0 0 20px #22d3ee; }
        .square-1 { background:#a855f7; box-shadow:0 0 20px #a855f7; }
        .square-2 { background:#ec4899; box-shadow:0 0 20px #ec4899; }

        @keyframes spin { from{transform:rotate(0)} to{transform:rotate(360deg)} }

        .neon-btn {
  padding:14px 36px;
  border-radius:999px;
  background:linear-gradient(135deg,#22d3ee,#a855f7,#ec4899);
  color:white;
  font-weight:700;
  letter-spacing:1px;
  box-shadow:
    0 0 40px rgba(168,85,247,0.6),
    inset 0 0 20px rgba(255,255,255,0.2);
  transition: all .3s ease;
  transform-style: preserve-3d;
}

.neon-btn:hover {
  transform: translateY(-4px) scale(1.05);
  box-shadow:
    0 0 80px rgba(168,85,247,0.9),
    inset 0 0 30px rgba(255,255,255,0.3);
}

        .neon-btn.alt { opacity:0.6; }

      .stars {
  position:absolute;
  inset:0;
  background:
    radial-gradient(1px 1px at 20% 30%, white, transparent),
    radial-gradient(1px 1px at 80% 60%, white, transparent),
    radial-gradient(1px 1px at 40% 80%, white, transparent),
    radial-gradient(1px 1px at 70% 20%, white, transparent);
  opacity:.25;
  animation: twinkle 6s infinite alternate;
}

@keyframes twinkle {
  from { opacity: .15; }
  to { opacity: .35; }
}
  
        .aurora {
  position:absolute;
  inset:-50%;
  background:
    radial-gradient(circle at 20% 30%, rgba(34,211,238,0.25), transparent 40%),
    radial-gradient(circle at 80% 40%, rgba(168,85,247,0.25), transparent 45%),
    radial-gradient(circle at 50% 80%, rgba(236,72,153,0.25), transparent 40%);
  filter: blur(120px);
  animation: auroraMove 20s ease-in-out infinite alternate;
  pointer-events:none;
}

@keyframes auroraMove {
  0%   { transform: translate(-5%, -5%) rotate(0deg); }
  100% { transform: translate(5%, 5%) rotate(10deg); }
}


.particle {
  position:absolute;
  width:4px;
  height:4px;
  border-radius:50%;
  background: cyan;
  box-shadow: 0 0 20px currentColor;
  animation: floatUp linear infinite;
  opacity:.6;
}

@keyframes floatUp {
  from { transform: translateY(0) scale(1); opacity:.2; }
  to   { transform: translateY(-120vh) scale(1.5); opacity:0; }
}


input:focus {
  box-shadow: 0 0 20px rgba(34,211,238,0.6);
}


.scanline {
  position:absolute;
  inset:0;
  background: linear-gradient(
    to bottom,
    transparent 0%,
    rgba(168,85,247,0.08) 50%,
    transparent 100%
  );
  animation: scan 6s linear infinite;
  pointer-events:none;
}

@keyframes scan {
  from { transform: translateY(-100%); }
  to   { transform: translateY(100%); }
}






      

        .oauth-btn { display:flex; gap:10px; justify-content:center; align-items:center; padding:12px; border-radius:12px; background:rgba(255,255,255,0.08); border:1px solid rgba(255,255,255,0.15); }
        .google { background:white; color:black; }
        .microsoft { background:#2563eb; }

        .holo-ring {
  position:absolute;
  border-radius:50%;
  border:1px solid rgba(168,85,247,0.35);
  box-shadow: 0 0 80px rgba(168,85,247,0.25);
  animation: holoSpin 40s linear infinite;
  pointer-events:none;
}

@keyframes holoSpin {
  from { transform: rotate(0deg) scale(1); }
  to   { transform: rotate(360deg) scale(1.05); }
}

/* ✅ ADD-ON: Fix Sign Up Button Brightness (NO CODE DISTURB) */
.neon-btn.alt {
  opacity: 0.55;
  transition: all 0.4s ease;
}

.neon-btn.alt:hover {
  opacity: 1;
  transform: translateY(-4px) scale(1.08);
  background: linear-gradient(135deg,#22d3ee,#a855f7,#ec4899);
  box-shadow:
    0 0 90px rgba(236,72,153,0.95),
    0 0 140px rgba(168,85,247,0.75),
    inset 0 0 35px rgba(255,255,255,0.35);
}

/* ✅ ADD-ON: Make Sign Up Button Bright Like Login (DEFAULT STATE) */
.neon-btn.alt {
  opacity: 1;
  background: linear-gradient(135deg,#22d3ee,#a855f7,#ec4899);
  box-shadow:
    0 0 40px rgba(168,85,247,0.6),
    inset 0 0 20px rgba(255,255,255,0.25);
  transition: all 0.35s ease;
}

/* Optional: Slight extra glow on hover */
.neon-btn.alt:hover {
  transform: translateY(-4px) scale(1.05);
  box-shadow:
    0 0 80px rgba(168,85,247,0.9),
    inset 0 0 30px rgba(255,255,255,0.35);
}







      `}</style>
    </div>
  );
}

