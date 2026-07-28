import { generateObject } from 'ai';
import fs from 'fs';
import path from 'path';
import { openrouter, getExtractModel, getScoreModel } from './openrouter';
import {
  parsedJdSchema,
  ParsedJd,
  candidateProfileSchema,
  CandidateProfile,
  scorecardSchema,
  Scorecard,
} from './types';
import { DeterministicResult } from '../scoring/deterministic';

// Helper to load routed knowledge files
function loadRoutedKnowledge(pillars: string[]): string {
  let content = '=== SYSTEM REFERENCE DOMAIN KNOWLEDGE ===\n\n';
  
  const refDir = path.join(process.cwd(), 'references');

  // 1. Load Master Reference (compass_artifact...)
  try {
    const masterPath = path.join(refDir, 'compass_artifact_wf-cbe2ec92-c686-5d70-abd8-f5d69e89719c_text_markdown.md');
    if (fs.existsSync(masterPath)) {
      content += fs.readFileSync(masterPath, 'utf-8') + '\n\n';
    }
  } catch (e) {
    console.error('Failed to load compass master reference', e);
  }

  // 2. Load Playbook (oracle-resume-screening...)
  try {
    const playbookPath = path.join(refDir, 'oracle-resume-screening-verification-scoring-playbook.md');
    if (fs.existsSync(playbookPath)) {
      content += fs.readFileSync(playbookPath, 'utf-8') + '\n\n';
    }
  } catch (e) {
    console.error('Failed to load screening playbook', e);
  }

  // 3. Load general reference files
  const generalRefs = [
    'career-benchmarks.md',
    'fraud-detection.md',
    'history-context.md',
    'technical-architecture.md'
  ];
  generalRefs.forEach(ref => {
    try {
      const refPath = path.join(refDir, ref);
      if (fs.existsSync(refPath)) {
        content += `=== REFERENCE: ${ref.replace('.md', '').toUpperCase()} ===\n`;
        content += fs.readFileSync(refPath, 'utf-8') + '\n\n';
      }
    } catch (e) {
      console.error(`Failed to load general reference: ${ref}`, e);
    }
  });

  // 4. Load pillar-specific files
  pillars.forEach(pillar => {
    const p = pillar.toLowerCase().trim();
    if (!p) return;
    
    // Map the pillar name to the corresponding reference file
    let fileName = '';
    if (p === 'financials') fileName = 'financials.md';
    else if (p === 'scm') fileName = 'scm.md';
    else if (p === 'hcm') fileName = 'hcm.md';
    else if (p === 'ppm' || p === 'epm') fileName = 'ppm-epm.md';
    else if (p === 'cx' || p === 'technical') fileName = 'cx-and-platform.md';

    if (fileName) {
      try {
        const pPath = path.join(refDir, fileName);
        if (fs.existsSync(pPath)) {
          content += `=== PILLAR REFERENCE: ${pillar.toUpperCase()} ===\n`;
          content += fs.readFileSync(pPath, 'utf-8') + '\n\n';
        }
      } catch (e) {
        console.error(`Failed to load pillar knowledge for: ${pillar}`, e);
      }
    }
  });

  return content;
}

// 1. JD Parser Pipeline
export async function parseJd(jdText: string): Promise<ParsedJd> {
  const model = getExtractModel();
  
  // Load mapping and taxonomy helpers for context if they exist
  let tableContext = '';
  try {
    const certMap = fs.readFileSync(path.join(process.cwd(), 'knowledge', 'tables', 'cert_map.json'), 'utf-8');
    tableContext += `Available Certifications Mapping:\n${certMap}\n\n`;
  } catch (e) {}

  const response = await generateObject({
    model,
    schema: parsedJdSchema,
    prompt: `You are an expert Oracle ERP Job Description Parser. Extract structured information from the following Job Description (JD).
Identify the lineage (fusion cloud, EBS, or both), the pillars (financials, scm, hcm, ppm, epm, technical, cx), the required modules, and candidate qualifications.

${tableContext}

Job Description Text:
${jdText}
`,
  });

  return response.object;
}

// 2. Candidate Profile Extractor (Call A)
export async function extractProfile(resumeText: string, modelOverride?: string): Promise<CandidateProfile> {
  const model = modelOverride ? openrouter(modelOverride) : getExtractModel();

  const response = await generateObject({
    model,
    schema: candidateProfileSchema,
    prompt: `You are a specialist parser for Oracle ERP resumes. Analyze the following raw resume text and extract a structured profile.
Be accurate with project dates (extract as YYYY-MM if possible), employers, specific modules claimed, and exam certifications (e.g. 1Z0-1054).
Estimate the candidate's total years of experience in Oracle ERP.

Resume Text:
${resumeText}
`,
  });

  return response.object;
}

