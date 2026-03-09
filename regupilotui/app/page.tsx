'use client';

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import ChatInputBox from "@/components/ChatInputBox";
import { ComplianceAgent } from "@/lib/agents";

export default function Home() {
  const router = useRouter();
  const [description, setDescription] = useState('');
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  
  // File type validation
  const allowedTypes = ['pdf', 'docx', 'md', 'zip', 'txt', 'doc'];
  const maxFileSize = 10 * 1024 * 1024; // 10MB
  
  const validateFile = (file: File): string | null => {
    const extension = file.name.split('.').pop()?.toLowerCase();
    if (!extension || !allowedTypes.includes(extension)) {
      return `Unsupported file type: ${file.name}`;
    }
    if (file.size > maxFileSize) {
      return `File too large: ${file.name} (${(file.size / 1024 / 1024).toFixed(1)}MB)`;
    }
    return null;
  };

  // Get API endpoint for file type
  const getApiEndpoint = (fileName: string) => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'pdf':
        return '/api/upload/pdf';
      case 'docx':
        return '/api/upload/docx';
      case 'md':
        return '/api/upload/markdown';
      case 'zip':
        return '/api/upload/zip';
      default:
        return '/api/upload/pdf'; // Default to PDF endpoint
    }
  };

  // Upload file to the corresponding API endpoint
  const uploadFile = async (file: File) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const endpoint = getApiEndpoint(file.name);
      const response = await fetch(endpoint, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Upload failed: ${file.name}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Upload failed:', error);
      throw error;
    }
  };

  const agent = new ComplianceAgent();

  const handleSubmit = async () => {
    if (!description.trim() && attachedFiles.length === 0) {
      setErrorMessage('Please enter a project description or upload a file');
      return;
    }
    setUploadStatus('uploading');
    setErrorMessage('');
    try {
      const file = attachedFiles.length > 0 ? attachedFiles[0] : undefined;
      const result = await agent.analyzeProject(description, file);
      setUploadStatus('success');
      // Go to result page and pass data (stringify query param)
      const query = encodeURIComponent(JSON.stringify(result.data));
      router.push(`/result?result=${query}`);
    } catch (error: any) {
      setUploadStatus('error');
      setErrorMessage(error?.message || 'Analysis failed, please try again');
    }
  };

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
            className="text-white font-medium hover:text-gray-300 transition-all duration-300 transform hover:scale-105 hover:shadow-lg"
          >
            Home
          </button>
          <button 
            onClick={() => router.push('/result')}
            className="text-gray-400 font-medium hover:text-white transition-all duration-300 transform hover:scale-105"
          >
            Results
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-12 relative z-10">
        {/* Top Section - Product Info and Illustration */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-24 mt-8">
          {/* Left Section - Product Info */}
          <div className="space-y-6">
            <h1 className="text-7xl font-black text-white tracking-tight bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent animate-float">
              ReguPilot
            </h1>
            <h2 className="text-3xl text-gray-300 font-light tracking-wide bg-gradient-to-r from-gray-300 to-gray-500 bg-clip-text text-transparent animate-float-delay-1">
              Your AI Copilot for Global Compliance
            </h2>
            <p className="text-gray-400 text-xl leading-relaxed font-light animate-float-delay-2">
              Automatically analyze your AI project for{' '}
              <span className="text-white font-medium bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">GDPR</span>,{' '}
              <span className="text-white font-medium bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">EU AI Act</span>,{' '}
              <span className="text-white font-medium bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">HIPAA</span>, and more. 
              Identify risks, match policies, and get clear next steps — powered by a{' '}
              <span className="text-white font-medium bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">multi-agent system</span>.
            </p>
          </div>

          {/* Right Section - Illustration */}
          <div className="flex justify-center">
            <div className="relative w-96 h-96 bg-gradient-to-br from-gray-900 via-gray-800 to-black rounded-2xl flex items-center justify-center shadow-2xl backdrop-blur-sm">
              {/* 更大图片，完全填满卡片 */}
              <img
                src="/icon.png"
                alt="Compliance Illustration"
                className="w-full h-full object-cover rounded-2xl drop-shadow-xl"
                style={{ filter: 'grayscale(0.1)' }}
              />
            </div>
          </div>
        </div>

        {/* 智能评估流程竖长卡片区 */}
        <div className="mb-24">
          <h3 className="text-3xl md:text-4xl font-extrabold text-center mb-10 bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent tracking-tight">
            Our Intelligent Review Flow
          </h3>
          <div className="overflow-x-auto overflow-y-hidden custom-scrollbar-hide py-16 md:py-20">
            <div className="flex space-x-4 px-2 md:px-0 snap-x snap-mandatory justify-center">
              {/* Step 1 */}
              <div className="min-w-[240px] max-w-[260px] h-[440px] bg-gradient-to-b from-gray-200/60 via-gray-800/90 to-black/95 rounded-3xl border-2 border-white/70 hover:border-white transition-transform duration-300 hover:scale-105 flex flex-col items-center justify-center flex-shrink-0 snap-center p-6 backdrop-blur-md shadow-inner shadow-black/40">
                <div className="text-lg font-bold text-white mb-2">Step 1</div>
                <div className="text-xl font-extrabold bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent mb-3 text-center">Understand Your Project</div>
                <div className="text-gray-300 text-base font-medium leading-relaxed text-center">
                  We extract key details from your files — tech stack, use case, user flow, and risk areas.
                </div>
              </div>
              {/* Step 2 */}
              <div className="min-w-[240px] max-w-[260px] h-[440px] bg-gradient-to-b from-gray-200/60 via-gray-800/90 to-black/95 rounded-3xl border-2 border-white/70 hover:border-white transition-transform duration-300 hover:scale-105 flex flex-col items-center justify-center flex-shrink-0 snap-center p-6 backdrop-blur-md shadow-inner shadow-black/40">
                <div className="text-lg font-bold text-white mb-2">Step 2</div>
                <div className="text-xl font-extrabold bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent mb-3 text-center">Detect Red Flags</div>
                <div className="text-gray-300 text-base font-medium leading-relaxed text-center">
                  We scan for sensitive data, ethical issues, or high-risk use cases — and flag them early.
                </div>
              </div>
              {/* Step 3 */}
              <div className="min-w-[240px] max-w-[260px] h-[440px] bg-gradient-to-b from-gray-200/60 via-gray-800/90 to-black/95 rounded-3xl border-2 border-white/70 hover:border-white transition-transform duration-300 hover:scale-105 flex flex-col items-center justify-center flex-shrink-0 snap-center p-6 backdrop-blur-md shadow-inner shadow-black/40">
                <div className="text-lg font-bold text-white mb-2">Step 3</div>
                <div className="text-xl font-extrabold bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent mb-3 text-center">Match the Right Laws</div>
                <div className="text-gray-300 text-base font-medium leading-relaxed text-center">
                  Our system checks which regulations apply (like GDPR, EU AI Act, HIPAA) — and why.
                </div>
              </div>
              {/* Step 4 */}
              <div className="min-w-[240px] max-w-[260px] h-[440px] bg-gradient-to-b from-gray-200/60 via-gray-800/90 to-black/95 rounded-3xl border-2 border-white/70 hover:border-white transition-transform duration-300 hover:scale-105 flex flex-col items-center justify-center flex-shrink-0 snap-center p-6 backdrop-blur-md shadow-inner shadow-black/40">
                <div className="text-lg font-bold text-white mb-2">Step 4</div>
                <div className="text-xl font-extrabold bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent mb-3 text-center">Summarize Risks & Next Steps</div>
                <div className="text-gray-300 text-base font-medium leading-relaxed text-center">
                  Get a clear report: risks ranked, key issues highlighted, and what to fix first.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section - Chat Input */}
        <div className="text-center mb-12 mt-20">
          <h3 className="text-4xl font-bold mb-4 text-white bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent">
            Start Assessment
          </h3>
        </div>
        <div className="max-w-5xl mx-auto mb-16">
          <ChatInputBox 
            onSubmit={handleSubmit}
            description={description}
            setDescription={setDescription}
            attachedFiles={attachedFiles}
            setAttachedFiles={setAttachedFiles}
            uploadStatus={uploadStatus}
            setUploadStatus={setUploadStatus}
          />
        </div>

        {/* Example Prompts */}
        <div className="max-w-4xl mx-auto mt-20 mb-24 flex flex-col items-center">
          <h4 className="text-lg font-semibold text-white mb-8 text-center">
            Try these example prompts:
          </h4>
          <div className="w-full flex flex-col lg:flex-row gap-8 justify-center items-center">
            <button
              onClick={() => setDescription("Can you assess my product demo of a therapy note assistant? It's built with Gradio and uses OpenAI Whisper for audio transcription and GPT-4o for summarization. I'm storing session data in a local SQLite database. I'm concerned about GDPR compliance, especially around sensitive health data.")}
              className="w-full max-w-md p-5 text-left bg-gradient-to-br from-gray-800/80 to-gray-900/80 border border-white/30 rounded-xl hover:border-white transition-all duration-300 transform hover:scale-105 backdrop-blur-sm shadow-lg hover:shadow-gray-500/20 mb-4 lg:mb-0"
            >
              <div className="text-sm text-white mb-2 font-bold">
                Healthcare AI Assistant
              </div>
              <div className="text-gray-300 text-sm leading-relaxed font-normal">
                Therapy note assistant with audio transcription and GPT-4o summarization. GDPR compliance for sensitive health data.
              </div>
            </button>
            <button
              onClick={() => setDescription("I'm developing a product recommendation system for a small e-commerce platform in the U.S. It uses a fine-tuned XGBoost model trained on user purchase history, clickstream behavior, and third-party demographic data. We aggregate data from Shopify and Google Analytics APIs, store it in a PostgreSQL database, and retrain weekly. I'd like to assess the compliance implications under the EU AI Act, GDPR (especially profiling and automated decision-making), and whether HIPAA or U.S. data privacy laws may apply. The product is intended for launch in both U.S. and EU markets.")}
              className="w-full max-w-md p-5 text-left bg-gradient-to-br from-gray-800/80 to-gray-900/80 border border-white/30 rounded-xl hover:border-white transition-all duration-300 transform hover:scale-105 backdrop-blur-sm shadow-lg hover:shadow-gray-500/20"
            >
              <div className="text-sm text-white mb-2 font-bold">
                E-commerce Recommendation System
              </div>
              <div className="text-gray-300 text-sm leading-relaxed font-normal">
                XGBoost-based recommendation system with user profiling. EU AI Act, GDPR, and U.S. data privacy compliance.
              </div>
            </button>
          </div>
        </div>

        {/* Error Message */}
        {errorMessage && (
          <div className="flex justify-center mt-8 mb-12">
            <div className="bg-red-900/50 border border-red-500 text-red-200 px-6 py-3 rounded-lg max-w-2xl">
              <p className="text-sm whitespace-pre-line">{errorMessage}</p>
            </div>
          </div>
        )}

        {/* Submit Button - 外部 */}
        <div className="flex justify-center mt-12 mb-24 max-w-5xl mx-auto">
          <button
            onClick={handleSubmit}
            disabled={!description.trim() && attachedFiles.length === 0}
            className={`px-10 py-5 font-bold rounded-xl transition-all duration-300 transform hover:scale-105 shadow-2xl text-lg tracking-wide
              ${
                (description.trim() || attachedFiles.length > 0)
                  ? 'bg-gradient-to-r from-white via-gray-100 to-gray-200 hover:from-gray-100 hover:to-white text-black border-2 border-gray-300 hover:shadow-white/20 shadow-lg'
                  : 'bg-gray-700 text-gray-300 border-2 border-gray-500 cursor-not-allowed opacity-80 shadow-lg'
              }
              ${uploadStatus === 'uploading' ? 'opacity-50 cursor-not-allowed animate-pulse' : ''}`}
          >
            {uploadStatus === 'uploading' ? (
              <div className="flex items-center space-x-3">
                <div className="w-5 h-5 border-2 border-gray-500 border-t-black rounded-full animate-spin"></div>
                <span className="text-lg">Processing...</span>
              </div>
            ) : (
              <span className="font-bold">Submit & Start Assessment</span>
            )}
          </button>
        </div>
      </div>

      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        
        @keyframes float-slow {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-5px) rotate(1deg); }
        }

        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
        
        .animate-float-delay-1 {
          animation: float 6s ease-in-out infinite;
          animation-delay: 0.5s;
        }
        
        .animate-float-delay-2 {
          animation: float 6s ease-in-out infinite;
          animation-delay: 1s;
        }
        
        .animate-float-delay-3 {
          animation: float 6s ease-in-out infinite;
          animation-delay: 1.5s;
        }
        
        .animate-float-delay-4 {
          animation: float 6s ease-in-out infinite;
          animation-delay: 2s;
        }
        
        .animate-float-delay-5 {
          animation: float 6s ease-in-out infinite;
          animation-delay: 2.5s;
        }
        
        .animate-float-slow {
          animation: float-slow 8s ease-in-out infinite;
        }
      `}</style>
      <style jsx global>{`
        .custom-scrollbar-hide {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .custom-scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
}