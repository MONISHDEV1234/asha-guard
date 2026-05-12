# 🛡️ AshaGuard: AI-Driven Offline-First Triage & Survival Engine

**AshaGuard** is a rugged, predictive disaster-response platform engineered to protect frontline health workers (ASHAs) during extreme flooding. It solves the "Triple Infrastructure Failure" of disaster zones—total network blackout, inaccessible analog medical records, and zero worker visibility.

By combining offline-first edge computing with time-series machine learning, AshaGuard transforms disaster response from reactive scrambling to predictive, mathematically optimized triage.

---

## ⚠️ The Problem: The Triple Infrastructure Failure

During extreme monsoons or floods, the standard medical infrastructure collapses:

1. **🌐 Network Blackout:** Cellular towers go down, rendering standard navigation and sync apps useless
2. **📋 Analog Bottlenecks:** Paper health registries are ruined or inaccessible  
3. **👷 Worker Vulnerability:** Command Centers lose track of ASHA workers navigating hazardous, flooded zones

---

## 💡 The Solution: The 5-Pipeline Architecture

AshaGuard is built on a highly modular, multi-layered architecture designed specifically for the realities of the "Dead Zone."

### 🔄 Pipeline 1: Ingestion Engine (n8n Automation)
**What it does:** Visually automated workflows that trigger every hour to pull environmental data.

**How it works:** Fetches real-time rainfall, humidity, and elevation data from OpenWeather and Topography APIs, pushing it cleanly into our Supabase data warehouse.

### 🧠 Pipeline 2: The Predictive Brain (Flask + Meta Prophet)
**What it does:** Forecasts flood hazards 48 hours in advance and calculates the safest routes.

**How it works:** Our Python backend feeds historical rainfall into Meta's **Prophet** time-series model. It compares predicted water volume against village elevation data to assign a **Risk Score** to every road. An **A* Pathfinding Algorithm** then generates a heuristic route that actively avoids rising floodwaters.

### 🌉 Pipeline 3: The Data Bridge (Supabase + Firebase Hybrid)
- **🗄️ Supabase (PostgreSQL):** Acts as the Command Center's global brain, storing complex, relational medical registries (mothers, infants, historical health data)
- **🔥 Firebase (Firestore):** Acts as the "Edge Muscle." It handles the **Opportunistic Micro-Sync**, automatically pushing offline-queued data (like SOS pings) to the cloud the millisecond a 2G signal is detected

### 📱 Pipeline 4: The Rugged Edge (React PWA + Vector Maps)
**🗺️ Perfect-Sink Mapping:** We abandoned standard maps for **react-leaflet** and **Mapbox Vector Tiles**.

**💾 Offline Caching:** Before entering the field, the Service Worker downloads the exact geographic sector into the browser's `CacheStorage`. The map remains razor-sharp with full street detail, even at 0 bars of signal.

**🎨 Topographic Risk Overlay:** Roads are dynamically colored Red (Hazard) or Green (Safe) based on the Flask prediction model.

### 🛡️ Pipeline 5: The Shield: Worker Safety & Survival Protocols
**🚨 Solo Safety Mesh:** Uses high-precision satellite GPS (`enableHighAccuracy: true`) to track workers offline. If a worker triggers the **SOS Beacon**, the app bypasses all other functions to queue and fire a distress ping via the Firebase opportunistic sync.

**🔋 Battery-Aware Triage:** If the device battery drops below 20%, the app kills animations, switches to OLED black, and reduces background processes to ensure the worker reaches the highest-risk patient before the phone dies.

**🎒 Inventory-Aware Routing:** The ASHA worker inputs their physical medical kit inventory (e.g., 5 ORS packets left). The algorithm dynamically re-routes them *only* to patients matching their exact remaining supplies.

**🗣️ Voice-First Vernacular UI:** Uses offline Text-to-Speech (TTS) to provide hands-free, local-language navigation so workers can keep their phones dry in their pockets.

---

## 🛠️ Tech Stack

| Component | Technology | Purpose |
|-----------|------------|---------|
| **Frontend (The Edge)** | React.js (Progressive Web App) | Cross-platform mobile interface |
| | IndexedDB & Service Workers | Offline caching and data persistence |
| | react-leaflet + Mapbox Vector Tiles | High-detail offline navigation |
| | Firebase Web SDK | Real-time edge synchronization |
| **Backend (The Core)** | Python / Flask | AI and routing engine |
| | Meta Prophet | Time-series flood forecasting |
| | Supabase / PostgreSQL | Medical data warehouse |
| | n8n | API ingestion and workflow automation |

---

## ✨ Key Features

### 📊 Data Saver
- **Offline patient registry** using IndexedDB for digitized medical records
- **Conflict resolution** for opportunistic sync when connectivity returns
- **Zero-data-loss guarantee** with local-first architecture

### 🗺️ Predictive Risk Mapping
- **48-hour forward-looking** hazard zones with confidence intervals
- **Dynamic risk scoring** based on water depth vs. elevation ratios
- **Real-time route recalculation** as conditions evolve

### 🚨 Solo Safety Mesh
- **SOS Beacon** that queues pings offline and fires them on 2G signal
- **Peer-to-peer mesh** for worker-to-worker location sharing
- **Ground Truth Override** for manual hazard reporting by field workers

### 🗺️ Offline Vector Maps
- **Sharp, street-level detail** without internet connection
- **Topographic overlays** showing elevation and flood risk
- **Cached map tiles** for entire operational districts

### 🔐 Login & Authentication
- **Persistent authentication** via Firebase Auth
- **Offline token refresh** for seamless field operation
- **Role-based access** for ASHA workers vs. command centers

