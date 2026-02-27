/**
 * Resume Scoring Engine
 * Rule-based keyword matching and weighted scoring system
 */

// Job role skill databases with weighted keywords
export const JOB_ROLES = {
  'Frontend Developer': {
    core: ['react', 'javascript', 'typescript', 'vue', 'angular', 'html', 'css', 'redux', 'next.js', 'webpack'],
    secondary: ['responsive', 'ui/ux', 'rest api', 'graphql', 'sass', 'tailwind', 'bootstrap', 'accessibility', 'performance'],
    soft: ['collaboration', 'problem-solving', 'communication', 'agile', 'scrum', 'code review'],
    experience: ['shipped', 'deployed', 'built', 'developed', 'implemented', 'optimized', 'migrated', 'maintained']
  },
  'Backend Developer': {
    core: ['node.js', 'python', 'java', 'go', 'rust', 'c#', 'api', 'database', 'sql', 'nosql'],
    secondary: ['microservices', 'rest', 'graphql', 'docker', 'kubernetes', 'aws', 'azure', 'gcp', 'redis', 'mongodb', 'postgresql'],
    soft: ['architecture', 'scalability', 'problem-solving', 'debugging', 'documentation'],
    experience: ['designed', 'architected', 'scaled', 'optimized', 'deployed', 'maintained', 'integrated']
  },
  'Full Stack Developer': {
    core: ['react', 'node.js', 'javascript', 'typescript', 'python', 'database', 'api', 'frontend', 'backend'],
    secondary: ['aws', 'docker', 'mongodb', 'postgresql', 'redis', 'next.js', 'express', 'rest', 'graphql'],
    soft: ['end-to-end', 'full-stack', 'problem-solving', 'agile', 'collaboration'],
    experience: ['built', 'developed', 'deployed', 'architected', 'implemented', 'shipped']
  },
  'Data Scientist': {
    core: ['python', 'machine learning', 'deep learning', 'tensorflow', 'pytorch', 'scikit-learn', 'pandas', 'numpy'],
    secondary: ['sql', 'statistics', 'data visualization', 'jupyter', 'r', 'spark', 'hadoop', 'nlp', 'computer vision'],
    soft: ['research', 'analytical', 'problem-solving', 'communication', 'collaboration'],
    experience: ['analyzed', 'modeled', 'predicted', 'trained', 'evaluated', 'published', 'researched']
  },
  'AI/ML Engineer': {
    core: ['machine learning', 'deep learning', 'python', 'tensorflow', 'pytorch', 'neural networks', 'ai', 'model'],
    secondary: ['nlp', 'computer vision', 'reinforcement learning', 'mlops', 'kubeflow', 'aws sagemaker', 'transformers'],
    soft: ['research', 'innovation', 'problem-solving', 'experimentation'],
    experience: ['developed', 'trained', 'deployed', 'optimized', 'fine-tuned', 'researched', 'published']
  },
  'DevOps Engineer': {
    core: ['docker', 'kubernetes', 'ci/cd', 'jenkins', 'aws', 'azure', 'gcp', 'terraform', 'ansible'],
    secondary: ['monitoring', 'prometheus', 'grafana', 'linux', 'bash', 'python', 'git', 'nginx'],
    soft: ['automation', 'reliability', 'problem-solving', 'collaboration'],
    experience: ['automated', 'deployed', 'configured', 'managed', 'monitored', 'optimized', 'scaled']
  },
  'Product Manager': {
    core: ['product strategy', 'roadmap', 'requirements', 'stakeholder', 'agile', 'scrum', 'user stories'],
    secondary: ['analytics', 'metrics', 'a/b testing', 'jira', 'figma', 'data-driven', 'market research'],
    soft: ['leadership', 'communication', 'collaboration', 'prioritization', 'decision-making'],
    experience: ['launched', 'defined', 'led', 'managed', 'prioritized', 'analyzed', 'coordinated']
  },
  'UI/UX Designer': {
    core: ['figma', 'sketch', 'adobe xd', 'wireframing', 'prototyping', 'user research', 'usability'],
    secondary: ['design systems', 'typography', 'color theory', 'accessibility', 'responsive design', 'html', 'css'],
    soft: ['creativity', 'empathy', 'collaboration', 'communication', 'problem-solving'],
    experience: ['designed', 'created', 'researched', 'tested', 'iterated', 'collaborated', 'shipped']
  }
};

// Scoring weights
const WEIGHTS = {
  core: 0.40,
  secondary: 0.30,
  soft: 0.15,
  experience: 0.15
};

