import { useAuth } from "../context/AuthContext";
import CoursesSection from "../components/CoursesSection";

import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Sparkles, Briefcase, UserCircle, Cpu, X } from 'lucide-react';
import { FileUpload } from '../components/FileUpload';
import { JOB_ROLES } from '../utils/scoringEngine';
import { FloatingResumeCard } from '../scenes/FloatingResumeCard';

export function Dashboard({ onAnalyze, onBack }) {

  const { role } = useAuth(); // 🔥 Role from Firebase

  const [resumeText, setResumeText] = useState('');
  const [manualText, setManualText] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [inputMode, setInputMode] = useState('upload');
  const [fileMetadata, setFileMetadata] = useState(null);
  const [showProfile, setShowProfile] = useState(false);

  // 🔥 ADD THIS (temporary demo missing skills)
  const [missingSkills, setMissingSkills] = useState([]);

  const floatingCardRef = useRef(null);
  const floatingCardSceneRef = useRef(null);

  useEffect(() => {
    if ((resumeText || manualText) && floatingCardRef.current) {
      if (!floatingCardSceneRef.current) {
        floatingCardSceneRef.current = new FloatingResumeCard(
          floatingCardRef.current,
          { score: 0 }
        );
      }
    }
    return () => {
      if (floatingCardSceneRef.current) {
        floatingCardSceneRef.current.destroy();
        floatingCardSceneRef.current = null;
      }
    };
  }, [resumeText, manualText]);

  const handleTextExtracted = (text, metadata) => {
    setResumeText(text);
    setFileMetadata(metadata);
  };

  const handleAnalyzeClick = () => {
    const text = inputMode === 'upload' ? resumeText : manualText;
    if (!text.trim()) return alert('Please upload or paste resume');
    if (!selectedRole) return alert('Please select job role');

    // 🔥 TEMPORARY DEMO: simulate missing skills
    setMissingSkills(["React", "Docker", "AWS"]);

    onAnalyze(text, selectedRole);
  };

  const canAnalyze = selectedRole && (
    (inputMode === 'upload' && resumeText) ||
    (inputMode === 'paste' && manualText.trim())
  );

  return (
    <div className="min-h-screen bg-cyber-dark overflow-hidden">

      <header className="relative glass-strong border-b border-white/10 sticky top-0 z-50 backdrop-blur-2xl">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-all hover:-translate-x-2"
          >
            <ArrowLeft className="h-5 w-5" />
            Back
          </button>

          <div className="flex items-center gap-3">
            <Cpu className="h-7 w-7 text-cyber-blue animate-spin-slow" />
            <h1 className="text-2xl font-black tracking-widest neon-text">
              RESUMEIQ CORE
            </h1>
          </div>

          <button
            onClick={() => setShowProfile(true)}
            className="glass px-5 py-3 rounded-2xl flex items-center gap-3 
              hover:scale-110 transition-all
              shadow-[0_0_60px_rgba(168,85,247,0.8)]
              border border-purple-400/30"
          >
            <UserCircle className="h-9 w-9 text-cyber-purple animate-pulse" />
            <div className="text-left">
              <div className="text-sm font-black tracking-wider">PROFILE</div>
              <div className="text-xs text-purple-300">
                {role === "student" ? "Student Mode" : "Recruiter Mode"}
              </div>
            </div>
          </button>
        </div>
      </header>

      <main className="relative max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

          <div className="lg:col-span-1">
            <div className="glass p-6 rounded-2xl sticky top-24 shadow-[0_0_140px_rgba(168,85,247,0.4)]">
              <div className="flex items-center gap-2 mb-6">
                <Briefcase className="h-7 w-7 text-cyber-purple animate-pulse" />
                <h2 className="text-2xl font-black neon-text">Job Roles</h2>
              </div>

              <div className="space-y-3 max-h-[520px] overflow-y-auto pr-2">
                {Object.keys(JOB_ROLES).map((roleName) => (
                  <button
                    key={roleName}
                    onClick={() => setSelectedRole(roleName)}
                    className={`w-full text-left px-4 py-3 rounded-xl transition-all
                      ${selectedRole === roleName 
                        ? 'bg-cyber-purple text-white' 
                        : 'bg-gray-900/80 text-gray-300 hover:bg-gray-800'}`}
                  >
                    <div className="font-semibold">{roleName}</div>
                    <div className="text-xs text-gray-400">
                      {JOB_ROLES[roleName].core.length} skills
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-8">
            <div className="glass p-10 rounded-3xl shadow-[0_0_200px_rgba(34,211,238,0.4)]">

              <h2 className="text-3xl font-black neon-text mb-8">
                Holographic Resume Analyzer
              </h2>

              <div className="flex gap-3 mb-8">
                <CyberTab active={inputMode === 'upload'} onClick={() => setInputMode('upload')} label="Upload Resume" />
                <CyberTab active={inputMode === 'paste'} onClick={() => setInputMode('paste')} label="Paste Resume" />
              </div>

              {inputMode === 'upload' && <FileUpload onTextExtracted={handleTextExtracted} />}

              {inputMode === 'paste' && (
                <textarea
                  value={manualText}
                  onChange={(e) => setManualText(e.target.value)}
                  className="w-full h-96 p-6 bg-black/60 border border-cyan-400/30 rounded-2xl resize-none"
                  placeholder="Paste resume here..."
                />
              )}

              <div className="mt-12 flex justify-end">
                <button
                  onClick={handleAnalyzeClick}
                  disabled={!canAnalyze}
                  className={`px-12 py-5 rounded-2xl font-black text-xl flex items-center gap-4
                    ${canAnalyze
                      ? 'bg-cyber-green text-cyber-dark'
                      : 'bg-gray-800 text-gray-500 cursor-not-allowed'}`}
                >
                  <Sparkles className="h-7 w-7" />
                  LAUNCH ANALYSIS
                </button>
              </div>
            </div>

            {/* 🔥 SHOW COURSES ONLY FOR STUDENTS */}
            {role === "student" && missingSkills.length > 0 && (
              <CoursesSection missingSkills={missingSkills} />
            )}

          </div>
        </div>
      </main>
    </div>
  );
}

function CyberTab({ active, onClick, label }) {
  return (
    <button
      onClick={onClick}
      className={`px-8 py-4 rounded-xl font-black transition-all
        ${active 
          ? 'bg-cyber-blue text-white' 
          : 'bg-gray-900 text-gray-400 hover:text-white'}`}
    >
      {label}
    </button>
  );
}