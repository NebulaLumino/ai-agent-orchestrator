"use client";

import { useState } from "react";

const AGENT_ROLES = [
  { name: "Researcher", description: "Gathers facts, data, and context. Identifies what information is relevant and reliable." },
  { name: "Writer", description: "Crafts compelling narratives, copy, and content based on the research." },
  { name: "Editor", description: "Reviews, refines, and polishes the output for clarity, tone, and accuracy." },
  { name: "Strategist", description: "Provides strategic thinking,权衡取舍, and long-term perspective." },
  { name: "Critic", description: "Identifies weaknesses, challenges assumptions, and plays devil's advocate." },
  { name: "Expert", description: "Provides domain-specific expertise and technical depth." },
];

const PRESETS = [
  {
    label: "📝 Content Team",
    agents: [
      { name: "Nova (Researcher)", role: "Researcher", description: "Gathers facts and context for the content topic." },
      { name: "Atlas (Writer)", role: "Writer", description: "Writes the main content with clarity and flair." },
      { name: "Sage (Editor)", role: "Editor", description: "Polishes the content for publishing quality." },
    ],
  },
  {
    label: "🚀 Startup Brainstorm",
    agents: [
      { name: "Spark (Researcher)", role: "Researcher", description: "Researches the market landscape and competitors." },
      { name: "Forge (Strategist)", role: "Strategist", description: "Shapes the business strategy and positioning." },
      { name: "Devil (Critic)", role: "Critic", description: "Challenges assumptions and identifies risks." },
    ],
  },
  {
    label: "🔍 Deep Analysis",
    agents: [
      { name: "Lens (Researcher)", role: "Researcher", description: "Gathers all relevant data and evidence." },
      { name: "Sage (Expert)", role: "Expert", description: "Provides deep domain expertise and technical analysis." },
      { name: "Mirror (Critic)", role: "Critic", description: "Reviews the analysis for flaws and counterarguments." },
    ],
  },
];

interface AgentState {
  name: string;
  role: string;
  description: string;
}

