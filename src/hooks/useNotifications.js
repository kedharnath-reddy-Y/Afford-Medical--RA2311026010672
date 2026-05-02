import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { fetchAllNotifications, fetchNotifications } from '../services/api';
import { getTopPriorityNotifications, insertAndMaintainTopN } from '../utils/priorityEngine';
import logger from '../utils/logger';

export function useNotifications(initialTopN = 10) {
  const [allNotifs, setAllNotifs] = useState([]);
  const [topN, setTopN] = useState(initialTopN);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastFetched, setLastFetched] = useState(null);
  const [stats, setStats] = useState({ total: 0, Placement: 0, Result: 0, Event: 0 });
  const pollRef = useRef(null);

  // Compute stats from the full list
  const computeStats = useCallback((list) => ({
    total: list.length,
    Placement: list.filter(n => n.Type === 'Placement').length,
    Result: list.filter(n => n.Type === 'Result').length,
    Event: list.filter(n => n.Type === 'Event').length,
  }), []);

  // Priority notifications are computed locally based on allNotifs and topN
  const priorityNotifs = useMemo(() => {
    return getTopPriorityNotifications(allNotifs, topN);
  }, [allNotifs, topN]);

  // Initial load
  const load = useCallback(async () => {
    logger.info('Hook: Loading notifications');
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAllNotifications(100);
      setAllNotifs(data);
      setStats(computeStats(data));
      setLastFetched(new Date());
      logger.info('Hook: Loaded', { total: data.length });
    } catch (e) {
      logger.error('Hook: Load failed', { error: e.message });
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [computeStats]);

  const refresh = useCallback(() => load(), [load]);

  const changeTopN = useCallback((n) => {
    logger.info('Hook: Changing Top N locally', { n });
    setTopN(n);
  }, []);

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
          
          logger.info('Hook: New notifications received via poll', { count: fresh.length });
          const updated = [...fresh, ...prev];
          setStats(computeStats(updated));
          return updated;
        });
        setLastFetched(new Date());
      } catch (e) {
        logger.warn('Hook: Poll error', { error: e.message });
      }
    }, ms);
  }, [computeStats]);

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      logger.info('Hook: Polling stopped');
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  useEffect(() => {
    load();
    startPolling();
    return stopPolling;
  }, [load, startPolling, stopPolling]);

  return { 
    allNotifs, 
    priorityNotifs, 
    loading, 
    error, 
    lastFetched, 
    stats, 
    refresh, 
    changeTopN, 
    startPolling, 
    stopPolling 
  };
}
