

import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, TrendingUp, AlertCircle, CheckCircle, XCircle, Lightbulb, Eye } from 'lucide-react';
import { calculateScore, analyzeSkillEvolution, generateHeatmap } from '../utils/scoringEngine';
import { ScoreVisualization } from '../scenes/ScoreVisualization';
import { SkillTimeline } from '../scenes/SkillTimeline';
import { FloatingResumeCard } from '../scenes/FloatingResumeCard';
import { ScoreRing } from '../scenes/ScoreRing';

import { useAuth } from "../context/AuthContext";

export default function ResultsPage({ resumeText, jobRole, onBack, onNewAnalysis }) {
  const [results, setResults] = useState(null);
  const { role } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [showATSView, setShowATSView] = useState(false);
  const [selectedOrbInfo, setSelectedOrbInfo] = useState(null);
  const [timelineTooltip, setTimelineTooltip] = useState(null);
  const [, forceRender] = useState(0);

  
  const scoreVizRef = useRef(null);
  const scoreSceneRef = useRef(null);
  const timelineVizRef = useRef(null);
  const timelineSceneRef = useRef(null);
  const floatingCardRef = useRef(null);
  const floatingCardSceneRef = useRef(null);
  const scoreRingRef = useRef(null);
  const scoreRingSceneRef = useRef(null);
  
  useEffect(() => {
    // Calculate scores
    const scoreResults = calculateScore(resumeText, jobRole);
    const evolutionAnalysis = analyzeSkillEvolution(scoreResults.skillTimeline);
    const heatmap = generateHeatmap(resumeText, scoreResults.matches);
    
    setResults({
      ...scoreResults,
      evolution: evolutionAnalysis,
      heatmap
    });
  }, [resumeText, jobRole]);
  
  useEffect(() => {
    if (results && activeTab === 'visualization' && scoreVizRef.current && !scoreSceneRef.current) {
      scoreSceneRef.current = new ScoreVisualization(scoreVizRef.current, results);
      
      // Listen for orb clicks
      scoreVizRef.current.addEventListener('orbClicked', (e) => {
        setSelectedOrbInfo(e.detail);
      });
    }
    
    return () => {
      if (scoreSceneRef.current) {
        scoreSceneRef.current.destroy();
        scoreSceneRef.current = null;
      }
    };
  }, [results, activeTab]);
  
  // Initialize floating resume card (lightweight 3D enhancement)
   useEffect(() => {
  if (results && activeTab === 'overview' && floatingCardRef.current && !floatingCardSceneRef.current) {
    floatingCardSceneRef.current = new FloatingResumeCard(floatingCardRef.current, {
      score: results.finalScore
    });

    // ✅ TELL REACT: SCENE IS READY
    forceRender(v => v + 1);
  }

  return () => {
    if (floatingCardSceneRef.current) {
      floatingCardSceneRef.current.destroy();
      floatingCardSceneRef.current = null;
    }
  };
}, [results, activeTab]);

  
  // Initialize score ring (lightweight 3D enhancement)
   useEffect(() => {
  if (results && activeTab === 'overview' && scoreRingRef.current && !scoreRingSceneRef.current) {
    scoreRingSceneRef.current = new ScoreRing(scoreRingRef.current, results.finalScore);

    // ✅ TELL REACT: SCENE IS READY
    forceRender(v => v + 1);
  }

  return () => {
    if (scoreRingSceneRef.current) {
      scoreRingSceneRef.current.destroy();
      scoreRingSceneRef.current = null;
    }
  };
}, [results, activeTab]);

  
  // ✅ FIXED: 3D Skill Evolution Timeline (COPY-PASTE THIS)
useEffect(() => {
  if (!results || activeTab !== 'timeline' || !timelineVizRef.current) return;

  let scene;

  const onShow = (e) => setTimelineTooltip(e.detail);
  const onHide = () => setTimelineTooltip(null);

  const init = () => {
    if (timelineSceneRef.current) return;

    scene = new SkillTimeline(
      timelineVizRef.current,
      results.skillTimeline
    );

    timelineSceneRef.current = scene;

    // ✅ Force correct size AFTER DOM paint
    requestAnimationFrame(() => {
      if (scene?.onResize) {
        scene.onResize();
      }
    });

    timelineVizRef.current.addEventListener('showTooltip', onShow);
    timelineVizRef.current.addEventListener('hideTooltip', onHide);
  };

  // ✅ Delay init by 1 frame so container has size
  requestAnimationFrame(init);

  return () => {
    timelineVizRef.current?.removeEventListener('showTooltip', onShow);
    timelineVizRef.current?.removeEventListener('hideTooltip', onHide);

    if (timelineSceneRef.current) {
      timelineSceneRef.current.destroy();
      timelineSceneRef.current = null;
    }
  };
}, [results, activeTab]);

  
  if (!results) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="spinner w-16 h-16 mx-auto mb-4" />
          <p className="text-gray-400">Analyzing resume...</p>
        </div>
      </div>
    );
  }
  
  const scoreColor = results.finalScore >= 80 ? 'text-cyber-green' : 
                     results.finalScore >= 60 ? 'text-cyber-blue' :
                     results.finalScore >= 40 ? 'text-yellow-500' : 'text-cyber-pink';
  
  return (
    <div className="min-h-screen bg-cyber-dark">
      {/* Header */}
      <header className="glass-strong border-b border-white/10 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
              Back to Dashboard
            </button>
            
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-sm text-gray-400">Job Role</div>
                <div className="font-bold text-cyber-purple">{jobRole}</div>
              </div>
              
              <div className="h-10 w-px bg-gray-600" />
              
              <div className="text-right">
                <div className="text-sm text-gray-400">Overall Score</div>
                <div className={`text-2xl font-bold ${scoreColor}`}>
                  {results.finalScore}/100
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>
      
      {/* Tabs */}
      <div className="glass-strong border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-1">
            <TabButton 
              active={activeTab === 'overview'} 
              onClick={() => setActiveTab('overview')}
            >
              📊 Overview
            </TabButton>
            <TabButton 
              active={activeTab === 'visualization'} 
              onClick={() => setActiveTab('visualization')}
            >
              🎯 3D Score Breakdown
            </TabButton>
            <TabButton 
              active={activeTab === 'timeline'} 
              onClick={() => setActiveTab('timeline')}
            >
              ⏳ Skill Timeline
            </TabButton>
            <TabButton 
              active={activeTab === 'insights'} 
              onClick={() => setActiveTab('insights')}
            >
              💡 Insights
            </TabButton>
            <TabButton 
              active={activeTab === 'heatmap'} 
              onClick={() => setActiveTab('heatmap')}
            >
              🔥 Resume Heatmap

            </TabButton>
            {role === "student" && (
  <>
    <TabButton 
      active={activeTab === 'courses'} 
      onClick={() => setActiveTab('courses')}
    >
      🎓 Courses
    </TabButton>

    <TabButton 
      active={activeTab === 'jobs'} 
      onClick={() => setActiveTab('jobs')}
    >
      💼 Find Jobs
    </TabButton>
  </>
)}
          </div>
        </div>
      </div>
      
      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Score Display with 3D Enhancements */}
            <div className="glass p-8 rounded-xl">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold mb-2">Resume Relevance Score</h2>
                <p className="text-gray-400">For {jobRole} position</p>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Left: 3D Score Ring */}
                <div className="flex flex-col items-center">
                  
                  {/* SCORE NUMBER OVERLAY (FIX) */}
 <div className="w-full h-80 rounded-lg bg-black/20 relative flex items-center justify-center">
  <CircularScore score={results.finalScore} />