export default function Home() {
  const [task, setTask] = useState("");
  const [agents, setAgents] = useState<AgentState[]>([
    { name: "Agent 1", role: "Researcher", description: "" },
  ]);
  const [results, setResults] = useState<Array<{ agent: string; role: string; thinking: string; output: string }>>([]);
  const [synthesis, setSynthesis] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [error, setError] = useState("");

  const addAgent = () => {
    if (agents.length >= 6) return;
    setAgents((p) => [...p, { name: `Agent ${p.length + 1}`, role: "Researcher", description: "" }]);
  };

  const removeAgent = (i: number) => {
    if (agents.length <= 1) return;
    setAgents((p) => p.filter((_, idx) => idx !== i));
  };

  const updateAgent = (i: number, field: keyof AgentState, value: string) => {
    setAgents((p) => p.map((a, idx) => idx === i ? { ...a, [field]: value } : a));
  };

  const loadPreset = (preset: typeof PRESETS[0]) => {
    setAgents(preset.agents);
    setResults([]);
    setSynthesis("");
  };

  const runOrchestration = async () => {
    if (!task.trim() || agents.length === 0) { setError("Please enter a task and add at least one agent."); return; }
    setLoading(true);
    setError("");
    setResults([]);
    setSynthesis("");
    setActiveStep(0);

    try {
      const res = await fetch("/api/orchestrate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task, agents }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Something went wrong."); return; }
      setResults(data.results);
      setSynthesis(data.synthesis);
    } catch {
      setError("Failed to connect to the orchestration service.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-zinc-900">
      <header className="border-b border-white/10 sticky top-0 z-10 bg-slate-900/80 backdrop-blur">
        <div className="max-w-6xl mx-auto px-6 py-5 flex items-center gap-3">
          <span className="text-3xl">🤖</span>
          <div>
            <h1 className="text-xl font-bold text-white">AI Agent Orchestrator</h1>
            <p className="text-xs text-slate-400">Multi-agent collaboration · Powered by DeepSeek</p>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-10 space-y-8">
        {/* Hero */}
        <div className="text-center space-y-1">
          <h2 className="text-3xl font-extrabold text-white">Orchestrate a team of AI agents 🤖</h2>
          <p className="text-slate-400 text-sm max-w-lg mx-auto">Define roles, assign a task, and watch agents collaborate to deliver results.</p>
        </div>

        {/* Presets */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
          <p className="text-xs text-slate-400 uppercase tracking-wide mb-3 font-semibold">⚡ Quick Start Presets</p>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button key={p.label} onClick={() => loadPreset(p)}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-medium transition-all border border-white/10 hover:border-white/20">
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Task Input */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
          <h3 className="text-white font-bold text-sm uppercase tracking-wide">🎯 The Task</h3>
          <textarea
            value={task}
            onChange={(e) => setTask(e.target.value)}
            placeholder="e.g. Research the market for AI coding tools and write a compelling blog post about it..."
            rows={3}
            className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent resize-none"
          />
        </div>

        {/* Agent Config */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-white font-bold text-sm uppercase tracking-wide">🤝 Your Agent Team ({agents.length}/6)</h3>
            <button onClick={addAgent} disabled={agents.length >= 6}
              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-xs font-medium transition-all">
              + Add Agent
            </button>
          </div>

          <div className="space-y-3">
            {agents.map((agent, i) => (
              <div key={i} className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-indigo-300 text-xs font-mono">Agent {i + 1}</span>
                  {agents.length > 1 && (
                    <button onClick={() => removeAgent(i)} className="text-red-400 hover:text-red-300 text-xs">Remove</button>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Agent Name</label>
                    <input value={agent.name} onChange={(e) => updateAgent(i, "name", e.target.value)}
                      className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400" />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Role</label>
                    <select value={agent.role} onChange={(e) => updateAgent(i, "role", e.target.value)}
                      className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400">
                      {AGENT_ROLES.map((r) => <option key={r.name} value={r.name}>{r.name}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Custom Instructions</label>
                  <input value={agent.description} onChange={(e) => updateAgent(i, "description", e.target.value)}
                    placeholder={AGENT_ROLES.find((r) => r.name === agent.role)?.description}
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-xs placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Run */}
        <button onClick={runOrchestration} disabled={loading}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-base shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-3">
          {loading ? (
            <><span className="animate-spin text-xl">⚙️</span> Agents are collaborating...</>
          ) : (
            <><span className="text-xl">🚀</span> Run Agent Team</>
          )}
        </button>

        {error && <div className="bg-red-500/20 border border-red-500/40 rounded-xl px-5 py-3 text-red-300 text-sm">{error}</div>}

        {/* Agent Outputs */}
        {results.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-white font-bold text-sm uppercase tracking-wide">🤖 Agent Outputs</h3>
            {results.map((r, i) => (
              <div key={i} className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
                <div className="flex items-center gap-3 px-5 py-4 bg-white/5 border-b border-white/10">
                  <span className="text-2xl">🤖</span>
                  <div>
                    <p className="text-white font-bold text-sm">{r.agent}</p>
                    <p className="text-indigo-300 text-xs">{r.role}</p>
                  </div>
                </div>
                <div className="px-5 py-4 space-y-3">
                  <div>
                    <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">💭 Thinking</p>
                    <p className="text-slate-300 text-sm italic">{r.thinking}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">📤 Output</p>
                    <p className="text-slate-200 text-sm whitespace-pre-wrap leading-relaxed">{r.output}</p>
                  </div>
                </div>
              </div>
            ))}

            {/* Synthesis */}
            {synthesis && (
              <div className="bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/30 rounded-2xl overflow-hidden">
                <div className="flex items-center gap-3 px-5 py-4 bg-amber-500/10 border-b border-amber-500/20">
                  <span className="text-2xl">✨</span>
                  <div>
                    <p className="text-amber-300 font-bold text-sm">Team Synthesis</p>
                    <p className="text-amber-400/60 text-xs">Final unified output from all agents</p>
                  </div>
                </div>
                <div className="px-5 py-4">
                  <p className="text-amber-100 text-sm whitespace-pre-wrap leading-relaxed">{synthesis}</p>
                </div>
              </div>
            )}
          </div>
        )}

        <p className="text-center text-xs text-slate-600 pb-4">AI Agent Orchestrator · {new Date().getFullYear()} · Powered by DeepSeek</p>
      </div>
    </main>
  );
}