/**
 * Calculate skill match score for a resume
 * @param {string} resumeText - Resume text content
 * @param {string} jobRole - Selected job role
 * @returns {object} Scoring results
 */
export function calculateScore(resumeText, jobRole) {
  const skills = JOB_ROLES[jobRole];
  if (!skills) {
    throw new Error('Invalid job role');
  }
  
  const normalizedText = resumeText.toLowerCase();
  
  // Count keyword matches
  const matches = {
    core: countMatches(normalizedText, skills.core),
    secondary: countMatches(normalizedText, skills.secondary),
    soft: countMatches(normalizedText, skills.soft),
    experience: countMatches(normalizedText, skills.experience)
  };
  
  // Calculate percentages
  const percentages = {
    core: (matches.core.matched / skills.core.length) * 100,
    secondary: (matches.secondary.matched / skills.secondary.length) * 100,
    soft: (matches.soft.matched / skills.soft.length) * 100,
    experience: (matches.experience.matched / skills.experience.length) * 100
  };
  
  // Calculate weighted final score
  const finalScore = Math.round(
    percentages.core * WEIGHTS.core +
    percentages.secondary * WEIGHTS.secondary +
    percentages.soft * WEIGHTS.soft +
    percentages.experience * WEIGHTS.experience
  );
  
  // Generate insights
  const insights = generateInsights(matches, skills, percentages);
  
  // Detect skill timeline
  const skillTimeline = extractSkillTimeline(resumeText, skills);
  
  return {
    finalScore,
    percentages,
    matches,
    insights,
    skillTimeline,
    jobRole
  };
}

/**
 * Count keyword matches in text
 * @param {string} text - Text to search
 * @param {Array<string>} keywords - Keywords to find
 * @returns {object} Match results
 */
