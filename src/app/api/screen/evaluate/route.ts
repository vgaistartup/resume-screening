import { NextResponse } from 'next/server';
import { extractProfile, evaluateScorecard, auditEmployerPlausibility, auditClientOracleUsage } from '@/lib/ai/pipeline';
import { runDeterministicChecks } from '@/lib/scoring/deterministic';

export const maxDuration = 300; // Allow 5 minutes for AI screening execution

export async function POST(request: Request) {
  try {
    const { jd, rawText } = await request.json();

    if (!jd || !rawText) {
      return NextResponse.json({ error: 'jd and rawText are required' }, { status: 400 });
    }

    // 1. Extract Profile (Call A)
    const profile = await extractProfile(rawText);

    // Run employer plausibility verification
    profile.employers = await Promise.all(
      (profile.employers || []).map(async (emp: any) => {
        const audit = await auditEmployerPlausibility(emp.name);
        return {
          ...emp,
          verification_status: audit.status,
          verification_evidence: audit.evidence
        };
      })
    );

    // Run project client Oracle ERP verification
    profile.projects = await Promise.all(
      (profile.projects || []).map(async (proj: any) => {
        if (proj.client) {
          const audit = await auditClientOracleUsage(proj.client);
          return {
            ...proj,
            verification_status: audit.status,
            verification_evidence: audit.evidence
          };
        } else {
          return {
            ...proj,
            verification_status: 'Unconfirmed',
            verification_evidence: 'No client specified for this project.'
          };
        }
      })
    );

    // 2. Run Deterministic Checks
    const deterministic = runDeterministicChecks(profile);

    // 3. Score Evaluator (Call B)
    const scorecard = await evaluateScorecard(jd, profile, deterministic);

    return NextResponse.json({
      success: true,
      profile,
      deterministic,
      scorecard,
    });
  } catch (error: any) {
    console.error('Error in /api/screen/evaluate:', error);
    return NextResponse.json(
      { error: error.message || 'AI Screening failed' },
      { status: 500 }
    );
  }
}
