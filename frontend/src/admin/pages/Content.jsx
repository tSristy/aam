'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { Alert, Box, Button, Chip, CircularProgress, IconButton, MenuItem, Stack, TextField, Tooltip, Typography } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import PhotoLibraryOutlinedIcon from '@mui/icons-material/PhotoLibraryOutlined';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import { apiFetch } from '../../api/api';
import { PERMS } from '../../context/AuthContext';
import { PLACEMENT_OPTIONS, formatDate, formatDateTime } from '../../lib/format';
import { RequirePermission } from '../ProtectedRoute';
import { tokens } from '../theme';
import { DataTable, SearchField, useServerList } from '../ui/DataTable';
import { EmptyState, ErrorBlock, LoadingBlock, useFeedback } from '../ui/Feedback';
import { CheckboxGroup, ComboInput, DateInput, FormGrid, SelectInput, SwitchRow, TagsInput, TextInput } from '../ui/Fields';
import ImageManager, { appendImagePayload, toImageItems } from '../ui/ImageManager';
import { Card, PageHeader, StatusChip } from '../ui/Layout';
import RichTextEditor from '../ui/RichTextEditor';

export const ARTICLE_CATEGORIES = ['Community', 'Health', 'Education', 'Awareness', 'Volunteer Stories', 'Women & Children', 'Relief & Welfare'];
export const TAG_OPTIONS = ['Article', 'News', 'Story', 'Resource'];
export const SOURCE_OPTIONS = ['Community Voice', 'Research', 'Personal'];
export const LOCATION_OPTIONS = ['Phulpur, Mymensingh, Bangladesh', 'Dhaka, Bangladesh'];
export const MOMENT_CATEGORIES = ['Healthcare', 'Education', 'Relief & Welfare', 'Winter Support', 'Legacy & Family'];

const CONFIG = {
  news: {
    title: 'Articles',
    singular: 'article',
    base: '/admin/news',
    publicBase: '/news-articles',
    perm: PERMS.ARTICLES,
    icon: ArticleOutlinedIcon,
    subtitle: 'News, stories and resources. Articles are listed newest first by publication date.'
  },
  moment: {
    title: 'Moments',
    singular: 'moment',
    base: '/admin/moments',
    publicBase: '/moments',
    perm: PERMS.MOMENTS,
    icon: PhotoLibraryOutlinedIcon,
    subtitle: 'Photo galleries from programmes and events, shown on the Moments page.'
  }
};

