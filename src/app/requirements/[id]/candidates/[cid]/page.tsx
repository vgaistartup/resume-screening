'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import Header from '@/components/Header';
import { candidateService, scoreService, requirementService } from '@/lib/db/services';
import {
  Award,
  ShieldCheck,
  ShieldAlert,
  HelpCircle,
  FileText,
  Mail,
  Briefcase,
  AlertTriangle,
  FileSpreadsheet,
  Globe,
  Printer,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

export default function CandidateScorecard() {
  const params = useParams();
  const router = useRouter();
  const reqId = params.id as string;
  const candId = params.cid as string;

  const [requirement, setRequirement] = useState<any>(null);
  const [candidate, setCandidate] = useState<any>(null);
  const [score, setScore] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [transcriptText, setTranscriptText] = useState('');
  const [grading, setGrading] = useState(false);
  const [gradingError, setGradingError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [comments, setComments] = useState<any[]>([]);
  const [newCommentText, setNewCommentText] = useState('');

  // Accordion state for evidence quotes
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, [reqId, candId]);

  const loadData = async () => {
    try {
      setLoading(true);
      const req = await requirementService.getRequirement(reqId);
      const cand = await candidateService.getCandidate(candId);
      const scr = await scoreService.getScoreForCandidate(candId);

      if (!req || !cand) {
        router.push('/dashboard');
        return;
      }

      setRequirement(req);
      setCandidate(cand);
      setScore(scr);
      const coms = await candidateService.getComments(candId);
      setComments(coms);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const getTierDetails = (tier: string) => {
    switch (tier) {
      case 'strong_match_high_trust':
        return {
          title: 'Strong Match (High Trust)',
          desc: 'Excellent skills matching the JD and verified career timeline. Approved for immediate client presentation.',
          bg: 'border-green-500/20 bg-green-500/5 text-green-400 shadow-[0_0_15px_rgba(34,197,94,0.15)]',
          icon: ShieldCheck,
        };
      case 'strong_match_low_trust':
        return {
          title: 'Verify Claims (Low/Med Trust)',
          desc: 'Strong skills match but flags detected in chronology, overlaps, or specificity. Recommended for technical screen - verify flagged claims first.',
          bg: 'border-yellow-500/20 bg-yellow-500/5 text-yellow-400 shadow-[0_0_15px_rgba(234,179,8,0.1)]',
          icon: AlertTriangle,
        };
      case 'weak_match':
        return {
          title: 'Weak Match',
          desc: 'Skills or seniority do not align sufficiently with the requirements.',
          bg: 'border-gray-800 bg-gray-900/30 text-gray-400',
          icon: HelpCircle,
        };
      case 'contradicted':
        return {
          title: 'Chronology Contradiction',
          desc: 'Candidate claims experience with products prior to their official release date or certification code mismatch. Highlighted claims are contradictory.',
          bg: 'border-red-500/30 bg-red-500/5 text-red-400 shadow-[0_0_20px_rgba(239,68,68,0.2)] animate-pulse',
          icon: ShieldAlert,
        };
      default:
        return {
          title: 'Pending Scorecard',
          desc: 'The analysis for this candidate is still in progress.',
          bg: 'border-gray-850 bg-gray-900/20 text-gray-500',
          icon: HelpCircle,
        };
    }
  };

  const toggleSection = (section: string) => {
    setExpandedSection(prev => (prev === section ? null : section));
  };

  const handleGradeTranscript = async () => {
    if (!transcriptText.trim()) return;
    try {
      setGrading(true);
      setGradingError(null);

      const customModelScore = localStorage.getItem('os_model_score') || undefined;

      const res = await fetch('/api/screen/interview/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jd: requirement?.parsed_jd,
          parsedProfile: candidate?.parsed_profile,
          followupQuestions: score?.followup_questions,
          transcriptText,
          modelScore: customModelScore
        })
      });

      if (!res.ok) {
        throw new Error('Failed to grade transcript');
      }

      const data = await res.json();
      if (data.success) {
        const updatedScore = await scoreService.updateScoreWithInterview(
          candId,
          data.evaluation.interview_score,
          data.evaluation.interview_feedback,
          transcriptText
        );
        setScore(updatedScore);
        setShowForm(false);
      }
    } catch (err: any) {
      console.error(err);
      setGradingError(err.message || 'An error occurred during grading.');
    } finally {
      setGrading(false);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;
    try {
      const author = localStorage.getItem('os_user') 
        ? JSON.parse(localStorage.getItem('os_user')!).email 
        : 'recruiter@oraclescreen.com';

      await candidateService.addComment(candId, author, newCommentText);
      setNewCommentText('');
      const coms = await candidateService.getComments(candId);
      setComments(coms);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!confirm('Are you sure you want to delete this comment?')) return;
    try {
      await candidateService.deleteComment(commentId);
      const coms = await candidateService.getComments(candId);
      setComments(coms);
    } catch (err) {
      console.error(err);
    }
  };

  // Helper to draw circular score dial SVG
  const ScoreDial = ({ score, label, colorClass, max = 100 }: { score: number; label: string; colorClass: string; max?: number }) => {
    const radius = 45;
    const strokeDash = 2 * Math.PI * radius;
    const offset = strokeDash - (score / max) * strokeDash;

    return (
      <div className="flex flex-col items-center gap-2">
        <div className="relative h-28 w-28">
          {/* Inner circle with premium shadow and border - mapped to raw white bg to avoid charcoal mapping conflicts */}
          <div className="absolute inset-3 rounded-full bg-white flex flex-col items-center justify-center shadow-[0_2px_8px_rgba(0,0,0,0.06)] border border-gray-800/10">
            <span className="text-2xl font-black text-gray-300 leading-none">{score}</span>
            <span className="text-[7.5px] uppercase tracking-wider text-gray-500 font-bold mt-1">{label}</span>
          </div>
          {/* Outer stroke tracks */}
          <svg className="h-full w-full -rotate-90">
            <circle
              cx="56"
              cy="56"
              r={radius}
              className="stroke-gray-850 fill-transparent"
              strokeWidth="5"
            />
            <circle
              cx="56"
              cy="56"
              r={radius}
              className={`fill-transparent transition-all duration-1000 ${colorClass}`}
              strokeWidth="5"
              strokeDasharray={strokeDash}
              strokeDashoffset={offset}
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
    );
  };

  const MatrixPlot = ({ fit, trust }: { fit: number; trust: number }) => {
    const quadrant = fit >= 70 && trust >= 70 
      ? 'Star Match' 
      : fit >= 70 
      ? 'Wildcard (Verify Gaps)' 
      : trust >= 70 
      ? 'Safe Match (Low Fit)' 
      : 'Weak Match / High Risk';
      
    const quadClass = fit >= 70 && trust >= 70 
      ? 'bg-green-500/10 text-green-700 border-green-500/20' 
      : fit >= 70 
      ? 'bg-yellow-500/10 text-yellow-750 border-yellow-500/20' 
      : trust >= 70 
      ? 'bg-blue-500/10 text-blue-700 border-blue-500/20' 
      : 'bg-red-500/10 text-red-700 border-red-500/20';

    return (
      <div className="flex flex-col items-center gap-3 bg-gray-950 p-4 rounded-xl border border-gray-850 w-full max-w-xs shrink-0 self-center">
        <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">Fit-Trust Matrix Plot</span>
        <div className="relative h-28 w-28 border-l border-b border-gray-800">
          {/* Grid lines */}
          <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 border border-dashed border-gray-800/40 pointer-events-none" />
          
          {/* Dynamic Candidate Point */}
          <div 
            className="absolute h-3 w-3 rounded-full bg-gradient-to-tr from-orange-600 to-amber-500 border border-white shadow-[0_0_8px_rgba(249,115,22,0.6)] -translate-x-1/2 translate-y-1/2 transition-all duration-1000"
            style={{ 
              left: `${fit}%`, 
              bottom: `${trust}%` 
            }}
            title={`Fit: ${fit}%, Trust: ${trust}%`}
          />
          
          {/* Axis Labels */}
          <span className="absolute bottom-1 right-1 text-[7px] font-extrabold text-gray-500 uppercase">Fit →</span>
          <span className="absolute left-1 top-1 text-[7px] font-extrabold text-gray-500 uppercase -rotate-90 origin-left translate-y-4">Trust →</span>
        </div>
        <span className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded border ${quadClass}`}>
          {quadrant}
        </span>
      </div>
    );
  };

  const tier = score?.recommendation_tier || 'pending';
  const tierDetails = getTierDetails(tier);
  const TierIcon = tierDetails.icon;

  // Compute Must-Haves dynamic checklist
  const mustHaves = requirement?.parsed_jd?.must_haves || [];
  const modulesClaimed = candidate?.parsed_profile?.modules_claimed || [];
  const certsClaimed = candidate?.parsed_profile?.certs_claimed || [];
  const resumeText = candidate?.raw_text || '';

  const triageMustHaves = mustHaves.map((reqTerm: string) => {
    const termLower = reqTerm.toLowerCase().trim();
    const isModuleMatch = modulesClaimed.some((m: string) => m.toLowerCase().includes(termLower));
    const isCertMatch = certsClaimed.some((c: string) => c.toLowerCase().includes(termLower));
    const isTextMatch = resumeText.toLowerCase().includes(termLower);
    
    return {
      name: reqTerm,
      verified: isModuleMatch || isCertMatch || isTextMatch,
      type: isCertMatch ? 'Certification' : 'Module / Skill'
    };
  });

  // Compute Project Type counts for sidebar matrix
  const projects = candidate?.parsed_profile?.projects || [];
  const projectCounts = {
    implementation: 0,
    rollout: 0,
    support: 0,
    upgrade: 0,
    integration: 0,
    other: 0
  };
  projects.forEach((p: any) => {
    const type = p.project_type || 'other';
    if (type in projectCounts) {
      projectCounts[type as keyof typeof projectCounts]++;
    } else {
      projectCounts.other++;
    }
  });

  return (
    <div className="min-h-screen bg-gray-950 text-gray-400 flex flex-col">
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 space-y-6">
        {/* Back Link */}
        <div className="flex items-center justify-between">
          <Link
            href={`/requirements/${reqId}`}
            className="text-xs font-bold uppercase tracking-wider text-orange-655 hover:text-orange-500"
          >
            &larr; Back to Shortlist
          </Link>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 rounded-lg border border-gray-800 bg-gray-900/50 px-3.5 py-1.5 text-xs font-bold text-gray-400 hover:text-gray-900"
          >
            <Printer className="h-4 w-4" />
            <span>Print Scorecard</span>
          </button>
        </div>

        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-orange-600 border-t-transparent" />
            <p className="text-xs text-gray-500 uppercase tracking-widest font-bold">
              Compiling scorecard...
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Candidate Metadata Summary */}
            <div className="glass-card rounded-xl p-6 border border-gray-855 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-full bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center font-bold text-lg text-white shadow-[0_4px_12px_rgba(249,115,22,0.15)]">
                  {candidate?.name?.split(' ').map((n: string) => n[0]).join('') || 'C'}
                </div>
                <div className="space-y-1">
                  <h1 className="text-xl md:text-2xl font-black text-gray-300">{candidate?.name}</h1>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-450">
                    <span className="flex items-center gap-1">
                      <Mail className="h-3.5 w-3.5" />
                      {candidate?.email || 'No email provided'}
                    </span>
                    {candidate?.parsed_profile?.total_years_estimate !== null && (
                      <span className="flex items-center gap-1">
                        <Briefcase className="h-3.5 w-3.5" />
                        {candidate?.parsed_profile?.total_years_estimate} Years Experience
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="text-left md:text-right border-t md:border-t-0 md:border-l border-gray-850 pt-4 md:pt-0 pl-0 md:pl-6 max-w-sm">
                <span className="text-[10px] uppercase tracking-wider text-gray-500 font-bold">
                  Evaluating Against
                </span>
                <p className="text-sm font-black text-gray-300 line-clamp-1 mt-1">{requirement?.title}</p>
                <p className="text-[10px] text-gray-400 mt-0.5">
                  Oracle {requirement?.parsed_jd?.lineage || 'System'} • {requirement?.parsed_jd?.role_type}
                </p>
              </div>
            </div>

            {/* Recommendation Banner */}
            <div className={`rounded-xl border p-5 flex items-start gap-4 ${tierDetails.bg}`}>
              <div className="mt-0.5 shrink-0">
                <TierIcon className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-black uppercase tracking-wider text-gray-300">
                  Evaluation: {tierDetails.title}
                </h3>
                <p className="text-xs text-gray-400 leading-relaxed">
                  {tierDetails.desc}
                </p>
              </div>
            </div>

            {/* Must-Haves Hard Gates Grid */}
            {triageMustHaves.length > 0 && (
              <div className="glass-card rounded-xl p-6 border border-gray-855 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest text-gray-300 border-b border-gray-855 pb-3 flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-orange-500" />
                  <span>Must-Have Hard Gates Verification ({triageMustHaves.filter((x: any) => x.verified).length}/{triageMustHaves.length})</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {triageMustHaves.map((gate: any, idx: number) => (
                    <div 
                      key={idx} 
                      className={`p-3.5 rounded-xl border flex items-center justify-between transition-all ${
                        gate.verified 
                          ? 'bg-green-500/10 border-green-500/20 text-green-700' 
                          : 'bg-red-500/10 border-red-500/20 text-red-700'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <p className="text-xs font-black uppercase tracking-wider">{gate.name}</p>
                        <p className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">{gate.type}</p>
                      </div>
                      <div>
                        {gate.verified ? (
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-green-500 text-white font-extrabold text-xs shadow-sm">✓</span>
                        ) : (
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-white font-extrabold text-xs shadow-sm">✕</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Twin Score Dials and subscores */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Dials & Plot Sidebar Column */}
              <div className="glass-card rounded-xl p-6 border border-gray-850 flex flex-col items-center gap-6 justify-center">
                <h3 className="text-xs font-black uppercase tracking-widest text-gray-300 border-b border-gray-850 pb-2 w-full text-center">
                  Quantitative Index
                </h3>
                <div className="flex flex-row lg:flex-col justify-around w-full gap-4">
                  <ScoreDial
                    score={score?.fit_score || 0}
                    label="Fit Index"
                    colorClass="stroke-orange-500"
                  />
                  <ScoreDial
                    score={score?.trust_score || 0}
                    label="Trust Index"
                    colorClass={
                      score?.trust_level === 'High'
                        ? 'stroke-green-500'
                        : score?.trust_level === 'Medium'
                        ? 'stroke-yellow-500'
                        : 'stroke-red-500'
                    }
                  />
                </div>
                <MatrixPlot fit={score?.fit_score || 0} trust={score?.trust_score || 0} />
                
                {/* Project Taxonomy Grid */}
                <div className="bg-gray-950/60 p-4 rounded-xl border border-gray-850 w-full space-y-3">
                  <span className="text-[10px] font-black uppercase tracking-widest text-gray-500 block text-center">Project Experience Taxonomy</span>
                  <div className="grid grid-cols-2 gap-2 text-center text-xs">
                    <div className="bg-gray-900 border border-gray-850 p-2 rounded-lg">
                      <span className="text-[8px] font-bold text-gray-500 uppercase tracking-wider block">Implementations</span>
                      <span className="text-sm font-black text-orange-500">{projectCounts.implementation}</span>
                    </div>
                    <div className="bg-gray-900 border border-gray-850 p-2 rounded-lg">
                      <span className="text-[8px] font-bold text-gray-500 uppercase tracking-wider block">Rollouts</span>
                      <span className="text-sm font-black text-blue-500">{projectCounts.rollout}</span>
                    </div>
                    <div className="bg-gray-900 border border-gray-850 p-2 rounded-lg">
                      <span className="text-[8px] font-bold text-gray-500 uppercase tracking-wider block">Support</span>
                      <span className="text-sm font-black text-green-500">{projectCounts.support}</span>
                    </div>
                    <div className="bg-gray-900 border border-gray-850 p-2 rounded-lg">
                      <span className="text-[8px] font-bold text-gray-500 uppercase tracking-wider block">Integrations</span>
                      <span className="text-sm font-black text-purple-500">{projectCounts.integration}</span>
                    </div>
                    <div className="bg-gray-900 border border-gray-850 p-2 rounded-lg">
                      <span className="text-[8px] font-bold text-gray-500 uppercase tracking-wider block">Upgrades</span>
                      <span className="text-sm font-black text-teal-500">{projectCounts.upgrade}</span>
                    </div>
                    <div className="bg-gray-900 border border-gray-850 p-2 rounded-lg">
                      <span className="text-[8px] font-bold text-gray-500 uppercase tracking-wider block">Other</span>
                      <span className="text-sm font-black text-pink-500">{projectCounts.other}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Subscores Column */}
              <div className="glass-card rounded-xl p-6 border border-gray-850 lg:col-span-2 space-y-4">
                <h3 className="text-xs font-black uppercase tracking-widest text-gray-300 border-b border-gray-850 pb-3">
                  Axis A: Fit Breakdown (Weights applied)
                </h3>

                <div className="space-y-3.5">
                  {[
                    { key: 'skills_match', label: 'Skills/Module Alignment (35%)', color: 'bg-orange-500' },
                    { key: 'experience_depth', label: 'Experience Depth & Seniority (25%)', color: 'bg-blue-500' },
                    { key: 'certifications', label: 'Certification Mapping (15%)', color: 'bg-green-500' },
                    { key: 'domain_fit', label: 'Domain/Industry Fit (10%)', color: 'bg-purple-500' },
                    { key: 'recency', label: 'Recency & Release Currency (10%)', color: 'bg-teal-500' },
                    { key: 'resume_quality', label: 'Resume Structural Quality (5%)', color: 'bg-pink-500' }
                  ].map((sub) => {
                    const data = score?.fit_breakdown?.[sub.key];
                    const val = data?.score ?? 0;
                    const isOpen = expandedSection === sub.key;

                    return (
                      <div key={sub.key} className="p-3 rounded-xl border border-gray-850 bg-gray-950/20 hover:bg-gray-950/30 transition-all duration-200 space-y-2">
                        <button
                          onClick={() => toggleSection(sub.key)}
                          className="flex w-full items-center justify-between text-xs text-gray-400 font-semibold hover:text-gray-900 transition-all text-left"
                        >
                          <span className="flex items-center gap-2">
                            {isOpen ? <ChevronUp className="h-4 w-4 text-orange-500" /> : <ChevronDown className="h-4 w-4 text-gray-500" />}
                            <span>{sub.label}</span>
                          </span>
                          <span className="font-bold text-gray-300 bg-gray-900 border border-gray-850 rounded px-1.5 py-0.5 text-[10px]">{val}%</span>
                        </button>
                        {/* Bar */}
                        <div className="h-2 w-full bg-gray-950 rounded-full overflow-hidden border border-gray-850/50">
                          <div className={`h-full rounded-full transition-all duration-1000 ${sub.color}`} style={{ width: `${val}%` }} />
                        </div>
                        {/* Expanded details citation */}
                        {isOpen && data && (
                          <div className="bg-gray-900 border border-gray-850 rounded-lg p-3 text-xs leading-relaxed text-gray-400 space-y-1.5">
                            <p className="font-medium text-gray-300">{data.evidence}</p>
                            {score?.evidence?.map((cit: any, idx: number) => (
                              <div key={idx} className="border-l-2 border-orange-500/40 pl-2.5 mt-2 text-[11px] italic text-gray-500">
                                "{cit.resume_line}" <span className="text-[9px] uppercase tracking-wide text-orange-500/80 font-bold block not-italic mt-0.5">&mdash; {cit.explanation}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Flags Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Red Flags */}
              <div className="glass-card rounded-xl p-6 border border-gray-850 space-y-3.5">
                <h3 className="text-xs font-black uppercase tracking-widest text-red-400 flex items-center gap-1.5">
                  <ShieldAlert className="h-4 w-4" />
                  <span>Red Flags & Anomalies</span>
                </h3>
                {score?.red_flags?.length === 0 ? (
                  <p className="text-xs text-gray-500 italic">No anomalies or contradictions detected.</p>
                ) : (
                  <ul className="space-y-2.5">
                    {score?.red_flags?.map((flag: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2.5 rounded-lg border border-red-500/15 bg-red-500/5 p-3 text-xs leading-relaxed text-red-400 font-medium">
                        <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-red-500" />
                        <span>{flag}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Green Flags */}
              <div className="glass-card rounded-xl p-6 border border-gray-850 space-y-3.5">
                <h3 className="text-xs font-black uppercase tracking-widest text-green-400 flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4" />
                  <span>Positive Verification Markers</span>
                </h3>
                {score?.green_flags?.length === 0 ? (
                  <p className="text-xs text-gray-500 italic">No strong positive indicators recorded.</p>
                ) : (
                  <ul className="space-y-2.5">
                    {score?.green_flags?.map((flag: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2.5 rounded-lg border border-green-500/10 bg-green-500/5 p-3 text-xs leading-relaxed text-green-400 font-medium">
                        <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-green-500" />
                        <span>{flag}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Verification & Tech Checks (Tavily search summaries placeholder) */}
            <div className="glass-card rounded-xl p-6 border border-gray-850 space-y-4">
              <h3 className="text-xs font-black uppercase tracking-widest text-gray-300 border-b border-gray-850 pb-3 flex items-center gap-1.5">
                <Globe className="h-4 w-4 text-orange-655" />
                <span>Web Plausibility Audit (Top Employers / Clients)</span>
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-gray-850 text-gray-500 font-bold uppercase text-[10px] tracking-wider">
                      <th className="py-2.5 pr-4">Employer/Client</th>
                      <th className="py-2.5 px-4 text-center">Status</th>
                      <th className="py-2.5 pl-4">Evidence/Mentions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-850 text-gray-300">
                    {candidate?.parsed_profile?.employers?.map((emp: any, idx: number) => {
                      const isAlice = candidate.id === 'cand-alice';
                      const isJane = candidate.id === 'cand-jane';
                      const isBob = candidate.id === 'cand-bob';

                      let statusLabel = emp.verification_status || 'Unconfirmed';
                      let statusClass = 'bg-gray-900 text-gray-400 border-gray-850';
                      let linkText = emp.verification_evidence || 'Web verification disabled (Tavily absent)';

                      if (isAlice) {
                        statusLabel = 'Confirmed';
                        statusClass = 'bg-green-500/10 text-green-400 border-green-500/20';
                        linkText = emp.name === 'Deloitte' 
                          ? 'Found matching Oracle customer success stories at FedEx.' 
                          : 'KPMG Oracle case study verified matching timeline.';
                      } else if (isBob) {
                        statusLabel = 'Plausible';
                        statusClass = 'bg-blue-500/10 text-blue-400 border-blue-500/20';
                        linkText = 'Standard technology profile verified, but dates are contradicted.';
                      } else if (isJane) {
                        statusLabel = 'Unconfirmed';
                        statusClass = 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
                        linkText = 'Absence of evidence. Small local firm with no public Oracle technographics.';
                      } else {
                        // Apply dynamic styles for real candidate parsed employers
                        if (statusLabel === 'Confirmed') {
                          statusClass = 'bg-green-500/10 text-green-400 border-green-500/20';
                        } else if (statusLabel === 'Plausible') {
                          statusClass = 'bg-blue-500/10 text-blue-400 border-blue-500/20';
                        } else if (statusLabel === 'Unconfirmed') {
                          statusClass = 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
                        }
                      }

                      return (
                        <tr key={idx}>
                          <td className="py-3 pr-4 font-bold text-gray-300">{emp.name}</td>
                          <td className="py-3 px-4 text-center">
                            <span className={`inline-block text-[9px] font-black uppercase px-2 py-0.5 rounded border ${statusClass}`}>
                              {statusLabel}
                            </span>
                          </td>
                          <td className="py-3 pl-4 text-gray-400 italic text-[11px]">{linkText}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
                      {/* Project Extraction & Client Oracle Verification */}
            <div className="glass-card rounded-xl p-6 border border-gray-850 space-y-4">
              <div className="flex items-center justify-between border-b border-gray-850 pb-3">
                <h3 className="text-xs font-black uppercase tracking-widest text-gray-300 flex items-center gap-1.5">
                  <Briefcase className="h-4 w-4 text-orange-655" />
                  <span>Dossier Resume Projects & Client ERP Verification Audit</span>
                </h3>
                <span className="bg-gray-950 text-[10px] text-gray-400 border border-gray-850 px-2 py-0.5 rounded font-bold">
                  {projects.length} Extracted Projects
                </span>
              </div>

              {projects.length === 0 ? (
                <p className="text-xs text-gray-500 italic py-2">No projects could be extracted or parsed from the resume text.</p>
              ) : (
                <div className="space-y-4">
                  {projects.map((proj: any, idx: number) => {
                    let statusClass = 'bg-gray-900 text-gray-400 border-gray-850';
                    let statusLabel = proj.verification_status || 'Unconfirmed';
                    let evidenceText = proj.verification_evidence || 'Verification pending search configuration.';

                    // Mock data fallbacks for standard profiles
                    if (candidate.id === 'cand-alice') {
                      statusLabel = 'Confirmed';
                      statusClass = 'bg-green-500/10 text-green-400 border-green-500/20';
                      evidenceText = `Oracle case study confirms ${proj.client || 'Client'} running Fusion Cloud ERP since 2021.`;
                    } else if (candidate.id === 'cand-bob') {
                      statusLabel = 'Plausible';
                      statusClass = 'bg-blue-500/10 text-blue-400 border-blue-500/20';
                      evidenceText = `Internet/LinkedIn records verify ${proj.client || 'Client'} has active Oracle EBS jobs posted.`;
                    } else {
                      if (statusLabel === 'Confirmed') {
                        statusClass = 'bg-green-500/10 text-green-400 border-green-500/20';
                      } else if (statusLabel === 'Plausible') {
                        statusClass = 'bg-blue-500/10 text-blue-400 border-blue-500/20';
                      } else if (statusLabel === 'Unconfirmed') {
                        statusClass = 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
                      }
                    }

                    return (
                      <div key={idx} className="bg-gray-950/20 p-4 rounded-xl border border-gray-850/60 space-y-3 hover:bg-gray-950/30 transition-all duration-200">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                          <div className="space-y-0.5">
                            <span className="text-xs font-black uppercase tracking-wider text-gray-300">
                              {proj.client || 'Unnamed Client'}
                            </span>
                            <div className="flex items-center gap-2 text-[10px] text-gray-500 font-bold uppercase tracking-wider">
                              <span className="text-orange-500">{proj.project_type || 'Project'}</span>
                              {proj.dates && <span>• {proj.dates}</span>}
                              {proj.module && <span>• {proj.module}</span>}
                            </div>
                          </div>
                          <span className={`inline-block text-[9px] font-black uppercase px-2 py-0.5 rounded border ${statusClass}`}>
                            Oracle Client: {statusLabel}
                          </span>
                        </div>

                        <p className="text-xs text-gray-400 leading-relaxed font-medium">
                          {proj.details || 'No project description provided.'}
                        </p>

                        <div className="flex items-start gap-1.5 bg-gray-900 border border-gray-850 p-2.5 rounded-lg text-[10px] italic text-gray-500">
                          <span className="font-extrabold text-orange-500 uppercase not-italic shrink-0">Verification Reference:</span>
                          <span>{evidenceText}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>        </div>

            {/* Follow-up Interview Questions */}
            <div className="glass-card rounded-xl p-6 border border-gray-850 space-y-4 bg-orange-600/[0.01] border-orange-500/10 shadow-[0_0_20px_rgba(249,115,22,0.02)]">
              <h3 className="text-xs font-black uppercase tracking-widest text-orange-500 flex items-center gap-1.5">
                <HelpCircle className="h-4 w-4" />
                <span>AI Interviewer Follow-up Questions (Anomalies Verification)</span>
              </h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Use these targeted, module-specific questions during live interviews to verify the credibility of flagged claims or investigate depth:
              </p>

              <ol className="space-y-4 pl-0 list-none">
                {score?.followup_questions?.map((item: any, idx: number) => {
                  const qText = typeof item === 'string' ? item : item?.question || '';
                  const expected = typeof item === 'string' ? '' : item?.expected_answer || '';
                  return (
                    <li key={idx} className="space-y-2">
                      <div className="flex gap-3 text-xs leading-relaxed text-gray-300 font-medium">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-orange-500/10 text-orange-605 font-bold text-[10px] border border-orange-500/20">
                          {idx + 1}
                        </span>
                        <span>{qText}</span>
                      </div>
                      {expected && (
                        <div className="ml-8 bg-gray-900 border border-gray-850 p-3 rounded-lg text-xs text-gray-450 space-y-1">
                          <span className="font-extrabold uppercase tracking-wider text-green-500 text-[9px] block">Expected Answer Benchmark:</span>
                          <p className="leading-relaxed font-medium">{expected}</p>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* Live Interview Assessment Section */}
            <div className="glass-card rounded-xl p-6 border border-gray-850 space-y-6 bg-gray-900/10">
              <div className="flex items-center justify-between border-b border-gray-850 pb-4">
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-orange-655" />
                  <h3 className="text-sm font-black uppercase tracking-wider text-gray-300">Live Interview Transcript Assessment</h3>
                </div>
                {score?.interview_score !== undefined && score?.interview_score !== null && !showForm && (
                  <span className="bg-orange-500/10 text-orange-400 border border-orange-500/20 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider">
                    Graded Score: {score.interview_score}/100
                  </span>
                )}
              </div>

              {/* Case A: Already graded and not editing */}
              {score?.interview_score !== undefined && score?.interview_score !== null && !showForm ? (
                <div className="space-y-6">
                  <div className="flex flex-col md:flex-row gap-6 items-center md:items-start bg-gray-900/50 p-5 rounded-xl border border-gray-850">
                    <ScoreDial 
                      score={score.interview_score} 
                      label="Interview Score" 
                      colorClass="stroke-orange-550" 
                    />
                    
                    <div className="flex-1 space-y-3">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-305">
                        <span>AI Interviewer Evaluation Feedback</span>
                      </div>
                      <p className="text-xs text-gray-400 leading-relaxed font-medium whitespace-pre-line">
                        {score.interview_feedback}
                      </p>
                      
                      {score.interview_transcript && (
                        <details className="text-xs font-bold text-gray-500 cursor-pointer">
                          <summary className="hover:text-gray-350 select-none">View Submitted Transcript</summary>
                          <div className="mt-2.5 p-3 rounded-lg bg-gray-950 border border-gray-900 font-mono text-[10px] text-gray-400 whitespace-pre-wrap max-h-48 overflow-y-auto cursor-text">
                            {score.interview_transcript}
                          </div>
                        </details>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      onClick={() => {
                        setTranscriptText(score.interview_transcript || '');
                        setShowForm(true);
                      }}
                      className="rounded-lg border border-gray-800 bg-gray-900/50 px-4 py-2 text-xs font-bold text-orange-400 hover:bg-orange-500/10 transition-all cursor-pointer"
                    >
                      Re-Evaluate Transcript
                    </button>
                  </div>
                </div>
              ) : (
                /* Case B: Input Form */
                <div className="space-y-4">
                  <p className="text-xs text-gray-400 leading-relaxed">
                    Paste the conversation transcript of your technical screening or live interview. The engine will cross-evaluate the candidate’s answers against the expected technical benchmarks and calculate an updated Interview Score.
                  </p>

                  <div className="space-y-2">
                    <label className="block text-[10px] uppercase font-bold text-gray-500 tracking-wider">
                      Paste Transcript Text
                    </label>
                    <textarea
                      rows={8}
                      value={transcriptText}
                      onChange={(e) => setTranscriptText(e.target.value)}
                      placeholder="Interviewer: Can you explain your 1Z0-1054 exam claims?&#10;Candidate: Sure, I configured Oracle Fusion Financials General Ledger Cloud in 2021..."
                      className="w-full rounded-lg border border-gray-850 bg-gray-900/40 p-3.5 text-xs text-gray-350 placeholder-gray-700 outline-none focus:border-orange-500/50 font-medium leading-relaxed"
                    />
                  </div>

                  {gradingError && (
                    <p className="text-xs text-red-500 font-bold">{gradingError}</p>
                  )}

                  <div className="flex justify-end gap-3.5">
                    {score?.interview_score !== undefined && score?.interview_score !== null && (
                      <button
                        onClick={() => setShowForm(false)}
                        className="rounded-lg border border-gray-800 bg-transparent px-4 py-2 text-xs font-bold text-gray-400 hover:bg-gray-900 transition-all cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                    <button
                      onClick={handleGradeTranscript}
                      disabled={grading || !transcriptText.trim()}
                      className="flex items-center gap-1.5 rounded-lg bg-orange-600 px-4 py-2 text-xs font-bold text-white hover:bg-orange-500 transition-all disabled:opacity-40 cursor-pointer"
                    >
                      {grading ? (
                        <span>Evaluating Transcript...</span>
                      ) : (
                        <span>Grade Transcript</span>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Recruiter Collaboration Notes */}
            <div className="glass-card rounded-xl p-6 border border-gray-850 space-y-6">
              <div className="flex items-center gap-2 border-b border-gray-850 pb-4">
                <FileText className="h-5 w-5 text-orange-655" />
                <h3 className="text-sm font-black uppercase tracking-wider text-gray-300">Recruiter Collaboration Notes</h3>
              </div>

              {/* Comments Timeline */}
              <div className="space-y-4">
                {comments.length === 0 ? (
                  <p className="text-xs text-gray-500 italic">No notes or comments added yet. Use the form below to start collaborating.</p>
                ) : (
                  <div className="space-y-3.5 max-h-80 overflow-y-auto pr-1">
                    {comments.map((comment) => (
                      <div key={comment.id} className="bg-gray-900 border border-gray-855 p-3.5 rounded-lg space-y-1.5 relative group">
                        <div className="flex justify-between items-center text-[10px] text-gray-500 font-bold uppercase tracking-wider">
                          <span>{comment.author}</span>
                          <span>{new Date(comment.created_at).toLocaleString()}</span>
                        </div>
                        <p className="text-xs text-gray-300 leading-relaxed font-medium">
                          {comment.text}
                        </p>
                        <button
                          onClick={() => handleDeleteComment(comment.id)}
                          className="absolute right-3.5 bottom-3 text-red-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all text-[9px] font-black uppercase tracking-widest cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Add Comment Form */}
              <form onSubmit={handleAddComment} className="space-y-3 pt-4 border-t border-gray-850">
                <textarea
                  rows={3}
                  value={newCommentText}
                  onChange={(e) => setNewCommentText(e.target.value)}
                  placeholder="Leave a evaluation review note on this candidate..."
                  className="w-full rounded-lg border border-gray-850 bg-gray-950 p-3 text-xs text-gray-300 placeholder-gray-650 outline-none focus:border-orange-500/50 leading-relaxed"
                  required
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="rounded-lg bg-orange-600 px-4 py-2 text-xs font-bold text-white hover:bg-orange-500 transition-all cursor-pointer"
                  >
                    Save Collaboration Note
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>

      <footer className="w-full text-center text-[10px] leading-relaxed text-gray-500 py-6 border-t border-gray-850 mt-12 bg-gray-850/50">
        Plausibility triage from public information — not a certified background check. 
        Verify formally before any adverse hiring decision.
      </footer>
    </div>
  );
}
