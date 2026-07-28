import { createClient as createBrowserClient } from './client';
import { ParsedJd, CandidateProfile, Scorecard } from '../ai/types';

// Detect if we have real Supabase keys
const isMock =
  !process.env.NEXT_PUBLIC_SUPABASE_URL ||
  process.env.NEXT_PUBLIC_SUPABASE_URL.includes('placeholder') ||
  !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY.includes('placeholder');

// Memory storage for mock mode, synced with localStorage if in browser
const getMockStore = () => {
  if (typeof window === 'undefined') {
    return {
      requirements: [],
      candidates: [],
      scores: [],
      currentUser: { id: 'mock-user-123', email: 'recruiter@oraclescreen.com', role: 'admin' },
    };
  }

  const req = localStorage.getItem('os_requirements');
  const cand = localStorage.getItem('os_candidates');
  const sc = localStorage.getItem('os_scores');
  const user = localStorage.getItem('os_user');

  // If empty, seed initial data for demonstration
  if (!req) {
    const seedRequirements = [
      {
        id: 'req-fusion-fin',
        org_id: 'mock-org-123',
        title: 'Senior Oracle Fusion Financials Consultant',
        raw_jd_text: 'We are looking for a Senior Functional Consultant with 8+ years of experience in Oracle ERP Cloud. Required modules: General Ledger, Payables, Receivables. Hands-on configuration of SLA, COA mapping, FSM task execution is mandatory. Certifications like 1Z0-1054 or 1Z0-1055 are preferred.',
        parsed_jd: {
          lineage: 'fusion',
          pillar: ['financials'],
          modules: ['General Ledger', 'Payables', 'Receivables'],
          role_type: 'functional',
          min_years: 8,
          max_years: null,
          must_haves: ['SLA configuration', 'FSM setup', 'General Ledger'],
          nice_to_haves: ['Receivables', 'Smart View'],
          required_certs: ['1Z0-1054'],
          industry: 'Financial Services',
          migration_required: false,
          location_visa: null
        },
        created_at: new Date(Date.now() - 3600000 * 24 * 3).toISOString() // 3 days ago
      },
      {
        id: 'req-ebs-tech',
        org_id: 'mock-org-123',
        title: 'Oracle Technical Lead (OIC & EBS R12)',
        raw_jd_text: 'Looking for a Technical Architect to design integrations between EBS R12.2 and Oracle Fusion Cloud. Extensive experience with Oracle Integration Cloud (OIC), PL/SQL API design, and BI Publisher reports is required. Must have experience with ADOP patching command execution.',
        parsed_jd: {
          lineage: 'both',
          pillar: ['technical'],
          modules: ['Integration Cloud (OIC)', 'BI Publisher', 'PL/SQL API'],
          role_type: 'techno_functional',
          min_years: 10,
          max_years: null,
          must_haves: ['OIC', 'EBS R12.2', 'BI Publisher'],
          nice_to_haves: ['ADOP online patching', 'PL/SQL tuning'],
          required_certs: ['1Z0-1042'],
          industry: null,
          migration_required: true,
          location_visa: null
        },
        created_at: new Date(Date.now() - 3600000 * 24).toISOString() // 1 day ago
      }
    ];

    const seedCandidates = [
      {
        id: 'cand-alice',
        org_id: 'mock-org-123',
        requirement_id: 'req-fusion-fin',
        name: 'Alice Vance',
        email: 'alice.vance@cloudfinance.com',
        phone: '+1 555-0199',
        raw_text: 'Alice Vance - Senior Oracle Fusion Financials Consultant...\nGeneral Ledger Cloud Certified Associate (1Z0-1054). 12 Years Oracle ERP Experience.',
        parsed_profile: {
          name: 'Alice Vance',
          email: 'alice.vance@cloudfinance.com',
          phone: '+1 555-0199',
          education: [{ degree: 'M.S. Finance', institution: 'Penn State', year: 2012 }],
          employers: [
            { name: 'Deloitte', title: 'Senior Consultant', start: '2019-01', end: 'Present', clients: ['FedEx'] },
            { name: 'KPMG', title: 'Consultant', start: '2014-06', end: '2018-12', clients: ['Walmart'] }
          ],
          modules_claimed: ['General Ledger', 'Payables', 'Receivables'],
          certs_claimed: ['1Z0-1054'],
          projects: [
            { client: 'FedEx', module: 'General Ledger', lineage: 'fusion', dates: '2019-01 - Present', details: 'Configured secondary ledgers, Data Access Sets, and complex SLA rules for foreign subsidiaries.' },
            { client: 'Walmart', module: 'Payables', lineage: 'fusion', dates: '2014-06 - 2018-12', details: 'Full lifecycle implementation. Set up Invoice Imaging, Payment Process Profiles, and bank reconciliation integrations.' }
          ],
          total_years_estimate: 12
        },
        status: 'done',
        error: null,
        stage: 'offered',
        created_at: new Date(Date.now() - 3600000 * 4).toISOString()
      },
      {
        id: 'cand-jane',
        org_id: 'mock-org-123',
        requirement_id: 'req-fusion-fin',
        name: 'Jane Smith (Timeline Anomaly)',
        email: 'jane.smith@talentpool.net',
        phone: '+1 555-0244',
        raw_text: 'Jane Smith - Oracle ERP Consultant. 3 Years experience. Principal Solution Architect.',
        parsed_profile: {
          name: 'Jane Smith',
          email: 'jane.smith@talentpool.net',
          phone: '+1 555-0244',
          education: [{ degree: 'B.A. Business', institution: 'State College', year: 2023 }],
          employers: [
            { name: 'Company A', title: 'Architect', start: '2023-06', end: '2024-12', clients: [] },
            { name: 'Company B', title: 'Senior Lead', start: '2024-06', end: 'Present', clients: [] }
          ],
          modules_claimed: ['General Ledger', 'Receivables', 'Purchasing'],
          certs_claimed: [],
          projects: [],
          total_years_estimate: 3
        },
        status: 'done',
        error: null,
        stage: 'tech_interview',
        created_at: new Date(Date.now() - 3600000 * 2).toISOString()
      },
      {
        id: 'cand-bob',
        org_id: 'mock-org-123',
        requirement_id: 'req-fusion-fin',
        name: 'Bob Li (Contradicted claims)',
        email: 'bob.li@erpconsult.org',
        phone: '+1 555-0911',
        raw_text: 'Bob Li - Oracle Lead Consultant. Implemented Fusion GL in 2008. Certified in General Ledger Cloud (1Z0-1046).',
        parsed_profile: {
          name: 'Bob Li',
          email: 'bob.li@erpconsult.org',
          phone: '+1 555-0911',
          education: [{ degree: 'B.Tech', institution: 'IIT', year: 2007 }],
          employers: [{ name: 'Accenture', title: 'Lead Consultant', start: '2007-06', end: '2012-12', clients: [] }],
          modules_claimed: ['General Ledger', 'Global HR'],
          certs_claimed: ['1Z0-1046'],
          projects: [
            { client: 'Client X', module: 'General Ledger', lineage: 'fusion', dates: '2008-01 - 2010-12', details: 'Full scope setup of Oracle Fusion Financials General Ledger Cloud.' }
          ],
          total_years_estimate: 15
        },
        status: 'done',
        error: null,
        stage: 'rejected',
        created_at: new Date(Date.now() - 3600000).toISOString()
      }
    ];

    const seedScores = [
      {
        id: 'score-alice',
        candidate_id: 'cand-alice',
        requirement_id: 'req-fusion-fin',
        fit_score: 95,
        fit_breakdown: {
          skills_match: { score: 96, evidence: 'Hands-on SLA rules configuration and secondary ledger setup matches JD GL requirements.' },
          experience_depth: { score: 94, evidence: '12 years total experience with multiple full lifecycle implementations.' },
          certifications: { score: 100, evidence: 'General Ledger Cloud Certified Associate (1Z0-1054) verified and active.' },
          domain_fit: { score: 90, evidence: 'Candidate has extensive corporate experience in global financial setups.' },
          recency: { score: 98, evidence: 'Currently working on Fusion GL at FedEx.' },
          resume_quality: { score: 92, evidence: 'Detailed, highly specific projects citing exact modules and business outcomes.' }
        },
        trust_score: 92,
        trust_level: 'High',
        trust_breakdown: {
          chronology_audit: { valid: true, details: 'All dates align with general release guidelines.' },
          cert_mapping: { valid: true, details: 'Claimed exam 1Z0-1054 correctly maps to General Ledger.' },
          timeline_consistency: { valid: true, details: 'No career gaps or overlapping employment.' },
          specificity_density: { score: 90, details: 'Extremely high specificity. Mentions SLA rules, Secondary Ledgers, and Payment Process Profiles.' }
        },
        recommendation_tier: 'strong_match_high_trust',
        red_flags: [],
        green_flags: ['Active verified 1Z0-1054 certification', '12+ years experience', 'Full lifecycle implementation experience'],
        followup_questions: [
          {
            question: 'Can you describe a scenario where you had to override the default SLA rules in Payables or General Ledger?',
            expected_answer: 'Expected answer should explain creating custom journal line rules and ADR rules mapping to specific segments, specifying the source fields.'
          },
          {
            question: 'What was the primary business driver for setting up a secondary ledger instead of a reporting currency in your FedEx project?',
            expected_answer: 'Expected answer should detail differing accounting methods (e.g., US GAAP vs Local Statutory) or different currency/COA requirements that a simple reporting currency cannot cover.'
          }
        ],
        evidence: [
          { resume_line: 'Configured secondary ledgers, Data Access Sets, and complex SLA rules for foreign subsidiaries.', explanation: 'Direct evidence of advanced GL setup authority.' }
        ],
        model_used: 'anthropic/claude-sonnet-4.5',
        prompt_version: 'v1.0.0-seed',
        created_at: new Date().toISOString()
      },
      {
        id: 'score-jane',
        candidate_id: 'cand-jane',
        requirement_id: 'req-fusion-fin',
        fit_score: 72,
        fit_breakdown: {
          skills_match: { score: 70, evidence: 'Claims GL and Receivables, but lacks evidence of configurations in projects.' },
          experience_depth: { score: 68, evidence: 'Only 3 years total experience, which is below the 8+ years requested in JD.' },
          certifications: { score: 0, evidence: 'No certifications listed.' },
          domain_fit: { score: 75, evidence: 'General business background.' },
          recency: { score: 85, evidence: 'Active experience.' },
          resume_quality: { score: 70, evidence: 'Brief resume with standard templates.' }
        },
        trust_score: 42,
        trust_level: 'Low',
        trust_breakdown: {
          chronology_audit: { valid: true, details: 'All dates align with product release.' },
          cert_mapping: { valid: true, details: 'No certifications.' },
          timeline_consistency: { valid: false, details: 'Overlap detected between Company A and Company B.' },
          specificity_density: { score: 40, details: 'Keyword-stuffed and lacks specific table, process or setup names.' }
        },
        recommendation_tier: 'strong_match_low_trust',
        red_flags: [
          'Career velocity anomaly: Claims Architect/Senior Lead title with only 3 years of total experience.',
          'Overlapping employment: Company A ends 2024-12, Company B starts 2024-06 (6 months overlap).'
        ],
        green_flags: [],
        followup_questions: [
          {
            question: 'Explain the six-month overlap between Company A and Company B. Were you working two full-time roles concurrently?',
            expected_answer: 'Candidate should explain if it was a transition period, part-time overlap, or dual employment.'
          },
          {
            question: 'What architectural responsibilities did you hold at Company A having just graduated from college that same month?',
            expected_answer: 'Candidate should justify their principal architecture role, specifying mentoring, solution designs, or tech lead responsibilities despite low seniority.'
          }
        ],
        evidence: [
          { resume_line: 'Principal Solution Architect (June 2023 - Dec 2024)', explanation: 'Unusual title progression given 2023 college graduation.' }
        ],
        model_used: 'anthropic/claude-sonnet-4.5',
        prompt_version: 'v1.0.0-seed',
        created_at: new Date().toISOString()
      },
      {
        id: 'score-bob',
        candidate_id: 'cand-bob',
        requirement_id: 'req-fusion-fin',
        fit_score: 80,
        fit_breakdown: {
          skills_match: { score: 85, evidence: 'Strong functional GL claims.' },
          experience_depth: { score: 80, evidence: '15 years of claimed experience is highly senior.' },
          certifications: { score: 0, evidence: 'Invalid certification code mapping.' },
          domain_fit: { score: 80, evidence: 'Consulting experience.' },
          recency: { score: 60, evidence: 'Claims are historical.' },
          resume_quality: { score: 75, evidence: 'Standard resume.' }
        },
        trust_score: 10,
        trust_level: 'Low',
        trust_breakdown: {
          chronology_audit: { valid: false, details: 'Claimed Fusion GL implementation in 2008 (pre-GA release in 2011).' },
          cert_mapping: { valid: false, details: 'Claimed code 1Z0-1046 is Global HR, but claimed it as General Ledger.' },
          timeline_consistency: { valid: true, details: 'No overlaps.' },
          specificity_density: { score: 50, details: 'Reasonable descriptions but key claims are contradicted.' }
        },
        recommendation_tier: 'contradicted',
        red_flags: [
          'Chronology Contradiction: Project X claims Oracle Fusion Cloud GL implementation in 2008 (released in late 2011).',
          'Certification Mismatch: Exam code 1Z0-1046 maps to Global HR, but was claimed as General Ledger.'
        ],
        green_flags: [],
        followup_questions: [
          {
            question: 'Your resume states you implemented Oracle Fusion GL from 2008 to 2010, but Oracle Fusion Cloud was not released until late 2011. Can you explain this discrepancy?',
            expected_answer: 'Candidate should explain if it was an on-premises EBS release that was mistyped, or a pilot project, or clarify the timeline conflict.'
          },
          {
            question: 'Why is exam code 1Z0-1046 (which is Oracle Global HR) listed on your resume as an Oracle General Ledger certification?',
            expected_answer: 'Candidate should admit a clerical error or explain the certification mapping discrepancy.'
          }
        ],
        evidence: [
          { resume_line: 'Implemented Fusion Financials General Ledger Cloud solution (2008-01 - 2010-12)', explanation: 'Direct release timeline contradiction.' }
        ],
        model_used: 'anthropic/claude-sonnet-4.5',
        prompt_version: 'v1.0.0-seed',
        created_at: new Date().toISOString()
      }
    ];

    const store = {
      requirements: seedRequirements,
      candidates: seedCandidates,
      scores: seedScores,
      comments: [],
      audit_logs: [],
      currentUser: { id: 'mock-user-123', email: 'recruiter@oraclescreen.com', role: 'admin' }
    };
    saveMockStore(store);
    return store;
  }

  const com = localStorage.getItem('os_comments');
  const aud = localStorage.getItem('os_audit_logs');

  return {
    requirements: req ? JSON.parse(req) : [],
    candidates: cand ? JSON.parse(cand) : [],
    scores: sc ? JSON.parse(sc) : [],
    comments: com ? JSON.parse(com) : [],
    audit_logs: aud ? JSON.parse(aud) : [],
    currentUser: user ? JSON.parse(user) : { id: 'mock-user-123', email: 'recruiter@oraclescreen.com', role: 'admin' },
  };
};