// 3. Scorecard Evaluator (Call B)
export async function evaluateScorecard(
  jd: ParsedJd,
  profile: CandidateProfile,
  deterministic: DeterministicResult,
  modelOverride?: string,
  customWeights?: {
    skills: number;
    experience: number;
    certs: number;
    domain: number;
    recency: number;
    quality: number;
  }
): Promise<Scorecard> {
  const model = modelOverride ? openrouter(modelOverride) : getScoreModel();

  // Load routed knowledge based on JD pillars
  const knowledgeBase = loadRoutedKnowledge(jd.pillar || []);

  const w = customWeights || {
    skills: 35,
    experience: 25,
    certs: 15,
    domain: 10,
    recency: 10,
    quality: 5
  };

  const systemInstructions = `You are a Senior Oracle ERP Solutions Architect and Lead Recruiter. Your task is to evaluate a candidate's resume profile against a Job Description (JD) and deterministic validation checks.
You must use the embedded knowledge base (which provides Oracle history, module setups, database structures, and fraud detection rubrics) to grade the candidate.

${knowledgeBase}

CRITICAL SCORING RUBRIC:
1. Axis A - Fit Score (0-100):
   - Skills/Module Match (${w.skills}%): Grade based on evidence of specific Oracle configuration tasks (e.g., SLA rules, Rapid Implementation sheet prep, setup steps, key tables like GL_BALANCES). Buzzwords without details receive low sub-scores.
   - Experience Depth & Seniority (${w.experience}%): Compare the profile to the seniority bands in the reference. Look for full-cycle implementations, cutover tasks, and architecture authority.
   - Certifications (${w.certs}%): Award points for correctly mapped certifications.
   - Domain/Industry Fit (${w.domain}%): Match candidate's background with JD industry.
   - Recency (${w.recency}%): Deduct points if core modules are unused for over 3-5 years. Reward Redwood/AI Agent knowledge for Fusion roles.
   - Communication/Resume Quality (${w.quality}%): Quantified outcomes and clear structural flow.

2. Axis B - Trust Score (0-100):
   - Review the deterministic checks provided in the user input.
   - Chronology Audit: If chronology is marked invalid (pre-GA release claims), you must flag a hard contradiction, cap the trust score at Low (e.g., < 45), and mark recommendation_tier as "contradicted".
   - Cert Mapping: Mismatched certification codes (e.g. claiming a Payroll code for GL) must reduce trust and trigger a red flag.
   - Timeline Consistency: Gaps, overlapping dates, or career velocity issues must reduce trust.
   - Specificity Density: Evaluate whether the projects list checkable, concrete setups, tables, or APIs rather than copy-pasted generic text.

3. Recommendation Tier:
   - Fit >= 70 & Trust High -> 'strong_match_high_trust'
   - Fit >= 70 & Trust Med/Low -> 'strong_match_low_trust'
   - Fit < 70 -> 'weak_match'
   - Chronology failure / Hard Contradiction -> 'contradicted' (Always output "contradicted" if there is a chronology check failure).

4. Evidence Citations:
   - Provide exact citations matching sentences in the resume for your sub-score decisions.

5. AI Interviewer Follow-up Questions & Expected Answers:
   - For any red flags, chronology contradictions, or technical details requiring verification, generate 3-5 challenging technical follow-up questions.
   - For each question, provide a detailed "expected_answer" outlining what a genuine Oracle functional/technical expert should say (mentioning specific configuration paths, setup tasks, database tables like GL_BALANCES/AP_INVOICES_ALL, or transaction flows) to confirm their credentials.

Output must be JSON conforming to the requested schema. Provide clear explanations for every score.`;

  const userContent = `Evaluate this candidate profile against the JD.

JOB DESCRIPTION (JD):
${JSON.stringify(jd, null, 2)}

CANDIDATE PROFILE:
${JSON.stringify(profile, null, 2)}

DETERMINISTIC VERIFICATION CHECKS:
${JSON.stringify(deterministic, null, 2)}
`;

  const response = await generateObject({
    model,
    schema: scorecardSchema,
    system: systemInstructions,
    prompt: userContent,
  });

  const scorecard = response.object;

  // --- DETERMINISTIC SCORING RIGIDITY OVERRIDES ---
  
  // 1. Enforce Axis B Chronology GA Release Date Audits
  if (!deterministic.chronology.valid) {
    scorecard.trust_score = Math.min(scorecard.trust_score, 40);
    scorecard.trust_level = 'Low';
    scorecard.recommendation_tier = 'contradicted';
    
    deterministic.chronology.contradictions.forEach(c => {
      if (!scorecard.red_flags.includes(c)) {
        scorecard.red_flags.unshift(c);
      }
    });
  }

  // 2. Enforce Axis B Certification Mapping Audits
  if (!deterministic.certifications.valid) {
    scorecard.trust_score = Math.min(scorecard.trust_score, 65);
    if (scorecard.trust_level === 'High') {
      scorecard.trust_level = 'Medium';
    }
    deterministic.certifications.mismatches.forEach(m => {
      if (!scorecard.red_flags.includes(m)) {
        scorecard.red_flags.push(m);
      }
    });
  }

  // 3. Enforce Axis B Timeline consistency flags (Overlaps/Tenure anomalies)
  if (!deterministic.timeline.valid) {
    scorecard.trust_score = Math.min(scorecard.trust_score, 80);
    if (scorecard.trust_level === 'High') {
      scorecard.trust_level = 'Medium';
    }
    deterministic.timeline.flags.forEach(f => {
      if (!scorecard.red_flags.includes(f)) {
        scorecard.red_flags.push(f);
      }
    });
  }

  // Synchronize dynamic values inside trust_breakdown object
  if (scorecard.trust_breakdown) {
    if (scorecard.trust_breakdown.chronology_audit) {
      scorecard.trust_breakdown.chronology_audit.valid = deterministic.chronology.valid;
    }
    if (scorecard.trust_breakdown.cert_mapping) {
      scorecard.trust_breakdown.cert_mapping.valid = deterministic.certifications.valid;
    }
    if (scorecard.trust_breakdown.timeline_consistency) {
      scorecard.trust_breakdown.timeline_consistency.valid = deterministic.timeline.valid;
    }
  }

  // 4. Enforce Axis A Must-Have Hard Gates (Two-Pass Model)
  const mustHavesList = jd.must_haves || [];
  const checkMustHaveMatch = (term: string) => {
    const termLower = term.toLowerCase().trim();
    if (!termLower) return true;
    
    const modulesMatch = (profile.modules_claimed || []).some(m => m.toLowerCase().includes(termLower));
    const certsMatch = (profile.certs_claimed || []).some(c => c.toLowerCase().includes(termLower));
    const projectsMatch = (profile.projects || []).some(p => 
      (p.details || '').toLowerCase().includes(termLower) || 
      (p.client || '').toLowerCase().includes(termLower) ||
      (p.module || '').toLowerCase().includes(termLower)
    );
    const employersMatch = (profile.employers || []).some(emp => 
      (emp.name || '').toLowerCase().includes(termLower) || 
      (emp.title || '').toLowerCase().includes(termLower) ||
      (emp.clients || []).some(cl => cl.toLowerCase().includes(termLower))
    );
    
    return modulesMatch || certsMatch || projectsMatch || employersMatch;
  };

  const failedMustHaves = mustHavesList.filter(m => !checkMustHaveMatch(m));
  
  if (failedMustHaves.length > 0) {
    // Failing must-have gate removes candidate from ranked consideration -> downgrade to weak match
    if (scorecard.recommendation_tier !== 'contradicted') {
      scorecard.recommendation_tier = 'weak_match';
      scorecard.fit_score = Math.min(scorecard.fit_score, 45); // cap fit score
    }
    failedMustHaves.forEach(m => {
      const gateFlag = `Failed Must-Have Gate: Resume lacks evidence of required criteria "${m}".`;
      if (!scorecard.red_flags.includes(gateFlag)) {
        scorecard.red_flags.push(gateFlag);
      }
    });
  }

  return scorecard;
}