function countMatches(text, keywords) {
  const foundKeywords = [];
  const missingKeywords = [];
  
  keywords.forEach(keyword => {
    // Create regex for whole word or phrase match
    const regex = new RegExp(`\\b${keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
    if (regex.test(text)) {
      const occurrences = (text.match(regex) || []).length;
      foundKeywords.push({ keyword, occurrences });
    } else {
      missingKeywords.push(keyword);
    }
  });
  
  return {
    matched: foundKeywords.length,
    total: keywords.length,
    foundKeywords,
    missingKeywords
  };
}

/**
 * Generate actionable insights
 * @param {object} matches - Match results
 * @param {object} skills - Skill database
 * @param {object} percentages - Score percentages
 * @returns {object} Insights
 */
function generateInsights(matches, skills, percentages) {
  const insights = {
    strengths: [],
    weaknesses: [],
    missing: [],
    suggestions: []
  };
  
  // Identify strengths (>70%)
  if (percentages.core > 70) {
    insights.strengths.push({
      category: 'Core Skills',
      message: 'Strong technical foundation with excellent core skill coverage',
      score: percentages.core
    });
  }
  
  if (percentages.experience > 60) {
    insights.strengths.push({
      category: 'Experience',
      message: 'Well-documented work experience with measurable achievements',
      score: percentages.experience
    });
  }
  
  // Identify weaknesses (30-60%)
  if (percentages.core >= 30 && percentages.core <= 70) {
    insights.weaknesses.push({
      category: 'Core Skills',
      message: 'Core technical skills need strengthening',
      score: percentages.core
    });
  }
  
  if (percentages.secondary < 50) {
    insights.weaknesses.push({
      category: 'Secondary Skills',
      message: 'Limited exposure to complementary technologies',
      score: percentages.secondary
    });
  }
  
  // Missing critical skills
  if (matches.core.missingKeywords.length > 0) {
    insights.missing.push({
      category: 'Core Skills',
      keywords: matches.core.missingKeywords.slice(0, 5),
      message: 'Critical skills not mentioned in resume'
    });
  }
  
  // Generate suggestions
  insights.suggestions = generateSuggestions(matches, percentages);
  
  return insights;
}

/**
 * Generate improvement suggestions
 * @param {object} matches - Match results
 * @param {object} percentages - Score percentages
 * @returns {Array<object>} Suggestions
 */
function generateSuggestions(matches, percentages) {
  const suggestions = [];
  
  if (percentages.experience < 50) {
    suggestions.push({
      priority: 'high',
      title: 'Add Measurable Achievements',
      description: 'Include quantifiable results (e.g., "Improved performance by 40%", "Reduced costs by $50K")',
      impact: '+15 points'
    });
  }
  
  if (matches.core.missingKeywords.length > 3) {
    suggestions.push({
      priority: 'high',
      title: 'Highlight Core Technical Skills',
      description: `Add these important technologies: ${matches.core.missingKeywords.slice(0, 3).join(', ')}`,
      impact: '+20 points'
    });
  }
  
  if (percentages.soft < 40) {
    suggestions.push({
      priority: 'medium',
      title: 'Demonstrate Soft Skills',
      description: 'Include examples of leadership, collaboration, and problem-solving',
      impact: '+10 points'
    });
  }
  
  if (percentages.secondary < 50) {
    suggestions.push({
      priority: 'medium',
      title: 'Expand Technical Breadth',
      description: `Consider adding: ${matches.secondary.missingKeywords.slice(0, 3).join(', ')}`,
      impact: '+12 points'
    });
  }
  
  return suggestions;
}

/**
 * Extract skill timeline from resume
 * @param {string} resumeText - Resume text
 * @param {object} skills - Skill database
 * @returns {Array<object>} Timeline events
 */
function extractSkillTimeline(resumeText, skills) {
  const timeline = [];
  const yearRegex = /\b(19|20)\d{2}\b/g;
  const years = resumeText.match(yearRegex) || [];
  const uniqueYears = [...new Set(years)].sort();
  
  if (uniqueYears.length === 0) {
    return timeline;
  }
  
  const allSkills = [
    ...skills.core,
    ...skills.secondary
  ];
  
  // Simple heuristic: assign skills to years based on proximity in text
  const lines = resumeText.split('\n');
  
  lines.forEach(line => {
    const lineYears = line.match(yearRegex);
    if (lineYears && lineYears.length > 0) {
      const year = lineYears[0];
      const normalizedLine = line.toLowerCase();
      
      allSkills.forEach(skill => {
        if (normalizedLine.includes(skill.toLowerCase())) {
          timeline.push({
            year: parseInt(year),
            skill,
            context: line.substring(0, 100)
          });
        }
      });
    }
  });
  
  return timeline;
}

/**
 * Analyze skill evolution and growth patterns
 * @param {Array<object>} timeline - Skill timeline
 * @returns {object} Evolution analysis
 */
export function analyzeSkillEvolution(timeline) {
  if (timeline.length === 0) {
    return {
      hasData: false,
      message: 'No timeline data available'
    };
  }
  
  const skillsByYear = {};
  const currentYear = new Date().getFullYear();
  
  timeline.forEach(event => {
    if (!skillsByYear[event.year]) {
      skillsByYear[event.year] = new Set();
    }
    skillsByYear[event.year].add(event.skill);
  });
  
  const years = Object.keys(skillsByYear).map(Number).sort();
  const skillGrowth = [];
  
  for (let i = 1; i < years.length; i++) {
    const prevYear = years[i - 1];
    const currYear = years[i];
    const newSkills = [...skillsByYear[currYear]].filter(s => !skillsByYear[prevYear].has(s));
    
    if (newSkills.length > 0) {
      skillGrowth.push({
        year: currYear,
        newSkills,
        status: 'growth'
      });
    }
  }
  
  // Detect stagnation (no new skills in last 2 years)
  const recentYears = years.filter(y => y >= currentYear - 2);
  const hasRecentGrowth = skillGrowth.some(g => g.year >= currentYear - 2);
  
  return {
    hasData: true,
    totalYears: years.length,
    skillGrowth,
    stagnation: !hasRecentGrowth,
    recommendation: !hasRecentGrowth 
      ? 'Consider updating skills - no recent technology adoption detected'
      : 'Strong continuous learning pattern detected'
  };
}

/**
 * Generate resume heatmap data
 * @param {string} resumeText - Resume text
 * @param {object} matches - Match results
 * @returns {Array<object>} Heatmap segments
 */
export function generateHeatmap(resumeText, matches) {
  const allFoundKeywords = [
    ...matches.core.foundKeywords,
    ...matches.secondary.foundKeywords,
    ...matches.experience.foundKeywords
  ];
  
  const heatmap = [];
  const words = resumeText.split(/\s+/);
  
  words.forEach((word, index) => {
    const normalizedWord = word.toLowerCase().replace(/[^a-z0-9]/g, '');
    
    let strength = 'neutral';
    const isCoreSkill = allFoundKeywords.some(kw => 
      kw.keyword.toLowerCase().includes(normalizedWord) || 
      normalizedWord.includes(kw.keyword.toLowerCase())
    );
    
    if (isCoreSkill) {
      strength = 'strong';
    }
    
    heatmap.push({
      word,
      strength,
      index
    });
  });
  
  return heatmap;
}
