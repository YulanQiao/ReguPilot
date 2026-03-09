// File parsing utilities for different formats

export interface ParsedFile {
  name: string;
  type: string;
  content: string;
  size: number;
}

export async function parseFile(file: File): Promise<ParsedFile> {
  const extension = file.name.split('.').pop()?.toLowerCase();
  
  switch (extension) {
    case 'pdf':
      return parsePDF(file);
    case 'docx':
      return parseDOCX(file);
    case 'md':
      return parseMarkdown(file);
    case 'zip':
      return parseZIP(file);
    default:
      throw new Error(`Unsupported file type: ${extension}`);
  }
}

async function parsePDF(file: File): Promise<ParsedFile> {
  // PDF parsing logic would go here
  // For now, return a placeholder
  return {
    name: file.name,
    type: 'pdf',
    content: 'PDF content would be extracted here',
    size: file.size
  };
}

async function parseDOCX(file: File): Promise<ParsedFile> {
  // DOCX parsing logic would go here
  // For now, return a placeholder
  return {
    name: file.name,
    type: 'docx',
    content: 'DOCX content would be extracted here',
    size: file.size
  };
}

async function parseMarkdown(file: File): Promise<ParsedFile> {
  const content = await file.text();
  return {
    name: file.name,
    type: 'markdown',
    content,
    size: file.size
  };
}

async function parseZIP(file: File): Promise<ParsedFile> {
  // ZIP parsing logic would go here
  // For now, return a placeholder
  return {
    name: file.name,
    type: 'zip',
    content: 'ZIP contents would be extracted here',
    size: file.size
  };
}

export function validateFileType(file: File): boolean {
  const allowedTypes = ['pdf', 'docx', 'md', 'zip'];
  const extension = file.name.split('.').pop()?.toLowerCase();
  return allowedTypes.includes(extension || '');
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
} 