---

## 🚀 Getting Started

### Prerequisites
- Node.js 16+ & npm
- Python 3.9+
- Supabase Account & Firebase Project
- OpenWeather API Key
- Mapbox Access Token

### 1. Backend Setup (Flask AI Engine)

```bash
# Clone and navigate to backend
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set up environment variables
cp .env.example .env
# Edit .env with your API keys

# Initialize and train the ML model
python app/ml/train.py

# Start the Flask server
python run.py
```

The Flask server will start on `http://localhost:5000` with the following endpoints:
- `GET /api/forecast` - 48-hour flood predictions
- `POST /api/route` - Safe route calculation
- `GET /api/health` - System health check

### 2. Frontend Setup (React PWA)

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your Firebase and Mapbox configs

# Start the development server
npm start
```

The React PWA will be available at `http://localhost:3000` with:
- Progressive Web App capabilities
- Service Worker for offline caching
- Responsive design for mobile devices

### 3. n8n Workflow Setup

```bash
# Import the provided workflows
# In n8n UI: Import from n8n/workflows/weather-ingestion.json
# Import from n8n/workflows/topography-ingestion.json

# Set up hourly cron triggers
# Configure API credentials for OpenWeather and Topography APIs
```

---

## 📁 Project Structure

```
AshaGuard/
├── backend/                         # Pipeline 2: THE BRAIN (Python/Flask)
│   ├── app/
│   │   ├── api/                     # REST Endpoints for PWA & n8n
│   │   │   ├── forecast.py          # Flood prediction endpoints
│   │   │   └── routing.py           # Safe route calculation endpoints
│   │   ├── ml/                      
│   │   │   ├── prophet_model.py     # Meta Prophet forecasting logic
│   │   │   └── train.py             # Script to re-train/update models
│   │   ├── routing/                 
│   │   │   └── safe_path.py         # A* Heuristic Routing Algorithm
│   │   └── services/                
│   │       ├── firebase_admin.py    # Pushing Safe Routes to Firestore
│   │       └── supabase_client.py   # Pulling medical data from Postgres
│   ├── models/                      # Serialized .pkl files (Trained models)
│   ├── data/                        # CSVs for Elevation & GeoJSON Village maps
│   ├── requirements.txt             # Flask, Prophet, Pandas, etc.
│   └── run.py                       # Backend Entry Point
│
├── frontend/                        # Pipeline 4 & 5: THE EDGE (React PWA)
│   ├── public/
│   │   ├── sw.js                    # Service Worker (Map Tile & Data Caching)
│   │   └── manifest.json            # PWA Metadata for Mobile Install
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/                # Persistent Login (Firebase Auth)
│   │   │   │   ├── Login.jsx
│   │   │   │   └── AuthGuard.jsx
│   │   │   ├── registry/            # Data Saver (Offline Patient Intake)
│   │   │   │   ├── PatientForm.jsx
│   │   │   │   └── PatientList.jsx
│   │   │   ├── safety/              # SOS Beacon & Solo Safety Mesh UI
│   │   │   │   ├── SOSButton.jsx
│   │   │   │   └── PeerTracker.jsx
│   │   │   └── map/                 # Leaflet Map & GPS Logic
│   │   │       ├── MapView.jsx
│   │   │       └── RiskOverlay.jsx
│   │   ├── services/                
│   │   │   ├── offline_store.ts     # IndexedDB / LocalStorage Logic
│   │   │   └── sync_manager.ts      # Conflict resolution for micro-sync
│   │   ├── hooks/                   # useGPS(), useNetworkStatus()
│   │   │   ├── useGPS.js
│   │   │   └── useNetworkStatus.js
│   │   └── App.js                   # Main Entry & Routing
│   └── package.json
│
├── n8n/                             # Pipeline 1: THE SENSORS (Ingestion)
│   ├── workflows/                   # .json exports for Weather & Topo triggers
│   │   ├── weather-ingestion.json
│   │   └── topography-ingestion.json
│   └── scripts/                     # Custom JS for raw API data cleaning
│
├── docs/                            # Presentation & Architecture
│   ├── diagrams/                    # System flowcharts & PDF schematics
│   └── pitch/                       # Hackathon Slide Deck
│
├── .env.example                     # Template for API Keys (DO NOT COMMIT SECRETS)
├── .gitignore                       # Ignores node_modules, venv, .env
└── README.md                        # Final Unified Project Documentation
```

---

## 🏗️ System Architecture Flow

```mermaid
graph TD
    A[OpenWeather API] --> B[n8n Ingestion]
    C[Topography API] --> B
    B --> D[Supabase PostgreSQL]
    D --> E[Flask ML Engine]
    E --> F[Meta Prophet Forecasting]
    E --> G[A* Route Planning]
    F --> H[Firebase Firestore]
    G --> H
    H --> I[React PWA]
    I --> J[Service Worker Cache]
    I --> K[IndexedDB Storage]
    I --> L[Offline Maps]
```

---

## 🤝 Contributing

We welcome contributions to AshaGuard! Please follow these guidelines:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **ASHA Workers** - The real heroes who inspired this solution
- **Meta Prophet Team** - For the incredible time-series forecasting library
- **OpenWeather** - For providing reliable weather data APIs
- **Mapbox** - For the stunning vector tile technology

---

## 📞 Contact

For questions, support, or partnership opportunities:
- **Email:** contact@ashaguard.org
- **GitHub Issues:** [Create an issue](https://github.com/your-org/ashaguard/issues)

---

*"In the face of nature's fury, technology becomes our shield."* 🛡️