const saveMockStore = (store: any) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem('os_requirements', JSON.stringify(store.requirements));
  localStorage.setItem('os_candidates', JSON.stringify(store.candidates));
  localStorage.setItem('os_scores', JSON.stringify(store.scores));
  localStorage.setItem('os_comments', JSON.stringify(store.comments || []));
  localStorage.setItem('os_audit_logs', JSON.stringify(store.audit_logs || []));
  localStorage.setItem('os_user', JSON.stringify(store.currentUser));
};

export const authService = {
  async getCurrentUser() {
    if (isMock) {
      const store = getMockStore();
      return store.currentUser;
    }
    const supabase = createBrowserClient();
    const { data: { user } } = await supabase.auth.getUser();
    return user;
  },

  async login(email: string) {
    if (isMock) {
      const store = getMockStore();
      const mockUser = { id: 'mock-user-123', email, role: 'admin' };
      store.currentUser = mockUser;
      saveMockStore(store);
      return { user: mockUser, error: null };
    }
    const supabase = createBrowserClient();
    // For demo/simplicity, using OTP or direct signin
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: 'password123', // Demo fallback password
    });
    return { user: data.user, error };
  },

  async logout() {
    if (isMock) {
      const store = getMockStore();
      store.currentUser = null;
      saveMockStore(store);
      return;
    }
    const supabase = createBrowserClient();
    await supabase.auth.signOut();
  }
};

