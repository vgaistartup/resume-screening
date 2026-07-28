'use client';

import React, { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import Header from '@/components/Header';
import { requirementService, candidateService, scoreService } from '@/lib/db/services';
import { runDeterministicChecks } from '@/lib/scoring/deterministic';
import gaDatesData from '../../../../references/ga_dates.json';
import certMapData from '../../../../references/cert_map.json';
import {
  UploadCloud,
  FileText,
  ShieldCheck,
  ShieldAlert,
  ChevronRight,
  TrendingUp,
  Cpu,
  Trash2,
  Download,
  Plus,
  Users
} from 'lucide-react';

export default function RequirementCandidates() {
  const params = useParams();
  const router = useRouter();
  const requirementId = params.id as string;

  const [requirement, setRequirement] = useState<any>(null);
  const [candidates, setCandidates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [globalPool, setGlobalPool] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'shortlist' | 'database' | 'kanban'>('shortlist');
  const [poolLoading, setPoolLoading] = useState(false);

  // Resume Upload State
  const [pasteName, setPasteName] = useState('');
  const [pasteEmail, setPasteEmail] = useState('');
  const [pasteResumeText, setPasteResumeText] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [uploadType, setUploadType] = useState<'file' | 'text'>('file');
  const [uploading, setUploading] = useState(false);
  const [showPasteForm, setShowPasteForm] = useState(false);

  // Notification / error
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Active polling map to avoid starting multiple intervals
  const pollingIntervals = useRef<{ [key: string]: NodeJS.Timeout }>({});

  useEffect(() => {
    loadData();
    return () => {
      // Clear all active intervals on unmount
      Object.values(pollingIntervals.current).forEach(clearInterval);
    };
  }, [requirementId]);

  useEffect(() => {
    if (activeTab === 'database') {
      loadGlobalPool();
    }
  }, [activeTab]);

  const loadGlobalPool = async () => {
    try {
      setPoolLoading(true);
      const allCands = await candidateService.getAllCandidates();
      
      const currentEmails = new Set(candidates.map(c => c.email?.toLowerCase().trim()).filter(Boolean));
      const currentNames = new Set(candidates.map(c => c.name?.toLowerCase().trim()).filter(Boolean));

      const poolWithScoresPromises = allCands
        .filter((c: any) => {
          const emailMatch = c.email && currentEmails.has(c.email.toLowerCase().trim());
          const nameMatch = c.name && currentNames.has(c.name.toLowerCase().trim());
          return c.requirement_id !== requirementId && !emailMatch && !nameMatch;
        })
        .map(async (cand: any) => {
          const score = await scoreService.getScoreForCandidate(cand.id);
          return {
            ...cand,
            score
          };
        });

      const updatedPool = await Promise.all(poolWithScoresPromises);
      setGlobalPool(updatedPool);
    } catch (e) {
      console.error('Failed to load global candidate pool', e);
    } finally {
      setPoolLoading(false);
    }
  };

  const handleRecommendAdd = async (sourceCand: any) => {
    try {
      setUploading(true);
      setMessage(null);

      const newCand = await candidateService.copyCandidateToRequirement(sourceCand.id, requirementId);
      await refreshCandidates(requirementId);
      setActiveTab('shortlist');

      const screenRes = await candidateService.triggerScreening(newCand.id);
      if (screenRes && screenRes.mockScreen) {
        runMockScreeningSimulation(newCand.id, sourceCand.raw_text);
      } else {
        startPolling(newCand.id);
      }

      setMessage({
        text: `Candidate ${sourceCand.name} selected from database. Re-screening pipeline active.`,
        type: 'success'
      });
    } catch (e: any) {
      console.error(e);
      setMessage({ text: `Failed to copy candidate: ${e.message}`, type: 'error' });
    } finally {
      setUploading(false);
    }
  };

  const loadData = async () => {
    try {
      setLoading(true);
      const req = await requirementService.getRequirement(requirementId);
      if (!req) {
        router.push('/dashboard');
        return;
      }
      setRequirement(req);
      await refreshCandidates(req.id);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const refreshCandidates = async (reqId: string) => {
    try {
      const cands = await candidateService.getCandidates(reqId);
      
      // Get scores for each candidate
      const detailsPromises = cands.map(async (cand: any) => {
        const score = await scoreService.getScoreForCandidate(cand.id);
        return {
          ...cand,
          score
        };
      });

      const updated = await Promise.all(detailsPromises);
      setCandidates(updated);

      // Start polling for any candidate that is in a pending/running status
      updated.forEach((cand: any) => {
        const isRunning = ['queued', 'parsing', 'scoring', 'verifying'].includes(cand.status);
        if (isRunning && !pollingIntervals.current[cand.id]) {
          startPolling(cand.id);
        }
      });

    } catch (err) {
      console.error(err);
    }
  };

  const startPolling = (candId: string) => {
    if (pollingIntervals.current[candId]) return;

    const interval = setInterval(async () => {
      try {
        const cand = await candidateService.getCandidate(candId);
        if (!cand) {
          clearInterval(interval);
          delete pollingIntervals.current[candId];
          return;
        }

        const isRunning = ['queued', 'parsing', 'scoring', 'verifying'].includes(cand.status);
        
        // Update list
        setCandidates(prev => prev.map(c => {
          if (c.id === candId) {
            return { ...c, status: cand.status, error: cand.error, score: cand.scores?.[0] || null };
          }
          return c;
        }));

        if (!isRunning) {
          clearInterval(interval);
          delete pollingIntervals.current[candId];
          // Trigger a full list refresh to make sure scores align
          if (requirement) refreshCandidates(requirement.id);
        }
      } catch (e) {
        clearInterval(interval);
        delete pollingIntervals.current[candId];
      }
    }, 2000);

    pollingIntervals.current[candId] = interval;
  };

  // Mock Screening Simulator (frontend-only fallback)
  const runMockScreeningSimulation = async (candId: string, resumeText: string) => {
    const sleep = (ms: number) => new Promise(res => setTimeout(res, ms));
    
    try {
      // 1. Parsing
      await candidateService.updateCandidateStatus(candId, 'parsing');
      setCandidates(prev => prev.map(c => c.id === candId ? { ...c, status: 'parsing' } : c));
      await sleep(1000);

      // 2. Scoring
      await candidateService.updateCandidateStatus(candId, 'scoring');
      setCandidates(prev => prev.map(c => c.id === candId ? { ...c, status: 'scoring' } : c));
      await sleep(1000);

      // 3. Verifying
      await candidateService.updateCandidateStatus(candId, 'verifying');
      setCandidates(prev => prev.map(c => c.id === candId ? { ...c, status: 'verifying' } : c));
      await sleep(1000);

      // Try to run live AI screening first using the newly configured OpenRouter key
      try {
        const customModelExtract = localStorage.getItem('os_model_extract') || undefined;
        const customModelScore = localStorage.getItem('os_model_score') || undefined;
        const savedWeights = localStorage.getItem('os_custom_weights');
        const customWeights = savedWeights ? JSON.parse(savedWeights) : undefined;

        const res = await fetch('/api/screen/evaluate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            jd: requirement.parsed_jd,
            rawText: resumeText,
            modelExtract: customModelExtract,
            modelScore: customModelScore,
            customWeights
          })
        });

        if (res.ok) {
          const data = await res.json();
          if (data.success && data.scorecard) {
            // Update local storage candidate record with real parsed profile details
            const updatedProfile = data.profile;
            const rawReq = localStorage.getItem('os_candidates');
            if (rawReq) {
              const list = JSON.parse(rawReq);
              const candIndex = list.findIndex((c: any) => c.id === candId);
              if (candIndex !== -1) {
                list[candIndex].parsed_profile = updatedProfile;
                list[candIndex].name = list[candIndex].name || updatedProfile.name || 'Pasted Candidate';
                list[candIndex].email = list[candIndex].email || updatedProfile.email || '';
                list[candIndex].phone = list[candIndex].phone || updatedProfile.phone || '';
                localStorage.setItem('os_candidates', JSON.stringify(list));
              }
            }

            await candidateService.saveMockScorecard(candId, data.scorecard);
            await candidateService.updateCandidateStatus(candId, 'done');
            if (requirement) refreshCandidates(requirement.id);
            return; // Exit simulation successfully
          }
        }
      } catch (err) {
        console.warn('Live API screening refused, falling back to offline mock heuristics:', err);
      }

      // 4. Offline Fallback Complete - Run deterministic checks locally & generate mock scorecard
      const mockProfile = {
        name: pasteName || 'Pasted Candidate',
        email: pasteEmail || 'candidate@example.com',
        phone: '',
        education: [{ degree: 'B.S. Information Systems', institution: 'State Tech', year: 2016 }],
        employers: [{ name: 'Infosys', title: 'Consultant', start: '2016-06', end: 'Present', clients: [] }],
        modules_claimed: ['General Ledger'],
        certs_claimed: [],
        projects: [],
        total_years_estimate: 8
      };

      const determ = runDeterministicChecks(
        mockProfile,
        gaDatesData as Record<string, string>,
        certMapData as any
      );

      // Create a mock scorecard based on text keywords
      const txt = resumeText.toLowerCase();
      let fitScore = 65;
      let trustScore = 80;
      let recTier: any = 'weak_match';
      let redFlags: string[] = [];
      let greenFlags: string[] = [];
      let questions: { question: string; expected_answer: string }[] = [];

      if (txt.includes('ledger') || txt.includes('gl')) {
        fitScore = 82;
        greenFlags.push('General Ledger module experience match');
      }
      if (txt.includes('sla')) {
        fitScore += 10;
        greenFlags.push('Advanced SLA configuration evidence');
      }
      if (txt.includes('fusion') || txt.includes('cloud')) {
        greenFlags.push('Fusion Cloud alignment');
      }

      // Chronology checks simulation
      if (determ.chronology.contradictions.length > 0) {
        fitScore = 75;
        trustScore = 15;
        recTier = 'contradicted';
        redFlags = determ.chronology.contradictions;
        questions = [
          { question: 'Can you explain the pre-GA date listed for your Fusion Cloud project?', expected_answer: 'Explain timeline details or admit error.' },
          { question: 'What tables did you configure in that timeline?', expected_answer: 'Explain the tables like GL_BALANCES used.' }
        ];
      } else if (determ.timeline.flags.length > 0) {
        trustScore = 40;
        recTier = 'strong_match_low_trust';
        redFlags = determ.timeline.flags;
        questions = [{ question: 'Explain the overlapping employment dates listed in your resume.', expected_answer: 'Provide verification of dual employment or transition details.' }];
      } else if (fitScore >= 70) {
        recTier = 'strong_match_high_trust';
      }

      const mockScorecard = {
        fit_score: fitScore,
        fit_breakdown: {
          skills_match: { score: fitScore, evidence: 'Matches core module terms.' },
          experience_depth: { score: 75, evidence: 'Years of service align.' },
          certifications: { score: 0, evidence: 'No certification mapped.' },
          domain_fit: { score: 80, evidence: 'Domain matches.' },
          recency: { score: 85, evidence: 'Recent experience matches.' },
          resume_quality: { score: 75, evidence: 'Professional resume.' }
        },
        trust_score: trustScore,
        trust_level: (trustScore >= 75 ? 'High' : trustScore >= 45 ? 'Medium' : 'Low') as any,
        trust_breakdown: {
          chronology_audit: { valid: determ.chronology.valid, details: determ.chronology.contradictions.join('; ') || 'No anomalies.' },
          cert_mapping: { valid: determ.certifications.valid, details: determ.certifications.mismatches.join('; ') || 'No anomalies.' },
          timeline_consistency: { valid: determ.timeline.valid, details: determ.timeline.flags.join('; ') || 'No anomalies.' },
          specificity_density: { score: trustScore, details: 'Standard specificity.' }
        },
        recommendation_tier: recTier,
        red_flags: redFlags,
        green_flags: greenFlags,
        followup_questions: questions.length > 0 ? questions : [{ question: 'Describe your most complex General Ledger setup.', expected_answer: 'Explain COA structure, SLA custom rules, and journal routing.' }],
        evidence_citations: [
          { resume_line: 'General Ledger setup and support', explanation: 'Evidence of GL knowledge' }
        ]
      };

      await candidateService.saveMockScorecard(candId, mockScorecard);
      await candidateService.updateCandidateStatus(candId, 'done');
      
      if (requirement) refreshCandidates(requirement.id);
    } catch (e: any) {
      await candidateService.updateCandidateStatus(candId, 'error', e.message);
      if (requirement) refreshCandidates(requirement.id);
    }
  };

  const handleCreateCandidate = async (e: React.FormEvent) => {
    e.preventDefault();
    const isMockMode = !process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL.includes('placeholder');

    if (uploadType === 'text') {
      if (!pasteName.trim() || !pasteResumeText.trim()) {
        setMessage({ text: 'Name and resume text are required.', type: 'error' });
        return;
      }
    } else {
      if (files.length === 0) {
        setMessage({ text: 'Please select at least one resume file.', type: 'error' });
        return;
      }
    }

    setUploading(true);
    setMessage(null);

    try {
      if (uploadType === 'text') {
        // 1. Create candidate record in queued state
        const cand = await candidateService.createCandidate(
          requirementId,
          pasteName,
          pasteEmail,
          pasteResumeText
        );

        // Refresh list immediately to show candidate in queue
        await refreshCandidates(requirementId);

        // 2. Trigger parsing/screening
        const screenRes = await candidateService.triggerScreening(cand.id);
        
        if (screenRes && screenRes.mockScreen) {
          // Run mock simulation on client
          runMockScreeningSimulation(cand.id, pasteResumeText);
        } else {
          // Start polling the backend API status
          startPolling(cand.id);
        }

        setMessage({ text: `Candidate ${pasteName} added to the screening queue.`, type: 'success' });
        setPasteName('');
        setPasteEmail('');
        setPasteResumeText('');
        setShowPasteForm(false);
      } else {
        // Sequential bulk upload and screening loop
        let successCount = 0;
        let failureCount = 0;

        for (let i = 0; i < files.length; i++) {
          const uploadedFile = files[i];

          try {
            // Multipart Upload Flow
            const formData = new FormData();
            formData.append('file', uploadedFile);
            formData.append('requirementId', requirementId);
            formData.append('name', ''); // let parser extract candidate name
            formData.append('email', ''); // let parser extract email

            const res = await fetch('/api/candidate/upload', {
              method: 'POST',
              body: formData,
            });

            const data = await res.json();

            if (!res.ok) {
              if (isMockMode && data.error === 'NEEDS_OCR') {
                const cand = await candidateService.createCandidate(
                  requirementId,
                  uploadedFile.name.split('.')[0],
                  '',
                  ''
                );
                await candidateService.updateCandidateStatus(cand.id, 'error', 'Needs OCR (Scanned document or image)');
                await refreshCandidates(requirementId);
                failureCount++;
                continue;
              }
              throw new Error(data.error || 'Upload failed');
            }

            if (data.isMock) {
              // Mock mode local storage simulation
              const cand = await candidateService.createCandidate(
                requirementId,
                data.name || uploadedFile.name.split('.')[0],
                data.email || '',
                data.text
              );
              await refreshCandidates(requirementId);
              // Run simulation on client (non-blocking)
              runMockScreeningSimulation(cand.id, data.text);
            } else {
              // Real mode candidate created
              await refreshCandidates(requirementId);
              startPolling(data.candidate.id);
            }
            
            successCount++;
          } catch (err: any) {
            console.error(`Failed to process file ${uploadedFile.name}:`, err);
            failureCount++;
          }
        }

        if (failureCount > 0) {
          setMessage({ 
            text: `Processed ${files.length} files: ${successCount} successfully queued, ${failureCount} failed. Check errors in the pipeline.`, 
            type: successCount > 0 ? 'success' : 'error' 
          });
        } else {
          setMessage({ 
            text: `Successfully queued ${successCount} candidates for screening!`, 
            type: 'success' 
          });
        }

        setFiles([]);
        setShowPasteForm(false);
      }
    } catch (err: any) {
      setMessage({ text: err.message || 'Failed to add candidate', type: 'error' });
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteCandidate = async (candId: string, name: string) => {
    if (!confirm(`Are you sure you want to delete candidate ${name}?`)) return;
    try {
      // Direct deletion from mock store or supabase
      const isMockMode = !process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL.includes('placeholder');
      if (isMockMode) {
        const rawReq = localStorage.getItem('os_candidates');
        if (rawReq) {
          const list = JSON.parse(rawReq).filter((c: any) => c.id !== candId);
          localStorage.setItem('os_candidates', JSON.stringify(list));
        }
        const rawSc = localStorage.getItem('os_scores');
        if (rawSc) {
          const list = JSON.parse(rawSc).filter((s: any) => s.candidate_id !== candId);
          localStorage.setItem('os_scores', JSON.stringify(list));
        }
      } else {
        // Standard Supabase delete
        const supabase = await require('@/lib/db/client').createClient();
        await supabase.from('candidates').delete().eq('id', candId);
      }
      refreshCandidates(requirementId);
      setMessage({ text: `Deleted candidate ${name}`, type: 'success' });
    } catch (e) {
      console.error(e);
    }
  };

  const handleExportCsv = () => {
    if (candidates.length === 0) return;

    const headers = ['Name', 'Email', 'Fit Score', 'Trust Level', 'Trust Score', 'Recommendation Tier', 'Flags Count'];
    const rows = candidates.map(c => [
      c.name || 'Unknown',
      c.email || 'N/A',
      c.score?.fit_score ?? 'Pending',
      c.score?.trust_level ?? 'Pending',
      c.score?.trust_score ?? 'Pending',
      c.score?.recommendation_tier ?? c.status,
      (c.score?.red_flags?.length || 0)
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Shortlist_${requirement?.title.replace(/\s+/g, '_') || 'Candidates'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Sort candidates by Fit Score desc, placing contradicted at bottom or highlighting them
  const sortedCandidates = [...candidates].sort((a, b) => {
    // If running, place on top so recruiter sees progress
    const runningStates = ['queued', 'parsing', 'scoring', 'verifying'];
    const aRunning = runningStates.includes(a.status);
    const bRunning = runningStates.includes(b.status);
    if (aRunning && !bRunning) return -1;
    if (!aRunning && bRunning) return 1;

    const aScore = a.score?.fit_score || 0;
    const bScore = b.score?.fit_score || 0;

    // Handle contradicted tier (move down if user wants standard sort, or up if important, let's keep fit score sort)
    return bScore - aScore;
  });

  return (
    <div className="min-h-screen bg-gray-950 text-gray-400 flex flex-col">
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 space-y-6">
        {/* Back Link */}
        <Link href="/dashboard" className="text-xs font-bold uppercase tracking-wider text-orange-655 hover:text-orange-500 flex items-center gap-1">
          &larr; Back to Dashboard
        </Link>

        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-orange-600 border-t-transparent" />
            <p className="text-xs text-gray-500 uppercase tracking-widest font-bold">
              Loading Requirement Workspace...
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Header info card */}
            <div className="glass-card rounded-xl p-6 border border-gray-850 flex flex-col md:flex-row justify-between gap-6">
              <div className="space-y-3 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] uppercase tracking-wider font-extrabold px-2.5 py-0.5 rounded bg-orange-600/10 text-orange-400 border border-orange-600/20">
                    Oracle {requirement?.parsed_jd?.lineage || 'System'}
                  </span>
                  {requirement?.parsed_jd?.pillar?.map((p: string) => (
                    <span key={p} className="text-[10px] uppercase tracking-wider font-extrabold px-2.5 py-0.5 rounded bg-gray-800 text-gray-300 border border-gray-700">
                      {p}
                    </span>
                  ))}
                </div>
                <div>
                  <h1 className="text-xl md:text-2xl font-black text-gray-300">{requirement?.title}</h1>
                  <p className="text-xs text-gray-450 mt-1.5 leading-relaxed bg-gray-850/50 p-3 rounded-lg border border-gray-850">
                    {requirement?.raw_jd_text}
                  </p>
                </div>
              </div>

              {/* Stats & Actions */}
              <div className="flex md:flex-col justify-between items-end gap-2.5 shrink-0 border-l border-gray-850 pl-0 md:pl-6">
                <div className="text-right">
                  <span className="text-[10px] uppercase tracking-wider text-gray-500 font-bold block">
                    Gated Must-Haves
                  </span>
                  <div className="flex flex-wrap gap-1 mt-1 justify-end">
                    {requirement?.parsed_jd?.must_haves?.map((m: string) => (
                      <span key={m} className="text-[9px] font-bold bg-orange-500/10 text-orange-400 px-2 py-0.5 rounded border border-orange-500/20">
                        {m}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2.5 mt-auto">
                  <button
                    onClick={handleExportCsv}
                    className="flex items-center gap-1.5 rounded-lg border border-gray-800 bg-gray-900/40 px-3.5 py-2 text-xs font-bold text-gray-400 hover:text-gray-900 disabled:opacity-40"
                  >
                    <Download className="h-4 w-4" />
                    <span>CSV Export</span>
                  </button>
                  <button
                    onClick={() => setShowPasteForm(!showPasteForm)}
                    className="flex items-center gap-1.5 rounded-lg bg-orange-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-orange-500"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Candidate</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Stage Conversion Funnel Analytics */}
            {candidates.length > 0 && (
              <div className="glass-card rounded-xl p-6 border border-gray-850 space-y-4">
                <div className="flex justify-between items-center border-b border-gray-850 pb-3">
                  <h3 className="text-xs font-black uppercase tracking-widest text-gray-300">
                    Stage Conversion Funnel Analytics
                  </h3>
                  <span className="text-[10px] text-gray-500 font-bold">
                    Active Pipeline Funnel Rates
                  </span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 items-center">
                  {[
                    { label: 'Screened (Axis A/B)', count: candidates.length, color: 'from-blue-600 to-blue-500' },
                    { label: 'Technical Interview', count: candidates.filter(c => c.stage === 'tech_interview').length, color: 'from-yellow-600 to-yellow-500' },
                    { label: 'Transcript Vetting', count: candidates.filter(c => c.stage === 'transcript_evaluation').length, color: 'from-orange-600 to-orange-500' },
                    { label: 'Offered Status', count: candidates.filter(c => c.stage === 'offered').length, color: 'from-green-600 to-green-500' }
                  ].map((stage, idx, arr) => {
                    const pct = idx === 0 ? 100 : Math.round((stage.count / arr[0].count) * 100);
                    return (
                      <div key={stage.label} className="bg-gray-900 border border-gray-850 p-4 rounded-xl flex flex-col items-center justify-center text-center space-y-1 relative">
                        <span className="text-[9px] uppercase tracking-wider font-extrabold text-gray-500">{stage.label}</span>
                        <p className="text-2xl font-black text-gray-255 leading-none">{stage.count}</p>
                        <div className="w-full bg-gray-950 h-1.5 rounded-full overflow-hidden border border-gray-850 mt-1">
                          <div className={`h-full bg-gradient-to-r ${stage.color}`} style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-[9px] font-bold text-gray-400 mt-0.5">{pct}% Conversion</span>
                        {idx < 3 && (
                          <div className="hidden md:block absolute -right-2 top-1/2 -translate-y-1/2 z-10 text-gray-700 text-xs font-black">&rarr;</div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Notification alert */}
            {message && (
              <div className={`flex items-start gap-2.5 rounded-lg border p-3.5 text-xs ${
                message.type === 'success'
                  ? 'border-green-500/20 bg-green-500/10 text-green-400'
                  : 'border-red-500/20 bg-red-500/10 text-red-400'
              }`}>
                {message.type === 'success' ? (
                  <ShieldCheck className="h-4.5 w-4.5 shrink-0" />
                ) : (
                  <ShieldAlert className="h-4.5 w-4.5 shrink-0" />
                )}
                <span>{message.text}</span>
              </div>
            )}

            {/* Add Candidate Form Drawer / Section */}
            {showPasteForm && (
              <form onSubmit={handleCreateCandidate} className="glass-card rounded-xl p-6 border border-orange-500/20 space-y-4 shadow-[0_0_20px_rgba(249,115,22,0.05)]">
                <h2 className="text-sm font-black uppercase tracking-wider text-orange-500">
                  New Screen Evaluation
                </h2>

                {/* Mode Selector */}
                <div className="flex gap-2 border-b border-gray-850 pb-3">
                  <button
                    type="button"
                    onClick={() => setUploadType('file')}
                    className={`text-xs px-3 py-1.5 rounded-lg font-bold transition-all ${
                      uploadType === 'file'
                        ? 'bg-orange-600/10 text-orange-500 border border-orange-500/20'
                        : 'text-gray-500 hover:text-gray-300'
                    }`}
                  >
                    Upload Resume File
                  </button>
                  <button
                    type="button"
                    onClick={() => setUploadType('text')}
                    className={`text-xs px-3 py-1.5 rounded-lg font-bold transition-all ${
                      uploadType === 'text'
                        ? 'bg-orange-600/10 text-orange-500 border border-orange-500/20'
                        : 'text-gray-500 hover:text-gray-300'
                    }`}
                  >
                    Paste Resume Text
                  </button>
                </div>

                {uploadType === 'file' ? (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                        Select Resume Files (PDF, DOCX, or Image)
                      </label>
                      <div className="relative border border-dashed border-gray-850 hover:border-orange-500/30 rounded-lg p-6 bg-gray-950/20 text-center flex flex-col items-center justify-center gap-2 cursor-pointer transition-all duration-300">
                        <input
                          type="file"
                          multiple
                          accept=".pdf,.docx,.doc,.jpg,.jpeg,.png"
                          onChange={(e) => {
                            const selectedFiles = Array.from(e.target.files || []);
                            setFiles(prev => [...prev, ...selectedFiles]);
                          }}
                          className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                        />
                        <UploadCloud className="h-8 w-8 text-gray-650" />
                        <span className="text-xs font-bold text-gray-300">
                          Drag and drop or click to choose files
                        </span>
                        <span className="text-[10px] text-gray-600">
                          Supports multiple PDFs, DOCX, Word, or Images
                        </span>
                      </div>

                      {files.length > 0 && (
                        <div className="mt-3 space-y-2 max-h-40 overflow-y-auto">
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                            Selected Files ({files.length})
                          </label>
                          {files.map((f, idx) => (
                            <div key={idx} className="flex items-center justify-between bg-gray-900/60 border border-gray-850 rounded-lg px-3 py-1.5 text-xs text-gray-300">
                              <span className="truncate max-w-[80%]">{f.name}</span>
                              <button
                                type="button"
                                onClick={() => setFiles(prev => prev.filter((_, i) => i !== idx))}
                                className="text-red-500 hover:text-red-400 font-extrabold text-[10px] uppercase tracking-wider px-2"
                              >
                                Remove
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                          Candidate Full Name
                        </label>
                        <input
                          type="text"
                          value={pasteName}
                          onChange={(e) => setPasteName(e.target.value)}
                          placeholder="e.g. John Doe"
                          className="w-full rounded-lg border border-gray-800 bg-gray-900/50 py-2 px-3 text-xs text-gray-300 placeholder-gray-600 outline-none focus:border-orange-500/50"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                          Contact Email
                        </label>
                        <input
                          type="email"
                          value={pasteEmail}
                          onChange={(e) => setPasteEmail(e.target.value)}
                          placeholder="e.g. john.doe@email.com"
                          className="w-full rounded-lg border border-gray-800 bg-gray-900/50 py-2 px-3 text-xs text-gray-300 placeholder-gray-600 outline-none focus:border-orange-500/50"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                        Pasted Resume Text
                      </label>
                      <textarea
                        value={pasteResumeText}
                        onChange={(e) => setPasteResumeText(e.target.value)}
                        placeholder="Paste the raw extracted text of the resume here. Note: to trigger pre-GA warnings try adding claims like 'implemented Fusion Cloud GL in 2008'..."
                        rows={8}
                        className="w-full rounded-lg border border-gray-800 bg-gray-900/50 py-2 px-3 text-xs text-gray-300 placeholder-gray-600 outline-none focus:border-orange-500/50 font-mono"
                        required
                      />
                    </div>
                  </div>
                )}

                <div className="flex gap-3 justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowPasteForm(false);
                      setFiles([]);
                    }}
                    className="rounded-lg border border-gray-800 bg-gray-900/20 px-4 py-2 text-xs font-bold text-gray-400 hover:bg-gray-900"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={uploading}
                    className="flex items-center gap-2 rounded-lg bg-orange-600 px-5 py-2 text-xs font-bold text-white hover:bg-orange-500 disabled:opacity-50"
                  >
                    {uploading ? (
                      <>
                        <Cpu className="h-4 w-4 animate-spin" />
                        <span>Queuing...</span>
                      </>
                    ) : (
                      <>
                        <UploadCloud className="h-4 w-4" />
                        <span>Add & Run AI Screen</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* Tab Selector Switcher */}
            <div className="flex gap-4 border-b border-gray-850 pb-0.5">
              <button
                onClick={() => setActiveTab('shortlist')}
                className={`text-xs font-bold pb-2 px-1 border-b-2 transition-all cursor-pointer ${
                  activeTab === 'shortlist'
                    ? 'border-orange-500 text-gray-205'
                    : 'border-transparent text-gray-500 hover:text-gray-300'
                }`}
              >
                Current Shortlist ({candidates.length})
              </button>
              <button
                onClick={() => setActiveTab('kanban')}
                className={`text-xs font-bold pb-2 px-1 border-b-2 transition-all cursor-pointer ${
                  activeTab === 'kanban'
                    ? 'border-orange-500 text-gray-205'
                    : 'border-transparent text-gray-500 hover:text-gray-300'
                }`}
              >
                Visual Pipeline Board
              </button>
              <button
                onClick={() => setActiveTab('database')}
                className={`text-xs font-bold pb-2 px-1 border-b-2 transition-all cursor-pointer ${
                  activeTab === 'database'
                    ? 'border-orange-500 text-gray-205'
                    : 'border-transparent text-gray-500 hover:text-gray-300'
                }`}
              >
                Match Resume Database
              </button>
            </div>

            {activeTab === 'shortlist' ? (
              /* Candidates Table Card */
              <div className="glass-card rounded-xl overflow-hidden border border-gray-850">
                <div className="px-6 py-5 border-b border-gray-850 flex items-center justify-between">
                  <h3 className="text-sm font-extrabold uppercase tracking-widest text-gray-300">
                    Evaluated Pipeline
                  </h3>
                  <span className="text-[10px] font-bold bg-gray-800 text-gray-400 px-2 py-0.5 rounded-full border border-gray-700">
                    {candidates.length} Candidate{candidates.length !== 1 && 's'}
                  </span>
                </div>

                {sortedCandidates.length === 0 ? (
                  <div className="p-12 text-center">
                    <Users className="mx-auto h-12 w-12 text-gray-700 mb-3" />
                    <p className="text-xs font-bold text-gray-400">No candidates added yet</p>
                    <p className="text-[10px] text-gray-600 mt-1">
                      Paste raw resume text or mock uploads to run the screen engine pipeline.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-gray-850 bg-gray-900/25 text-[10px] font-bold uppercase tracking-wider text-gray-500">
                          <th className="px-6 py-3.5">Candidate Details</th>
                          <th className="px-6 py-3.5 text-center">Fit Score</th>
                          <th className="px-6 py-3.5 text-center">Trust Level</th>
                          <th className="px-6 py-3.5">Recommendation Tier</th>
                          <th className="px-6 py-3.5">Critical Red Flags</th>
                          <th className="px-6 py-3.5 text-center">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-850">
                        {sortedCandidates.map((cand) => {
                          const score = cand.score;
                          const status = cand.status;
                          const isProcessing = ['queued', 'parsing', 'scoring', 'verifying'].includes(status);
                          const hasFailed = status === 'error';

                          // Tier chip styling
                          let tierLabel = 'Pending Screen';
                          let tierClass = 'bg-gray-900/40 text-gray-500 border-gray-855';

                          if (isProcessing) {
                            tierLabel = `Screening: ${status}`;
                            tierClass = 'bg-orange-500/10 text-orange-400 border-orange-500/20 animate-pulse';
                          } else if (hasFailed) {
                            tierLabel = 'Screening Error';
                            tierClass = 'bg-red-500/10 text-red-400 border-red-500/20';
                          } else if (score) {
                            if (score.recommendation_tier === 'strong_match_high_trust') {
                              tierLabel = 'Strong Match (High Trust)';
                              tierClass = 'bg-green-500/10 text-green-400 border-green-500/20 shadow-[0_0_10px_rgba(34,197,94,0.15)]';
                            } else if (score.recommendation_tier === 'strong_match_low_trust') {
                              tierLabel = 'Verify Claims (Low Trust)';
                              tierClass = 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
                            } else if (score.recommendation_tier === 'weak_match') {
                              tierLabel = 'Weak Match';
                              tierClass = 'bg-gray-850 text-gray-400 border-gray-800';
                            } else if (score.recommendation_tier === 'contradicted') {
                              tierLabel = 'Contradiction Flagged';
                              tierClass = 'bg-red-500/10 text-red-455 border-red-500/30 shadow-[0_0_12px_rgba(239,68,68,0.25)]';
                            }
                          }

                          // Top flag extraction
                          const topFlag = score?.red_flags?.[0] || cand.error || (isProcessing ? 'Verifying chronology...' : 'No critical flags detected.');

                          return (
                            <tr key={cand.id} className="hover:bg-gray-900/20 transition-all group">
                              {/* Candidate Info */}
                              <td className="px-6 py-4">
                                <Link href={`/requirements/${requirementId}/candidates/${cand.id}`} className="group block">
                                  <p className="text-xs font-black text-gray-300 group-hover:text-orange-655 transition-colors">
                                    {cand.name}
                                  </p>
                                  <p className="text-[10px] text-gray-500 mt-0.5">{cand.email || 'No email'}</p>
                                </Link>
                              </td>

                              {/* Fit Score Badge */}
                              <td className="px-6 py-4 text-center">
                                {score ? (
                                  <span className={`inline-flex items-center justify-center h-8 w-8 rounded-lg font-bold text-xs ${
                                    score.fit_score >= 70
                                      ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                                      : score.fit_score >= 45
                                      ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                                      : 'bg-red-500/10 text-red-400 border border-red-500/20'
                                  }`}>
                                    {score.fit_score}
                                  </span>
                                ) : (
                                  <span className="text-[10px] text-gray-600 font-bold uppercase">--</span>
                                )}
                              </td>

                              {/* Trust Badge */}
                              <td className="px-6 py-4 text-center">
                                {score ? (
                                  <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded border ${
                                    score.trust_level === 'High'
                                      ? 'bg-green-500/10 text-green-400 border-green-500/20'
                                      : score.trust_level === 'Medium'
                                      ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                                      : 'bg-red-500/10 text-red-400 border-red-500/20'
                                  }`}>
                                    {score.trust_level} ({score.trust_score}%)
                                  </span>
                                ) : (
                                  <span className="text-[10px] text-gray-600 font-bold uppercase">--</span>
                                )}
                              </td>

                              {/* Rec Tier Chip */}
                              <td className="px-6 py-4">
                                <span className={`inline-block text-[10px] font-black uppercase px-2.5 py-1 rounded-full border ${tierClass}`}>
                                  {tierLabel}
                                </span>
                              </td>

                              {/* Red Flags summary */}
                              <td className="px-6 py-4 max-w-xs">
                                <p className={`text-[10px] line-clamp-1 ${
                                  score?.recommendation_tier === 'contradicted' || hasFailed
                                    ? 'text-red-405 font-bold'
                                    : 'text-gray-555'
                                }`} title={topFlag}>
                                  {topFlag}
                                </p>
                              </td>

                              {/* Action Links */}
                              <td className="px-6 py-4 text-center">
                                <div className="flex items-center justify-center gap-2">
                                  <button
                                    onClick={() => handleDeleteCandidate(cand.id, cand.name)}
                                    className="p-1.5 text-gray-500 hover:text-red-455 border border-transparent hover:border-gray-805 rounded transition-all cursor-pointer"
                                    title="Delete Record"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                  {score && !isProcessing ? (
                                    <Link
                                      href={`/requirements/${requirementId}/candidates/${cand.id}`}
                                      className="flex items-center gap-0.5 rounded bg-gray-900 border border-gray-800 hover:border-orange-500/40 px-3 py-1.5 text-[10px] font-black uppercase text-gray-400 hover:text-gray-900 transition-all cursor-pointer"
                                    >
                                      <span>Scorecard</span>
                                      <ChevronRight className="h-3 w-3" />
                                    </Link>
                                  ) : (
                                    <span className="text-[10px] text-gray-605">Locked</span>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ) : activeTab === 'kanban' ? (
              /* Kanban Pipeline Board Grid */
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-start">
                {[
                  { id: 'screening', title: 'Screening', color: 'border-blue-500/25 text-blue-400 bg-blue-500/5' },
                  { id: 'tech_interview', title: 'Technical Interview', color: 'border-yellow-500/25 text-yellow-400 bg-yellow-500/5' },
                  { id: 'transcript_evaluation', title: 'Transcript Vetting', color: 'border-orange-500/25 text-orange-400 bg-orange-500/5' },
                  { id: 'offered', title: 'Offered', color: 'border-green-500/25 text-green-400 bg-green-500/5' },
                  { id: 'rejected', title: 'Rejected', color: 'border-red-500/25 text-red-400 bg-red-500/5' }
                ].map((col) => {
                  const colCands = candidates.filter(c => (c.stage || 'screening') === col.id);
                  return (
                    <div key={col.id} className="glass-card rounded-xl p-4 border border-gray-850 space-y-3 min-h-[400px]">
                      <div className="flex justify-between items-center pb-2 border-b border-gray-850">
                        <span className="text-[10px] font-black uppercase tracking-wider text-gray-350">
                          {col.title}
                        </span>
                        <span className="text-[9px] font-black bg-gray-900 border border-gray-800 px-2 py-0.5 rounded-full text-gray-500">
                          {colCands.length}
                        </span>
                      </div>

                      <div className="space-y-2.5">
                        {colCands.length === 0 ? (
                          <div className="text-center py-8 text-[9px] text-gray-650 font-black uppercase tracking-wider">Empty Stage</div>
                        ) : (
                          colCands.map((cand) => {
                            const score = cand.score;
                            const isProcessing = ['queued', 'parsing', 'scoring', 'verifying'].includes(cand.status);
                            
                            const stagesOrder = ['screening', 'tech_interview', 'transcript_evaluation', 'offered', 'rejected'];
                            const currentIdx = stagesOrder.indexOf(col.id);
                            
                            const moveStage = async (nextStage: string) => {
                              try {
                                await candidateService.updateCandidateStage(cand.id, nextStage);
                                refreshCandidates(requirementId);
                              } catch (err) {
                                console.error('Failed to move stage', err);
                              }
                            };

                            return (
                              <div key={cand.id} className="bg-gray-900 border border-gray-855 p-3 rounded-lg space-y-2.5 shadow-[0_2px_6px_rgba(0,0,0,0.15)] group relative">
                                <div className="space-y-1">
                                  <p className="text-[11px] font-black text-gray-300 leading-tight truncate">{cand.name}</p>
                                  <p className="text-[8.5px] text-gray-500 leading-none truncate">{cand.email}</p>
                                </div>

                                {score ? (
                                  <div className="flex justify-between items-center">
                                    <span className="text-[9px] font-black uppercase tracking-wider text-orange-500 bg-orange-500/5 px-1.5 py-0.5 rounded border border-orange-500/10">
                                      Fit: {score.fit_score}%
                                    </span>
                                    <span className={`text-[8.5px] font-black uppercase px-1.5 py-0.5 rounded border ${
                                      score.trust_level === 'High' 
                                        ? 'bg-green-500/10 text-green-400 border-green-500/20' 
                                        : 'bg-red-500/10 text-red-400 border-red-500/20'
                                    }`}>
                                      {score.trust_level}
                                    </span>
                                  </div>
                                ) : (
                                  <p className="text-[9px] text-gray-600 italic">Screening pending...</p>
                                )}

                                <div className="flex items-center justify-between pt-2 border-t border-gray-855 text-[9px] font-bold text-gray-500">
                                  <div className="flex gap-1.5">
                                    {currentIdx > 0 && (
                                      <button 
                                        onClick={() => moveStage(stagesOrder[currentIdx - 1])}
                                        className="hover:text-gray-300 px-1.5 py-0.5 border border-gray-800 hover:border-gray-700 bg-gray-950 rounded cursor-pointer"
                                        title="Move Left"
                                      >
                                        &larr;
                                      </button>
                                    )}
                                    {currentIdx < stagesOrder.length - 1 && (
                                      <button 
                                        onClick={() => moveStage(stagesOrder[currentIdx + 1])}
                                        className="hover:text-gray-300 px-1.5 py-0.5 border border-gray-800 hover:border-gray-700 bg-gray-950 rounded cursor-pointer"
                                        title="Move Right"
                                      >
                                        &rarr;
                                      </button>
                                    )}
                                    {col.id !== 'rejected' && (
                                      <button 
                                        onClick={() => moveStage('rejected')}
                                        className="hover:text-red-400 px-1.5 py-0.5 border border-gray-800 hover:border-red-950 bg-gray-950 rounded cursor-pointer"
                                        title="Reject Candidate"
                                      >
                                        &times;
                                      </button>
                                    )}
                                  </div>
                                  
                                  {score && !isProcessing && (
                                    <Link 
                                      href={`/requirements/${requirementId}/candidates/${cand.id}`}
                                      className="text-orange-500 hover:underline text-[9px] font-extrabold uppercase tracking-wider"
                                    >
                                      Scorecard &rarr;
                                    </Link>
                                  )}
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* Talent Pool Database Recommendations Card */
              <div className="glass-card rounded-xl overflow-hidden border border-gray-850">
                <div className="px-6 py-5 border-b border-gray-850 flex items-center justify-between">
                  <h3 className="text-sm font-extrabold uppercase tracking-widest text-gray-300">
                    Database Match Recommendations
                  </h3>
                  <span className="text-[10px] font-bold bg-gray-800 text-gray-400 px-2 py-0.5 rounded-full border border-gray-700">
                    {globalPool.length} Match{globalPool.length !== 1 && 'es'} Available
                  </span>
                </div>

                {poolLoading ? (
                  <div className="p-12 text-center flex flex-col items-center justify-center gap-2">
                    <div className="h-6 w-6 animate-spin rounded-full border-2 border-orange-600 border-t-transparent" />
                    <p className="text-[10px] text-gray-500 uppercase tracking-widest font-black">Calculating matching matrices...</p>
                  </div>
                ) : globalPool.length === 0 ? (
                  <div className="p-12 text-center">
                    <Users className="mx-auto h-12 w-12 text-gray-750 mb-3" />
                    <p className="text-xs font-bold text-gray-450">No matching resumes in database</p>
                    <p className="text-[10px] text-gray-650 mt-1">
                      Upload resumes in other requirements to build your global pool talent bank.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-gray-850 bg-gray-900/25 text-[10px] font-bold uppercase tracking-wider text-gray-500">
                          <th className="px-6 py-3.5">Candidate Details</th>
                          <th className="px-6 py-3.5">Extracted Keypoints & Modules</th>
                          <th className="px-6 py-3.5 text-center">Match Index</th>
                          <th className="px-6 py-3.5 text-center">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-850">
                        {globalPool.map((cand) => {
                          const jdMustHaves = requirement?.parsed_jd?.must_haves || [];
                          const candidateModules = cand.parsed_profile?.modules_claimed || [];
                          const candidateCerts = cand.parsed_profile?.certs_claimed || [];
                          const candText = (cand.raw_text || '').toLowerCase();
                          
                          const matchedTerms: string[] = [];
                          jdMustHaves.forEach((mh: string) => {
                            const mhLower = mh.toLowerCase().trim();
                            const match = candidateModules.some((m: string) => m.toLowerCase().includes(mhLower)) ||
                                          candidateCerts.some((c: string) => c.toLowerCase().includes(mhLower)) ||
                                          candText.includes(mhLower);
                            if (match) {
                              matchedTerms.push(mh);
                            }
                          });

                          const matchPct = jdMustHaves.length > 0 
                            ? Math.round((matchedTerms.length / jdMustHaves.length) * 100) 
                            : 50;

                          let matchClass = 'bg-red-500/10 text-red-400 border border-red-500/20';
                          if (matchPct >= 75) {
                            matchClass = 'bg-green-500/10 text-green-400 border border-green-500/20 shadow-[0_0_8px_rgba(34,197,94,0.1)]';
                          } else if (matchPct >= 40) {
                            matchClass = 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20';
                          }

                          return (
                            <tr key={cand.id} className="hover:bg-gray-900/20 transition-all">
                              <td className="px-6 py-4">
                                <p className="text-xs font-black text-gray-300">{cand.name || 'Pasted Resume'}</p>
                                <p className="text-[10px] text-gray-500 mt-0.5">{cand.email || 'No email specified'}</p>
                              </td>
                              <td className="px-6 py-4 max-w-sm">
                                <div className="space-y-1.5">
                                  <div className="flex flex-wrap gap-1">
                                    {candidateModules.slice(0, 4).map((m: string) => (
                                      <span key={m} className="text-[8.5px] uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded bg-gray-900 border border-gray-850 text-gray-400">
                                        {m}
                                      </span>
                                    ))}
                                    {candidateModules.length > 4 && (
                                      <span className="text-[8.5px] font-bold text-gray-600">+{candidateModules.length - 4} more</span>
                                    )}
                                  </div>
                                  <p className="text-[9.5px] text-gray-550 italic leading-tight">
                                    Parsed Exp: {cand.parsed_profile?.total_years_estimate !== undefined ? `${cand.parsed_profile.total_years_estimate} years` : 'Unknown'}
                                  </p>
                                </div>
                              </td>
                              <td className="px-6 py-4 text-center">
                                <span className={`inline-flex items-center justify-center h-8 w-12 rounded-lg font-black text-xs ${matchClass}`}>
                                  {matchPct}%
                                </span>
                              </td>
                              <td className="px-6 py-4 text-center">
                                <button
                                  onClick={() => handleRecommendAdd(cand)}
                                  className="rounded-lg bg-orange-600 px-3 py-1.5 text-[10px] uppercase tracking-wider font-extrabold text-white hover:bg-orange-500 transition-all cursor-pointer"
                                >
                                  Shortlist & Screen
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="w-full text-center text-[10px] leading-relaxed text-gray-600 py-6 border-t border-t-gray-850 mt-12 bg-gray-950/20">
        Plausibility triage from public information — not a certified background check. 
        Verify formally before any adverse hiring decision.
      </footer>
    </div>
  );
}
