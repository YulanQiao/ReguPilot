// Multi-agent system integration for compliance analysis

export interface RiskAssessment {
  overallScore: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  risks: Risk[];
  recommendations: Recommendation[];
  legalReferences: LegalReference[];
  complianceRoadmap: ComplianceStep[];
}

export interface Risk {
  type: 'data' | 'content' | 'privacy' | 'user_trust' | 'regulatory';
  score: number;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export interface Recommendation {
  category: 'immediate' | 'short_term' | 'long_term';
  title: string;
  description: string;
  priority: number;
}

export interface LegalReference {
  regulation: string;
  article: string;
  description: string;
  url?: string;
}

export interface ComplianceStep {
  step: number;
  title: string;
  description: string;
  estimatedTime: string;
  priority: 'high' | 'medium' | 'low';
}

export class ComplianceAgent {
  private baseUrl: string;
  private apiKey: string;

  constructor(baseUrl: string = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5001', apiKey: string = '') {
    this.baseUrl = baseUrl;
    this.apiKey = apiKey;
  }

  // Enhanced version: support cloud deployment with better error handling
  async analyzeProject(description: string, file?: File): Promise<any> {
    try {
      const formData = new FormData();
      formData.append('promptText', description);
      if (file) {
        formData.append('file', file);
      }

      // Add timeout for cloud deployment
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 300000); // 5 minutes timeout

      const response = await fetch(`${this.baseUrl}/analyze`, {
        method: 'POST',
        body: formData,
        signal: controller.signal,
        headers: {
          // Add API key if needed for cloud deployment
          ...(this.apiKey && { 'Authorization': `Bearer ${this.apiKey}` })
        }
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error?.message || `HTTP ${response.status}: ${response.statusText}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error analyzing project:', error);
      
      // Enhanced error handling for cloud deployment
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          throw new Error('Request timeout. Please try again.');
        }
        throw error;
      }
      
      throw new Error('Network error. Please check your connection and try again.');
    }
  }

  // Health check method for cloud deployment
  async healthCheck(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/health`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        return data.status === 'healthy';
      }
      return false;
    } catch (error) {
      console.error('Health check failed:', error);
      return false;
    }
  }
}

export const complianceAgent = new ComplianceAgent(); 