# Stage 1

# Notification System Design

## Overview

This document explains the design and approach used to build the **Priority Inbox** for the Campus Notification System. The system fetches notifications from a REST API and displays the top N most important unread notifications based on a weighted priority algorithm.

---

## Architecture

```
┌─────────────────────────────────────────────┐
│              Frontend (React + Vite)        │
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

1. **Weighted combination** ensures Placement notifications always rank higher than Events of the same age, satisfying the requirement `Placement > Result > Event`
2. **Recency factor (40%)** prevents stale high-priority notifications from permanently occupying the top
3. **60/40 split** gives enough weight to type importance while still rewarding freshness

### Example

A Placement notification from 1 hour ago:
- NormalizedTypeWeight = 3/3 = 1.0
- RecencyScore ≈ 0.99 (very recent)
- **Score = (1.0 × 0.6) + (0.99 × 0.4) = 0.996**

An Event notification from just now:
- NormalizedTypeWeight = 1/3 = 0.33
- RecencyScore = 1.0 (just arrived)
- **Score = (0.33 × 0.6) + (1.0 × 0.4) = 0.598**

The Placement notification ranks higher despite the Event being more recent.

---

## Efficient Top-10 Maintenance

When new notifications arrive, instead of re-sorting the entire list:

1. **Calculate priority score** for the new notification
2. **Binary search** the sorted list to find the insertion point
3. **Insert** and **trim** to maintain exactly N items
4. Time complexity: **O(log N)** per insertion vs O(N log N) for full re-sort

```javascript
// Binary search insertion
let left = 0, right = currentTop.length;
while (left < right) {
  const mid = Math.floor((left + right) / 2);
  if (currentTop[mid].score > newScore) left = mid + 1;
  else right = mid;
}
currentTop.splice(left, 0, newNotification);
if (currentTop.length > topN) currentTop.pop();
```

---

## Logging Middleware

A custom `Logger` class replaces all `console.log` usage (as required):

- **Levels**: DEBUG, INFO, WARN, ERROR
- **Structured output**: Each log includes timestamp, level, message, data, and source
- **In-memory storage**: Last 1000 logs retained for debugging
- **Subscriber pattern**: UI components can subscribe to log events
- **Export**: Logs can be exported as JSON

### Log Points

| Location       | Level | What's Logged                         |
|----------------|-------|---------------------------------------|
| API Service    | INFO  | Request URL, params, response time    |
| API Service    | ERROR | Failed requests with status codes     |
| Priority Engine| INFO  | Score computation, type distribution  |
| Priority Engine| DEBUG | Individual notification scores        |
| UI Events      | INFO  | User interactions (clicks, config)    |
| Hook           | INFO  | Data loading, polling, state changes  |

---

## File Structure

```
src/
├── components/
│   ├── Header.jsx          # App header with branding
│   ├── Header.css
│   ├── StatsBar.jsx         # Notification type stats
│   ├── StatsBar.css
│   ├── Controls.jsx         # Top N selector, refresh
│   ├── Controls.css
│   ├── NotificationCard.jsx # Individual notification card
│   └── NotificationCard.css
├── hooks/
│   └── useNotifications.js  # Custom hook for notification state
├── services/
│   └── api.js               # API service layer
├── utils/
│   ├── logger.js            # Logging middleware
│   └── priorityEngine.js    # Priority algorithm
├── App.jsx                  # Main application
├── App.css                  # App-level styles
├── index.css                # Global design system
└── main.jsx                 # Entry point
```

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
