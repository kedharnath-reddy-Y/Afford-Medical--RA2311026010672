import { Box, Paper, Typography } from '@mui/material';
import { motion } from 'framer-motion';
import GridViewRoundedIcon from '@mui/icons-material/GridViewRounded';
import PersonIcon from '@mui/icons-material/Person';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';

const cards = [
  { key: 'total', label: 'Total', icon: GridViewRoundedIcon, color: '#6366f1', bg: 'rgba(99,102,241,0.08)' },
  { key: 'Placement', label: 'Placement', icon: PersonIcon, color: '#f43f5e', bg: 'rgba(244,63,94,0.08)' },
  { key: 'Result', label: 'Result', icon: ShowChartIcon, color: '#f59e0b', bg: 'rgba(245,158,11,0.08)' },
  { key: 'Event', label: 'Event', icon: CalendarMonthIcon, color: '#06b6d4', bg: 'rgba(6,182,212,0.08)' },
];

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } },
};

export default function StatsBar({ stats, loading }) {
  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show">
      <Box id="stats-bar" sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 1.75, mb: 3 }}>
        {cards.map((c) => {
          const Icon = c.icon;
          const value = c.key === 'total' ? stats.total : stats[c.key];
          return (
            <motion.div key={c.key} variants={cardVariants} whileHover={{ y: -4, transition: { duration: 0.2 } }}>
              <Paper
                elevation={0}
                sx={{
                  display: 'flex', alignItems: 'center', gap: 1.75, p: 2.25,
                  position: 'relative', overflow: 'hidden',
                  transition: 'border-color 0.3s, box-shadow 0.3s',
                  '&:hover': {
                    borderColor: 'rgba(148,163,184,0.12)',
                    boxShadow: `0 8px 32px rgba(0,0,0,0.3), 0 0 0 1px rgba(148,163,184,0.06)`,
                    '&::before': { opacity: 1 },
                  },
                  '&::before': {
                    content: '""', position: 'absolute', top: 0, left: 0, right: 0, height: '2px',
                    background: `linear-gradient(90deg, ${c.color}, transparent)`,
                    opacity: 0, transition: 'opacity 0.3s',
                  },
                }}
              >
                <Box
                  sx={{
                    width: 42, height: 42, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    borderRadius: '10px', bgcolor: c.bg, color: c.color,
                    border: `1px solid ${c.color}15`,
                  }}
                >
                  <Icon sx={{ fontSize: 20 }} />
                </Box>
                <Box>
                  <Typography sx={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1, color: 'text.primary' }}>
                    {loading ? '—' : (value ?? 0).toLocaleString()}
                  </Typography>
                  <Typography variant="subtitle2" sx={{ color: 'text.disabled', mt: 0.3 }}>
                    {c.label}
                  </Typography>
                </Box>
              </Paper>
            </motion.div>
          );
        })}
      </Box>
    </motion.div>
  );
}
