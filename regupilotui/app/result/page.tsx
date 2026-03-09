'use client';

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect, Suspense } from "react";
import RiskSummaryPanel, { RiskSummary } from "@/components/RiskSummaryPanel";
import RiskScoreCard from "@/components/RiskScoreCard";

// 风险等级判断函数
function getRiskLevel(score: number) {
  if (score >= 80) return { label: 'High Risk', color: 'text-red-400' };
  if (score >= 60) return { label: 'Medium Risk', color: 'text-yellow-400' };
  return { label: 'Low Risk', color: 'text-green-400' };
}

function ResultContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [summary, setSummary] = useState<RiskSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 优先从query参数获取
    const resultStr = searchParams.get('result');
    if (resultStr) {
      try {
        setSummary(JSON.parse(resultStr));
        setLoading(false);
        return;
      } catch {}
    }
    // 兼容localStorage（可选）
    const local = localStorage.getItem('regupilot_result');
    if (local) {
      setSummary(JSON.parse(local));
      setLoading(false);
      return;
    }
    setLoading(false);
  }, [searchParams]);

  // 计算overall risk
  let overall = null, level = null;
  if (summary && summary.riskScores) {
    const values = Object.values(summary.riskScores) as number[];
    overall = Math.round(values.reduce((a, b) => a + b, 0) / values.length);
    level = getRiskLevel(overall);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black text-white relative overflow-hidden">
      {/* 背景装饰元素 */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gradient-to-r from-gray-600 to-transparent rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/3 right-1/3 w-80 h-80 bg-gradient-to-l from-gray-700 to-transparent rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-gradient-to-t from-gray-500 to-transparent rounded-full blur-2xl animate-pulse delay-2000"></div>
      </div>

      {/* Simple Navigation */}
      <div className="container mx-auto px-6 py-4 relative z-10">
        <div className="flex justify-center space-x-8">
          <button 
            onClick={() => router.push('/')}
            className="text-gray-400 font-medium hover:text-white transition-all duration-300 transform hover:scale-105"
          >
            Home
          </button>
          <button 
            onClick={() => router.push('/result')}
            className="text-white font-medium hover:text-gray-300 transition-all duration-300 transform hover:scale-105 hover:shadow-lg"
          >
            Results
          </button>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Section - Risk Summary */}
          <div className="lg:col-span-2">
            <RiskSummaryPanel summary={summary} />
          </div>
          {/* Right Section - Score Card */}
          <div className="lg:col-span-1">
            <RiskScoreCard 
              overall={overall}
              level={level}
              riskBreakdown={summary?.riskScores || null}
              loading={loading}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ResultPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-gray-400">Loading results...</p>
        </div>
      </div>
    }>
      <ResultContent />
    </Suspense>
  );
} 