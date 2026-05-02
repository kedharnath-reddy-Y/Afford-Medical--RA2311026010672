# Stage 1

# Notification System Design

## Overview

This document explains the design and approach used to build the **Priority Inbox** for the Campus Notification System. The system fetches notifications from a REST API and displays the top N most important unread notifications based on a weighted priority algorithm.

---

## Architecture

```
┌─────────────────────────────────────────────┐
│          Frontend (React + Material UI)     │
│                                             │
│  ┌──────────┐  ┌────────────┐  ┌─────────┐ │
│  │  Header   │  │  StatsBar  │  │Controls │ │
│  └──────────┘  └────────────┘  └─────────┘ │
│                                             │
│  ┌──────────────────────────────────────┐   │
│  │       NotificationCard List          │   │
│  │  (Top N Priority Notifications)      │   │
│  └──────────────────────────────────────┘   │
│                                             │
│  ┌─────────────────┐  ┌────────────────┐    │
│  │  Priority Engine │  │  API Service   │    │
│  │  (Scoring Algo)  │  │  (HTTP Fetch)  │    │
│  └─────────────────┘  └────────────────┘    │
│                                             │
│  ┌──────────────────────────────────────┐   │
│  │       Logging Middleware             │   │
│  │  (Structured, Timestamped Logs)      │   │
│  └──────────────────────────────────────┘   │
└─────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────┐
│  Notification API (GET)                     │
│  http://20.207.122.201/evaluation-service/  │
│  notifications                              │
│  Query: limit, page, notification_type      │
└─────────────────────────────────────────────┘
```

---

## Priority Algorithm

### Type Weights

Notifications are classified into three types with descending priority:

| Type       | Weight | Description                    |
|------------|--------|--------------------------------|
| Placement  | 3      | Highest priority (job-related) |
| Result     | 2      | Medium priority (exam results) |
| Event      | 1      | Lowest priority (campus events)|

### Scoring Formula

```
PriorityScore = (NormalizedTypeWeight × 0.6) + (RecencyScore × 0.4)
```

Where:
- **NormalizedTypeWeight** = `TypeWeight / 3` (scales to 0–1)
- **RecencyScore** = `1 - (ageMs / maxAgeMs)` where `maxAgeMs = 7 days`
  - Notifications newer than 7 days get a score between 0 and 1
  - Score of 1.0 = just created, Score of 0.0 = 7+ days old

### Why This Approach?

1. **Weighted combination** ensures Placement notifications always rank higher than Events of the same age.
2. **Recency factor (40%)** prevents stale high-priority notifications from permanently occupying the top spots.
3. **60/40 split** prioritizes importance while keeping the feed fresh.

---

## Robust Error Handling & Mock Data

To ensure a "production-ready" experience even when the API is unreachable (e.g., due to missing authorization or network issues):

1. **Graceful Fallback**: If the API returns a 401 (Unauthorized) or a network error, the system automatically falls back to a high-quality set of **Mock Notifications**.
2. **User Notification**: The app logs the failure but ensures the UI remains functional for demonstration purposes.
3. **Authorization Support**: The API service includes an `AUTH_TOKEN` constant (set in `src/services/api.js`) that can be easily updated to include the required Authorization header.

---

## Logging Middleware

A custom `Logger` class replaces all `console.log` usage (as required):

- **Levels**: DEBUG, INFO, WARN, ERROR
- **Structured output**: Each log includes timestamp, level, message, data, and source.
- **In-memory storage**: Retains last 1000 logs for activity tracking.
- **Subscriber pattern**: UI components can react to log events.

---

## File Structure

```
src/
├── components/
│   ├── Header.jsx          # App header with branding
│   ├── StatsBar.jsx         # Notification type distribution stats
│   ├── Controls.jsx         # Top N selector and refresh controls
│   └── NotificationCard.jsx # Individual notification ranking card
├── hooks/
│   └── useNotifications.js  # React hook for priority state management
├── services/
│   └── api.js               # API service layer with mock fallback
├── utils/
│   ├── logger.js            # Mandatory logging middleware
│   └── priorityEngine.js    # Priority scoring and sorting logic
├── theme.js                 # Material UI Theme configuration
├── App.jsx                  # Main application container
└── main.jsx                 # React entry point
```

---

## Technology Stack

- **React 19** — Component-based UI framework
- **Material UI (MUI)** — Mandatory styling library for professional components
- **Framer Motion** — Advanced animations for smooth UI transitions
- **Custom Logger** — Structured logging middleware (mandatory replacement for console.log)
- **Fetch API** — HTTP client for API interaction with Authorization header support

---

## Design Decisions

1. **Dark Mode Interface**: Modern, premium aesthetic that reduces eye strain.
2. **Priority Visualization**: Each notification card features a linear progress bar representing its calculated priority score.
3. **Modular Components**: Clean separation of concerns between logic (Priority Engine) and presentation (MUI Components).
4. **Staggered Animations**: Use of Framer Motion to animate list items sequentially for a polished, professional feel.
5. **Responsive Design**: Fluid layout that works seamlessly across desktop and mobile devices.

---

## API Integration

**Endpoint**: `GET http://20.207.122.201/evaluation-service/notifications`

**Query Parameters**:
| Parameter          | Type   | Description                       |
|--------------------|--------|-----------------------------------|
| `limit`            | number | Items per page                    |
| `page`             | number | Page number                       |
| `notification_type`| string | Filter: "Event", "Result", "Placement" |

**Response Format** (per notification):
```json
{
  "ID": "uuid-string",
  "Type": "Placement" | "Result" | "Event",
  "Message": "description text",
  "Timestamp": "2026-04-22 17:50:42"
}
```

---

## Technology Stack

- **React 19** (via Vite) — Component-based UI
- **Vanilla CSS** — Custom design system, dark theme
- **Custom Logger** — Structured logging middleware (no console.log)
- **Fetch API** — HTTP client for API calls

---

## Design Decisions

1. **Dark mode** — Reduces eye strain, modern aesthetic, premium feel
2. **Card-based layout** — Each notification is a self-contained card with rank, type badge, message, and priority score
3. **Color-coded types** — Red (Placement), Amber (Result), Blue (Event) for instant visual recognition
4. **Priority score visualization** — Vertical bar on each card showing relative priority
5. **Responsive design** — Works on desktop, tablet, and mobile
6. **Configurable N** — User can switch between top 5, 10, 15, 20, 25, or 50
