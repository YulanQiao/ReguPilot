# ReguPilot

**Your AI Copilot for Global Compliance**

ReguPilot is a modern AI compliance assistant designed to analyze uploaded project files (PDF, DOCX, Markdown, or ZIP files containing code/README) and return structured risk assessments and regulatory recommendations.

## 🚀 Features

- **Multi-format File Support**: Supports PDF, DOCX, Markdown, and ZIP file formats
- **Intelligent Risk Analysis**: Risk assessment based on GDPR, EU AI Act, HIPAA, and other regulations
- **Real-time Compliance Recommendations**: Provides instant compliance advice and improvement measures
- **Modern UI**: Dark-themed modern user interface
- **Responsive Design**: Fully responsive, supports mobile devices

## 🛠️ Technology Stack

- **Next.js 15** - React full-stack framework
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS** - Utility-first CSS framework
- **React Hooks** - Modern React state management

## 📁 Project Structure

```
regupilot/
├── app/
│   ├── page.tsx              # Main page
│   ├── result/
│   │   └── page.tsx          # Results page
│   ├── layout.tsx            # Layout component
│   └── globals.css           # Global styles
├── components/
│   ├── Header.tsx            # Navigation header
│   ├── FileUploadBox.tsx     # File upload component
│   ├── RiskSummaryPanel.tsx  # Risk summary panel
│   └── RiskScoreCard.tsx     # Risk score card
├── lib/
│   └── agents.ts             # Multi-agent system integration
├── utils/
│   └── parser.ts             # File parsing utilities
└── public/                   # Static assets
```

## 🎯 Page Features

### Main Page (/)
- Dark gradient background (blue to purple)
- Product introduction and feature descriptions
- File upload area (supports drag and drop)
- Start assessment button

### Results Page (/result)
- Risk warnings and analysis results
- Missing element identification
- Compliance recommendations and improvement steps
- Regulatory references and roadmap
- Risk score visualization

## 🚀 Quick Start

1. **Clone the project**
```bash
git clone <repository-url>
cd regupilot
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
Open your browser and visit [http://localhost:3000](http://localhost:3000)

## 📝 Usage Instructions

1. **Upload files**: Drag and drop or select files to analyze on the main page
2. **Start analysis**: Click the "Start Assessment" button to begin analysis
3. **View results**: Check detailed risk assessments and recommendations on the results page

## 🔧 Development Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Code linting
npm run lint
```

## 🎨 Design Features

- **Dark Theme**: Professional dark interface design
- **Gradient Backgrounds**: Blue to purple gradient effects
- **Responsive Layout**: Adapts to various screen sizes
- **Interactive Components**: Drag-and-drop file upload and dynamic score display

## 📊 Risk Assessment Types

- **Data Risk**: Personal information processing risks
- **Content Risk**: User-generated content risks
- **Privacy Risk**: Data collection practice risks
- **User Trust**: Transparency issue risks
- **Regulatory Pressure**: Compliance framework risks

## 🔒 Compliance Frameworks

- **GDPR** - General Data Protection Regulation (EU)
- **EU AI Act** - European Union Artificial Intelligence Act
- **HIPAA** - Health Insurance Portability and Accountability Act (US)
- **Other International Regulations**

## 📄 License

This project is licensed under the MIT License.

## 🤝 Contributing

Welcome to submit Pull Requests and Issues to improve the project.

---

**ReguPilot** - Making AI compliance simple and efficient!
