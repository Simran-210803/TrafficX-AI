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

## Camera sources on the deployed dashboard

Each camera tile has a **Video source & setup** button, even if the source
is missing or the preview is off. Turn the preview on with its power button.

- **Built-in demo clip:** optional `frontend/public/videos/Cam-001.mp4`
  through `Cam-006.mp4`. The original videos were intentionally ignored by Git,
  so they are not present in a fresh clone or the deployed frontend.
- **Choose local video file:** select an MP4 (H.264) or WebM from your computer.
  It plays directly in your browser without uploading the original file or
  requiring a redeployment. A file remains selected while navigating the
  dashboard; after reloading the page, select it again.
- **Webcam / phone camera:** use HTTPS or localhost, allow camera permission,
  and turn the tile off or choose another source to release it.
- **Stream URL:** enter a direct HTTPS HLS `index.m3u8` or playable MP4 URL.
  The source provider must permit cross-origin requests (including HLS
  segments) so the browser can decode frames for AI detection. A video page
  URL (such as a YouTube watch link) is not a direct stream. Camera URLs
  and webcam choices are kept in the current page session, not saved as
  permanent credentials or shared with every user.
- **RTSP/RTMP:** the existing FFmpeg relay is disabled by default to prevent
  a public deployment from connecting to arbitrary private network addresses.
  It is intended only for trusted users on an isolated local installation.
  For that use, install FFmpeg and explicitly set
  `ENABLE_TRUSTED_STREAM_BRIDGE=true` in the backend environment.
  Do not enable it on a public Render service.

The configured preview switch is local to your browser, independent of the
database camera record. The overview shows enabled previews, while each
tile reports actual playback, waiting, unavailable or offline. Change
calibration for each new source before using location-dependent AI rules.
The AI operates on playing, accessible video frames when detection is on;
no trained helmet model is included.

### Optional compressed demo footage

To make footage available automatically to every visitor, use a licensed
or self-recorded short clip, ideally H.264 MP4, with web-compatible encoding:

```powershell
ffmpeg -i "original.mp4" -t 20 -vf "scale=960:-2" -c:v libx264 -crf 28 -preset medium -pix_fmt yuv420p -an -movflags +faststart "frontend/public/videos/Cam-001.mp4"
git add -f frontend/public/videos/Cam-001.mp4
```

Repeat for any desired camera (exact case matters on Linux). Check file sizes
before committing. Keep full-sized originals outside the repository. You can
also host video on an authorized CORS-enabled media host and configure its URL.
The supplied ZIP does not include any original footage.

**Deployment:** Keep the existing Vercel frontend and Render backend
environment variables (including your existing MongoDB database name). Push
the changed source files to GitHub and redeploy both services if automatic
deployments are disabled. No database reset or seed command is needed.
Existing captured evidence is still stored by the backend on disk; a Render
service without persistent disk storage can lose these files on restart.
The local file picker does not upload the full video to the backend.

## Portfolio demo and private administration

Open the existing live frontend URL and choose **Explore Live Demo**.
There is no signup, password, or server-issued demo token. The demo uses
synthetic records and a browser-only API adapter, never your Atlas database.
The camera source picker and browser-based detector remain usable; new
detections, evidence, sample reviews, draft challans, CSV reports and local
SHA-256 checks stay in the current tab. The live detector needs compatible
footage and a supported browser. PDF export, issuing challans, user management,
password changes, alerts and FFmpeg relay are reserved for secure login.
Refresh or click Exit demo to discard the sandbox. Map tiles and AI model
downloads still require internet access. The original footage is not included.

**Secure Login** uses the existing MongoDB accounts and genuine backend APIs.
The demo has no backend authentication token; the server does not recognize
the demo role. The known original default password is rejected by the updated
login route. Change any exposed administrator credentials before deployment.

### Update an existing deployment (Windows PowerShell)

1. Extract this ZIP and copy the changed files into the existing Git clone.
   Keep its `.git`, frontend and backend real `.env` files, videos and model
   folders. Do not seed or change the database name.
2. In backend/.env, verify MONGO_URI points to **the same existing TrafficX
   Atlas database as Render**. Check the database name; do not display the
   complete URI. Reset the existing account (example username admin):

   ```powershell
   cd backend
   npm ci
   $secure = Read-Host "New private admin password (12+ characters)" -AsSecureString
   $env:TRAFFICX_RESET_PASSWORD = [System.Net.NetworkCredential]::new("", $secure).Password
   node resetPassword.js admin
   Remove-Item Env:TRAFFICX_RESET_PASSWORD
   Remove-Variable secure
   ```

   Confirm the reset reports the intended username/role. This modifies only the
   named user's password and active flag, not traffic records. The script
   requires Atlas network access and the existing database credentials.
3. Generate two distinct fresh secrets locally:
   `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
   Run twice. Put one in JWT_SECRET and one in INGEST_API_KEY, both in
   backend/.env and Render. Set ADMIN_PASSWORD to the new private password
   for future initial setup; changing that environment variable alone does
   not reset existing accounts. Keep DEMO_MODE=false (that flag is for the
   old database-tampering demonstration, not the public portfolio sandbox).
   Keep ENABLE_TRUSTED_STREAM_BRIDGE=false on the public Render service.
4. Run backend `npm run dev` and frontend `npm ci`, `npm run dev`.
   Test Explore Live Demo, review a sample, exit and then log in with the
   private password. Test `npm test` and `npm run build` in frontend.
5. From the existing Git repository root: `git status`, `git add -A`,
   `git diff --cached --stat`, confirm no private env files are staged,
   `git commit -m "Add isolated portfolio demo and secure login"`,
   `git push origin main`.
6. Render: update the secret environment values listed above, preserve MONGO_URI
   and CLIENT_ORIGIN, deploy the new commit. Confirm /api/health and secure login.
7. Vercel: preserve VITE_API_URL (the existing Render backend URL), frontend
   root directory and Vite preset. The existing Git integration should deploy
   the main commit automatically; manually redeploy if necessary.
8. Review existing admin/officer accounts and audit logs for unexpected activity.
   If exposed credentials were used before this fix, revoke unknown accounts
   and review records. Rotating JWT_SECRET invalidates old tokens on new server
   connections; restart the Render service to disconnect old sockets.

No resume, portfolio, GitHub or Vercel URL changes are necessary.
