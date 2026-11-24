'use client';

import { useState } from 'react';
import { Box, Button, Dialog, DialogContent, IconButton, Stack, Tooltip, Typography, useMediaQuery, useTheme } from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import ContentCopyRoundedIcon from '@mui/icons-material/ContentCopyRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined';
import VolunteerActivismRoundedIcon from '@mui/icons-material/VolunteerActivismRounded';

export const BANK_DETAILS = {
  accountNumber: '1401267867001',
  bankName: 'City Bank PLC',
  branchName: 'Mymensingh Branch',
  routingNumber: '225611753',
  swiftCode: 'CIBLBDDH',
  branchCode: '00175'
};

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for older browsers / non-secure contexts.
    const el = document.createElement('textarea');
    el.value = text;
    el.setAttribute('readonly', '');
    el.style.position = 'fixed';
    el.style.opacity = '0';
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(el);
    return ok;
  }
}

function Row({ label, value, mono }) {
  return (
    <Stack direction="row" justifyContent="space-between" spacing={2} sx={{ minWidth: 0, py: 1.25, borderBottom: '1px solid #eef0f2', '&:last-of-type': { borderBottom: 0 } }}>
      <Typography sx={{ color: '#6b7280', fontSize: '.9rem' }}>{label}</Typography>
      <Typography sx={{ fontWeight: 600, color: '#1f2329', fontSize: '.95rem', textAlign: 'right', fontVariantNumeric: mono ? 'tabular-nums' : 'normal', letterSpacing: mono ? '.02em' : 0 }}>
        {value}
      </Typography>
    </Stack>
  );
}

export default function DonateModal({ open, onClose }) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const [copied, setCopied] = useState(false);

  const copyAccount = async () => {
    if (await copyText(BANK_DETAILS.accountNumber)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullScreen={fullScreen} maxWidth="xs" fullWidth aria-labelledby="donate-title" PaperProps={{
        sx: {
          borderRadius: fullScreen ? 0 : 4,
          // Only the popup itself may scroll (vertically), never sideways.
          overflowX: 'hidden',
          // The site-wide 2px letter-spacing makes rows wider than the popup.
          '& .MuiTypography-root': { letterSpacing: 'normal' },
        },
      }}>
      <Box sx={{ position: 'relative', px: 3, pt: 3.5, pb: 2.5, bgcolor: '#f3f9ec' }}>
        <IconButton onClick={onClose} aria-label="Close" sx={{ position: 'absolute', top: 10, right: 10 }}>
          <CloseRoundedIcon />
        </IconButton>
        <Box sx={{ width: 48, height: 48, borderRadius: 3, bgcolor: '#76BA1B', color: '#fff', display: 'grid', placeItems: 'center', mb: 1.5 }}>
          <VolunteerActivismRoundedIcon />
        </Box>
        <Typography id="donate-title" component="h2" sx={{ fontSize: '1.35rem', fontWeight: 700, color: '#1f2329' }}>
          Support our work
        </Typography>
        <Typography sx={{ color: '#4b5563', fontSize: '.9rem', mt: 0.5 }}>
          Donate by bank transfer to the foundation account below. Every contribution funds free healthcare, eye operations and relief.
        </Typography>
      </Box>

      <DialogContent sx={{ px: 3, pt: 2.5, overflow: 'visible' }}>
        <Box sx={{ p: 2, borderRadius: 3, border: '1px solid #e5e7eb', bgcolor: '#fafafa', mb: 2 }}>
          <Typography sx={{ fontSize: '.75rem', fontWeight: 600, letterSpacing: '.08em', textTransform: 'uppercase', color: '#6b7280' }}>
            Bank account number
          </Typography>
          <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1} sx={{ mt: 0.5 }}>
            <Typography sx={{ fontSize: { xs: '1.3rem', sm: '1.45rem' }, fontWeight: 700, fontVariantNumeric: 'tabular-nums', letterSpacing: '.04em', color: '#1f2329' }}>
              {BANK_DETAILS.accountNumber}
            </Typography>
            <Tooltip title={copied ? 'Copied!' : 'Copy account number'}>
              <Button
                onClick={copyAccount}
                variant={copied ? 'contained' : 'outlined'}
                size="small"
                startIcon={copied ? <CheckRoundedIcon /> : <ContentCopyRoundedIcon fontSize="small" />}
                aria-label="Copy bank account number"
                sx={{ flexShrink: 0, textTransform: 'none', fontWeight: 600, borderRadius: 2, ...(copied ? { bgcolor: '#2e7d32', '&:hover': { bgcolor: '#2e7d32' } } : { borderColor: '#d1d5db', color: '#1f2329' }) }}
              >
                {copied ? 'Copied' : 'Copy'}
              </Button>
            </Tooltip>
          </Stack>
          <Box role="status" aria-live="polite" sx={{ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' }}>
            {copied ? 'Account number copied to clipboard' : ''}
          </Box>
        </Box>

        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
          <AccountBalanceOutlinedIcon sx={{ fontSize: 18, color: '#6b7280' }} />
          <Typography sx={{ fontSize: '.8rem', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '.08em' }}>Bank details</Typography>
        </Stack>
        <Box>
          <Row label="Bank name" value={BANK_DETAILS.bankName} />
          <Row label="Branch name" value={BANK_DETAILS.branchName} />
          <Row label="Routing number" value={BANK_DETAILS.routingNumber} mono />
          <Row label="SWIFT code" value={BANK_DETAILS.swiftCode} mono />
          <Row label="Branch code" value={BANK_DETAILS.branchCode} mono />
        </Box>

        <Button fullWidth variant="contained" onClick={onClose} sx={{ mt: 3, mb: 1, py: 1.2, bgcolor: '#1f2329', textTransform: 'none', fontWeight: 600, borderRadius: 2.5, '&:hover': { bgcolor: '#000' } }}>
          Close
        </Button>
      </DialogContent>
    </Dialog>
  );
}