</div>

                  <p className="text-sm text-gray-400 mt-4">3D Score Ring Visualization</p>
                </div>
                
                {/* Right: 3D Floating Card */}
                <div className="flex flex-col items-center">
                  <div 
                    ref={floatingCardRef}
                    className="w-full h-80 rounded-lg bg-black/20 relative"
                  >
                    {!floatingCardSceneRef.current && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="spinner w-12 h-12" />
                      </div>
                    )}
                    {/* Overlay score text on card */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="text-center">
                        <div className={`text-6xl font-bold ${scoreColor}`}>
                          {results.finalScore}
                        </div>
                        <div className="text-gray-400 text-sm mt-2">out of 100</div>
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-gray-400 mt-4">3D Floating Resume Card</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
                <ScoreCard 
                  label="Core Skills" 
                  score={Math.round(results.percentages.core)} 
                  color="blue"
                />
                <ScoreCard 
                  label="Secondary Skills" 
                  score={Math.round(results.percentages.secondary)} 
                  color="purple"
                />
                <ScoreCard 
                  label="Soft Skills" 
                  score={Math.round(results.percentages.soft)} 
                  color="green"
                />
                <ScoreCard 
                  label="Experience" 
                  score={Math.round(results.percentages.experience)} 
                  color="pink"
                />
              </div>
            </div>
            
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <StatCard
                icon={<CheckCircle className="h-6 w-6 text-cyber-green" />}
                title="Skills Matched"
                value={`${results.matches.core.matched + results.matches.secondary.matched}`}
                subtitle="keywords found"
              />
              <StatCard
                icon={<XCircle className="h-6 w-6 text-cyber-pink" />}
                title="Skills Missing"
                value={`${results.matches.core.missingKeywords.length}`}
                subtitle="core skills needed"
              />
              <StatCard
                icon={<TrendingUp className="h-6 w-6 text-cyber-blue" />}
                title="Improvement Potential"
                value={`+${Math.max(0, 90 - results.finalScore)}`}
                subtitle="points possible"
              />
            </div>
          </div>
        )}
        
        {/* 3D Visualization Tab */}
        {activeTab === 'visualization' && (
          <div className="space-y-6">
            <div className="glass p-6 rounded-xl">
              <h2 className="text-2xl font-bold mb-4">Interactive 3D Score Breakdown</h2>
              <p className="text-gray-400 mb-6">
                Drag to rotate • Scroll to zoom • Click orbs for details
              </p>
              
               <div 
  ref={scoreVizRef} 
  className="w-full h-[600px] rounded-lg bg-black/20 relative overflow-hidden"
>
  {/* Existing loader (unchanged) */}
  {!scoreSceneRef.current && (
    <Simple3DScoreBreakdown results={results} />
  )}
</div>

              
              {selectedOrbInfo && (
                <div className="mt-6 glass-strong p-6 rounded-lg">
                  <h3 className="text-xl font-bold mb-2">{selectedOrbInfo.category}</h3>
                  <div className="text-4xl font-bold text-cyber-blue mb-4">
                    {Math.round(selectedOrbInfo.score)}%
                  </div>
                  <p className="text-gray-400">
                    {selectedOrbInfo.category === 'Overall Score' 
                      ? `Your resume scores ${Math.round(selectedOrbInfo.score)}% for the ${jobRole} position`
                      : `Your ${selectedOrbInfo.category.toLowerCase()} match ${Math.round(selectedOrbInfo.score)}% of requirements`}
                  </p>
                </div>
              )}
            </div>
            
            {/* ATS View Toggle */}
            <div className="glass p-6 rounded-xl">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Eye className="h-5 w-5 text-cyber-purple" />
                  <h3 className="text-xl font-bold">Recruiter Eye View</h3>
                </div>
                <button
                  onClick={() => setShowATSView(!showATSView)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all
                            ${showATSView ? 'bg-cyber-purple text-white' : 'bg-gray-700 text-gray-300'}`}
                >
                  {showATSView ? 'Hide' : 'Show'} ATS Analysis
                </button>
              </div>
              
              {showATSView && (
                <div className="bg-black/30 p-6 rounded-lg border border-cyber-purple/30">
                  <h4 className="font-bold mb-3">How ATS Systems See Your Resume:</h4>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-cyber-blue rounded-full mt-1.5 flex-shrink-0" />
                      <span><strong>Keyword Matching:</strong> ATS scans for exact matches from job description</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-cyber-blue rounded-full mt-1.5 flex-shrink-0" />
                      <span><strong>Scoring Algorithm:</strong> Weights core skills {(0.4 * 100)}%, secondary {(0.3 * 100)}%</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-cyber-blue rounded-full mt-1.5 flex-shrink-0" />
                      <span><strong>Experience Markers:</strong> Looks for action verbs like "built", "led", "improved"</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-cyber-blue rounded-full mt-1.5 flex-shrink-0" />
                      <span><strong>Ranking:</strong> Your score determines position in recruiter queue</span>
                    </li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}
        
        {/* Timeline Tab */}
        {activeTab === 'timeline' && (
          <div className="space-y-6">
            <div className="glass p-6 rounded-xl">
              <h2 className="text-2xl font-bold mb-4">3D Skill Evolution Timeline</h2>
              <p className="text-gray-400 mb-6">
                Track how your skills have grown over time • Drag to explore • Hover for details
              </p>
              
              {results.skillTimeline.length > 0 ? (
                <>
                  <div 
                    ref={timelineVizRef} 
                    className="w-full h-[600px] rounded-lg bg-black/20 relative"
                  >
                    {!timelineSceneRef.current && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="spinner w-12 h-12" />
                      </div>
                    )}
                    
                    {timelineTooltip && (
                      <div className="absolute top-4 left-4 glass-strong p-4 rounded-lg max-w-xs">
                        <div className="font-bold text-cyber-blue mb-1">{timelineTooltip.skill}</div>
                        <div className="text-sm text-gray-400">Year: {timelineTooltip.year}</div>
                        <div className="text-sm text-gray-400">Status: {timelineTooltip.status}</div>
                      </div>
                    )}
                  </div>
                  
                  {results.evolution.hasData && (
                    <div className="mt-6 glass-strong p-6 rounded-lg">
                      <h3 className="text-xl font-bold mb-3">Skill Growth Analysis</h3>
                      <div className="space-y-3">
                        <div className="flex items-start gap-2">
                          <div className={`w-3 h-3 rounded-full mt-1 ${
                            results.evolution.stagnation ? 'bg-yellow-500' : 'bg-cyber-green'
                          }`} />
                          <div>
                            <div className="font-medium">{results.evolution.recommendation}</div>
                            <div className="text-sm text-gray-400">
                              Timeline spans {results.evolution.totalYears} years
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-12 text-gray-400">
                  <p>No timeline data available</p>
                  <p className="text-sm mt-2">Include years in your resume to see skill evolution</p>
                </div>
              )}
            </div>
          </div>
        )}
        
        {/* Insights Tab */}
        {activeTab === 'insights' && (
          <div className="space-y-6">
            {/* Strengths */}
            {results.insights.strengths.length > 0 && (
              <div className="glass p-6 rounded-xl">
                <div className="flex items-center gap-2 mb-4">
                  <CheckCircle className="h-6 w-6 text-cyber-green" />
                  <h3 className="text-xl font-bold">Strengths</h3>
                </div>
                <div className="space-y-3">
                  {results.insights.strengths.map((strength, i) => (
                    <InsightCard key={i} type="success" data={strength} />
                  ))}
                </div>
              </div>
            )}
            
            {/* Weaknesses */}
            {results.insights.weaknesses.length > 0 && (
              <div className="glass p-6 rounded-xl">
                <div className="flex items-center gap-2 mb-4">
                  <AlertCircle className="h-6 w-6 text-yellow-500" />
                  <h3 className="text-xl font-bold">Areas for Improvement</h3>
                </div>
                <div className="space-y-3">
                  {results.insights.weaknesses.map((weakness, i) => (
                    <InsightCard key={i} type="warning" data={weakness} />
                  ))}
                </div>
              </div>
            )}
            
            {/* Missing Skills */}
            {results.insights.missing.length > 0 && (
              <div className="glass p-6 rounded-xl">
                <div className="flex items-center gap-2 mb-4">
                  <XCircle className="h-6 w-6 text-cyber-pink" />
                  <h3 className="text-xl font-bold">Missing Critical Skills</h3>
                </div>
                <div className="space-y-3">
                  {results.insights.missing.map((missing, i) => (
                    <div key={i} className="bg-cyber-pink/10 border border-cyber-pink/30 p-4 rounded-lg">
                      <div className="font-medium mb-2">{missing.category}</div>
                      <div className="text-sm text-gray-400 mb-2">{missing.message}</div>
                      <div className="flex flex-wrap gap-2">
                        {missing.keywords.map((kw, j) => (
                          <span key={j} className="px-2 py-1 bg-cyber-pink/20 rounded text-xs">
                            {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Suggestions */}
            {results.insights.suggestions.length > 0 && (
              <div className="glass p-6 rounded-xl">
                <div className="flex items-center gap-2 mb-4">
                  <Lightbulb className="h-6 w-6 text-cyber-blue" />
                  <h3 className="text-xl font-bold">Actionable Suggestions</h3>
                </div>
                <div className="space-y-4">
                  {results.insights.suggestions.map((suggestion, i) => (
                    <SuggestionCard key={i} suggestion={suggestion} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
        
        {/* Heatmap Tab */}
        {activeTab === 'heatmap' && (
          <div className="glass p-6 rounded-xl">
            <h2 className="text-2xl font-bold mb-4">Resume Keyword Heatmap</h2>
            <p className="text-gray-400 mb-6">
              <span className="text-cyber-green">■</span> Strong keywords •
              <span className="text-gray-400 ml-2">■</span> Neutral text
            </p>
            
            <div className="bg-black/30 p-6 rounded-lg max-h-96 overflow-y-auto font-mono text-sm leading-relaxed">
              {results.heatmap.map((item, i) => (
                <span
                  key={i}
                  className={`${
                    item.strength === 'strong' ? 'bg-cyber-green/30 text-cyber-green font-semibold' : ''
                  }`}
                >
                  {item.word}{' '}
                </span>
              ))}
            </div>
          </div>
        )}
        {/* Courses Tab */}
{activeTab === 'courses' && role === "student" && (
  <div className="glass p-6 rounded-xl">
    <h2 className="text-2xl font-bold mb-6">Recommended Free Courses</h2>

    <div className="grid md:grid-cols-2 gap-6">
      {results.insights.missing.map((missing, i) => (
        <div key={i} className="glass-strong p-5 rounded-lg border border-cyber-blue/30">
          <h3 className="font-bold mb-3">{missing.category}</h3>

          {missing.keywords.map((skill, j) => (
            <div key={j} className="mb-3">
              <div className="text-gray-400 text-sm">{skill}</div>

              <a
                href={`https://www.youtube.com/results?search_query=${skill}+full+course`}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-cyber-blue hover:underline text-sm"
              >
                ▶ Free YouTube Course
              </a>

              <a
                href={`https://www.coursera.org/search?query=${skill}`}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-cyber-purple hover:underline text-sm"
              >
                📚 Coursera Course
              </a>
            </div>
          ))}
        </div>
      ))}
    </div>
  </div>
)}

