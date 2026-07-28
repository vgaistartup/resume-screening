'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import { authService, candidateService } from '@/lib/db/services';
import { Settings, Users, Cpu, Sliders, ShieldCheck, ShieldAlert, Plus, Save, History } from 'lucide-react';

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

  // Audit Logs State
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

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

    candidateService.getAuditLogs().then(logs => setAuditLogs(logs));
  }, [router]);

  const totalWeight = weights.skills + weights.experience + weights.certs + weights.domain + weights.recency + weights.quality;
  const isWeightValid = totalWeight === 100;

  const handleWeightChange = (key: string, val: number) => {
    setWeights(prev => ({
      ...prev,
      [key]: val
    }));
  };

  const handleSaveWeights = async () => {
    if (!isWeightValid) return;
    localStorage.setItem('os_custom_weights', JSON.stringify(weights));
    await candidateService.logAuditEvent(
      'mock-org-123',
      'WEIGHTS_CHANGE',
      `Recruiter changed Axis A weights configuration (skills: ${weights.skills}%, exp: ${weights.experience}%, certs: ${weights.certs}%)`,
      'recruiter@oraclescreen.com'
    );
    candidateService.getAuditLogs().then(logs => setAuditLogs(logs));
    triggerSuccess('Scoring weights saved successfully.');
  };

  const handleSaveModels = async () => {
    localStorage.setItem('os_model_extract', modelExtract);
    localStorage.setItem('os_model_score', modelScore);
    await candidateService.logAuditEvent(
      'mock-org-123',
      'MODEL_CHANGE',
      `Recruiter updated models: Call A to "${modelExtract}", Call B to "${modelScore}"`,
      'recruiter@oraclescreen.com'
    );
    candidateService.getAuditLogs().then(logs => setAuditLogs(logs));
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
              <a href="#audit" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-bold text-gray-400 hover:text-gray-900 hover:bg-gray-900/50 transition-all">
                <History className="h-4 w-4" />
                <span>System Audit Logs</span>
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
            <section id="models" className="glass-card rounded-xl p-6 border border-gray-855 space-y-6">
              <div className="flex items-center gap-2 border-b border-gray-850 pb-4">
                <Cpu className="h-5 w-5 text-orange-655" />
                <h2 className="text-sm font-black uppercase tracking-wider text-gray-300">LLM Engine Configurations</h2>
              </div>

              {/* Model pricing rates (per Million tokens) */}
              {(() => {
                const modelPricing: Record<string, { name: string; input: number; output: number }> = {
                  'anthropic/claude-3.5-haiku': { name: 'Claude 3.5 Haiku', input: 0.80, output: 4.00 },
                  'deepseek/deepseek-chat': { name: 'DeepSeek V3', input: 0.14, output: 0.28 },
                  'openai/gpt-4o-mini': { name: 'GPT-4o Mini', input: 0.15, output: 0.60 },
                  'anthropic/claude-sonnet-4.5': { name: 'Claude 4.5 Sonnet', input: 3.00, output: 15.00 },
                  'anthropic/claude-3-5-sonnet': { name: 'Claude 3.5 Sonnet', input: 3.00, output: 15.00 },
                  'deepseek/deepseek-r1': { name: 'DeepSeek R1', input: 0.55, output: 2.19 },
                  'meta-llama/llama-3-8b-instruct': { name: 'Llama 3 8B Instruct', input: 0.20, output: 0.60 },
                  'openai/gpt-4o': { name: 'GPT-4o', input: 2.50, output: 10.00 }
                };

                const extPricing = modelPricing[modelExtract] || { name: modelExtract, input: 0, output: 0 };
                const scrPricing = modelPricing[modelScore] || { name: modelScore, input: 0, output: 0 };
                
                // Typical extraction (Call A): 3,000 input, 600 output tokens
                const extCost = (3000 * extPricing.input + 600 * extPricing.output) / 1000000;
                // Typical scoring (Call B): 8,000 input, 1,500 output tokens
                const scrCost = (8000 * scrPricing.input + 1500 * scrPricing.output) / 1000000;
                const totalSingle = extCost + scrCost;

                // Claude 3.5 Haiku + Claude 3.5 Sonnet (Standard comparison tier)
                const claudeCost = ((3000 * 0.80 + 600 * 4.00) + (8000 * 3.00 + 1500 * 15.00)) / 1000000;
                const savingsPct = totalSingle < claudeCost ? Math.round(((claudeCost - totalSingle) / claudeCost) * 100) : 0;

                return (
                  <div className="space-y-6">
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
                          <option value="anthropic/claude-3.5-haiku">Claude 3.5 Haiku ($0.80/M in, $4.00/M out)</option>
                          <option value="deepseek/deepseek-chat">DeepSeek V3 ($0.14/M in, $0.28/M out) - Recommended</option>
                          <option value="openai/gpt-4o-mini">GPT-4o Mini ($0.15/M in, $0.60/M out)</option>
                          <option value="meta-llama/llama-3-8b-instruct">Llama 3 8B Instruct ($0.20/M in, $0.60/M out)</option>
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
                          <option value="anthropic/claude-sonnet-4.5">Claude 4.5 Sonnet ($3.00/M in, $15.00/M out)</option>
                          <option value="anthropic/claude-3-5-sonnet">Claude 3.5 Sonnet ($3.00/M in, $15.00/M out)</option>
                          <option value="deepseek/deepseek-r1">DeepSeek R1 ($0.55/M in, $2.19/M out) - Recommended</option>
                          <option value="deepseek/deepseek-chat">DeepSeek V3 ($0.14/M in, $0.28/M out) - Ultra Cheap</option>
                          <option value="openai/gpt-4o">GPT-4o ($2.50/M in, $10.00/M out)</option>
                        </select>
                        <p className="text-[10px] text-gray-500 mt-1">High-reasoning model for final scorecard evaluations, flags, and citation routing.</p>
                      </div>
                    </div>

                    {/* Cost Dashboard panel */}
                    <div className="bg-gray-950 p-4 rounded-xl border border-gray-850 space-y-3.5">
                      <div className="flex justify-between items-center text-xs font-black uppercase tracking-widest text-gray-300">
                        <span>Estimated Tokens Cost Matrix</span>
                        {savingsPct > 0 && (
                          <span className="bg-green-500/10 text-green-400 border border-green-500/20 px-2 py-0.5 rounded text-[10px]">
                            -{savingsPct}% Cost Savings
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-center">
                        <div className="bg-gray-900 border border-gray-850 p-2.5 rounded-lg">
                          <p className="text-[9px] font-bold text-gray-500 uppercase tracking-widest leading-none">Per Single Screen</p>
                          <p className="text-lg font-black text-gray-300 mt-1">${totalSingle.toFixed(5)}</p>
                        </div>
                        <div className="bg-gray-900 border border-gray-850 p-2.5 rounded-lg">
                          <p className="text-[9px] font-bold text-gray-500 uppercase tracking-widest leading-none">Per 100 Resumes</p>
                          <p className="text-lg font-black text-gray-300 mt-1">${(totalSingle * 100).toFixed(3)}</p>
                        </div>
                      </div>

                      {/* Cost Comparison Slider track */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[9px] text-gray-500 uppercase font-black tracking-wider">
                          <span>Selected Config Rate</span>
                          <span>Claude Max Rate ($5.13 / 100)</span>
                        </div>
                        <div className="h-2 w-full bg-gray-900 rounded-full overflow-hidden border border-gray-855">
                          <div 
                            className="h-full bg-gradient-to-r from-orange-500 to-amber-500 transition-all duration-500" 
                            style={{ width: `${Math.min((totalSingle / claudeCost) * 100, 100)}%` }} 
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}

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

            {/* Panel 4: System Audit Log Trail */}
            <section id="audit" className="glass-card rounded-xl p-6 border border-gray-850 space-y-6">
              <div className="flex items-center gap-2 border-b border-gray-850 pb-4">
                <History className="h-5 w-5 text-orange-655" />
                <h2 className="text-sm font-black uppercase tracking-wider text-gray-300">System Audit Log Trail</h2>
              </div>

              <div className="space-y-3">
                <span className="text-[10px] uppercase tracking-wider text-gray-500 font-bold block">
                  Workspace Activity Timeline
                </span>
                {auditLogs.length === 0 ? (
                  <p className="text-xs text-gray-500 italic">No workspace audit logs recorded yet.</p>
                ) : (
                  <div className="divide-y divide-gray-855 border border-gray-850 rounded-lg overflow-hidden bg-gray-900/10 max-h-64 overflow-y-auto">
                    {auditLogs.map((log) => (
                      <div key={log.id} className="p-3 text-[11px] leading-relaxed space-y-1 hover:bg-gray-900/20 transition-all">
                        <div className="flex justify-between items-center text-[9px] text-gray-550 font-black uppercase tracking-wider">
                          <span className="text-orange-500 bg-orange-500/5 px-1.5 py-0.5 rounded border border-orange-500/10">{log.event_type}</span>
                          <span>{new Date(log.created_at).toLocaleString()}</span>
                        </div>
                        <p className="text-gray-300 font-medium">{log.description}</p>
                        <p className="text-[9px] text-gray-500 italic">Triggered by: {log.created_by}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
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
