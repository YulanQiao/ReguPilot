# ReguPilot - AI Compliance Analysis Platform

**Your AI Copilot for Global Compliance**

ReguPilot is a modern AI compliance analysis platform that automatically analyzes uploaded project files (PDF, DOCX, Markdown, or ZIP files containing code/README) and returns structured risk assessments and regulatory recommendations.

## 🚀 Features

- **Multi-format File Support**: Supports PDF, DOCX, Markdown, and ZIP file formats
- **Intelligent Risk Analysis**: Risk assessment based on GDPR, EU AI Act, HIPAA, and other regulations
- **Real-time Compliance Recommendations**: Provides instant compliance advice and improvement measures
- **Modern UI**: Dark-themed modern user interface with responsive design
- **Multi-Agent Pipeline**: Four specialized AI agents working in sequence for comprehensive analysis

- Can try it on http://3.134.113.178( This link may not work due to the limitation of Free Tier, in this case, try https://main.d3nq32obaeyqaw.amplifyapp.com/)

## 🏗️ Architecture

### Frontend (regupilotUI)
- **Next.js 15** - React full-stack framework with App Router
- **TypeScript** - Type-safe JavaScript development
- **Tailwind CSS v4** - Utility-first CSS framework
- **React Hooks** - Modern React state management
- **Chart.js** - Data visualization for risk scores

### Backend (Backend_version1)
- **Flask** - Python web framework
- **AWS Bedrock** - LLM integration for AI analysis
- **Multi-Agent System** - Four specialized agents:
  - **Agent 1**: File Intake & Processing
  - **Agent 2**: Prompt Guard & Content Analysis
  - **Agent 3**: Policy Matching & Regulation Mapping
  - **Agent 4**: Risk Assessment & Final Report
- **PyMuPDF** - PDF text extraction
- **boto3** - AWS SDK for Python

## 📁 Project Structure

```
AWS_Hackathon/
├── regupilotUI/                    # Frontend application
│   ├── app/
│   │   ├── page.tsx               # Main page
│   │   ├── result/
│   │   │   └── page.tsx           # Results page
│   │   ├── layout.tsx             # Layout component
│   │   └── globals.css            # Global styles
│   ├── components/
│   │   ├── ChatInputBox.tsx       # File upload component
│   │   ├── RiskSummaryPanel.tsx   # Risk summary panel
│   │   ├── RiskScoreCard.tsx      # Risk score visualization
│   │   └── Header.tsx             # Navigation header
│   ├── lib/
│   │   └── agents.ts              # Multi-agent system integration
│   └── public/                    # Static assets
├── Backend_version1/              # Backend API server
│   ├── local_api_server.py        # Flask API server
│   ├── file_intake.py             # Agent 1: File processing
│   ├── prompt_guard.py            # Agent 2: Content analysis
│   ├── policy_match.py            # Agent 3: Policy matching
│   ├── risk_suggestion.py         # Agent 4: Risk assessment
│   └── local_pipeline_runner.py   # Local testing pipeline
└── local_test_files_pipeline/     # Test files for pipeline
```

## 🛠️ Technology Stack

### Frontend Dependencies
```json
{
  "next": "15.3.5",
  "react": "^19.0.0",
  "react-dom": "^19.0.0",
  "chart.js": "^4.5.0",
  "react-chartjs-2": "^5.3.0",
  "tailwindcss": "^4",
  "typescript": "^5"
}
```

### Backend Dependencies
```python
flask==2.3.3
flask-cors==4.0.0
boto3==1.34.0
PyMuPDF==1.23.8
werkzeug==2.3.7
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- Python 3.8+
- AWS Account with Bedrock access
- Knowledge Base ID configured in AWS Bedrock

### Frontend Setup

1. **Navigate to frontend directory**
```bash
cd regupilotUI
```

2. **Install dependencies**
```bash
npm install
```

3. **Start development server**
```bash
npm run dev
```

4. **Access the application**
Open [http://localhost:3000](http://localhost:3000) in your browser

### Backend Setup

1. **Navigate to backend directory**
```bash
cd Backend_version1
```

2. **Install Python dependencies**
```bash
pip install flask flask-cors boto3 PyMuPDF werkzeug
```

3. **Configure AWS credentials**
```bash
export AWS_ACCESS_KEY_ID=your_access_key
export AWS_SECRET_ACCESS_KEY=your_secret_key
export AWS_REGION=us-east-2
export KNOWLEDGE_BASE_ID=your_knowledge_base_id
```

4. **Start the API server**
```bash
python local_api_server.py
```

The backend will be available at [http://localhost:5001](http://localhost:5001)

## 🧪 Testing Instructions

### Frontend Testing

1. **Unit Tests**
```bash
cd regupilotUI
npm run test
```

2. **Linting**
```bash
npm run lint
```

3. **Build Test**
```bash
npm run build
```

### Backend Testing

1. **Local Pipeline Test**
```bash
cd Backend_version1
python local_pipeline_runner.py
```

2. **Individual Agent Testing**
```bash
# Test Agent 1 (File Intake)
python file_intake.py