export const requirementService = {
  async getRequirements() {
    if (isMock) {
      const store = getMockStore();
      return store.requirements;
    }
    const supabase = createBrowserClient();
    const { data, error } = await supabase
      .from('requirements')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  async getRequirement(id: string) {
    if (isMock) {
      const store = getMockStore();
      return store.requirements.find((r: any) => r.id === id) || null;
    }
    const supabase = createBrowserClient();
    const { data, error } = await supabase
      .from('requirements')
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  },

  async createRequirement(title: string, rawJdText: string, parsedJd: ParsedJd) {
    if (isMock) {
      const store = getMockStore();
      const newReq = {
        id: Math.random().toString(36).substr(2, 9),
        org_id: 'mock-org-123',
        title,
        raw_jd_text: rawJdText,
        parsed_jd: parsedJd,
        created_at: new Date().toISOString(),
      };
      store.requirements.push(newReq);
      saveMockStore(store);
      return newReq;
    }
    const supabase = createBrowserClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    // Resolve organization ID
    const { data: member } = await supabase
      .from('org_members')
      .select('org_id')
      .eq('user_id', user?.id)
      .limit(1)
      .single();

    const { data, error } = await supabase
      .from('requirements')
      .insert({
        org_id: member?.org_id || '00000000-0000-0000-0000-000000000000',
        title,
        raw_jd_text: rawJdText,
        parsed_jd: parsedJd,
        created_by: user?.id,
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  }
};

export const candidateService = {
  async getCandidates(requirementId: string) {
    if (isMock) {
      const store = getMockStore();
      return store.candidates.filter((c: any) => c.requirement_id === requirementId);
    }
    const supabase = createBrowserClient();
    const { data, error } = await supabase
      .from('candidates')
      .select('*, scores(*)')
      .eq('requirement_id', requirementId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  async getCandidate(id: string) {
    if (isMock) {
      const store = getMockStore();
      return store.candidates.find((c: any) => c.id === id) || null;
    }
    const supabase = createBrowserClient();
    const { data, error } = await supabase
      .from('candidates')
      .select('*, scores(*)')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  },

  async createCandidate(requirementId: string, name: string, email: string, resumeText: string) {
    if (isMock) {
      const store = getMockStore();
      const newCand = {
        id: Math.random().toString(36).substr(2, 9),
        org_id: 'mock-org-123',
        requirement_id: requirementId,
        name,
        email,
        phone: '',
        raw_text: resumeText,
        parsed_profile: null,
        status: 'queued',
        stage: 'screening',
        error: null,
        created_at: new Date().toISOString(),
      };
      store.candidates.push(newCand);
      saveMockStore(store);
      return newCand;
    }
    const supabase = createBrowserClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    // Resolve organization ID
    const { data: member } = await supabase
      .from('org_members')
      .select('org_id')
      .eq('user_id', user?.id)
      .limit(1)
      .single();

    const { data, error } = await supabase
      .from('candidates')
      .insert({
        org_id: member?.org_id || '00000000-0000-0000-0000-000000000000',
        requirement_id: requirementId,
        name,
        email,
        raw_text: resumeText,
        status: 'queued',
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async getAllCandidates() {
    if (isMock) {
      const store = getMockStore();
      return store.candidates;
    }
    const supabase = createBrowserClient();
    const { data: { user } } = await supabase.auth.getUser();
    const { data: member } = await supabase
      .from('org_members')
      .select('org_id')
      .eq('user_id', user?.id)
      .limit(1)
      .single();

    const { data, error } = await supabase
      .from('candidates')
      .select('*, scores(*)')
      .eq('org_id', member?.org_id || '00000000-0000-0000-0000-000000000000')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  async copyCandidateToRequirement(sourceCandidateId: string, targetRequirementId: string) {
    if (isMock) {
      const store = getMockStore();
      const src = store.candidates.find((c: any) => c.id === sourceCandidateId);
      if (!src) throw new Error('Source candidate not found');
      
      const newCand = {
        ...src,
        id: Math.random().toString(36).substr(2, 9),
        requirement_id: targetRequirementId,
        status: 'queued',
        error: null,
        created_at: new Date().toISOString()
      };
      store.candidates.push(newCand);
      saveMockStore(store);
      return newCand;
    }
    
    const supabase = createBrowserClient();
    const { data: src, error: loadErr } = await supabase
      .from('candidates')
      .select('*')
      .eq('id', sourceCandidateId)
      .single();
    if (loadErr) throw loadErr;

    const { data, error } = await supabase
      .from('candidates')
      .insert({
        org_id: src.org_id,
        requirement_id: targetRequirementId,
        name: src.name,
        email: src.email,
        phone: src.phone,
        raw_text: src.raw_text,
        parsed_profile: src.parsed_profile,
        status: 'queued'
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async updateCandidateStatus(id: string, status: string, errorMsg: string | null = null) {
    if (isMock) {
      const store = getMockStore();
      const cand = store.candidates.find((c: any) => c.id === id);
      if (cand) {
        cand.status = status;
        cand.error = errorMsg;
        saveMockStore(store);
      }
      return;
    }
    const supabase = createBrowserClient();
    await supabase.from('candidates').update({ status, error: errorMsg }).eq('id', id);
  },

  async updateCandidateStage(id: string, stage: string) {
    if (isMock) {
      const store = getMockStore();
      const cand = store.candidates.find((c: any) => c.id === id);
      if (cand) {
        cand.stage = stage;
        saveMockStore(store);
        candidateService.logAuditEvent(
          cand.org_id || 'mock-org-123',
          'CANDIDATE_STAGE_CHANGE',
          `Candidate "${cand.name}" moved to stage: "${stage.toUpperCase()}"`,
          store.currentUser?.email || 'recruiter@oraclescreen.com'
        );
      }
      return cand || null;
    }
    const supabase = createBrowserClient();
    const { data, error } = await supabase
      .from('candidates')
      .update({ stage })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async logAuditEvent(orgId: string, eventType: string, description: string, createdBy: string) {
    const log = {
      id: Math.random().toString(36).substr(2, 9),
      org_id: orgId,
      event_type: eventType,
      description,
      created_by: createdBy,
      created_at: new Date().toISOString()
    };
    if (isMock) {
      const store = getMockStore();
      if (!store.audit_logs) store.audit_logs = [];
      store.audit_logs.push(log);
      saveMockStore(store);
      return log;
    }
    const supabase = createBrowserClient();
    await supabase.from('audit_logs').insert(log);
    return log;
  },

  async getAuditLogs() {
    if (isMock) {
      const store = getMockStore();
      return store.audit_logs || [];
    }
    const supabase = createBrowserClient();
    const { data, error } = await supabase
      .from('audit_logs')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  },

  async addComment(candidateId: string, author: string, text: string) {
    const comment = {
      id: Math.random().toString(36).substr(2, 9),
      candidate_id: candidateId,
      author,
      text,
      created_at: new Date().toISOString()
    };
    if (isMock) {
      const store = getMockStore();
      if (!store.comments) store.comments = [];
      store.comments.push(comment);
      saveMockStore(store);
      return comment;
    }
    const supabase = createBrowserClient();
    const { data, error } = await supabase
      .from('comments')
      .insert(comment)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async getComments(candidateId: string) {
    if (isMock) {
      const store = getMockStore();
      return (store.comments || []).filter((c: any) => c.candidate_id === candidateId);
    }
    const supabase = createBrowserClient();
    const { data, error } = await supabase
      .from('comments')
      .select('*')
      .eq('candidate_id', candidateId)
      .order('created_at', { ascending: true });
    if (error) throw error;
    return data || [];
  },

  async deleteComment(commentId: string) {
    if (isMock) {
      const store = getMockStore();
      store.comments = (store.comments || []).filter((c: any) => c.id !== commentId);
      saveMockStore(store);
      return { success: true };
    }
    const supabase = createBrowserClient();
    const { error } = await supabase.from('comments').delete().eq('id', commentId);
    if (error) throw error;
    return { success: true };
  },

  async triggerScreening(candidateId: string) {
    // If mock, we simulate screening in frontend local storage
    if (isMock) {
      return { mockScreen: true };
    }
    
    // Else invoke actual backend endpoint
    const res = await fetch('/api/screen', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ candidateId }),
    });
    return res.json();
  },

  async saveMockScorecard(candidateId: string, scorecard: Scorecard) {
    if (isMock) {
      const store = getMockStore();
      // Remove any existing score
      store.scores = store.scores.filter((s: any) => s.candidate_id !== candidateId);
      
      const newScore = {
        id: Math.random().toString(36).substr(2, 9),
        candidate_id: candidateId,
        requirement_id: store.candidates.find((c: any) => c.id === candidateId)?.requirement_id || '',
        fit_score: scorecard.fit_score,
        fit_breakdown: scorecard.fit_breakdown,
        trust_score: scorecard.trust_score,
        trust_level: scorecard.trust_level,
        trust_breakdown: scorecard.trust_breakdown,
        recommendation_tier: scorecard.recommendation_tier,
        red_flags: scorecard.red_flags,
        green_flags: scorecard.green_flags,
        followup_questions: scorecard.followup_questions,
        evidence: scorecard.evidence_citations,
        model_used: 'anthropic/claude-sonnet-4.5',
        prompt_version: 'v1.0.0-mock',
        created_at: new Date().toISOString(),
      };
      
      // Update candidate details if returned
      const cand = store.candidates.find((c: any) => c.id === candidateId);
      if (cand) {
        cand.status = 'done';
      }

      store.scores.push(newScore);
      saveMockStore(store);
      return newScore;
    }
  }
};

export const scoreService = {
  async getScoreForCandidate(candidateId: string) {
    if (isMock) {
      const store = getMockStore();
      return store.scores.find((s: any) => s.candidate_id === candidateId) || null;
    }
    const supabase = createBrowserClient();
    const { data, error } = await supabase
      .from('scores')
      .select('*')
      .eq('candidate_id', candidateId)
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  async updateScoreWithInterview(
    candidateId: string,
    interviewScore: number,
    interviewFeedback: string,
    interviewTranscript: string
  ) {
    if (isMock) {
      const store = getMockStore();
      const score = store.scores.find((s: any) => s.candidate_id === candidateId);
      if (score) {
        score.interview_score = interviewScore;
        score.interview_feedback = interviewFeedback;
        score.interview_transcript = interviewTranscript;
        saveMockStore(store);
      }
      return score || null;
    }
    const supabase = createBrowserClient();
    const { data, error } = await supabase
      .from('scores')
      .update({
        interview_score: interviewScore,
        interview_feedback: interviewFeedback,
        interview_transcript: interviewTranscript
      })
      .eq('candidate_id', candidateId)
      .select('*')
      .maybeSingle();
    if (error) throw error;
    return data;
  }
};
