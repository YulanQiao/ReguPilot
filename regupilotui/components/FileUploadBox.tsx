'use client';

import { useState, useCallback } from 'react';

export default function FileUploadBox() {
  const [isDragOver, setIsDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');

  // 获取文件类型对应的API端点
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
        return '/api/upload/general';
    }
  };

  // 上传文件到对应的API端点
  const uploadFile = async (file: File) => {
    setUploadStatus('uploading');
    
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const endpoint = getApiEndpoint(file.name);
      const response = await fetch(endpoint, {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        setUploadStatus('success');
      } else {
        setUploadStatus('error');
      }
    } catch (error) {
      console.error('Upload failed:', error);
      setUploadStatus('error');
    }
  };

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
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      setSelectedFile(file);
      uploadFile(file);
    }
  }, []);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      setSelectedFile(file);
      uploadFile(file);
    }
  }, []);

  return (
    <div
      className={`border-2 border-dashed rounded p-12 text-center transition-all duration-200 ${
        isDragOver 
          ? 'border-white bg-gray-900' 
          : 'border-gray-600 hover:border-gray-400'
      }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {selectedFile ? (
        <div className="space-y-4">
          <div className={`${
            uploadStatus === 'uploading' ? 'text-yellow-400' :
            uploadStatus === 'success' ? 'text-green-400' :
            uploadStatus === 'error' ? 'text-red-400' : 'text-gray-400'
          }`}>
            {uploadStatus === 'uploading' && (
              <svg className="w-12 h-12 mx-auto mb-2 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            )}
            {uploadStatus === 'success' && (
              <svg className="w-12 h-12 mx-auto mb-2 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            )}
            {uploadStatus === 'error' && (
              <svg className="w-12 h-12 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            )}
          </div>
          <div className="bg-gray-800 rounded p-4 border border-gray-600">
            <p className="text-white font-semibold">{selectedFile.name}</p>
            <p className="text-gray-400 text-sm">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
            <p className="text-blue-400 text-sm mt-1">
              API Endpoint: {getApiEndpoint(selectedFile.name)}
            </p>
            <p className={`text-sm mt-1 ${
              uploadStatus === 'uploading' ? 'text-yellow-400' :
              uploadStatus === 'success' ? 'text-green-400' :
              uploadStatus === 'error' ? 'text-red-400' : 'text-gray-400'
            }`}>
              Status: {uploadStatus === 'uploading' ? 'Uploading...' :
                      uploadStatus === 'success' ? 'Upload successful' :
                      uploadStatus === 'error' ? 'Upload failed' : 'Ready'}
            </p>
          </div>
          <button 
            onClick={() => {
              setSelectedFile(null);
              setUploadStatus('idle');
            }}
            className="text-gray-400 hover:text-white underline text-sm transition-colors duration-200"
          >
            Remove file
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="text-gray-400">
            <svg className="w-12 h-12 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          </div>
          <div>
            <p className="text-white text-lg font-medium mb-2">
              Drag and drop your file here
            </p>
            <p className="text-gray-400 mb-4">or</p>
            <label className="cursor-pointer">
              <input
                type="file"
                accept=".pdf,.docx,.md,.zip"
                onChange={handleFileSelect}
                className="hidden"
              />
              <span className="px-6 py-3 bg-white hover:bg-gray-200 text-black rounded font-semibold transition-all duration-200">
                Browse Files
              </span>
            </label>
          </div>
        </div>
      )}
    </div>
  );
} 