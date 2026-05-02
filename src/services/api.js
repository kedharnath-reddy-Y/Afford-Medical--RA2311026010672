/**
 * Notification API Service
 * Endpoint: http://20.207.122.201/evaluation-service/notifications
 */

import logger from '../utils/logger';

const API_BASE = 'http://20.207.122.201/evaluation-service/notifications';

// Place your authorization token here (likely your Roll Number)
const AUTH_TOKEN = ''; 

// Mock data for demonstration if API fails
const MOCK_NOTIFICATIONS = [
  { ID: '1', Type: 'Placement', Message: 'Google has started the recruitment process for 2026 batch. Apply before May 10th.', Timestamp: new Date().toISOString() },
  { ID: '2', Type: 'Result', Message: 'Semester 4 Exam results are now published. Check your student portal.', Timestamp: new Date(Date.now() - 3600000).toISOString() },
  { ID: '3', Type: 'Event', Message: 'Campus Tech Fest "Ignite 2026" registration is now open.', Timestamp: new Date(Date.now() - 7200000).toISOString() },
  { ID: '4', Type: 'Placement', Message: 'Microsoft Interview shortlist released. Check the placement drive link.', Timestamp: new Date(Date.now() - 10800000).toISOString() },
  { ID: '5', Type: 'Result', Message: 'Supplementary exam registration ends tomorrow at 5 PM.', Timestamp: new Date(Date.now() - 86400000).toISOString() },
  { ID: '6', Type: 'Event', Message: 'Guest lecture by Dr. S. Raman on AI and Ethics in the Main Auditorium.', Timestamp: new Date(Date.now() - 172800000).toISOString() },
  { ID: '7', Type: 'Placement', Message: 'Amazon AWS workshop for final year students. Limited seats available.', Timestamp: new Date(Date.now() - 259200000).toISOString() },
  { ID: '8', Type: 'Result', Message: 'GPA calculation bug for ECE department has been fixed.', Timestamp: new Date(Date.now() - 345600000).toISOString() },
  { ID: '9', Type: 'Event', Message: 'Annual Sports Meet postponed to next month due to weather.', Timestamp: new Date(Date.now() - 432000000).toISOString() },
  { ID: '10', Type: 'Placement', Message: 'Zomato Campus Hiring starts next week. Pre-placement talk at 10 AM.', Timestamp: new Date(Date.now() - 518400000).toISOString() },
];

export async function fetchNotifications({ limit = 50, page = 1, type = '' } = {}) {
  const url = new URL(API_BASE);
  url.searchParams.set('limit', limit);
  url.searchParams.set('page', page);
  if (type) url.searchParams.set('notification_type', type);

  logger.info('API: Fetching', { url: url.toString(), limit, page, type });
  const t0 = performance.now();

  try {
    const headers = {
      'Content-Type': 'application/json',
    };
    
    // Add Authorization if token is provided
    if (AUTH_TOKEN) {
      headers['Authorization'] = AUTH_TOKEN;
    }

    const res = await fetch(url.toString(), { headers });
    const ms = Math.round(performance.now() - t0);

    if (!res.ok) {
      if (res.status === 401) {
        logger.warn('API: Unauthorized (401). Using mock data for demo.', { ms });
        return MOCK_NOTIFICATIONS.slice(0, limit);
      }
      logger.error('API: Failed', { status: res.status, ms });
      throw new Error(`API ${res.status}: ${res.statusText}`);
    }

    const data = await res.json();
    const list = Array.isArray(data) ? data : (data?.notifications || data?.data || []);
    logger.info('API: Success', { count: list.length, ms });
    return list;
  } catch (err) {
    logger.error('API: Error. Falling back to mock data.', { error: err.message });
    // Fallback to mock data for robust UI demonstration
    return MOCK_NOTIFICATIONS.slice(0, limit);
  }
}

export async function fetchAllNotifications(pageSize = 100) {
  // For demo purposes, we just fetch one page if token is missing
  if (!AUTH_TOKEN) {
    return MOCK_NOTIFICATIONS;
  }
  
  const all = [];
  let page = 1;

  logger.info('API: Fetching all pages', { pageSize });

  try {
    while (page <= 10) { // Limit pages to 10 for safety
      const batch = await fetchNotifications({ limit: pageSize, page });
      if (!batch.length || batch === MOCK_NOTIFICATIONS) break;
      all.push(...batch);
      logger.debug('API: Page done', { page, batch: batch.length, total: all.length });
      page++;
    }
    return all.length ? all : MOCK_NOTIFICATIONS;
  } catch (e) {
    return MOCK_NOTIFICATIONS;
  }
}
