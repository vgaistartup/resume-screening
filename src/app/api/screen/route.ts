import { NextResponse } from 'next/server';
import { createServiceRoleClient } from '@/lib/db/serviceRole';
import { extractTextFromBuffer } from '@/lib/parser/extractor';
import { extractProfile, evaluateScorecard, auditEmployerPlausibility, auditClientOracleUsage } from '@/lib/ai/pipeline';
import { runDeterministicChecks } from '@/lib/scoring/deterministic';
import { createClient as createServerClient } from '@/lib/db/server';
import fs from 'fs';
import path from 'path';

export const maxDuration = 300; // Extend serverless execution limit to 5 minutes

export async function POST(request: Request) {
  const supabase = createServiceRoleClient();
  
  let candidateId: string | null = null;
  
  try {
    // 1. Authenticate Requesting Recruiter
    const userClient = await createServerClient();
    const { data: { user }, error: authError } = await userClient.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { candidateId: cid } = await request.json();
    candidateId = cid;

    if (!candidateId) {
      return NextResponse.json({ error: 'candidateId is required' }, { status: 400 });
    }

    // 2. Fetch Candidate and associated Requirement
    const { data: candidate, error: candidateError } = await supabase
      .from('candidates')
      .select('*')
      .eq('id', candidateId)
      .single();

    if (candidateError || !candidate) {
      return NextResponse.json({ error: 'Candidate not found' }, { status: 404 });
    }

    const { data: requirement, error: reqError } = await supabase
      .from('requirements')
      .select('*')
      .eq('id', candidate.requirement_id)
      .single();

    if (reqError || !requirement) {
      return NextResponse.json({ error: 'Associated requirement not found' }, { status: 404 });
    }

    // 3. Status: parsing - Download file and extract text
    await supabase.from('candidates').update({ status: 'parsing', error: null }).eq('id', candidateId);

    let rawText = candidate.raw_text || '';
    
    if (candidate.resume_file_path && !rawText) {
      try {
        const { data: fileData, error: downloadError } = await supabase.storage
          .from('resumes')
          .download(candidate.resume_file_path);

        if (downloadError) throw downloadError;

        const buffer = Buffer.from(await fileData.arrayBuffer());
        const ext = candidate.resume_file_path.split('.').pop() || '';
        rawText = await extractTextFromBuffer(buffer, ext);
      } catch (err: any) {
        console.error('File extraction failed, checking for raw_text fallback:', err.message);
        if (!rawText) {
          throw new Error(`File extraction failed: ${err.message}`);
        }
      }
    }

    if (!rawText) {
      throw new Error('No resume text available for analysis. Upload a valid file or provide text.');
    }

    // 4. Status: scoring - Call LLM Call A to get Profile
    await supabase.from('candidates').update({ status: 'scoring', raw_text: rawText }).eq('id', candidateId);
    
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

    // Save profile metadata
    await supabase.from('candidates').update({
      parsed_profile: profile,
      name: candidate.name || profile.name || 'Unknown Candidate',
      email: candidate.email || profile.email,
      phone: candidate.phone || profile.phone,
    }).eq('id', candidateId);

    // 5. Run Deterministic Checks (GA dates, Cert map, timelines)
    let gaDates = {};
    let certMap = {};
    try {
      const refDir = path.join(process.cwd(), 'references');
      gaDates = JSON.parse(fs.readFileSync(path.join(refDir, 'ga_dates.json'), 'utf-8'));
      certMap = JSON.parse(fs.readFileSync(path.join(refDir, 'cert_map.json'), 'utf-8'));
    } catch (e) {
      console.error('Failed to load JSON checks tables', e);
    }
    const deterministicResult = runDeterministicChecks(profile, gaDates, certMap);

    // 6. Status: verifying - (Placeholder for Phase 2 Tavily web search)
    await supabase.from('candidates').update({ status: 'verifying' }).eq('id', candidateId);

    // 7. Evaluate Scorecard (Call B)
    const scorecard = await evaluateScorecard(requirement.parsed_jd, profile, deterministicResult);

    // 8. Save Scores
    // Delete existing score if any
    await supabase.from('scores').delete().eq('candidate_id', candidateId);

    const { error: scoreInsertError } = await supabase.from('scores').insert({
      candidate_id: candidateId,
      requirement_id: candidate.requirement_id,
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
      model_used: process.env.MODEL_SCORE || 'anthropic/claude-sonnet-4.5',
      prompt_version: 'v1.0.0',
    });

    if (scoreInsertError) {
      throw new Error(`Failed to save scorecard to database: ${scoreInsertError.message}`);
    }

    // Update status to done
    await supabase.from('candidates').update({ status: 'done' }).eq('id', candidateId);

    return NextResponse.json({ success: true, scorecard });
  } catch (error: any) {
    console.error('Error during candidate screening process:', error);
    
    if (candidateId) {
      await supabase.from('candidates').update({
        status: 'error',
        error: error.message || 'Unknown processing error',
      }).eq('id', candidateId);
    }

    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
