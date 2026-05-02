/**
 * Priority Engine — Notification Ranking Algorithm
 *
 * Priority = (TypeWeight × 0.6) + (RecencyScore × 0.4)
 * Type Weights: Placement(3) > Result(2) > Event(1)
 */

import logger from './logger';

export const TYPE_WEIGHTS = { Placement: 3, Result: 2, Event: 1 };
const WEIGHT_FACTOR = 0.6;
const RECENCY_FACTOR = 0.4;
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function recencyScore(timestamp, now) {
  const age = now - new Date(timestamp.replace(' ', 'T'));
  if (age <= 0) return 1;
  if (age >= MAX_AGE_MS) return 0;
  return 1 - age / MAX_AGE_MS;
}

function priorityScore(notification, now) {
  const tw = (TYPE_WEIGHTS[notification.Type] || 0) / 3;
  const rs = recencyScore(notification.Timestamp, now);
  return tw * WEIGHT_FACTOR + rs * RECENCY_FACTOR;
}

/**
 * Get top N priority notifications from a list
 */
export function getTopPriorityNotifications(notifications, topN = 10) {
  const now = new Date();
  logger.info('PriorityEngine: Computing priorities', { total: notifications.length, topN });

  const scored = notifications.map(n => ({
    ...n,
    _score: priorityScore(n, now),
    _typeWeight: TYPE_WEIGHTS[n.Type] || 0,
    _recency: recencyScore(n.Timestamp, now),
  }));

  scored.sort((a, b) => {
    const diff = b._score - a._score;
    if (Math.abs(diff) > 0.0001) return diff;
    return new Date(b.Timestamp.replace(' ', 'T')) - new Date(a.Timestamp.replace(' ', 'T'));
  });

  const top = scored.slice(0, topN);

  logger.info('PriorityEngine: Top computed', {
    topN: top.length,
    highest: top[0]?._score?.toFixed(4),
    types: {
      Placement: top.filter(n => n.Type === 'Placement').length,
      Result: top.filter(n => n.Type === 'Result').length,
      Event: top.filter(n => n.Type === 'Event').length,
    },
  });

  return top;
}

/**
 * Binary-search insert into sorted top-N list — O(log N)
 */
export function insertAndMaintainTopN(currentTop, newNotif, topN = 10) {
  const now = new Date();
  const scored = {
    ...newNotif,
    _score: priorityScore(newNotif, now),
    _typeWeight: TYPE_WEIGHTS[newNotif.Type] || 0,
    _recency: recencyScore(newNotif.Timestamp, now),
  };

  let lo = 0, hi = currentTop.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (currentTop[mid]._score > scored._score) lo = mid + 1;
    else hi = mid;
  }

  const updated = [...currentTop];
  updated.splice(lo, 0, scored);
  if (updated.length > topN) updated.pop();

  logger.debug('PriorityEngine: Inserted notification', {
    id: newNotif.ID, type: newNotif.Type,
    score: scored._score.toFixed(4), rank: lo + 1,
  });

  return updated;
}
