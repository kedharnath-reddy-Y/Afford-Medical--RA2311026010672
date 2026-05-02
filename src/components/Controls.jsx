import { Box, Paper, Typography, Button, ToggleButtonGroup, ToggleButton } from '@mui/material';
import { motion } from 'framer-motion';
import RefreshIcon from '@mui/icons-material/Refresh';
import AccessTimeIcon from '@mui/icons-material/AccessTime';

const OPTIONS = [5, 10, 15, 20, 25, 50];

export default function Controls({ topN, onTopNChange, onRefresh, lastFetched, loading }) {
  const time = lastFetched
    ? lastFetched.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    : '—';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
    >
      <Paper
        id="controls-bar"
        elevation={0}
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2, p: '14px 18px', mb: 2.5 }}
      >
        {/* Left — Top N selector */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Typography variant="subtitle2" sx={{ color: 'text.disabled' }}>Display</Typography>
          <ToggleButtonGroup
            value={topN}
            exclusive
            onChange={(_, val) => val !== null && onTopNChange(val)}
            size="small"
            sx={{
              '& .MuiToggleButton-root': {
                px: 1.6, py: 0.5, fontSize: '0.76rem', fontWeight: 700,
                fontFamily: '"JetBrains Mono", monospace',
                color: 'text.disabled', border: '1px solid rgba(148,163,184,0.06)',
                '&.Mui-selected': {
                  bgcolor: 'primary.main', color: '#fff',
                  boxShadow: '0 2px 12px rgba(99,102,241,0.25), inset 0 1px 0 rgba(255,255,255,0.12)',
                  '&:hover': { bgcolor: 'primary.dark' },
                },
                '&:hover': { bgcolor: 'rgba(255,255,255,0.04)' },
              },
            }}
          >
            {OPTIONS.map(n => (
              <ToggleButton key={n} value={n} id={`topn-btn-${n}`}>{n}</ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Box>

        {/* Right — Sync info + refresh */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.7 }}>
            <AccessTimeIcon sx={{ fontSize: 14, color: 'text.disabled' }} />
            <Typography variant="caption" sx={{ color: 'text.disabled' }}>{time}</Typography>
          </Box>
          <Button
            id="refresh-btn"
            variant="outlined"
            size="small"
            onClick={onRefresh}
            disabled={loading}
            startIcon={
              <motion.div animate={loading ? { rotate: 360 } : {}} transition={{ duration: 0.8, repeat: loading ? Infinity : 0, ease: 'linear' }}>
                <RefreshIcon sx={{ fontSize: 16 }} />
              </motion.div>
            }
            sx={{
              fontSize: '0.78rem', fontWeight: 600, borderColor: 'divider', color: 'text.secondary',
              '&:hover': { borderColor: 'primary.main', color: 'primary.light', bgcolor: 'rgba(99,102,241,0.06)' },
            }}
          >
            {loading ? 'Syncing…' : 'Refresh'}
          </Button>
        </Box>
      </Paper>
    </motion.div>
  );
}