{/* Find Jobs Tab */}
{activeTab === 'jobs' && role === "student" && (
  <div className="glass p-6 rounded-xl">
    <h2 className="text-2xl font-bold mb-6">Available Jobs for {jobRole}</h2>

    <div className="grid md:grid-cols-2 gap-6">

      <div className="glass-strong p-6 rounded-lg border border-cyber-purple/30">
        <h3 className="text-lg font-bold mb-2">{jobRole}</h3>
        <p className="text-sm text-gray-400 mb-3">LinkedIn Jobs</p>

        <a
          href={`https://www.linkedin.com/jobs/search/?keywords=${jobRole}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-cyber-blue hover:underline"
        >
          Apply on LinkedIn
        </a>
      </div>

      <div className="glass-strong p-6 rounded-lg border border-cyber-purple/30">
        <h3 className="text-lg font-bold mb-2">{jobRole}</h3>
        <p className="text-sm text-gray-400 mb-3">Indeed Jobs</p>

        <a
          href={`https://www.indeed.com/jobs?q=${jobRole}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-cyber-blue hover:underline"
        >
          Apply on Indeed
        </a>
      </div>

    </div>
  </div>
)}


      </main>
    </div>
  );
}

function TabButton({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`px-6 py-3 font-medium transition-all border-b-2
                ${active 
                  ? 'border-cyber-blue text-white' 
                  : 'border-transparent text-gray-400 hover:text-white'}`}
    >
      {children}
    </button>
  );
}

