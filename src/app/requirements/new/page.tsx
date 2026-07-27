'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import { authService, requirementService } from '@/lib/db/services';
import { FileText, ArrowRight, Save, Edit3, Settings, ShieldAlert, Cpu } from 'lucide-react';
import { ParsedJd } from '@/lib/ai/types';

export default function NewRequirement() {
  const router = useRouter();
  const [step, setStep] = useState(1); // 1 = Input, 2 = Confirm/Edit
  const [title, setTitle] = useState('');
  const [jdText, setJdText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Parsed JD state (for Step 2 editing)
  const [parsedJd, setParsedJd] = useState<ParsedJd>({
    lineage: 'fusion',
    pillar: ['financials'],
    modules: [],
    role_type: 'functional',
    min_years: 5,
    max_years: null,
    must_haves: [],
    nice_to_haves: [],
    required_certs: [],
    industry: null,
    migration_required: false,
    location_visa: null
  });

  useEffect(() => {
    authService.getCurrentUser().then((user) => {
      if (!user) router.push('/login');
    });
  }, [router]);

  // Client-side fallback keyword parser (if API call fails or is disabled)
  const runKeywordJdParser = (text: string): ParsedJd => {
    const t = text.toLowerCase();
    const lineage = t.includes('ebs') && (t.includes('fusion') || t.includes('cloud')) 
      ? 'both' 
      : t.includes('ebs') 
      ? 'ebs' 
      : t.includes('fusion') || t.includes('cloud') 
      ? 'fusion' 
      : 'unspecified';

    const pillars: any[] = [];
    if (t.includes('financial') || t.includes('ledger') || t.includes('payable') || t.includes('receivable')) pillars.push('financials');
    if (t.includes('scm') || t.includes('inventory') || t.includes('purchasing') || t.includes('order')) pillars.push('scm');
    if (t.includes('hcm') || t.includes('payroll') || t.includes('human')) pillars.push('hcm');
    if (t.includes('ppm') || t.includes('project')) pillars.push('ppm');
    if (t.includes('epm') || t.includes('fccs') || t.includes('planning')) pillars.push('epm');
    if (t.includes('oic') || t.includes('technical') || t.includes('developer') || t.includes('api') || t.includes('sql')) pillars.push('technical');
    if (pillars.length === 0) pillars.push('financials'); // default

    const modules: string[] = [];
    if (t.includes('ledger') || t.includes('gl')) modules.push('General Ledger');
    if (t.includes('payable') || t.includes('ap')) modules.push('Payables');
    if (t.includes('receivable') || t.includes('ar')) modules.push('Receivables');
    if (t.includes('inventory')) modules.push('Inventory');
    if (t.includes('purchasing')) modules.push('Purchasing');
    if (t.includes('oic')) modules.push('Integration Cloud (OIC)');
    if (t.includes('payroll')) modules.push('Payroll');
    if (t.includes('global hr')) modules.push('Global HR');

    const must_haves: string[] = [];
    if (t.includes('sla')) must_haves.push('SLA configuration');
    if (t.includes('fsm')) must_haves.push('FSM setup');
    if (t.includes('hdl')) must_haves.push('HDL templates');
    if (t.includes('fast formula')) must_haves.push('Fast Formula development');
    if (modules.length > 0) must_haves.push(modules[0]);

    return {
      lineage,
      pillar: pillars,
      modules,
      role_type: t.includes('architect') ? 'architect' : t.includes('developer') || t.includes('technical') ? 'technical' : 'functional',
      min_years: t.includes('senior') || t.includes('lead') ? 8 : 5,
      max_years: null,
      must_haves,
      nice_to_haves: ['Good communication skills'],
      required_certs: t.includes('certified') || t.includes('certification') ? ['1Z0-1054'] : [],
      industry: t.includes('manufacturing') ? 'manufacturing' : null,
      migration_required: t.includes('migration') || t.includes('upgrade') || t.includes('implementation'),
      location_visa: null
    };
  };

  const handleParseJd = async () => {
    if (!title.trim() || !jdText.trim()) {
      setError('Please provide both a requirement title and JD text.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // First try actual API
      const res = await fetch('/api/jd/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jdText }),
      });

      if (res.ok) {
        const data = await res.json();
        setParsedJd(data.parsedJd);
      } else {
        // Fallback to client keyword parser
        console.warn('API parsing failed, falling back to local keyword parsing engine.');
        const fallbackResult = runKeywordJdParser(jdText);
        setParsedJd(fallbackResult);
      }
      setStep(2);
    } catch (err: any) {
      console.warn('Network error, falling back to local keyword parser:', err);
      const fallbackResult = runKeywordJdParser(jdText);
      setParsedJd(fallbackResult);
      setStep(2);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRequirement = async () => {
    setLoading(true);
    setError(null);
    try {
      const created = await requirementService.createRequirement(title, jdText, parsedJd);
      router.push(`/requirements/${created.id}`);
    } catch (err: any) {
      setError(err.message || 'Failed to save requirement');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-400 flex flex-col">
      <Header />

      <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-8 space-y-6">
        {/* Title */}
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-gray-300">
            Create Job Requirement
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Build a domain-specific baseline to score candidate resume matches
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-2.5 rounded-lg border border-red-500/20 bg-red-500/10 p-3.5 text-xs text-red-400">
            <ShieldAlert className="h-4.5 w-4.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Step 1: Input JD Text */}
        {step === 1 && (
          <div className="glass-card rounded-xl p-6 space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                Job Requirement Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Senior Oracle Fusion GL Consultant"
                className="w-full rounded-lg border border-gray-800 bg-gray-900/40 py-2.5 px-4 text-sm text-gray-400 placeholder-gray-600 outline-none focus:border-orange-500/50 focus:ring-1 focus:ring-orange-500/20 transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                Pasted Job Description or Client Brief
              </label>
              <textarea
                value={jdText}
                onChange={(e) => setJdText(e.target.value)}
                placeholder="Paste the raw requirements, required Oracle modules, years of experience, or responsibilities here..."
                rows={10}
                className="w-full rounded-lg border border-gray-800 bg-gray-900/40 py-3 px-4 text-sm text-gray-400 placeholder-gray-600 outline-none focus:border-orange-500/50 focus:ring-1 focus:ring-orange-500/20 transition-all font-mono text-xs leading-relaxed"
                required
              />
            </div>

            <button
              onClick={handleParseJd}
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-orange-600 py-3 text-sm font-bold text-white transition-all hover:bg-orange-500 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Cpu className="h-4.5 w-4.5 animate-spin" />
                  <span>AI Parsing Job Description...</span>
                </>
              ) : (
                <>
                  <span>Analyze with AI</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        )}

        {/* Step 2: Confirm / Edit Extracted Rules */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="glass-card rounded-xl p-6 space-y-6">
              <div className="flex items-center gap-2 border-b border-gray-800 pb-4">
                <Edit3 className="h-5 w-5 text-orange-655" />
                <h2 className="text-base font-bold text-gray-300">Refine AI Analysis</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Lineage */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                    Oracle System Lineage
                  </label>
                  <select
                    value={parsedJd.lineage}
                    onChange={(e) => setParsedJd({ ...parsedJd, lineage: e.target.value as any })}
                    className="w-full rounded-lg border border-gray-800 bg-gray-900/40 py-2.5 px-3 text-xs text-gray-400 outline-none focus:border-orange-500/50"
                  >
                    <option value="fusion">Fusion Cloud (SaaS)</option>
                    <option value="ebs">E-Business Suite (On-Premises)</option>
                    <option value="both">EBS + Fusion Coexistence</option>
                    <option value="unspecified">Unspecified / Generic</option>
                  </select>
                </div>

                {/* Role Type */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                    Role Category
                  </label>
                  <select
                    value={parsedJd.role_type}
                    onChange={(e) => setParsedJd({ ...parsedJd, role_type: e.target.value as any })}
                    className="w-full rounded-lg border border-gray-800 bg-gray-900/40 py-2.5 px-3 text-xs text-gray-400 outline-none focus:border-orange-500/50"
                  >
                    <option value="functional">Functional Consultant</option>
                    <option value="technical">Technical Developer</option>
                    <option value="techno_functional">Techno-Functional</option>
                    <option value="architect">Solution Architect</option>
                    <option value="support">Support Operations</option>
                  </select>
                </div>

                {/* Min Years */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                    Minimum Oracle Years
                  </label>
                  <input
                    type="number"
                    value={parsedJd.min_years || 0}
                    onChange={(e) => setParsedJd({ ...parsedJd, min_years: Number(e.target.value) })}
                    className="w-full rounded-lg border border-gray-800 bg-gray-900/40 py-2.5 px-3 text-xs text-gray-400 outline-none focus:border-orange-500/50"
                  />
                </div>

                {/* Required Certs */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                    Target Certification Codes
                  </label>
                  <input
                    type="text"
                    value={parsedJd.required_certs.join(', ')}
                    onChange={(e) => setParsedJd({ ...parsedJd, required_certs: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                    placeholder="e.g. 1Z0-1054, 1Z0-1055"
                    className="w-full rounded-lg border border-gray-800 bg-gray-900/40 py-2.5 px-3 text-xs text-gray-400 outline-none focus:border-orange-500/50 font-mono"
                  />
                </div>
              </div>

              {/* Pillars (Multiple selections) */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                  Target Oracle Pillars
                </label>
                <div className="flex flex-wrap gap-2">
                  {['financials', 'scm', 'hcm', 'ppm', 'epm', 'technical', 'cx'].map((p) => {
                    const active = parsedJd.pillar.includes(p as any);
                    return (
                      <button
                        key={p}
                        onClick={() => {
                          const updatedPillars = active
                            ? parsedJd.pillar.filter(x => x !== p)
                            : [...parsedJd.pillar, p as any];
                          setParsedJd({ ...parsedJd, pillar: updatedPillars });
                        }}
                        className={`text-xs px-3.5 py-1.5 rounded-full font-bold uppercase tracking-wider border transition-all ${
                          active
                            ? 'bg-orange-600/10 text-orange-600 border-orange-500/30'
                            : 'bg-gray-900/40 text-gray-405 border-gray-800 hover:text-gray-900'
                        }`}
                      >
                        {p}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Must-Haves */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                  Must-Have Hard Gates (evaluated programmatically)
                </label>
                <input
                  type="text"
                  value={parsedJd.must_haves.join(', ')}
                  onChange={(e) => setParsedJd({ ...parsedJd, must_haves: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                  placeholder="e.g. SLA configuration, OIC, General Ledger"
                  className="w-full rounded-lg border border-gray-800 bg-gray-900/40 py-2.5 px-3 text-xs text-gray-400 outline-none focus:border-orange-500/50"
                />
              </div>

              {/* Nice-to-Haves */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                  Nice-to-Haves
                </label>
                <input
                  type="text"
                  value={parsedJd.nice_to_haves.join(', ')}
                  onChange={(e) => setParsedJd({ ...parsedJd, nice_to_haves: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                  className="w-full rounded-lg border border-gray-800 bg-gray-900/40 py-2.5 px-3 text-xs text-gray-400 outline-none focus:border-orange-500/50"
                />
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => setStep(1)}
                className="flex-1 rounded-lg border border-gray-800 py-3 text-xs font-bold text-gray-400 hover:bg-gray-900 transition-all"
              >
                Back to JD Text
              </button>
              <button
                onClick={handleCreateRequirement}
                disabled={loading}
                className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-orange-600 py-3 text-xs font-bold text-white hover:bg-orange-500 transition-all shadow-md"
              >
                <Save className="h-4 w-4" />
                <span>Confirm & Create Position</span>
              </button>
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
