'use client';

import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Skeleton,
  Snackbar,
  Stack,
  Typography
} from '@mui/material';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import InboxRoundedIcon from '@mui/icons-material/InboxRounded';
import { tokens } from '../theme';

// ---------- Toasts + confirm dialogs (one provider for the admin app) ----------

const FeedbackContext = createContext(null);

export function FeedbackProvider({ children }) {
  const [toast, setToast] = useState(null);
  const [confirmState, setConfirmState] = useState(null);
  const [busy, setBusy] = useState(false);
  const resolver = useRef(null);

  const notify = useCallback((message, severity = 'success') => {
    setToast({ message, severity, key: Date.now() });
  }, []);

  const confirm = useCallback((options) => {
    setConfirmState({
      title: 'Are you sure?',
      confirmLabel: 'Confirm',
      tone: 'danger',
      ...options
    });
    return new Promise((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const close = (result) => {
    resolver.current?.(result);
    resolver.current = null;
    setConfirmState(null);
    setBusy(false);
  };

  const value = useMemo(() => ({ notify, confirm }), [notify, confirm]);

  return (
    <FeedbackContext.Provider value={value}>
      {children}
      <Snackbar
        key={toast?.key}
        open={Boolean(toast)}
        autoHideDuration={toast?.severity === 'error' ? 6000 : 3500}
        onClose={(_e, reason) => reason !== 'clickaway' && setToast(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        {toast ? (
          <Alert
            onClose={() => setToast(null)}
            severity={toast.severity}
            variant="filled"
            sx={{ borderRadius: 2.5, fontWeight: 500, minWidth: 280, bgcolor: toast.severity === 'success' ? tokens.ink : undefined }}
          >
            {toast.message}
          </Alert>
        ) : undefined}
      </Snackbar>

      <Dialog open={Boolean(confirmState)} onClose={() => !busy && close(false)} maxWidth="xs" fullWidth>
        {confirmState && (
          <>
            <DialogTitle sx={{ pb: 1 }}>
              <Stack direction="row" spacing={1.5} alignItems="center">
                {confirmState.tone === 'danger' && (
                  <Box sx={{ width: 36, height: 36, borderRadius: '50%', bgcolor: tokens.pastel.rose, color: 'error.main', display: 'grid', placeItems: 'center' }}>
                    <WarningAmberRoundedIcon fontSize="small" />
                  </Box>
                )}
                <Typography variant="h3" component="span">{confirmState.title}</Typography>
              </Stack>
            </DialogTitle>
            <DialogContent>
              <Typography color="text.secondary" variant="body2">{confirmState.message}</Typography>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2.5 }}>
              <Button variant="outlined" onClick={() => close(false)} disabled={busy}>Cancel</Button>
              <Button
                variant="contained"
                color={confirmState.tone === 'danger' ? 'error' : 'primary'}
                disabled={busy}
                onClick={async () => {
                  if (confirmState.onConfirm) {
                    setBusy(true);
                    try {
                      await confirmState.onConfirm();
                      close(true);
                    } catch (error) {
                      setBusy(false);
                      notify(error.message, 'error');
                    }
                  } else close(true);
                }}
                startIcon={busy ? <CircularProgress size={16} color="inherit" /> : null}
              >
                {confirmState.confirmLabel}
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </FeedbackContext.Provider>
  );
}

export function useFeedback() {
  return useContext(FeedbackContext);
}

// ---------- states ----------

export function EmptyState({ icon: Icon = InboxRoundedIcon, title = 'Nothing here yet', message, action }) {
  return (
    <Stack alignItems="center" spacing={1.25} sx={{ py: 7, px: 2, textAlign: 'center' }}>
      <Box sx={{ width: 52, height: 52, borderRadius: 3, bgcolor: tokens.subtle, color: tokens.muted, display: 'grid', placeItems: 'center' }}>
        <Icon />
      </Box>
      <Typography variant="h3">{title}</Typography>
      {message && <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 380 }}>{message}</Typography>}
      {action && <Box sx={{ pt: 1 }}>{action}</Box>}
    </Stack>
  );
}

export function LoadingBlock({ rows = 4, height = 44 }) {
  return (
    <Stack spacing={1.25} sx={{ p: 2 }} aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} variant="rounded" height={height} sx={{ borderRadius: 2 }} />
      ))}
    </Stack>
  );
}

export function ErrorBlock({ message, onRetry }) {
  return (
    <Alert
      severity="error"
      sx={{ borderRadius: 3 }}
      action={onRetry ? <Button color="inherit" size="small" onClick={onRetry}>Retry</Button> : null}
    >
      {message}
    </Alert>
  );
}

export function FullPageLoader() {
  return (
    <Box minHeight="100vh" display="grid" sx={{ placeItems: 'center' }}>
      <CircularProgress size={28} sx={{ color: tokens.ink }} />
    </Box>
  );
}
