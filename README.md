# 🚦 TrafficX AI

### Intelligent Traffic Monitoring & Violation Management System

![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react)
![Node.js](https://img.shields.io/badge/Node.js-Backend-339933?logo=nodedotjs)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb)
![TensorFlow.js](https://img.shields.io/badge/TensorFlow.js-Computer%20Vision-FF6F00?logo=tensorflow)
![Socket.IO](https://img.shields.io/badge/Socket.IO-Real%20Time-010101?logo=socketdotio)
![Vercel](https://img.shields.io/badge/Frontend-Vercel-black?logo=vercel)
![Render](https://img.shields.io/badge/Backend-Render-46E3B7?logo=render)

> From Video to Verified Violation.

TrafficX AI is an intelligent traffic monitoring and violation management platform designed to transform camera footage into structured, evidence-backed traffic violation records.

The platform combines computer vision, real-time communication, automated rule interpretation, evidence management and analytical dashboards within a unified MERN stack application.

## 🌐 Live Deployment

| Service           | Link                                                               |
| ----------------- | ------------------------------------------------------------------ |
| Live Application  | [Launch TrafficX AI](https://traffic-x-ai.vercel.app/)             |
| Backend           | [Render Server](https://trafficx-ai.onrender.com)                  |
| API Documentation | [Swagger Documentation](https://trafficx-ai.onrender.com/api-docs) |

## 📖 Project Overview

Traditional traffic monitoring systems often depend on manual observation, fragmented camera feeds and time-consuming verification processes.

TrafficX AI explores how artificial intelligence and full-stack web technologies can improve this workflow by detecting vehicles, interpreting traffic behaviour, capturing evidence and assisting officers in reviewing potential violations.

The system follows a human-in-the-loop approach, ensuring that automated detections are reviewed before being treated as verified violations.

## 🎯 Project Objectives

- Centralise traffic monitoring within a unified dashboard.
- Reduce manual effort involved in identifying potential violations.
- Support real-time monitoring and event notifications.
- Maintain structured and traceable digital evidence.
- Provide officer-controlled violation verification.
- Generate meaningful traffic analytics.
- Explore AI-assisted solutions for smart-city infrastructure.

## ✨ Key Features

### 1. Intelligent Traffic Monitoring

- Multi-camera monitoring dashboard.
- Browser-based vehicle detection using TensorFlow.js.
- Vehicle tracking across video frames.
- Camera status and congestion monitoring.
- Support for different video sources.

### 2. Traffic Violation Management

The rule-based interpretation pipeline is designed to identify potential violations such as:

- Red-light violations.
- Wrong-side driving.
- Riding without a helmet.
- Triple riding.
- Other configured traffic rule violations.

Detection capabilities depend on the available model, video quality and rule configuration.

### 3. Real-Time Communication

Socket.IO enables real-time communication between the frontend and backend.

- Live violation notifications.
- Dynamic dashboard updates.
- Event-driven monitoring.
- Reduced dependency on manual page refreshes.

### 4. Digital Evidence Management

Potential violations can be associated with visual evidence for subsequent review.

- Annotated evidence frames.
- Short video evidence clips.
- Violation timestamps.
- Camera references.
- Structured evidence records.

### 5. Evidence Integrity Verification

TrafficX AI incorporates SHA-256-based hash chaining to help identify changes to stored evidence records.

The mechanism provides tamper-evident verification rather than claiming that evidence is impossible to modify.

### 6. Officer Verification Workflow

- Review detected violations.
- Inspect associated evidence.
- Verify or reject potential violations.
- Maintain audit records.
- Generate challan drafts for verified cases.

### 7. Traffic Analytics

- Violation trends.
- Traffic violation categorisation.
- Congestion insights.
- Risk-based prioritisation.
- Patrol forecasting.
- Reporting and geographical visualisation.

### 8. Authentication and Access Management

- JWT-based authentication.
- Role-based application workflows.
- Protected administrative operations.
- Controlled access to violation management features.

## 🛠️ Technology Stack

| Layer                    | Technologies                 |
| ------------------------ | ---------------------------- |
| Frontend                 | React.js, Vite, Tailwind CSS |
| Backend                  | Node.js, Express.js          |
| Database                 | MongoDB Atlas                |
| Computer Vision          | TensorFlow.js                |
| Number Plate Recognition | OCR                          |
| Real-Time Communication  | Socket.IO                    |
| Authentication           | JWT                          |
| Evidence Integrity       | SHA-256                      |
| API Documentation        | Swagger                      |
| Deployment               | Vercel, Render               |
| Version Control          | Git, GitHub                  |

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[Camera and Video Sources] --> B[Browser-Based Vehicle Detection]
    B --> C[Vehicle Tracking]
    C --> D[Traffic Rule Interpretation]
    D --> E[Potential Violation]
    E --> F[Evidence Capture]
    F --> G[Express Backend]
    G --> H[MongoDB Atlas]
    G --> I[Socket.IO Notifications]
    I --> J[Monitoring Dashboard]
    H --> K[Officer Verification]
    K --> L[Verified Violation Records]
    L --> M[Analytics and Challan Drafts]
```

## 🔄 Application Workflow

1. A camera or supported video source provides traffic footage.
2. The computer vision model identifies and tracks vehicles.
3. Configured traffic rules evaluate vehicle behaviour.
4. Potential violations are recorded with associated evidence.
5. The backend stores and processes violation information.
6. Real-time notifications update the monitoring dashboard.
7. An authorised officer reviews the evidence.
8. Verified records contribute to analytics and challan drafts.

## 📡 API Overview

| Endpoint                 | Purpose                          |
| ------------------------ | -------------------------------- |
| `/api/cameras`           | Camera management and monitoring |
| `/api/violations`        | Violation records                |
| `/api/violations/review` | Violation review workflow        |
| `/api/summary`           | Dashboard statistics             |
| `/api/trends`            | Traffic analytics                |
| `/api-docs`              | Interactive API documentation    |

Refer to Swagger for supported HTTP methods, authentication requirements and request schemas.

## ⚙️ Local Installation

### Prerequisites

- Node.js and npm
- Git
- MongoDB Atlas account or local MongoDB instance
- Modern web browser

### Clone the repository

```bash
git clone https://github.com/Simran-210803/TrafficX-AI.git
cd TrafficX-AI
```

Install the frontend and backend dependencies in their respective directories:

```bash
npm install
```

### Environment Configuration

Configure the backend `.env` file:

```env
MONGO_URI=your_mongodb_connection_string
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
JWT_SECRET=your_secure_secret
SIMULATE=false
DEMO_MODE=false
TIMEZONE=Asia/Kolkata
```

Configure the frontend environment:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend using:

```bash
npm run dev
```

Start the backend using the appropriate script defined in its `package.json`.

## ☁️ Cloud Deployment

TrafficX AI uses a cloud-hosted architecture:

- **Vercel:** React frontend.
- **Render:** Express backend and Socket.IO services.
- **MongoDB Atlas:** Cloud database.

The deployed application can be accessed through its live frontend URL without running local development commands.

## 📸 Application Screenshots

Add screenshots of:

- Login page
- Monitoring dashboard
- Camera monitoring interface
- Violation management
- Evidence verification
- Analytics dashboard

## 🔒 Security Considerations

- Authentication-protected operations.
- Environment-based credential management.
- Controlled administrative workflows.
- Evidence integrity verification.
- Human review of automated detections.

Production deployments should additionally implement stronger access controls, secure evidence storage, monitoring and comprehensive security testing.

## ⚠️ Current Limitations

- Computer vision processing currently depends on the browser-based detection workflow.
- General-purpose detection models may not reliably identify specialised traffic violations.
- Helmet detection requires a suitable trained model.
- OCR accuracy depends on number plate visibility and video resolution.
- Detection accuracy on real-world traffic footage has not been formally benchmarked.
- The system is an academic prototype, not an authorised traffic enforcement system.

## 🔮 Future Enhancements

- Custom-trained traffic violation detection models.
- Server-side video processing.
- Improved automatic number plate recognition.
- Scalable camera infrastructure.
- Digitally signed evidence packages.
- Advanced traffic forecasting.
- Integration with authorised traffic management infrastructure.
- Comprehensive real-world performance evaluation.

## 👩‍💻 Development

Developed as a collaborative B.Tech Information Technology major project exploring the practical integration of artificial intelligence, computer vision and full-stack development.

## 📬 Feedback

Suggestions, technical feedback and improvement ideas are welcome through GitHub Issues.

---

**TrafficX AI — From Video to Verified Violation.**
