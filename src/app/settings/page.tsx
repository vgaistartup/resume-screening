'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import { authService } from '@/lib/db/services';
import { Settings, Users, Cpu, Sliders, ShieldCheck, ShieldAlert, Plus, Save } from 'lucide-react';

export default function WorkspaceSettings() {
  const router = useRouter();
  
  // Weights State
  const [weights, setWeights] = useState({
    skills: 35,
    experience: 25,
    certs: 15,
    domain: 10,
    recency: 10,
    quality: 5
  });

  // Model Selection State
  const [modelExtract, setModelExtract] = useState('anthropic/claude-3.5-haiku');
  const [modelScore, setModelScore] = useState('anthropic/claude-sonnet-4.5');

  // Org Members State
  const [members, setMembers] = useState([
    { email: 'recruiter@oraclescreen.com', role: 'admin' },
    { email: 'hr.associate@oraclescreen.com', role: 'recruiter' }
  ]);
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [newMemberRole, setNewMemberRole] = useState<'admin' | 'recruiter'>('recruiter');

  // Success Notification
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    authService.getCurrentUser().then((user) => {
      if (!user) router.push('/login');
    });

    // Load custom weights / models from local storage if available
    const savedWeights = localStorage.getItem('os_custom_weights');
    if (savedWeights) setWeights(JSON.parse(savedWeights));

    const savedModelExtract = localStorage.getItem('os_model_extract');
    if (savedModelExtract) setModelExtract(savedModelExtract);

    const savedModelScore = localStorage.getItem('os_model_score');
    if (savedModelScore) setModelScore(savedModelScore);
  }, [router]);

  const totalWeight = weights.skills + weights.experience + weights.certs + weights.domain + weights.recency + weights.quality;
  const isWeightValid = totalWeight === 100;

  const handleWeightChange = (key: string, val: number) => {
    setWeights(prev => ({
      ...prev,
      [key]: val
    }));
  };

  const handleSaveWeights = () => {
    if (!isWeightValid) return;
    localStorage.setItem('os_custom_weights', JSON.stringify(weights));
    triggerSuccess('Scoring weights saved successfully.');
  };

  const handleSaveModels = () => {
    localStorage.setItem('os_model_extract', modelExtract);
    localStorage.setItem('os_model_score', modelScore);
    triggerSuccess('LLM configurations updated.');
  };

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberEmail.trim()) return;
    setMembers(prev => [...prev, { email: newMemberEmail, role: newMemberRole }]);
    setNewMemberEmail('');
    triggerSuccess(`Invited ${newMemberEmail} to organization workspace.`);
  };

  const triggerSuccess = (msg: string) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(null), 3000);
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-400 flex flex-col">
      <Header />

      <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-8 space-y-8">
        {/* Title */}
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-gray-300">
            Workspace Settings
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Configure screening configurations, weighting distributions, and team seats
          </p>
        </div>

        {success && (
          <div className="flex items-start gap-2.5 rounded-lg border border-green-500/20 bg-green-500/10 p-3.5 text-xs text-green-400">
            <ShieldCheck className="h-4.5 w-4.5 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Menu Sidebar */}
          <div className="lg:col-span-1 space-y-3">
            <div className="glass-card rounded-xl p-4 border border-gray-850 space-y-1">
              <span className="text-[10px] uppercase tracking-wider text-gray-500 font-bold px-2.5 block mb-2">
                Workspace Controls
              </span>
              <a href="#weights" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-bold text-orange-400 bg-orange-500/5 border border-orange-500/10 transition-all">
                <Sliders className="h-4 w-4" />
                <span>Axis A Fit Weights</span>
              </a>
              <a href="#models" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-bold text-gray-400 hover:text-gray-900 hover:bg-gray-900/50 transition-all">
                <Cpu className="h-4 w-4" />
                <span>LLM Engine Models</span>
              </a>
              <a href="#members" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-bold text-gray-400 hover:text-gray-900 hover:bg-gray-900/50 transition-all">
                <Users className="h-4 w-4" />
                <span>Organization Recruiter Seats</span>
              </a>
            </div>
          </div>

          {/* Details Content Panels */}
          <div className="lg:col-span-2 space-y-8">
            {/* Panel 1: Weights Configuration */}
            <section id="weights" className="glass-card rounded-xl p-6 border border-gray-850 space-y-6">
              <div className="flex items-center gap-2 border-b border-gray-850 pb-4">
                <Sliders className="h-5 w-5 text-orange-655" />
                <h2 className="text-sm font-black uppercase tracking-wider text-gray-300">Axis A Fit Score Custom Weights</h2>
              </div>

              {!isWeightValid && (
                <div className="flex items-start gap-2.5 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-400 font-medium">
                  <ShieldAlert className="h-4.5 w-4.5 shrink-0 mt-0.5" />
                  <span>The custom weights must sum to exactly 100%. Currently: {totalWeight}%</span>
                </div>
              )}

              <div className="space-y-4">
                {[
                  { key: 'skills', label: 'Skills/Module Match', desc: 'Oracle setup and configuration specificity match' },
                  { key: 'experience', label: 'Experience Depth & Seniority', desc: 'Lifecycle count and career bands' },
                  { key: 'certs', label: 'Certifications', desc: 'Valid Oracle Exam codes mapping' },
                  { key: 'domain', label: 'Domain/Industry Fit', desc: 'Industry background match' },
                  { key: 'recency', label: 'Recency & Release Currency', desc: 'Fusion release/Redwood usage recency' },
                  { key: 'quality', label: 'Resume Structural Quality', desc: 'Quantified metrics and communication' }
                ].map((item) => {
                  const val = (weights as any)[item.key];
                  return (
                    <div key={item.key} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-bold text-gray-300">
                        <span>{item.label}</span>
                        <span className="text-orange-500 font-black">{val}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="5"
                        value={val}
                        onChange={(e) => handleWeightChange(item.key, Number(e.target.value))}
                        className="w-full h-1.5 bg-gray-900 rounded-lg appearance-none cursor-pointer accent-orange-500 border border-gray-850"
                      />
                      <p className="text-[10px] text-gray-500 leading-none">{item.desc}</p>
                    </div>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-gray-850 flex items-center justify-between">
                <span className="text-xs text-gray-400">
                  Current Sum: <strong className={isWeightValid ? 'text-green-400' : 'text-red-400'}>{totalWeight}%</strong> / 100%
                </span>
                <button
                  onClick={handleSaveWeights}
                  disabled={!isWeightValid}
                  className="flex items-center gap-1.5 rounded-lg bg-orange-600 px-4 py-2 text-xs font-bold text-white hover:bg-orange-500 transition-all disabled:opacity-40"
                >
                  <Save className="h-4 w-4" />
                  <span>Save Weights</span>
                </button>
              </div>
            </section>

            {/* Panel 2: LLM Models */}
            <section id="models" className="glass-card rounded-xl p-6 border border-gray-850 space-y-6">
              <div className="flex items-center gap-2 border-b border-gray-850 pb-4">
                <Cpu className="h-5 w-5 text-orange-655" />
                <h2 className="text-sm font-black uppercase tracking-wider text-gray-300">LLM Engine Configurations</h2>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                    Profile Extraction Model (Call A)
                  </label>
                  <select
                    value={modelExtract}
                    onChange={(e) => setModelExtract(e.target.value)}
                    className="w-full rounded-lg border border-gray-800 bg-gray-900/40 py-2.5 px-3 text-xs text-gray-400 outline-none focus:border-orange-500/50"
                  >
                    <option value="anthropic/claude-3.5-haiku">Claude 3.5 Haiku (Fast & Efficient)</option>
                    <option value="openai/gpt-4o-mini">GPT-4o Mini</option>
                    <option value="meta-llama/llama-3-8b-instruct">Llama 3 8B Instruct</option>
                  </select>
                  <p className="text-[10px] text-gray-500 mt-1">Cheap model utilized for structured text-to-JSON extraction.</p>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                    Evaluation & Scoring Model (Call B)
                  </label>
                  <select
                    value={modelScore}
                    onChange={(e) => setModelScore(e.target.value)}
                    className="w-full rounded-lg border border-gray-800 bg-gray-900/40 py-2.5 px-3 text-xs text-gray-400 outline-none focus:border-orange-500/50"
                  >
                    <option value="anthropic/claude-sonnet-4.5">Claude 4.5 Sonnet (Strong Reasoning)</option>
                    <option value="anthropic/claude-3-5-sonnet">Claude 3.5 Sonnet</option>
                    <option value="openai/gpt-4o">GPT-4o</option>
                  </select>
                  <p className="text-[10px] text-gray-500 mt-1">High-reasoning model for final scorecard evaluations, flags, and citation routing.</p>
                </div>
              </div>

              <div className="pt-2 border-t border-gray-850 flex justify-end">
                <button
                  onClick={handleSaveModels}
                  className="flex items-center gap-1.5 rounded-lg bg-orange-600 px-4 py-2 text-xs font-bold text-white hover:bg-orange-500 transition-all"
                >
                  <Save className="h-4 w-4" />
                  <span>Update Configurations</span>
                </button>
              </div>
            </section>

            {/* Panel 3: Recruiter Seats */}
            <section id="members" className="glass-card rounded-xl p-6 border border-gray-850 space-y-6">
              <div className="flex items-center gap-2 border-b border-gray-850 pb-4">
                <Users className="h-5 w-5 text-orange-655" />
                <h2 className="text-sm font-black uppercase tracking-wider text-gray-300">Organization Recruiter Seats</h2>
              </div>

              {/* Members Table */}
              <div className="space-y-3">
                <span className="text-[10px] uppercase tracking-wider text-gray-500 font-bold block">
                  Active Recruiter Logins
                </span>
                <div className="divide-y divide-gray-850 border border-gray-850 rounded-lg overflow-hidden bg-gray-900/10">
                  {members.map((member, idx) => (
                    <div key={idx} className="flex justify-between items-center px-4 py-2.5 text-xs">
                      <span className="font-semibold text-gray-300">{member.email}</span>
                      <span className={`text-[9px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded border ${
                        member.role === 'admin' 
                          ? 'bg-orange-500/10 text-orange-400 border-orange-500/20'
                          : 'bg-gray-800 text-gray-400 border-gray-700'
                      }`}>
                        {member.role}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Invite Member form */}
              <form onSubmit={handleAddMember} className="space-y-3.5 pt-2 border-t border-gray-850">
                <span className="text-[10px] uppercase tracking-wider text-gray-500 font-bold block">
                  Invite New Recruiter
                </span>

                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="email"
                    placeholder="email@oraclescreen.com"
                    value={newMemberEmail}
                    onChange={(e) => setNewMemberEmail(e.target.value)}
                    className="flex-1 rounded-lg border border-gray-800 bg-gray-900/40 py-2 px-3 text-xs text-gray-400 placeholder-gray-600 outline-none focus:border-orange-500/50"
                    required
                  />
                  <select
                    value={newMemberRole}
                    onChange={(e) => setNewMemberRole(e.target.value as any)}
                    className="rounded-lg border border-gray-800 bg-gray-900/40 py-2 px-3 text-xs text-gray-400 outline-none focus:border-orange-500/50"
                  >
                    <option value="recruiter">Recruiter Role</option>
                    <option value="admin">Administrator Role</option>
                  </select>
                  <button
                    type="submit"
                    className="flex items-center justify-center gap-1.5 rounded-lg bg-orange-600 px-4 py-2 text-xs font-bold text-white hover:bg-orange-500 transition-all shrink-0"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Invite Member</span>
                  </button>
                </div>
              </form>
            </section>
          </div>
        </div>
      </main>

      <footer className="w-full text-center text-[10px] leading-relaxed text-gray-505 py-6 border-t border-gray-850 mt-12 bg-gray-850/50">
        Plausibility triage from public information — not a certified background check. 
        Verify formally before any adverse hiring decision.
      </footer>
    </div>
  );
}
