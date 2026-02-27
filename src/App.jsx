import AIChatWidget from "./components/AIChatWidget";
import { useAuth } from "./context/AuthContext";
import React, { useState } from 'react';
import LandingPage from './pages/LandingPage'
import { Dashboard } from './pages/Dashboard';
import ResultsPage from "./pages/ResultsPage";
import './index.css';



function App() {

  const [currentPage, setCurrentPage] = useState('landing');
  const [analysisResults, setAnalysisResults] = useState(null);
  const [resumeText, setResumeText] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  
  
  const handleStartDemo = () => {
    setCurrentPage('dashboard');
  };
  
  const handleAnalyze = (text, role) => {
    setResumeText(text);
    setSelectedRole(role);
    // Results will be calculated in ResultsPage
    setCurrentPage('results');
  };
  
  const handleBackToDashboard = () => {
    setCurrentPage('dashboard');
  };
  
  const handleBackToLanding = () => {
    setCurrentPage('landing');
    setResumeText('');
    setSelectedRole('');
    setAnalysisResults(null);
  };
  
  return (
    <div className="min-h-screen bg-cyber-dark text-white">
      {currentPage === 'landing' && (
        <LandingPage onStartDemo={handleStartDemo} />
      )}
      
      {currentPage === 'dashboard' && (
        <Dashboard 
          onAnalyze={handleAnalyze}
          onBack={handleBackToLanding}
        />
      )}
      
      {currentPage === 'results' && (
        <ResultsPage
          resumeText={resumeText}
          jobRole={selectedRole}
          onBack={handleBackToDashboard}
          onNewAnalysis={handleBackToDashboard}
        />
      )}
      <AIChatWidget />
    </div>
  );
}

export default App;