function CircularScore({ score }) {
  const circumference = 2 * Math.PI * 90;
  const offset = circumference - (score / 100) * circumference;
  
  let color;
  if (score >= 80) color = '#06ffa5';
  else if (score >= 60) color = '#00d4ff';
  else if (score >= 40) color = '#ffa500';
  else color = '#ff006e';
  
  return (
    <div className="relative">
      <svg className="transform -rotate-90 w-64 h-64">
        <circle
          cx="128"
          cy="128"
          r="90"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="20"
          fill="none"
        />
        <circle
          cx="128"
          cy="128"
          r="90"
          stroke={color}
          strokeWidth="20"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-1000"
          style={{ filter: `drop-shadow(0 0 10px ${color})` }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <div className="text-5xl font-bold" style={{ color }}>{score}</div>
          <div className="text-gray-400 text-sm">out of 100</div>
        </div>
      </div>
    </div>
  );
}

function ScoreCard({ label, score, color }) {
  const colors = {
    blue: 'border-cyber-blue text-cyber-blue',
    purple: 'border-cyber-purple text-cyber-purple',
    green: 'border-cyber-green text-cyber-green',
    pink: 'border-cyber-pink text-cyber-pink'
  };
  
  return (
    <div className={`glass-strong p-4 rounded-lg border ${colors[color]}`}>
      <div className="text-sm text-gray-400 mb-1">{label}</div>
      <div className={`text-3xl font-bold ${colors[color]}`}>{score}%</div>
    </div>
  );
}

function StatCard({ icon, title, value, subtitle }) {
  return (
    <div className="glass p-6 rounded-xl">
      <div className="flex items-start gap-4">
        <div className="p-3 bg-black/30 rounded-lg">
          {icon}
        </div>
        <div className="flex-1">
          <div className="text-sm text-gray-400 mb-1">{title}</div>
          <div className="text-3xl font-bold mb-1">{value}</div>
          <div className="text-xs text-gray-500">{subtitle}</div>
        </div>
      </div>
    </div>
  );
}

function InsightCard({ type, data }) {
  const styles = {
    success: 'bg-cyber-green/10 border-cyber-green/30',
    warning: 'bg-yellow-500/10 border-yellow-500/30'
  };
  
  return (
    <div className={`border p-4 rounded-lg ${styles[type]}`}>
      <div className="font-medium mb-1">{data.category}</div>
      <div className="text-sm text-gray-400">{data.message}</div>
      <div className="text-sm font-bold mt-2">{Math.round(data.score)}%</div>
    </div>
  );
}

function SuggestionCard({ suggestion }) {
  const priorityColors = {
    high: 'border-cyber-pink text-cyber-pink',
    medium: 'border-yellow-500 text-yellow-500',
    low: 'border-cyber-blue text-cyber-blue'
  };
  
  return (
    <div className={`glass-strong p-5 rounded-lg border-l-4 ${priorityColors[suggestion.priority]}`}>
      <div className="flex items-start justify-between mb-2">
        <h4 className="font-bold text-lg">{suggestion.title}</h4>
        <span className="text-sm px-2 py-1 bg-black/30 rounded">
          {suggestion.impact}
        </span>
      </div>
      <p className="text-gray-400 text-sm">{suggestion.description}</p>
    </div>
  );
}

//Extra for 3d view
function Simple3DScoreBreakdown({ results }) {
  const items = [
    { label: 'Core Skills', value: results.percentages.core, color: '#00d4ff' },
    { label: 'Secondary', value: results.percentages.secondary, color: '#a855f7' },
    { label: 'Soft Skills', value: results.percentages.soft, color: '#06ffa5' },
    { label: 'Experience', value: results.percentages.experience, color: '#ff006e' }
  ];

  return (
    <div
      className="absolute inset-0 flex items-center justify-center gap-10"
      style={{ perspective: '1200px' }}
    >
      {items.map((item, i) => (
        <div
          key={i}
          className="w-40 h-40 rounded-xl flex flex-col items-center justify-center"
          style={{
            background: 'rgba(0,0,0,0.4)',
            border: `1px solid ${item.color}55`,
            boxShadow: `0 40px 80px ${item.color}40`,
            transformStyle: 'preserve-3d',
            animation: `float3d ${5 + i}s ease-in-out infinite`
          }}
        >
          <div
            className="text-4xl font-bold"
            style={{ color: item.color }}
          >
            {Math.round(item.value)}%
          </div>
          <div className="text-xs text-gray-400 mt-2 tracking-widest">
            {item.label}
          </div>
        </div>
      ))}
    </div>
  );
}


 
// ✅ ADD-ON: 3D Animated Insight Card (DO NOT MODIFY OTHERS)
function Insight3DCard({ icon, title, children, accent = '#00d4ff' }) {
  return (
    <div
      className="relative rounded-xl p-6 transition-all duration-500"
      style={{
        background: 'rgba(0,0,0,0.45)',
        border: `1px solid ${accent}40`,
        boxShadow: `0 30px 80px ${accent}35`,
        transformStyle: 'preserve-3d'
      }}
    >
      <div
        className="absolute inset-0 rounded-xl pointer-events-none"
        style={{
          background: `radial-gradient(circle at top left, ${accent}30, transparent 60%)`
        }}
      />

      <div className="flex items-center gap-3 mb-4">
        <div
          className="p-3 rounded-lg"
          style={{
            background: `${accent}20`,
            boxShadow: `0 0 25px ${accent}80`
          }}
        >
          {icon}
        </div>
        <h3 className="text-xl font-bold">{title}</h3>
      </div>

      <div className="space-y-4">
        {children}
      </div>
    </div>
  );
}

// ✅ 3D Animated Heatmap Wrapper (ADD-ON ONLY)
function Heatmap3DWrapper({ children }) {
  return (
    <div
      className="relative rounded-xl p-6 transition-all duration-700"
      style={{
        background: 'rgba(0,0,0,0.45)',
        border: '1px solid rgba(0,212,255,0.35)',
        boxShadow: '0 40px 100px rgba(0,212,255,0.25)',
        transformStyle: 'preserve-3d'
      }}
    >
      <div
        className="absolute inset-0 rounded-xl pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at top left, rgba(0,212,255,0.25), transparent 60%)'
        }}
      />
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}

 