import { Box, Typography } from '@mui/material';
import { motion } from 'framer-motion';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';

export default function Header() {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      <Box
        component="header"
        id="app-header"
        sx={{
          pt: 3.5,
          pb: 3,
          mb: 4,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid',
          borderImage: 'linear-gradient(90deg, transparent, rgba(148,163,184,0.12), rgba(99,102,241,0.15), rgba(148,163,184,0.12), transparent) 1',
        }}
      >
        {/* Brand */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '14px',
              bgcolor: 'rgba(99, 102, 241, 0.08)',
              border: '1px solid rgba(99, 102, 241, 0.18)',
              color: 'primary.light',
              transition: 'all 0.3s ease',
              '&:hover': {
                bgcolor: 'rgba(99, 102, 241, 0.14)',
                transform: 'translateY(-1px)',
                boxShadow: '0 4px 20px rgba(99, 102, 241, 0.2)',
              },
            }}
          >
            <NotificationsActiveIcon sx={{ fontSize: 24 }} />
          </Box>
          <Box>
            <Typography
              variant="h6"
              sx={{
                fontSize: '1.45rem',
                background: 'linear-gradient(135deg, #f1f5f9 30%, #818cf8 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                lineHeight: 1.2,
              }}
            >
              Priority Inbox
            </Typography>
            <Typography variant="body2" sx={{ fontSize: '0.78rem', color: 'text.disabled', mt: 0.2 }}>
              Campus Notification System
            </Typography>
          </Box>
        </Box>

        {/* Live Badge */}
        <motion.div
          animate={{ scale: [1, 1.02, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <Box
            id="live-indicator"
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              px: 2,
              py: 0.75,
              bgcolor: 'rgba(16, 185, 129, 0.1)',
              border: '1px solid rgba(16, 185, 129, 0.2)',
              borderRadius: '100px',
            }}
          >
            <motion.div
              animate={{ opacity: [1, 0.4, 1], scale: [1, 1.3, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <FiberManualRecordIcon sx={{ fontSize: 8, color: 'success.main' }} />
            </motion.div>
            <Typography sx={{ fontSize: '0.65rem', fontWeight: 800, color: 'success.main', letterSpacing: '1.5px' }}>
              LIVE
            </Typography>
          </Box>
        </motion.div>
      </Box>
    </motion.div>
  );
}
