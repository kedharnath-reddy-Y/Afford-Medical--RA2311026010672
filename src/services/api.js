/**
 * Notification API Service
 * Endpoint: http://20.207.122.201/evaluation-service/notifications
 */

import logger from '../utils/logger';

const API_BASE = 'http://20.207.122.201/evaluation-service/notifications';

export async function fetchNotifications({ limit = 50, page = 1, type = '' } = {}) {
  const url = new URL(API_BASE);
  url.searchParams.set('limit', limit);
  url.searchParams.set('page', page);
  if (type) url.searchParams.set('notification_type', type);

  logger.info('API: Fetching', { url: url.toString(), limit, page, type });
  const t0 = performance.now();

  try {
    const res = await fetch(url.toString());
    const ms = Math.round(performance.now() - t0);

    if (!res.ok) {
      logger.error('API: Failed', { status: res.status, ms });
      throw new Error(`API ${res.status}: ${res.statusText}`);
    }

    const data = await res.json();
    const list = Array.isArray(data) ? data : (data?.notifications || data?.data || []);
    logger.info('API: Success', { count: list.length, ms });
    return list;
  } catch (err) {
    logger.error('API: Error', { error: err.message, ms: Math.round(performance.now() - t0) });
    throw err;
  }
}

export async function fetchAllNotifications(pageSize = 100) {
  const all = [];
  let page = 1;

  logger.info('API: Fetching all pages', { pageSize });

  while (page <= 50) {
    const batch = await fetchNotifications({ limit: pageSize, page });
    if (!batch.length) break;
    all.push(...batch);
    logger.debug('API: Page done', { page, batch: batch.length, total: all.length });
    page++;
  }

  logger.info('API: All fetched', { total: all.length, pages: page - 1 });
  return all;
}