# Test Agent 2 (Prompt Guard)
python prompt_guard.py

# Test Agent 3 (Policy Match)
python policy_match.py

# Test Agent 4 (Risk Suggestion)
python risk_suggestion.py
```

3. **API Endpoint Testing**
```bash
# Test the /analyze endpoint
curl -X POST http://localhost:5001/analyze \
  -F "promptText=Test project description" \
  -F "file=@test_file.pdf"
```

### Integration Testing

1. **Start both frontend and backend**
```bash
# Terminal 1 - Backend
cd Backend_version1
python local_api_server.py

# Terminal 2 - Frontend
cd regupilotUI
npm run dev
```

2. **Test file upload and analysis**
- Upload a PDF, DOCX, MD, or ZIP file
- Enter a project description
- Click "Submit & Start Assessment"
- Verify the analysis results

## 📊 Risk Assessment Types

- **Data Risk**: Personal information processing risks
- **Content Risk**: User-generated content risks
- **Privacy Risk**: Data collection practice risks
- **Regulatory Risk**: Compliance framework risks
- **Security Risk**: Data protection and security risks

## 🔒 Compliance Frameworks

- **GDPR** - General Data Protection Regulation (EU)
- **EU AI Act** - European Union Artificial Intelligence Act
- **HIPAA** - Health Insurance Portability and Accountability Act (US)
- **CCPA** - California Consumer Privacy Act
- **Other International Regulations**

## 🌐 API Endpoints

### Backend API (`http://localhost:5001`)

- `POST /analyze` - Main analysis endpoint
  - Accepts: `promptText` (string), `file` (multipart)
  - Returns: Structured risk assessment report

### Frontend API Routes (`http://localhost:3000/api`)

- `POST /api/upload/pdf` - PDF file upload
- `POST /api/upload/docx` - DOCX file upload
- `POST /api/upload/markdown` - Markdown file upload
- `POST /api/upload/zip` - ZIP file upload

## 🔧 Development Commands

### Frontend
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
```

### Backend
```bash
python local_api_server.py     # Start Flask server
python local_pipeline_runner.py # Run local pipeline test
```

## 🎨 Design Features

- **Dark Theme**: Professional dark interface design
- **Gradient Backgrounds**: Blue to purple gradient effects
- **Responsive Layout**: Adapts to various screen sizes
- **Interactive Components**: Drag-and-drop file upload and dynamic score display
- **Real-time Feedback**: Live status updates during analysis

## 🔧 Configuration

### Environment Variables

**Backend (.env)**
```bash
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_REGION=us-east-2
KNOWLEDGE_BASE_ID=your_knowledge_base_id
```

**Frontend (.env.local)**
```bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:5001
```

## 🚀 Deployment

### Frontend Deployment (Vercel)
```bash
npm run build
vercel --prod
```

### Backend Deployment (AWS Lambda)
```bash
# Package the Lambda functions
zip -r backend.zip Backend_version1/

# Deploy to AWS Lambda
aws lambda update-function-code \
  --function-name regupilot-backend \
  --zip-file fileb://backend.zip
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Troubleshooting

### Common Issues

1. **CORS Errors**: Ensure the backend CORS is properly configured
2. **AWS Credentials**: Verify AWS credentials are set correctly
3. **File Upload Issues**: Check file size limits (10MB max)
4. **Analysis Failures**: Verify Knowledge Base ID is correct

### Debug Mode

**Frontend**
```bash
NODE_ENV=development npm run dev
```

**Backend**
```bash
FLASK_ENV=development python local_api_server.py
```

## 📞 Support

For issues and questions:
- Create an issue in the repository
- Check the troubleshooting section above
- Review the AWS Bedrock documentation

---

**ReguPilot** - Making AI compliance simple and efficient! 🚀 