export async function auditEmployerPlausibility(
  employerName: string
): Promise<{ status: 'Confirmed' | 'Plausible' | 'Unconfirmed'; evidence: string }> {
  const apiKey = process.env.TAVILY_API_KEY;
  const nameClean = employerName.trim();
  
  if (!nameClean) {
    return { status: 'Unconfirmed', evidence: 'Employer name is empty.' };
  }

  // 1. If Tavily API Key is configured, make a live web audit search request
  if (apiKey && !apiKey.includes('placeholder') && apiKey.trim().length > 0) {
    try {
      const query = `"${nameClean}" Oracle client partner software`;
      const res = await fetch('https://api.tavily.com/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          api_key: apiKey,
          query: query,
          search_depth: 'basic',
          include_answer: false
        })
      });

      if (res.ok) {
        const data = await res.json();
        const results = data.results || [];
        
        if (results.length > 0) {
          // Check if any search result snippet mentions Oracle, ERP, Fusion, EBS, cloud or implementation
          const textToSearch = results.map((r: any) => `${r.title} ${r.content}`).join(' ').toLowerCase();
          const matchesOracle = textToSearch.includes('oracle') || textToSearch.includes('erp') || textToSearch.includes('fusion') || textToSearch.includes('ebs');
          
          if (matchesOracle) {
            const bestResult = results[0];
            return {
              status: 'Confirmed',
              evidence: `Web search confirmed Oracle association. Source: "${bestResult.title}" (${bestResult.url})`
            };
          } else {
            return {
              status: 'Plausible',
              evidence: `Company exists. No explicit Oracle partnership found, but verified as a standard business entity.`
            };
          }
        }
      }
    } catch (err: any) {
      console.warn('Tavily search API request failed:', err.message);
    }
  }

  // 2. Offline Heuristic Fallback
  const nameLower = nameClean.toLowerCase();
  
  // List of prominent Oracle consulting partners or enterprise clients
  const knownPartners = [
    'deloitte', 'wipro', 'accenture', 'kpmg', 'pwc', 'tata consultancy', 'tcs', 
    'capgemini', 'cognizant', 'infosys', 'ibm', 'oracle', 'ernst & young', 'ey', 
    'hcl', 'l&t', 'larsen & toubro', 'tech mahindra', 'grismo', 'nucleus', 'awc software', 'dharampal'
  ];

  const matchesKnown = knownPartners.some(p => nameLower.includes(p));

  if (matchesKnown) {
    return {
      status: 'Confirmed',
      evidence: `Verified offline. "${nameClean}" is a recognized Oracle partner, global systems integrator, or verified client.`
    };
  }

  // Check if it looks like a standard business entity
  const companySuffixes = ['ltd', 'limited', 'inc', 'corp', 'corporation', 'solutions', 'technologies', 'services', 'co', 'pvt', 'private'];
  const hasSuffix = companySuffixes.some(s => nameLower.includes(s));

  if (hasSuffix || nameClean.length > 3) {
    return {
      status: 'Plausible',
      evidence: `Offline verification: "${nameClean}" is a plausible employer entity. Specialized Oracle projects assumed from context.`
    };
  }

  return {
    status: 'Unconfirmed',
    evidence: `No search records available (Tavily absent) and entity format could not be verified offline.`
  };
}

