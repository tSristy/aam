'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Box,
  InputAdornment,
  Pagination,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  TextField,
  Typography
} from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { apiFetch, qs } from '../../api/api';
import { tokens } from '../theme';
import { EmptyState, ErrorBlock, LoadingBlock } from './Feedback';

/**
 * Server-side list state: pagination, sorting, filters and a debounced search.
 * Only the visible page is ever requested from the API.
 */
export function useServerList(endpoint, { initialSort = '', initialOrder = 'desc', limit = 20, filters: initialFilters = {} } = {}) {
  const [sort, setSort] = useState({ by: initialSort, order: initialOrder });
  const [filters, setFilters] = useState(initialFilters);
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(search.trim()), 350);
    return () => clearTimeout(id);
  }, [search]);

  // The page resets to 1 whenever the query (filters/search/sort) changes.
  const queryKey = JSON.stringify({ endpoint, filters, debounced, sort, limit });
  const [pageState, setPageState] = useState({ key: queryKey, page: 1 });
  const page = pageState.key === queryKey ? pageState.page : 1;
  const setPage = useCallback((p) => setPageState({ key: queryKey, page: p }), [queryKey]);

  const requestKey = `${queryKey}|${page}|${reloadKey}`;
  const [result, setResult] = useState({ key: null, rows: [], meta: { page: 1, total: 0, total_pages: 1, limit }, error: '' });

  useEffect(() => {
    let active = true;
    const { endpoint: ep, filters: f, debounced: q, sort: so, limit: l } = JSON.parse(queryKey);
    apiFetch(`${ep}${qs({ ...f, search: q, sort: so.by, order: so.order, page, limit: l })}`)
      .then((res) => {
        if (!active) return;
        setResult({
          key: requestKey,
          rows: res.data || [],
          meta: res.meta || { page: 1, total: res.data?.length || 0, total_pages: 1, limit: l },
          error: ''
        });
      })
      .catch((error) => {
        if (active) setResult((r) => ({ ...r, key: requestKey, error: error.message }));
      });
    return () => {
      active = false;
    };
  }, [requestKey, queryKey, page]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);
  const toggleSort = useCallback(
    (by) => setSort((s) => ({ by, order: s.by === by && s.order === 'desc' ? 'asc' : 'desc' })),
    []
  );

  return {
    rows: result.rows,
    meta: result.meta,
    error: result.key === requestKey ? result.error : '',
    loading: result.key !== requestKey,
    page,
    setPage,
    sort,
    toggleSort,
    filters,
    setFilters,
    search,
    setSearch,
    reload
  };
}

export function SearchField({ value, onChange, placeholder = 'Search…', sx }) {
  return (
    <TextField
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      size="small"
      inputProps={{ 'aria-label': placeholder }}
      sx={{ minWidth: { xs: '100%', sm: 300 }, ...sx }}
      InputProps={{
        startAdornment: (
          <InputAdornment position="start">
            <SearchRoundedIcon sx={{ fontSize: 20, color: tokens.muted }} />
          </InputAdornment>
        )
      }}
    />
  );
}

/**
 * columns: [{ key, label, render?(row), sortable?, width?, align?, hideOn?: 'sm'|'md' }]
 */
export function DataTable({ list, columns, toolbar, onRowClick, empty, rowKey = 'id', minWidth = 720 }) {
  const { rows, meta, loading, error, sort, toggleSort, page, setPage, reload } = list;
  const display = (col) => (col.hideOn ? { display: { xs: 'none', [col.hideOn]: 'table-cell' } } : {});

  return (
    <Paper sx={{ border: `1px solid ${tokens.border}`, borderRadius: `${tokens.radius}px`, overflow: 'hidden' }}>
      {toolbar && (
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} sx={{ p: 2, borderBottom: `1px solid ${tokens.border}` }} alignItems={{ md: 'center' }}>
          {toolbar}
        </Stack>
      )}

      {error ? (
        <Box sx={{ p: 2 }}>
          <ErrorBlock message={error} onRetry={reload} />
        </Box>
      ) : loading && !rows.length ? (
        <LoadingBlock rows={6} />
      ) : !rows.length ? (
        empty || <EmptyState />
      ) : (
        <TableContainer sx={{ opacity: loading ? 0.55 : 1, transition: 'opacity .15s' }}>
          <Table sx={{ minWidth: { md: minWidth } }} size="medium">
            <TableHead>
              <TableRow>
                {columns.map((col) => (
                  <TableCell key={col.key} align={col.align} sx={{ width: col.width, ...display(col) }}>
                    {col.sortable ? (
                      <TableSortLabel active={sort.by === col.key} direction={sort.by === col.key ? sort.order : 'desc'} onClick={() => toggleSort(col.key)}>
                        {col.label}
                      </TableSortLabel>
                    ) : (
                      col.label
                    )}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row) => (
                <TableRow
                  key={row[rowKey]}
                  hover={Boolean(onRowClick)}
                  onClick={onRowClick ? (e) => !e.target.closest('button,a,[role=menuitem]') && onRowClick(row) : undefined}
                  sx={{ cursor: onRowClick ? 'pointer' : 'default', '&:last-child td': { borderBottom: 0 } }}
                >
                  {columns.map((col) => (
                    <TableCell key={col.key} align={col.align} sx={display(col)}>
                      {col.render ? col.render(row) : row[col.key] ?? '—'}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {meta.total > 0 && (
        <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems="center" spacing={1} sx={{ px: 2, py: 1.5, borderTop: `1px solid ${tokens.border}` }}>
          <Typography variant="caption" color="text.secondary">
            {(meta.page - 1) * meta.limit + 1}–{Math.min(meta.page * meta.limit, meta.total)} of {meta.total}
          </Typography>
          {meta.total_pages > 1 && (
            <Pagination count={meta.total_pages} page={page} onChange={(_e, p) => setPage(p)} shape="rounded" size="small" />
          )}
        </Stack>
      )}
    </Paper>
  );
}
