"use client";

import React, { useState } from "react";

export interface RegulatoryFlag {
  law: string;
  article: string;
  triggered: boolean;
  notes: string;
}
export interface LegalReference {
  law: string;
  article: string;
}
export interface RecommendedAction {
  text: string;
  priority: "High" | "Medium" | "Low";
}
export interface RiskScores {
  data: number;
  content: number;
  regulatory: number;
  privacy_security: number;
}
export interface RiskSummary {
  overallSummary: string;
  riskScores: RiskScores;
  regulatoryFlags: RegulatoryFlag[];
  legalReferences: LegalReference[];
  recommendedActions: RecommendedAction[];
}

interface RiskSummaryPanelProps {
  summary: RiskSummary | null;
}

function summaryToText(summary: RiskSummary): string {
  let text = summary.overallSummary + '\n';
  text += `Risk Scores: Data ${summary.riskScores.data}, Content ${summary.riskScores.content}, Regulatory ${summary.riskScores.regulatory}, Privacy & Security ${summary.riskScores.privacy_security}\n`;
  text += 'Regulatory Flags:\n';
  summary.regulatoryFlags.forEach(f => {
    text += `- ${f.law} ${f.article} (${f.triggered ? 'Triggered' : 'Not triggered'}): ${f.notes}\n`;
  });
  text += 'Legal References:\n';
  summary.legalReferences.forEach(l => {
    text += `- ${l.law} ${l.article}\n`;
  });
  text += 'Recommended Actions:\n';
  summary.recommendedActions.forEach(a => {
    text += `- [${a.priority}] ${a.text}\n`;
  });
  return text;
}

export default function RiskSummaryPanel({ summary }: RiskSummaryPanelProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!summary) return;
    const text = summaryToText(summary);
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };

  if (!summary) {
    return (
      <div className="bg-gray-900 rounded-lg p-6 border border-gray-700 flex items-center justify-center min-h-[300px]">
        <div className="flex flex-col items-center">
          <div className="w-8 h-8 border-4 border-gray-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <span className="text-gray-400">Loading assessment...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 rounded-lg p-6 border border-gray-700 relative">
      {/* 复制按钮 */}
      <button
        onClick={handleCopy}
        className="absolute top-4 right-4 bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white rounded-full p-2 shadow transition-colors border border-gray-600"
        title="Copy to clipboard"
      >
        {copied ? (
          <span className="text-green-400 font-semibold text-xs px-2">Copied!</span>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <rect x="9" y="9" width="13" height="13" rx="2" className="stroke-current text-gray-400" fill="none"/>
            <rect x="3" y="3" width="13" height="13" rx="2" className="stroke-current text-gray-500" fill="none"/>
          </svg>
        )}
      </button>
      {/* Overall Summary */}
      <div className="text-2xl font-bold text-white mb-3">Overall Summary</div>
      <div className="text-xl font-semibold text-white mb-6">
        {summary.overallSummary}
      </div>
      {/* Risk Scores */}
      <div className="mb-6">
        <div className="font-bold text-lg text-gray-200 mb-2">Risk Scores</div>
        <div className="grid grid-cols-2 gap-4">
          <div><span className="text-red-400 text-2xl font-extrabold">{summary.riskScores.data}</span><span className="ml-2 text-gray-400">Data</span></div>
          <div><span className="text-yellow-400 text-2xl font-extrabold">{summary.riskScores.content}</span><span className="ml-2 text-gray-400">Content</span></div>
          <div><span className="text-orange-400 text-2xl font-extrabold">{summary.riskScores.regulatory}</span><span className="ml-2 text-gray-400">Regulatory</span></div>
          <div><span className="text-green-400 text-2xl font-extrabold">{summary.riskScores.privacy_security}</span><span className="ml-2 text-gray-400">Privacy & Security</span></div>
        </div>
      </div>
      {/* Regulatory Flags */}
      <div className="mb-6">
        <div className="font-bold text-lg text-gray-200 mb-2">Regulatory Flags</div>
        {summary.regulatoryFlags.map((flag, i) => (
          <div className="mb-2" key={flag.law + flag.article + i}>
            <span className="font-semibold text-white">{flag.law}</span>
            <span className="ml-2 text-yellow-300 font-bold">{flag.article}</span>
            <span className="ml-2">{flag.triggered ? '⚠️' : '✅'}</span>
            <div className="text-gray-300 ml-6">{flag.notes}</div>
          </div>
        ))}
      </div>
      {/* Legal References */}
      <div className="mb-6">
        <div className="font-bold text-lg text-gray-200 mb-2">Legal References</div>
        {summary.legalReferences.map((ref, i) => (
          <div key={ref.law + ref.article + i}>
            <span className="font-semibold text-white">{ref.law}</span>
            <span className="ml-2 text-gray-400">{ref.article}</span>
          </div>
        ))}
      </div>
      {/* Recommended Actions */}
      <div>
        <div className="font-bold text-lg text-gray-200 mb-2">Recommended Actions</div>
        {summary.recommendedActions.map((action, i) => (
          <div className="flex items-center mb-2" key={action.text + i}>
            <span className={`inline-block w-2 h-2 rounded-full mr-2 ${
              action.priority === 'High' ? 'bg-red-500' : action.priority === 'Medium' ? 'bg-yellow-400' : 'bg-green-400'
            }`}></span>
            <span className="text-white">{action.text}</span>
            <span className="ml-3 text-xs font-bold uppercase tracking-wide px-2 py-0.5 rounded bg-gray-700 text-gray-200">{action.priority}</span>
          </div>
        ))}
      </div>
    </div>
  );
} 