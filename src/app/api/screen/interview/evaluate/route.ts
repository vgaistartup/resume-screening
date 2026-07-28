import { NextResponse } from 'next/server';
import { generateObject } from 'ai';
import { z } from 'zod';
import { openrouter, getScoreModel } from '@/lib/ai/openrouter';

export const maxDuration = 300;

const interviewEvaluationSchema = z.object({
  interview_score: z.number(),
  interview_feedback: z.string(),
});

export async function POST(request: Request) {
  try {
    const { jd, parsedProfile, followupQuestions, transcriptText, modelScore } = await request.json();

    if (!followupQuestions || !transcriptText) {
      return NextResponse.json(
        { error: 'followupQuestions and transcriptText are required' },
        { status: 400 }
      );
    }

    const model = modelScore ? openrouter(modelScore) : getScoreModel();

    const systemPrompt = `You are a Senior Oracle ERP Technical Director and Lead Recruiter.
Your task is to grade a candidate's live technical interview transcript against the follow-up questions and expected answers.

JOB DESCRIPTION (JD):
${JSON.stringify(jd || {}, null, 2)}

CANDIDATE PROFILE:
${JSON.stringify(parsedProfile || {}, null, 2)}

FOLLOW-UP QUESTIONS & EXPECTED ANSWERS:
${JSON.stringify(followupQuestions, null, 2)}

INSTRUCTIONS:
1. Analyze the candidate's responses in the interview transcript.
2. Grade how well the candidate answered each question compared to the "expected_answer".
3. Check if the candidate successfully resolved any anomalies, chronology contradictions, or certification mapping errors. If they gave evasive, generic, or incorrect responses, penalize the score.
4. Calculate an overall Interview Score (0 to 100) reflecting their domain competence and trustworthiness.
5. Provide detailed, constructive Interview Feedback explaining your grading decisions, highlight technical gaps or verified strengths, and state your final hiring recommendation.`;

    const userPrompt = `INTERVIEW TRANSCRIPT:
${transcriptText}
`;

    const response = await generateObject({
      model,
      schema: interviewEvaluationSchema,
      system: systemPrompt,
      prompt: userPrompt,
    });

    return NextResponse.json({
      success: true,
      evaluation: response.object,
    });
  } catch (error: any) {
    console.error('Error in /api/screen/interview/evaluate:', error);
    return NextResponse.json(
      { error: error.message || 'Interview evaluation failed' },
      { status: 500 }
    );
  }
}