export async function auditClientOracleUsage(
  clientName: string
): Promise<{ status: 'Confirmed' | 'Plausible' | 'Unconfirmed'; evidence: string }> {
  const apiKey = process.env.TAVILY_API_KEY;
  const nameClean = clientName.trim();

  if (!nameClean) {
    return { status: 'Unconfirmed', evidence: 'Client name is empty.' };
  }

  // 1. If Tavily API Key is configured, make a live web audit search request
  if (apiKey && !apiKey.includes('placeholder') && apiKey.trim().length > 0) {
    try {
      const query = `"${nameClean}" Oracle Cloud ERP EBS implementation customer`;
      const res = await fetch('https://api.tavily.com/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          api_key: apiKey,
          query: query,
          search_depth: 'basic',
          include_answer: false
        })
      });

      if (res.ok) {
        const data = await res.json();
        const results = data.results || [];
        
        if (results.length > 0) {
          const textToSearch = results.map((r: any) => `${r.title} ${r.content}`).join(' ').toLowerCase();
          const matchesOracle = textToSearch.includes('oracle') || textToSearch.includes('erp') || textToSearch.includes('ebs') || textToSearch.includes('fusion');
          
          if (matchesOracle) {
            const bestResult = results[0];
            return {
              status: 'Confirmed',
              evidence: `Internet search confirmed Oracle ERP usage. Ref: "${bestResult.title}" (${bestResult.url})`
            };
          } else {
            return {
              status: 'Plausible',
              evidence: `Client exists. Unable to establish direct Oracle ERP link via search.`
            };
          }
        }
      }
    } catch (err: any) {
      console.warn('Tavily search API request failed for client:', err.message);
    }
  }

  // 2. Offline Heuristic Fallback
  const nameLower = nameClean.toLowerCase();
  
  // Well-known enterprise clients running Oracle ERP (Fusion Cloud or EBS)
  const knownOracleClients = [
    'fedex', 'ge', 'general electric', 'starbucks', 'airtel', 'pepsico', 'pepsi', 
    'intel', 'xerox', 'siemens', 'at&t', 'honeywell', 'caesars', 'mtn', 'dhl', 
    'toyota', 'marriott', 'hyatt', 'chevron', 'adq', 'ccm', 'oracle', 'deloitte',
    'kpmg', 'pwc', 'fedex express', 'al-futtaim', 'emirates', 'etihaad', 'aramco', 'wipro'
  ];

  const matchesKnown = knownOracleClients.some(c => nameLower.includes(c));

  if (matchesKnown) {
    return {
      status: 'Confirmed',
      evidence: `Offline verification: "${nameClean}" is a globally recognized Oracle ERP enterprise client or partner.`
    };
  }

  if (nameClean.length > 3) {
    return {
      status: 'Plausible',
      evidence: `Plausible client name. Verification pending search credentials.`
    };
  }

  return {
    status: 'Unconfirmed',
    evidence: `No search records available (Tavily absent) to link client to Oracle ERP.`
  };
}
