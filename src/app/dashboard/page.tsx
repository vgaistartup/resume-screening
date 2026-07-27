'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import { authService, requirementService, candidateService, scoreService } from '@/lib/db/services';
import { Plus, Search, FileText, Users, Award, ShieldAlert, ChevronRight } from 'lucide-react';

export default function Dashboard() {
  const router = useRouter();
  const [requirements, setRequirements] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState({
    activeJds: 0,
    screenedCandidates: 0,
    strongMatches: 0,
    contradictions: 0,
  });

  useEffect(() => {
    // 1. Authenticate user
    authService.getCurrentUser().then((user) => {
      if (!user) {
        router.push('/login');
      } else {
        loadData();
      }
    });
  }, [router]);

  const loadData = async () => {
    try {
      setLoading(true);
      const reqs = await requirementService.getRequirements();
      setRequirements(reqs);

      // Compute aggregate metrics
      let totalCandidatesCount = 0;
      let strongMatchesCount = 0;
      let contradictionsCount = 0;

      const detailsPromises = reqs.map(async (req: any) => {
        const cands = await candidateService.getCandidates(req.id);
        totalCandidatesCount += cands.length;

        // Count tiers
        for (const cand of cands) {
          const score = await scoreService.getScoreForCandidate(cand.id);
          if (score) {
            if (score.recommendation_tier === 'strong_match_high_trust') {
              strongMatchesCount++;
            } else if (score.recommendation_tier === 'contradicted') {
              contradictionsCount++;
            }
          }
        }

        return {
          ...req,
          candidateCount: cands.length,
          avgFit: cands.length > 0 
            ? Math.round(cands.reduce((acc: number, c: any) => acc + (c.scores?.[0]?.fit_score || 0), 0) / cands.length) 
            : null
        };
      });

      const updatedReqs = await Promise.all(detailsPromises);
      setRequirements(updatedReqs);

      setMetrics({
        activeJds: reqs.length,
        screenedCandidates: totalCandidatesCount,
        strongMatches: strongMatchesCount,
        contradictions: contradictionsCount,
      });
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredRequirements = requirements.filter((req) =>
    req.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-950 text-gray-400 flex flex-col">
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 space-y-8">
        {/* Title */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-gray-300">
              Oracle Recruiter Workspace
            </h1>
            <p className="text-sm text-gray-400 mt-1">
              Select or create a job requirement to screen candidate resumes
            </p>
          </div>
          <Link
            href="/requirements/new"
            className="flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-bold text-white transition-all duration-300 hover:bg-orange-500 hover:shadow-[0_0_20px_rgba(249,115,22,0.3)] shadow-md self-start"
          >
            <Plus className="h-4.5 w-4.5" />
            <span>New Requirement</span>
          </Link>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Active JDs */}
          <div className="glass-card rounded-xl p-5 flex items-center gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-300">{metrics.activeJds}</p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                Active Requirements
              </p>
            </div>
          </div>

          {/* Resumes Screened */}
          <div className="glass-card rounded-xl p-5 flex items-center gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-300">{metrics.screenedCandidates}</p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                Candidates Screened
              </p>
            </div>
          </div>

          {/* Strong Matches */}
          <div className="glass-card rounded-xl p-5 flex items-center gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-green-500/10 text-green-400 border border-green-500/20">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-300">{metrics.strongMatches}</p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                Strong Matches (High Trust)
              </p>
            </div>
          </div>

          {/* Contradictions */}
          <div className="glass-card rounded-xl p-5 flex items-center gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-red-500/10 text-red-400 border border-red-500/20">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-300">{metrics.contradictions}</p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                Contradictions Flagged
              </p>
            </div>
          </div>
        </div>

        {/* Requirements List Container */}
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-gray-300">Active Requirements</h2>
            {/* Search Bar */}
            <div className="relative max-w-xs w-full">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
                <Search className="h-4 w-4" />
              </span>
              <input
                type="text"
                placeholder="Search requirement titles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-lg border border-gray-800 bg-gray-900/40 py-2 pl-9 pr-4 text-xs text-gray-400 placeholder-gray-550 outline-none focus:border-orange-500/50 transition-all duration-200"
              />
            </div>
          </div>

          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-orange-600 border-t-transparent" />
              <p className="text-xs text-gray-500 uppercase tracking-widest font-bold">
                Retrieving requirements...
              </p>
            </div>
          ) : filteredRequirements.length === 0 ? (
            <div className="glass-card rounded-xl p-12 text-center border border-dashed border-gray-850">
              <FileText className="mx-auto h-12 w-12 text-gray-650 mb-3" />
              <p className="text-sm font-bold text-gray-300">No requirements found</p>
              <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto leading-relaxed">
                {searchQuery ? 'Try adjusting your search filters.' : 'Get started by creating a new Job Description (JD) requirement.'}
              </p>
              {!searchQuery && (
                <Link
                  href="/requirements/new"
                  className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2 text-xs font-bold text-white transition-all mt-4 hover:bg-orange-500"
                >
                  <Plus className="h-4 w-4" />
                  <span>Create First Job Requirement</span>
                </Link>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredRequirements.map((req) => {
                const lineage = req.parsed_jd?.lineage || 'unspecified';
                const pillars = req.parsed_jd?.pillar || [];
                
                return (
                  <Link
                    key={req.id}
                    href={`/requirements/${req.id}`}
                    className="glass-card rounded-xl p-6 hover:border-orange-500/30 transition-all duration-300 group hover:shadow-[0_4px_20px_rgba(0,0,0,0.4)] flex flex-col justify-between h-56 border border-gray-850"
                  >
                    <div>
                      {/* Badge Row */}
                      <div className="flex flex-wrap items-center gap-1.5 mb-3">
                        <span className={`text-[9px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded ${
                          lineage === 'fusion'
                            ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20'
                            : lineage === 'ebs'
                            ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                            : 'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                        }`}>
                          {lineage === 'both' ? 'EBS + Fusion' : lineage}
                        </span>

                        {pillars.map((pil: string) => (
                          <span key={pil} className="text-[9px] uppercase tracking-wider font-extrabold bg-gray-800/80 text-gray-300 px-2 py-0.5 rounded border border-gray-700">
                            {pil}
                          </span>
                        ))}
                      </div>

                      {/* Requirement Title */}
                      <h3 className="text-base font-bold text-gray-300 group-hover:text-orange-600 transition-colors duration-200 line-clamp-1">
                        {req.title}
                      </h3>

                      {/* JD Description Text Snippet */}
                      <p className="text-xs text-gray-450 mt-2 line-clamp-3 leading-relaxed">
                        {req.raw_jd_text}
                      </p>
                    </div>

                    {/* Stats Footer Row */}
                    <div className="mt-4 pt-4 border-t border-gray-850 flex items-center justify-between text-xs text-gray-500">
                      <div className="flex items-center gap-4">
                        <span className="flex items-center gap-1">
                          <Users className="h-3.5 w-3.5" />
                          <strong className="text-gray-400">{req.candidateCount || 0}</strong> candidates
                        </span>
                        {req.avgFit !== null && req.avgFit !== undefined && (
                          <span className="flex items-center gap-1">
                            <Award className="h-3.5 w-3.5 text-orange-500" />
                            Avg Fit: <strong className="text-gray-300">{req.avgFit}%</strong>
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-0.5 text-orange-500 font-bold group-hover:translate-x-1 transition-transform duration-200">
                        <span>Workspace</span>
                        <ChevronRight className="h-4 w-4" />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Footer disclaimer */}
      <footer className="w-full text-center text-[10px] leading-relaxed text-gray-500 py-6 border-t border-gray-850 mt-12 bg-gray-850/50">
        Plausibility triage from public information — not a certified background check. 
        Verify formally before any adverse hiring decision.
      </footer>
    </div>
  );
}
