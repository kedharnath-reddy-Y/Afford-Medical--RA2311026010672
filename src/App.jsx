import { useState, useEffect } from 'react';
import { Box, Typography, Button, Skeleton, Container } from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import RefreshIcon from '@mui/icons-material/Refresh';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import Header from './components/Header';
import StatsBar from './components/StatsBar';
import Controls from './components/Controls';
import NotificationCard from './components/NotificationCard';
import { useNotifications } from './hooks/useNotifications';
import logger from './utils/logger';

export default function App() {
  const [topN, setTopN] = useState(10);
  const { priorityNotifs, loading, error, lastFetched, stats, refresh, changeTopN } = useNotifications(topN);

  useEffect(() => {
    logger.info('App: Mounted', { topN, ts: new Date().toISOString() });
  }, []);

  const handleTopN = (n) => { setTopN(n); changeTopN(n); logger.info('App: TopN changed', { n }); };
  const handleRefresh = () => { refresh(); logger.info('App: Refresh'); };

  return (
    <Container maxWidth="md" sx={{ py: 0, minHeight: '100vh' }} id="priority-inbox-app">
      <Header />
      <StatsBar stats={stats} loading={loading} />
      <Controls topN={topN} onTopNChange={handleTopN} onRefresh={handleRefresh} lastFetched={lastFetched} loading={loading} />

      {/* Section heading */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2, mt: 0.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{ width: 16, height: 2, bgcolor: 'primary.main', borderRadius: 1 }} />
            <Typography variant="subtitle2" sx={{ color: 'text.disabled' }}>Priority Notifications</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {[
              { label: 'Placement', color: '#f43f5e' },
              { label: 'Result', color: '#f59e0b' },
              { label: 'Event', color: '#06b6d4' },
            ].map(l => (
              <Box key={l.label} sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
                <FiberManualRecordIcon sx={{ fontSize: 7, color: l.color }} />
                <Typography sx={{ fontSize: '0.65rem', color: 'text.disabled' }}>{l.label}</Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </motion.div>

      {/* Loading */}
      {loading && !priorityNotifs.length && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
          {Array.from({ length: Math.min(topN, 6) }, (_, i) => (
            <Skeleton key={i} variant="rounded" height={88} sx={{ bgcolor: '#111827', borderRadius: '12px' }} animation="wave" />
          ))}
        </Box>
      )}

      {/* Error */}
      {error && !loading && (
        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35 }}>
          <Box id="error-state" sx={{ textAlign: 'center', py: 6, px: 3, bgcolor: '#111827', border: '1px solid rgba(244,63,94,0.12)', borderRadius: '16px' }}>
            <Box sx={{ width: 56, height: 56, mx: 'auto', mb: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '16px', bgcolor: 'rgba(244,63,94,0.08)', color: 'error.main' }}>
              <ErrorOutlineIcon sx={{ fontSize: 28 }} />
            </Box>
            <Typography sx={{ fontSize: '1.05rem', fontWeight: 600, mb: 0.75 }}>Unable to Load Notifications</Typography>
            <Typography sx={{ fontSize: '0.82rem', color: 'text.disabled', mb: 2.5, maxWidth: 360, mx: 'auto' }}>{error}</Typography>
            <Button variant="outlined" color="error" size="small" startIcon={<RefreshIcon />} onClick={handleRefresh} sx={{ fontWeight: 600, fontSize: '0.8rem' }}>
              Try Again
            </Button>
          </Box>
        </motion.div>
      )}

      {/* Empty */}
      {!loading && !error && !priorityNotifs.length && (
        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
          <Box id="empty-state" sx={{ textAlign: 'center', py: 7 }}>
            <Box sx={{ width: 56, height: 56, mx: 'auto', mb: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '16px', bgcolor: 'rgba(99,102,241,0.08)', color: 'primary.light' }}>
              <NotificationsNoneIcon sx={{ fontSize: 28 }} />
            </Box>
            <Typography sx={{ fontSize: '1.05rem', fontWeight: 600, color: 'text.secondary', mb: 0.5 }}>No Notifications Yet</Typography>
            <Typography sx={{ fontSize: '0.82rem', color: 'text.disabled' }}>Priority inbox is clear.</Typography>
          </Box>
        </motion.div>
      )}

      {/* List */}
      <AnimatePresence>
        {priorityNotifs.length > 0 && (
          <Box id="notification-list" sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
            {priorityNotifs.map((n, i) => (
              <NotificationCard key={n.ID} notification={n} rank={i + 1} total={priorityNotifs.length} />
            ))}
          </Box>
        )}
      </AnimatePresence>

      {/* Footer */}
      <Box component="footer" sx={{ textAlign: 'center', mt: 6, pb: 2 }}>
        <Box sx={{ height: 1, mb: 2.5, background: 'linear-gradient(90deg, transparent, rgba(148,163,184,0.1), transparent)' }} />
        <Typography sx={{ fontSize: '0.65rem', color: 'text.disabled', letterSpacing: 0.5 }}>
          Priority Inbox · <Box component="span" sx={{ fontWeight: 600, color: 'text.secondary' }}>Afford Medical Technologies Pvt. Ltd.</Box>
        </Typography>
      </Box>
    </Container>
  );
}
