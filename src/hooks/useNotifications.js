import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchAllNotifications, fetchNotifications } from '../services/api';
import { getTopPriorityNotifications, insertAndMaintainTopN } from '../utils/priorityEngine';
import logger from '../utils/logger';

export function useNotifications(topN = 10) {
  const [allNotifs, setAllNotifs] = useState([]);
  const [priorityNotifs, setPriorityNotifs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastFetched, setLastFetched] = useState(null);
  const [stats, setStats] = useState({ total: 0, Placement: 0, Result: 0, Event: 0 });
  const pollRef = useRef(null);

  const computeStats = useCallback((list) => ({
    total: list.length,
    Placement: list.filter(n => n.Type === 'Placement').length,
    Result: list.filter(n => n.Type === 'Result').length,
    Event: list.filter(n => n.Type === 'Event').length,
  }), []);

  const load = useCallback(async () => {
    logger.info('Hook: Loading notifications', { topN });
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAllNotifications(100);
      setAllNotifs(data);
      setStats(computeStats(data));
      const top = getTopPriorityNotifications(data, topN);
      setPriorityNotifs(top);
      setLastFetched(new Date());
      logger.info('Hook: Loaded', { total: data.length, top: top.length });
    } catch (e) {
      logger.error('Hook: Load failed', { error: e.message });
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [topN, computeStats]);

  const refresh = useCallback(() => load(), [load]);

  const changeTopN = useCallback((n) => {
    const top = getTopPriorityNotifications(allNotifs, n);
    setPriorityNotifs(top);
  }, [allNotifs]);

  const startPolling = useCallback((ms = 30000) => {
    if (pollRef.current) clearInterval(pollRef.current);
    logger.info('Hook: Polling started', { ms });
    pollRef.current = setInterval(async () => {
      try {
        const batch = await fetchNotifications({ limit: 20, page: 1 });
        setAllNotifs(prev => {
          const ids = new Set(prev.map(n => n.ID));
          const fresh = batch.filter(n => !ids.has(n.ID));
          if (!fresh.length) return prev;
          logger.info('Hook: New notifications', { count: fresh.length });
          const updated = [...fresh, ...prev];
          setStats(computeStats(updated));
          let top = [...priorityNotifs];
          fresh.forEach(n => { top = insertAndMaintainTopN(top, n, topN); });
          setPriorityNotifs(top);
          return updated;
        });
        setLastFetched(new Date());
      } catch (e) {
        logger.warn('Hook: Poll error', { error: e.message });
      }
    }, ms);
  }, [topN, priorityNotifs, computeStats]);

  const stopPolling = useCallback(() => {
    if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null; }
  }, []);

  useEffect(() => { load(); return stopPolling; }, [load, stopPolling]);

  return { allNotifs, priorityNotifs, loading, error, lastFetched, stats, refresh, changeTopN, startPolling, stopPolling };
}