function Thumb({ src }) {
  return (
    <Box sx={{ width: 52, height: 40, borderRadius: 1.5, overflow: 'hidden', bgcolor: tokens.subtle, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
      {src ? <Box component="img" src={src} alt="" loading="lazy" sx={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <ImageOutlinedIcon sx={{ fontSize: 18, color: tokens.muted }} />}
    </Box>
  );
}

// ---------------- list ----------------

function ContentListInner({ type }) {
  const cfg = CONFIG[type];
  const router = useRouter();
  const params = useSearchParams();
  const { confirm, notify } = useFeedback();
  const list = useServerList('/admin/content', { filters: { type }, limit: 15 });
  const { setSearch } = list;

  const urlSearch = params.get('search') || '';
  useEffect(() => {
    setSearch(urlSearch);
  }, [urlSearch, setSearch]);

  const remove = (row) =>
    confirm({
      title: `Delete ${cfg.singular}?`,
      message: `"${row.title}" and its ${row.images.length} image(s) will be permanently deleted.`,
      confirmLabel: 'Delete',
      onConfirm: async () => {
        await apiFetch(`/admin/content/${row.id}`, { method: 'DELETE' });
        notify(`${cfg.singular[0].toUpperCase()}${cfg.singular.slice(1)} deleted.`);
        list.reload();
      }
    });

  const actions = {
    key: 'actions',
    label: '',
    align: 'right',
    width: 132,
    render: (r) => (
      <Stack direction="row" spacing={0.5} justifyContent="flex-end">
        {r.status === 'published' && (
          <Tooltip title="View on website"><IconButton size="small" component="a" href={`${cfg.publicBase}/${encodeURIComponent(r.slug)}`} target="_blank" aria-label="View on website"><OpenInNewRoundedIcon fontSize="small" /></IconButton></Tooltip>
        )}
        <Tooltip title="Edit"><IconButton size="small" component={Link} href={`${cfg.base}/${r.id}/edit`} aria-label={`Edit ${r.title}`}><EditOutlinedIcon fontSize="small" /></IconButton></Tooltip>
        <Tooltip title="Delete"><IconButton size="small" onClick={() => remove(r)} aria-label={`Delete ${r.title}`} sx={{ color: 'error.main' }}><DeleteOutlineRoundedIcon fontSize="small" /></IconButton></Tooltip>
      </Stack>
    )
  };

  const columns =
    type === 'news'
      ? [
          {
            key: 'title',
            label: 'Article',
            render: (r) => (
              <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 260 }}>
                <Thumb src={r.images[0]?.thumb_url} />
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap title={r.title}>{r.title}</Typography>
                  <Typography variant="caption" color="text.secondary">{r.category || 'Uncategorised'}{r.source ? ` · ${r.source}` : ''}</Typography>
                </Box>
              </Stack>
            )
          },
          {
            key: 'placements',
            label: 'Placement',
            hideOn: 'md',
            render: (r) => (
              <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                {r.is_top_news && <Chip size="small" label="Top News" sx={{ bgcolor: tokens.pastel.peach, color: '#b45309' }} />}
                {r.placements.map((p) => <Chip key={p} size="small" label={PLACEMENT_OPTIONS.find((o) => o.value === p)?.label} sx={{ bgcolor: tokens.pastel.mint }} />)}
                {!r.is_top_news && !r.placements.length && <Typography variant="caption" color="text.secondary">News page only</Typography>}
              </Stack>
            )
          },
          { key: 'status', label: 'Status', render: (r) => <StatusChip status={r.status} /> },
          { key: 'published_at', label: 'Published', render: (r) => <Box component="span" sx={{ color: tokens.muted, whiteSpace: 'nowrap' }}>{r.status === 'published' ? formatDateTime(r.published_at) : '—'}</Box> },
          actions
        ]
      : [
          {
            key: 'title',
            label: 'Moment',
            render: (r) => (
              <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 240 }}>
                <Thumb src={r.images[0]?.thumb_url} />
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>{r.location || r.title}</Typography>
                  <Typography variant="caption" color="text.secondary">{r.images.length} image{r.images.length === 1 ? '' : 's'}</Typography>
                </Box>
              </Stack>
            )
          },
          { key: 'year', label: 'Year', render: (r) => r.year || '—' },
          { key: 'moment_date', label: 'Date', hideOn: 'md', render: (r) => (r.moment_date ? formatDate(r.moment_date) : '—') },
          { key: 'status', label: 'Status', render: (r) => <StatusChip status={r.status} /> },
          actions
        ];

  return (
    <RequirePermission permission={cfg.perm}>
      <PageHeader
        title={cfg.title}
        subtitle={cfg.subtitle}
        actions={<Button variant="contained" component={Link} href={`${cfg.base}/new`} startIcon={<AddRoundedIcon />}>New {cfg.singular}</Button>}
      />
      <DataTable
        list={list}
        columns={columns}
        onRowClick={(r) => router.push(`${cfg.base}/${r.id}/edit`)}
        toolbar={
          <>
            <SearchField value={list.search} onChange={setSearch} placeholder={type === 'news' ? 'Search articles by title or category' : 'Search moments by location'} sx={{ flex: 1, maxWidth: { md: 420 } }} />
            <TextField select size="small" value={list.filters.status || ''} onChange={(e) => list.setFilters((f) => ({ ...f, status: e.target.value }))} SelectProps={{ displayEmpty: true }} sx={{ minWidth: 160 }} inputProps={{ 'aria-label': 'Filter by status' }}>
              <MenuItem value="">All statuses</MenuItem>
              <MenuItem value="published">Published</MenuItem>
              <MenuItem value="draft">Draft</MenuItem>
            </TextField>
            {type === 'news' && (
              <TextField select size="small" value={list.filters.placement || (list.filters.top_news ? 'top_news' : '')} onChange={(e) => {
                const v = e.target.value;
                list.setFilters((f) => ({ ...f, placement: v && v !== 'top_news' ? v : '', top_news: v === 'top_news' ? '1' : '' }));
              }} SelectProps={{ displayEmpty: true }} sx={{ minWidth: 200 }} inputProps={{ 'aria-label': 'Filter by placement' }}>
                <MenuItem value="">All placements</MenuItem>
                <MenuItem value="top_news">Top News</MenuItem>
                {PLACEMENT_OPTIONS.map((p) => <MenuItem key={p.value} value={p.value}>{p.label}</MenuItem>)}
              </TextField>
            )}
          </>
        }
        empty={<EmptyState icon={cfg.icon} title={`No ${cfg.title.toLowerCase()} found`} action={<Button variant="contained" component={Link} href={`${cfg.base}/new`} startIcon={<AddRoundedIcon />}>New {cfg.singular}</Button>} />}
      />
    </RequirePermission>
  );
}

// ---------------- editor ----------------

const EMPTY_NEWS = { title: '', category: '', tags: [], source: '', content: '', is_top_news: false, placements: [], status: 'published' };
const EMPTY_MOMENT = { title: '', location: '', moment_date: '', category: '', placements: [], status: 'published' };

