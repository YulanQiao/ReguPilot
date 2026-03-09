'use client';

import { useState, useCallback, useRef } from 'react';

interface ChatInputBoxProps {
  onSubmit: () => void;
  description: string;
  setDescription: (value: string) => void;
  attachedFiles: File[];
  setAttachedFiles: (files: File[]) => void;
  uploadStatus: 'idle' | 'uploading' | 'success' | 'error';
  setUploadStatus: (status: 'idle' | 'uploading' | 'success' | 'error') => void;
}

export default function ChatInputBox({ 
  onSubmit, 
  description, 
  setDescription, 
  attachedFiles, 
  setAttachedFiles,
  uploadStatus,
  setUploadStatus 
}: ChatInputBoxProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      setAttachedFiles([...attachedFiles, ...files]);
    }
  }, [attachedFiles, setAttachedFiles]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const fileArray = Array.from(files);
      setAttachedFiles([...attachedFiles, ...fileArray]);
    }
  }, [attachedFiles, setAttachedFiles]);

  const removeFile = (index: number) => {
    setAttachedFiles(attachedFiles.filter((_, i) => i !== index));
  };

  return (
    <div className="max-w-4xl mx-auto shadow-[0_0_32px_8px_rgba(255,255,255,0.18)]">
      <div 
        className={`border-2 rounded-2xl p-8 transition-all duration-500 bg-black/40 backdrop-blur-xl ${
          isDragOver 
            ? 'border-white shadow-white/30 transform scale-105' 
            : 'border-gray-600/80 hover:border-gray-500 shadow-white/10'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {/* Text input area */}
        <div className="mb-6">
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Provide a brief description of your AI product (e.g., use case, target audience, core technologies, and deployment region)..."
            className="w-full h-36 p-6 bg-transparent border-none text-white placeholder-gray-400 focus:outline-none resize-none text-lg leading-relaxed font-light"
            rows={5}
          />
        </div>

        {/* Attached file list */}
        {attachedFiles.length > 0 && (
          <div className="mb-6 space-y-3">
            {attachedFiles.map((file, index) => (
              <div key={index} className="flex items-center justify-between bg-gradient-to-r from-gray-800/70 to-gray-900/70 rounded-xl p-4 border border-gray-600 backdrop-blur-sm hover:border-gray-500 transition-all duration-300 transform hover:scale-102">
                <div className="flex items-center space-x-4">
                  <div>
                    <p className="text-white font-medium bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">{file.name}</p>
                    <p className="text-gray-400 text-sm">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                </div>
                <button
                  onClick={() => removeFile(index)}
                  className="text-gray-400 hover:text-red-400 transition-all duration-300 transform hover:scale-110 hover:rotate-90 p-2 rounded-full hover:bg-red-900/20"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Bottom action area */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-6">
            {/* File upload button */}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center space-x-3 text-gray-400 hover:text-white transition-all duration-300 transform hover:scale-105 hover:shadow-lg p-3 rounded-xl hover:bg-gray-800/50 backdrop-blur-sm"
            >
              <span className="font-medium bg-gradient-to-r from-gray-400 to-gray-300 bg-clip-text text-transparent hover:from-white hover:to-gray-200">Attach File</span>
            </button>
            
            {/* Supported file formats tip */}
            <span className="text-gray-500 text-sm font-light bg-gradient-to-r from-gray-500 to-gray-600 bg-clip-text text-transparent">
              PDF, DOCX, MD, ZIP
            </span>
          </div>
        </div>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,.md,.zip"
          multiple
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      {/* Status message */}
      {uploadStatus === 'error' && (
        <div className="mt-6 p-4 bg-gradient-to-r from-red-900/40 to-red-800/40 border border-red-500/50 rounded-xl backdrop-blur-sm shadow-lg">
          <p className="text-red-400 text-sm font-medium bg-gradient-to-r from-red-400 to-red-300 bg-clip-text text-transparent">
            Upload failed, please try again
          </p>
        </div>
      )}
    </div>
  );
} 