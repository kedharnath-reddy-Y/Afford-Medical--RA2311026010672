# Priority Inbox — Campus Notification System

A premium, high-performance notification dashboard built for the **Afford Medical Campus Hiring Evaluation**. This application features a sophisticated priority ranking engine, real-time updates, and a professional dark-themed UI.

![Dashboard Preview](https://via.placeholder.com/1200x600/0f172a/ffffff?text=Priority+Inbox+Dashboard+Preview)

## 🚀 Key Features

- **Intelligent Priority Ranking**: Automatically sorts notifications using a weighted algorithm (`Placement > Result > Event`).
- **Real-time Polling**: Periodically syncs with the campus server to fetch new updates without page refreshes.
- **Advanced Filtering**: Configurable "Top N" display (5 to 50 items) with instant local re-ranking.
- **Premium UI/UX**: Built with Material UI and Framer Motion for smooth, staggered entry animations and high-fidelity interaction.
- **Robust Error Handling**: Automatic fallback to mock data when the API is unreachable or unauthorized (401).
- **Custom Logging Middleware**: A structured logging system that replaces `console.log` for better traceability and performance monitoring.

---

## 🛠️ Technology Stack

- **Frontend**: React 19 (Vite)
- **Styling**: Material UI (MUI) v6
- **Animations**: Framer Motion
- **Fonts**: Inter (UI) & JetBrains Mono (Data/Scores)
- **API**: Fetch API with Authorization support
- **Tooling**: ESLint, Prettier

---

## 📐 System Architecture

```mermaid
graph TD
    subgraph UI_Layer [Presentation Layer]
        A[App Container] --> B[Header]
        A --> C[StatsBar]
        A --> D[ControlsBar]
        A --> E[NotificationList]
        E --> F[NotificationCard]
    end

    subgraph Logic_Layer [Business Logic]
        G[useNotifications Hook] --> H[Priority Engine]
        G --> I[API Service]
        G --> J[Custom Logger]
    end

    subgraph Data_Layer [External Systems]
        I --> K[Campus API Server]
        I -.-> L[Mock Data Fallback]
    end

    UI_Layer <--> Logic_Layer
```

---

## 🧠 Priority Algorithm

The core of the system is the **Priority Engine**, which calculates a unique score for every notification based on its **importance** and **freshness**.

### 1. Type Weights
| Category | Weight | Priority Level |
| :--- | :---: | :--- |
| **Placement** | 3 | Critical (Career) |
| **Result** | 2 | High (Academic) |
| **Event** | 1 | Normal (Campus) |

### 2. Scoring Formula
The final score is a weighted combination:
```
PriorityScore = (NormalizedTypeWeight × 0.6) + (RecencyScore × 0.4)
```
- **NormalizedTypeWeight**: `Weight / 3` (Scales category to 0-1 range).
- **RecencyScore**: `1 - (ageInMs / 7DaysInMs)`. Fresh notifications get a higher score.
- **60/40 Split**: Ensures that important categories (like Placement) remain visible while still allowing new Events to climb the list.

---

## 📂 File Structure

```text
src/
├── components/
│   ├── Header.jsx          # Branding and Live indicator
│   ├── StatsBar.jsx         # Category-wise distribution stats
│   ├── Controls.jsx         # Top N selector and sync controls
│   └── NotificationCard.jsx # Ranking-aware card with score bars
├── hooks/
│   └── useNotifications.js  # Main state & polling orchestrator
├── services/
│   └── api.js               # API client with Mock fallback logic
├── utils/
│   ├── logger.js            # Mandatory structured logging middleware
│   └── priorityEngine.js    # The mathematical scoring logic
├── theme.js                 # Bespoke MUI Dark Theme tokens
├── App.jsx                  # Main layout and state bridge
└── main.jsx                 # Entry point with ThemeProvider
```

---
## UI
<img width="665" height="637" alt="image" src="https://github.com/user-attachments/assets/8eb59805-9b7c-40af-a2a7-649da4cb91ab" />
---

## 🚦 Getting Started

### 1. Prerequisites
- Node.js (v18+)
- npm or yarn

### 2. Installation
```bash
# Clone the repository
git clone https://github.com/kedharnathreddy-Y/Afford-Medical--RA2311026010672.git

# Navigate to the project
cd Afford-Medical--RA2311026010672

# Install dependencies
npm install
```

### 3. Running Locally
```bash
# Start the development server
npm run dev
```
The application will be available at **`http://localhost:3000`**.

---

## 📝 Logging System

Per project requirements, the application implements a custom **Logger** class.
- **No `console.log`**: All output is routed through the `Logger` utility.
- **Structured Data**: Logs capture level, timestamp, message, and metadata objects.
- **Usage**:
```javascript
import logger from './utils/logger';

logger.info('API: Fetch started', { url, page });
logger.error('API: Unauthorized', { status: 401 });
```

---

## 📄 License

Developed as part of the **Afford Medical Campus Hiring Evaluation**. All rights reserved.
Roll Number: **RA2311026010672**