function ContentEditorInner({ type }) {
  const cfg = CONFIG[type];
  const { id } = useParams();
  const router = useRouter();
  const { notify } = useFeedback();
  const editing = Boolean(id);
  const [form, setForm] = useState(type === 'news' ? EMPTY_NEWS : EMPTY_MOMENT);
  const [images, setImages] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(editing);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [post, setPost] = useState(null);

  useEffect(() => {
    if (!editing) return;
    apiFetch(`/admin/content/${id}`)
      .then(({ data }) => {
        if (data.type !== type) throw new Error(`This item is not ${type === 'news' ? 'an article' : 'a moment'}.`);
        setPost(data);
        setImages(toImageItems(data.images));
        setForm(
          type === 'news'
            ? { title: data.title, category: data.category || '', tags: data.tags || [], source: data.source || '', content: data.content || '', is_top_news: data.is_top_news, placements: data.placements || [], status: data.status }
            : { title: data.title, location: data.location || '', moment_date: data.moment_date || (data.year && /^\d{4}$/.test(data.year) ? `${data.year}-01-01` : ''), category: data.category || '', placements: data.placements || [], status: data.status }
        );
      })
      .catch((err) => setLoadError(err.message))
      .finally(() => setLoading(false));
  }, [editing, id, type]);

  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value?.target ? value.target.value : value }));

  const validate = () => {
    const next = {};
    if (type === 'news') {
      if (!form.title.trim()) next.title = 'Article title is required.';
      if (!form.content || !form.content.replace(/<[^>]*>/g, '').trim()) next.content = 'Write the article body.';
    } else {
      if (!form.location.trim()) next.location = 'Location is required.';
      if (!form.moment_date) next.moment_date = 'Choose the date of the moment.';
      if (!images.length) next.images = 'Add at least one image.';
    }
    setErrors(next);
    return !Object.keys(next).length;
  };

  const submit = async (status) => {
    if (saving) return;
    if (!validate()) {
      notify('Please fix the highlighted fields.', 'error');
      return;
    }
    setSaving(true);
    const body = new FormData();
    if (!editing) body.append('type', type);
    body.append('status', status);
    if (type === 'news') {
      body.append('title', form.title);
      body.append('category', form.category);
      body.append('source', form.source);
      body.append('content', form.content);
      body.append('tags', JSON.stringify(form.tags));
      body.append('placements', JSON.stringify(form.placements));
      body.append('is_top_news', String(form.is_top_news));
    } else {
      body.append('title', form.title);
      body.append('location', form.location);
      body.append('moment_date', form.moment_date);
      body.append('category', form.category);
      body.append('placements', JSON.stringify(form.placements));
    }
    appendImagePayload(body, images);

    try {
      const res = await apiFetch(editing ? `/admin/content/${id}` : '/admin/content', { method: editing ? 'PUT' : 'POST', body });
      notify(status === 'draft' ? 'Saved as draft.' : editing ? 'Changes published.' : `${cfg.singular[0].toUpperCase()}${cfg.singular.slice(1)} published.`);
      router.push(cfg.base);
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      notify(err.message, 'error');
      setSaving(false);
    }
  };

  const header = (
    <PageHeader
      backHref={cfg.base}
      backLabel={cfg.title}
      title={editing ? `Edit ${cfg.singular}` : `New ${cfg.singular}`}
      subtitle={post ? `Last updated ${formatDateTime(post.updated_at)}` : undefined}
      actions={
        post?.status === 'published' && (
          <Button variant="outlined" component="a" href={`${cfg.publicBase}/${encodeURIComponent(post.slug)}`} target="_blank" startIcon={<OpenInNewRoundedIcon />}>View on website</Button>
        )
      }
    />
  );

  if (loadError) return <RequirePermission permission={cfg.perm}>{header}<ErrorBlock message={loadError} /></RequirePermission>;
  if (loading) return <RequirePermission permission={cfg.perm}>{header}<Card><LoadingBlock rows={6} /></Card></RequirePermission>;

  const actionBar = (
    <Stack direction={{ xs: 'column-reverse', sm: 'row' }} spacing={1.5} justifyContent="flex-end" sx={{ mt: 2.5 }}>
      <Button variant="outlined" component={Link} href={cfg.base} disabled={saving}>Cancel</Button>
      <Button variant="outlined" onClick={() => submit('draft')} disabled={saving}>Save as draft</Button>
      <Button variant="contained" onClick={() => submit('published')} disabled={saving} startIcon={saving ? <CircularProgress size={16} color="inherit" /> : null}>
        {saving ? 'Saving…' : form.status === 'published' && editing ? 'Update' : 'Publish'}
      </Button>
    </Stack>
  );

  return (
    <RequirePermission permission={cfg.perm}>
      {header}
      <Box component="form" noValidate onSubmit={(e) => { e.preventDefault(); submit('published'); }}>
        {type === 'news' ? (
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) 340px' }, gap: 2.5, alignItems: 'start' }}>
            <Stack spacing={2.5} sx={{ minWidth: 0 }}>
              <Card title="Article">
                <Stack spacing={2.25}>
                  <TextInput label="Article title" required value={form.title} onChange={set('title')} error={errors.title} inputProps={{ maxLength: 220 }} />
                  <FormGrid>
                    <SelectInput label="Category" value={form.category} onChange={set('category')} options={ARTICLE_CATEGORIES} placeholder="Select a category" />
                    <ComboInput label="Source" value={form.source} onChange={set('source')} options={SOURCE_OPTIONS} placeholder="Choose or type a source" />
                  </FormGrid>
                  <TagsInput label="Tags" value={form.tags} onChange={set('tags')} options={TAG_OPTIONS} hint="Pick from the list or type a custom tag and press Enter." />
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.75 }}>
                      Full body description<Box component="span" sx={{ color: 'error.main', ml: 0.25 }}>*</Box>
                    </Typography>
                    <RichTextEditor value={form.content} onChange={set('content')} error={errors.content} />
                    <Typography variant="caption" color={errors.content ? 'error' : 'text.secondary'} sx={{ display: 'block', mt: 0.5 }}>
                      {errors.content || 'The short description shown on article cards is generated automatically from the first ~200 characters.'}
                    </Typography>
                  </Box>
                </Stack>
              </Card>
              <Card title="Images">
                <ImageManager items={images} onChange={setImages} error={errors.images} />
              </Card>
            </Stack>

            <Stack spacing={2.5} sx={{ position: { lg: 'sticky' }, top: { lg: 88 } }}>
              <Card title="Where it appears" subtitle="Every published article appears on the News & Articles page.">
                <Stack spacing={2}>
                  <SwitchRow label="Add to Top News" description="Featured in the Top News section and on /top-news." checked={form.is_top_news} onChange={set('is_top_news')} />
                  <CheckboxGroup label="Programme pages" value={form.placements} onChange={set('placements')} options={PLACEMENT_OPTIONS} hint="Choose any number. The article appears in the Stories section of each page." />
                </Stack>
              </Card>
              {post?.excerpt && (
                <Card title="Generated summary">
                  <Typography variant="body2" color="text.secondary">{post.excerpt}</Typography>
                </Card>
              )}
            </Stack>
          </Box>
        ) : (
          <Stack spacing={2.5} sx={{ maxWidth: 960 }}>
            <Card title="Moment details" subtitle="Moments have no description — just where, when and the photos.">
              <Stack spacing={2.25}>
                <FormGrid>
                  <ComboInput label="Location" required value={form.location} onChange={set('location')} options={LOCATION_OPTIONS} error={errors.location} placeholder="Choose or type a location" />
                  <DateInput label="Date" required value={form.moment_date} onChange={set('moment_date')} error={errors.moment_date} hint={form.moment_date ? `Shown as ${form.moment_date.slice(0, 4)} on the website.` : 'The year is shown on the website.'} />
                </FormGrid>
                <FormGrid>
                  <TextInput label="Title (optional)" value={form.title} onChange={set('title')} placeholder={form.location ? `${form.location}${form.moment_date ? ` · ${form.moment_date.slice(0, 4)}` : ''}` : 'Defaults to “Location · Year”'} />
                  <SelectInput label="Category (optional)" value={form.category} onChange={set('category')} options={['', ...MOMENT_CATEGORIES].map((c) => ({ value: c, label: c || 'None' }))} placeholder="None" />
                </FormGrid>
              </Stack>
            </Card>
            <Card title="Photos">
              <ImageManager items={images} onChange={setImages} error={errors.images} label="Photos" />
            </Card>
            <Card title="Programme pages" subtitle="Optional. The photos also appear in the gallery of the chosen programme pages.">
              <CheckboxGroup value={form.placements} onChange={set('placements')} options={PLACEMENT_OPTIONS} />
            </Card>
          </Stack>
        )}
        {Object.keys(errors).length > 0 && <Alert severity="error" sx={{ mt: 2.5, borderRadius: 2.5 }}>Please fix the highlighted fields before saving.</Alert>}
        {actionBar}
      </Box>
    </RequirePermission>
  );
}

// Guard first so no data is requested without permission.
export function ContentList({ type }) {
  return (
    <RequirePermission permission={CONFIG[type].perm}>
      <ContentListInner type={type} />
    </RequirePermission>
  );
}

// Guard first so no data is requested without permission.
export function ContentEditor({ type }) {
  return (
    <RequirePermission permission={CONFIG[type].perm}>
      <ContentEditorInner type={type} />
    </RequirePermission>
  );
}
