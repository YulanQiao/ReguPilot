import React from "react";
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { Radar } from 'react-chartjs-2';

ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

type RiskScores = {
  data: number;
  content: number;
  regulatory: number;
  privacy_security: number;
};

type RiskScoreCardProps = {
  overall: number | null;
  level: { label: string; color: string } | null;
  riskBreakdown: RiskScores | null;
  loading: boolean;
};

export default function RiskScoreCard({ overall, level, riskBreakdown, loading }: RiskScoreCardProps) {
  if (loading || !riskBreakdown || overall === null || !level) {
    return (
      <div className="bg-gray-900 rounded-lg p-6 border border-gray-700 flex items-center justify-center min-h-[400px]">
        <span className="text-gray-400 text-lg">Loading...</span>
      </div>
    );
  }

  // 雷达图数据配置
  const radarData = {
    labels: ['Data Risk', 'Content Risk', 'Regulatory Risk', 'Privacy & Security Risk'],
    datasets: [
      {
        label: 'Risk Scores',
        data: [
          riskBreakdown.data,
          riskBreakdown.content,
          riskBreakdown.regulatory,
          riskBreakdown.privacy_security
        ],
        backgroundColor: 'rgba(59, 130, 246, 0.2)',
        borderColor: 'rgba(59, 130, 246, 1)',
        borderWidth: 2,
        pointBackgroundColor: 'rgba(59, 130, 246, 1)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgba(59, 130, 246, 1)',
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  };

  const radarOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      r: {
        beginAtZero: true,
        max: 100,
        min: 0,
        ticks: {
          display: false,
        },
        grid: {
          color: 'rgba(156, 163, 175, 0.3)',
        },
        angleLines: {
          color: 'rgba(156, 163, 175, 0.3)',
        },
        pointLabels: {
          color: '#d1d5db',
          font: {
            size: 12,
            weight: 'bold' as const,
          },
        },
      },
    },
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(17, 24, 39, 0.9)',
        titleColor: '#f9fafb',
        bodyColor: '#d1d5db',
        borderColor: 'rgba(156, 163, 175, 0.3)',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: false,
        callbacks: {
          label: function(context: any) {
            return `${context.label}: ${context.parsed.r}%`;
          },
        },
      },
    },
  };

  return (
    <div className="bg-gray-900 rounded-lg p-6 border border-gray-700">
      <h2 className="text-2xl font-bold text-white mb-6">Risk Score</h2>
      {/* Overall Risk Score */}
      <div className="text-center mb-8">
        <div className={`text-6xl font-bold mb-2 ${level.color}`}>{overall}%</div>
        <div className="text-gray-400">Overall Risk</div>
        <div className={`${level.color} font-semibold`}>{level.label}</div>
      </div>
      {/* Risk Breakdown */}
      <div className="space-y-6 mb-8">
        <h3 className="text-lg font-semibold text-white mb-4">Risk Breakdown</h3>
        {/* Data Risk */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-gray-300">Data Risk</span>
            <span className="text-red-400 font-semibold">{riskBreakdown.data}%</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-3">
            <div className="bg-red-500 h-3 rounded-full" style={{ width: `${riskBreakdown.data}%` }}></div>
          </div>
        </div>
        {/* Content Risk */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-gray-300">Content Risk</span>
            <span className="text-yellow-400 font-semibold">{riskBreakdown.content}%</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-3">
            <div className="bg-yellow-500 h-3 rounded-full" style={{ width: `${riskBreakdown.content}%` }}></div>
          </div>
        </div>
        {/* Regulatory Risk */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-gray-300">Regulatory Risk</span>
            <span className="text-orange-400 font-semibold">{riskBreakdown.regulatory}%</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-3">
            <div className="bg-orange-500 h-3 rounded-full" style={{ width: `${riskBreakdown.regulatory}%` }}></div>
          </div>
        </div>
        {/* Privacy & Security Risk */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-gray-300">Privacy & Security Risk</span>
            <span className="text-green-400 font-semibold">{riskBreakdown.privacy_security}%</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-3">
            <div className="bg-green-500 h-3 rounded-full" style={{ width: `${riskBreakdown.privacy_security}%` }}></div>
          </div>
        </div>
      </div>
      {/* Radar Chart */}
      <div className="mt-8 flex flex-col items-center">
        <div className="w-full max-w-lg h-96 flex items-center justify-center">
          <Radar data={radarData} options={radarOptions} />
        </div>
      </div>
    </div>
  );
} 