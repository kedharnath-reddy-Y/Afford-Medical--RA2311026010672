import { Box, Paper, Typography, Chip, LinearProgress } from '@mui/material';
import { motion } from 'framer-motion';
import PersonIcon from '@mui/icons-material/Person';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import logger from '../utils/logger';

const TYPE_MAP = {
  Placement: { icon: <PersonIcon sx={{ fontSize: 14 }} />, color: '#f43f5e', bg: 'rgba(244,63,94,0.08)', border: 'rgba(244,63,94,0.15)' },
  Result:    { icon: <ShowChartIcon sx={{ fontSize: 14 }} />, color: '#f59e0b', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.15)' },
  Event:     { icon: <CalendarMonthIcon sx={{ fontSize: 14 }} />, color: '#06b6d4', bg: 'rgba(6,182,212,0.08)', border: 'rgba(6,182,212,0.15)' },
};

function formatTime(ts) {
  try {
    const d = new Date(ts.replace(' ', 'T'));
    const diff = Date.now() - d;
    const m = Math.floor(diff / 60000);
    const h = Math.floor(diff / 3600000);
    const dy = Math.floor(diff / 86400000);
    const rel = m < 1 ? 'Just now' : m < 60 ? `${m}m ago` : h < 24 ? `${h}h ago` : `${dy}d ago`;
    const full = d.toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
    return { rel, full };
  } catch {
    return { rel: ts, full: ts };
  }
}

export default function NotificationCard({ notification, rank, total }) {
  const { ID, Type, Message, Timestamp, _score = 0, _typeWeight = 0, _recency = 0 } = notification;
  const cfg = TYPE_MAP[Type] || TYPE_MAP.Event;
  const time = formatTime(Timestamp);
  const pct = Math.round(_score * 100);

  return (
    <motion.div
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, delay: rank * 0.04, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ x: 4, transition: { duration: 0.15 } }}
    >
      <Paper
        elevation={0}
        id={`notification-${ID}`}
        onClick={() => logger.info('UI: Card clicked', { id: ID, type: Type, rank })}
        sx={{
          display: 'flex', alignItems: 'stretch', cursor: 'pointer', overflow: 'hidden',
          transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
          '&:hover': {
            borderColor: 'rgba(148,163,184,0.14)',
            boxShadow: '0 8px 30px rgba(0,0,0,0.35), 0 0 20px rgba(99,102,241,0.06)',
            bgcolor: '#1a2236',
          },
        }}
      >
        {/* Accent bar */}
        <Box sx={{ width: 3, bgcolor: cfg.color, flexShrink: 0, transition: 'width 0.2s', '.MuiPaper-root:hover &': { width: 4 } }} />

        {/* Rank */}
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minWidth: 52, px: 0.5, bgcolor: 'rgba(255,255,255,0.012)', borderRight: '1px solid', borderColor: 'divider' }}>
          <Typography sx={{ fontSize: '1.1rem', fontWeight: 800, color: 'text.secondary', fontFamily: '"JetBrains Mono", monospace', lineHeight: 1 }}>
            {rank}
          </Typography>
          <Typography sx={{ fontSize: '0.55rem', color: 'text.disabled', fontFamily: '"JetBrains Mono", monospace' }}>
            /{total}
          </Typography>
        </Box>

        {/* Content */}
        <Box sx={{ flex: 1, p: '14px 20px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 1.2 }}>
          {/* Top row */}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
            <Chip
              icon={cfg.icon}
              label={Type}
              size="small"
              sx={{
                height: 24, fontSize: '0.66rem', bgcolor: cfg.bg, color: cfg.color,
                border: `1px solid ${cfg.border}`,
                '& .MuiChip-icon': { color: cfg.color, ml: 0.5 },
                transition: 'background 0.2s',
                '.MuiPaper-root:hover &': { bgcolor: `${cfg.color}22` },
              }}
            />
            <Typography variant="caption" title={time.full} sx={{ color: 'text.disabled', whiteSpace: 'nowrap' }}>
              {time.rel}
            </Typography>
          </Box>

          {/* Message */}
          <Typography sx={{ fontSize: '0.9rem', color: 'text.primary', lineHeight: 1.55, wordBreak: 'break-word' }}>
            {Message}
          </Typography>

          {/* Score bar + meta */}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1, maxWidth: 220 }}>
              <LinearProgress
                variant="determinate"
                value={pct}
                sx={{
                  flex: 1, height: 4, borderRadius: 10, bgcolor: 'rgba(255,255,255,0.04)',
                  '& .MuiLinearProgress-bar': { bgcolor: cfg.color, borderRadius: 10 },
                }}
              />
              <Typography sx={{ fontSize: '0.65rem', fontWeight: 800, fontFamily: '"JetBrains Mono", monospace', color: cfg.color, minWidth: 22 }}>
                {pct}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 0.75 }}>
              {[`W:${_typeWeight}`, `R:${Math.round(_recency * 100)}%`].map(tag => (
                <Typography
                  key={tag}
                  sx={{
                    fontSize: '0.58rem', fontFamily: '"JetBrains Mono", monospace', color: 'text.disabled',
                    px: 0.8, py: 0.2, bgcolor: 'rgba(255,255,255,0.025)', borderRadius: '4px',
                    border: '1px solid', borderColor: 'divider',
                  }}
                >
                  {tag}
                </Typography>
              ))}
            </Box>
          </Box>
        </Box>
      </Paper>
    </motion.div>
  );
}
