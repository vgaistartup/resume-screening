import { z } from 'zod';

// 1. Job Description parsed schema
export const parsedJdSchema = z.object({
  lineage: z.enum(['fusion', 'ebs', 'both', 'unspecified']),
  pillar: z.array(z.enum(['financials', 'scm', 'hcm', 'ppm', 'epm', 'technical', 'cx'])),
  modules: z.array(z.string()),
  role_type: z.enum(['functional', 'technical', 'techno_functional', 'architect', 'support']),
  min_years: z.number().nullable(),
  max_years: z.number().nullable(),
  must_haves: z.array(z.string()),
  nice_to_haves: z.array(z.string()),
  required_certs: z.array(z.string()), // e.g. ["1Z0-1054"]
  industry: z.string().nullable(),
  migration_required: z.boolean(),
  location_visa: z.string().nullable(),
});

export type ParsedJd = z.infer<typeof parsedJdSchema>;

// 2. Candidate Profile parsed schema (Call A output)
export const candidateProfileSchema = z.object({
  name: z.string().nullable(),
  email: z.string().nullable(),
  phone: z.string().nullable(),
  education: z.array(
    z.object({
      degree: z.string().nullable(),
      institution: z.string().nullable(),
      year: z.number().nullable(),
    })
  ),
  employers: z.array(
    z.object({
      name: z.string(),
      title: z.string().nullable(),
      start: z.string().nullable(), // YYYY-MM
      end: z.string().nullable(),   // YYYY-MM or 'Present'
      clients: z.array(z.string()),
      verification_status: z.enum(['Confirmed', 'Plausible', 'Unconfirmed']).optional(),
      verification_evidence: z.string().optional(),
    })
  ),
  modules_claimed: z.array(z.string()),
  certs_claimed: z.array(z.string()), // list of found certification codes or names
  projects: z.array(
    z.object({
      client: z.string().nullable(),
      project_type: z.enum(['implementation', 'rollout', 'support', 'upgrade', 'integration', 'other']).optional(),
      module: z.string().nullable(),
      lineage: z.enum(['fusion', 'ebs', 'both', 'unspecified']),
      dates: z.string().nullable(),
      details: z.string(),
      verification_status: z.enum(['Confirmed', 'Plausible', 'Unconfirmed']).optional(),
      verification_evidence: z.string().optional(),
    })
  ),
  total_years_estimate: z.number().nullable(),
});

export type CandidateProfile = z.infer<typeof candidateProfileSchema>;

// 3. Scorecard Schema (Call B output)
export const scorecardSchema = z.object({
  fit_score: z.number(),
  fit_breakdown: z.object({
    skills_match: z.object({
      score: z.number(),
      evidence: z.string(),
    }),
    experience_depth: z.object({
      score: z.number(),
      evidence: z.string(),
    }),
    certifications: z.object({
      score: z.number(),
      evidence: z.string(),
    }),
    domain_fit: z.object({
      score: z.number(),
      evidence: z.string(),
    }),
    recency: z.object({
      score: z.number(),
      evidence: z.string(),
    }),
    resume_quality: z.object({
      score: z.number(),
      evidence: z.string(),
    }),
  }),
  trust_score: z.number(),
  trust_level: z.enum(['High', 'Medium', 'Low']),
  trust_breakdown: z.object({
    chronology_audit: z.object({
      valid: z.boolean(),
      details: z.string(),
    }),
    cert_mapping: z.object({
      valid: z.boolean(),
      details: z.string(),
    }),
    timeline_consistency: z.object({
      valid: z.boolean(),
      details: z.string(),
    }),
    specificity_density: z.object({
      score: z.number(),
      details: z.string(),
    }),
  }),
  recommendation_tier: z.enum(['strong_match_high_trust', 'strong_match_low_trust', 'weak_match', 'contradicted']),
  red_flags: z.array(z.string()),
  green_flags: z.array(z.string()),
  followup_questions: z.array(
    z.object({
      question: z.string(),
      expected_answer: z.string(),
    })
  ),
  evidence_citations: z.array(
    z.object({
      resume_line: z.string(),
      explanation: z.string(),
    })
  ),
  interview_score: z.number().nullable().optional(),
  interview_feedback: z.string().nullable().optional(),
  interview_transcript: z.string().nullable().optional(),
});

export type Scorecard = z.infer<typeof scorecardSchema>;
