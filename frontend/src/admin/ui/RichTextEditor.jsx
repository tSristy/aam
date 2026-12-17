'use client';

import { useEffect, useState } from 'react';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import TextAlign from '@tiptap/extension-text-align';
import { Placeholder } from '@tiptap/extensions';
import { Fragment, Slice } from '@tiptap/pm/model';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  MenuItem,
  Select,
  TextField,
  Tooltip
} from '@mui/material';
import FormatBoldRoundedIcon from '@mui/icons-material/FormatBoldRounded';
import FormatItalicRoundedIcon from '@mui/icons-material/FormatItalicRounded';
import FormatUnderlinedRoundedIcon from '@mui/icons-material/FormatUnderlinedRounded';
import StrikethroughSRoundedIcon from '@mui/icons-material/StrikethroughSRounded';
import FormatListBulletedRoundedIcon from '@mui/icons-material/FormatListBulletedRounded';
import FormatListNumberedRoundedIcon from '@mui/icons-material/FormatListNumberedRounded';
import FormatQuoteRoundedIcon from '@mui/icons-material/FormatQuoteRounded';
import FormatAlignLeftRoundedIcon from '@mui/icons-material/FormatAlignLeftRounded';
import FormatAlignCenterRoundedIcon from '@mui/icons-material/FormatAlignCenterRounded';
import FormatAlignRightRoundedIcon from '@mui/icons-material/FormatAlignRightRounded';
import FormatAlignJustifyRoundedIcon from '@mui/icons-material/FormatAlignJustifyRounded';
import LinkRoundedIcon from '@mui/icons-material/LinkRounded';
import LinkOffRoundedIcon from '@mui/icons-material/LinkOffRounded';
import HorizontalRuleRoundedIcon from '@mui/icons-material/HorizontalRuleRounded';
import UndoRoundedIcon from '@mui/icons-material/UndoRounded';
import RedoRoundedIcon from '@mui/icons-material/RedoRounded';
import FormatClearRoundedIcon from '@mui/icons-material/FormatClearRounded';
import { tokens } from '../theme';

function ToolButton({ title, active, disabled, onClick, children }) {
  return (
    <Tooltip title={title}>
      <span>
        <IconButton
          size="small"
          aria-label={title}
          aria-pressed={active}
          disabled={disabled}
          onMouseDown={(e) => e.preventDefault()}
          onClick={onClick}
          sx={{ borderRadius: 1.5, color: active ? '#fff' : tokens.text, bgcolor: active ? tokens.ink : 'transparent', '&:hover': { bgcolor: active ? tokens.ink : tokens.subtle } }}
        >
          {children}
        </IconButton>
      </span>
    </Tooltip>
  );
}

export default function RichTextEditor({ value, onChange, error, placeholder = 'Write the article…' }) {
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');

  const editor = useEditor({
    immediatelyRender: false, // required for Next.js SSR
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        link: { openOnClick: false, autolink: true, protocols: ['mailto', 'tel'], HTMLAttributes: { rel: 'noopener noreferrer nofollow' } }
      }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Placeholder.configure({ placeholder })
    ],
    content: value || '',
    editorProps: {
      attributes: { 'aria-label': 'Article body' },
      // Pasted plain text: every line becomes its own paragraph (the default
      // joins single lines with <br>, so a heading would cover all of them).
      clipboardTextParser: (text, _context, _plain, view) => {
        const { schema } = view.state;
        const lines = text.replace(/\r\n?/g, '\n').split('\n');
        const paragraphs = lines.map((line) => schema.nodes.paragraph.create(null, line ? schema.text(line) : null));
        return new Slice(Fragment.from(paragraphs), 1, 1);
      }
    },
    onUpdate: ({ editor: e }) => onChange(e.isEmpty ? '' : e.getHTML())
  });

  // Load content that arrives after mount (edit form fetch).
  useEffect(() => {
    if (editor && value !== undefined && value !== editor.getHTML() && !editor.isFocused) {
      editor.commands.setContent(value || '', { emitUpdate: false });
    }
  }, [editor, value]);

  const state = useEditorState({
    editor,
    selector: ({ editor: e }) =>
      e
        ? {
            bold: e.isActive('bold'),
            italic: e.isActive('italic'),
            underline: e.isActive('underline'),
            strike: e.isActive('strike'),
            bullet: e.isActive('bulletList'),
            ordered: e.isActive('orderedList'),
            quote: e.isActive('blockquote'),
            link: e.isActive('link'),
            block: e.isActive('heading', { level: 2 }) ? 'h2' : e.isActive('heading', { level: 3 }) ? 'h3' : e.isActive('heading', { level: 4 }) ? 'h4' : 'p',
            align: ['center', 'right', 'justify'].find((a) => e.isActive({ textAlign: a })) || 'left',
            canUndo: e.can().undo(),
            canRedo: e.can().redo()
          }
        : null
  });

  const chain = () => editor.chain().focus();

  // Lines joined with Shift+Enter (<br>) share one paragraph. Before changing
  // the block type, turn those line breaks into separate paragraphs, so
  // Heading/Paragraph only applies to the line(s) actually selected.
  const splitLineBreaks = ({ tr, state }) => {
    const { from, to } = state.selection;
    const breaks = [];
    state.doc.nodesBetween(from, to, (node, pos) => {
      if (!node.isTextblock) return true;
      node.forEach((child, offset) => {
        if (child.type.name === 'hardBreak') breaks.push(pos + 1 + offset);
      });
      return false;
    });
    breaks.sort((a, b) => b - a).forEach((pos) => {
      tr.delete(pos, pos + 1);
      tr.split(pos);
    });
    return true;
  };

  const setBlock = (block) => {
    if (block === 'p') chain().command(splitLineBreaks).setParagraph().run();
    else chain().command(splitLineBreaks).setHeading({ level: Number(block.slice(1)) }).run();
  };

  const openLink = () => {
    setLinkUrl(editor.getAttributes('link').href || 'https://');
    setLinkOpen(true);
  };
  const applyLink = () => {
    const url = linkUrl.trim();
    if (!url || url === 'https://') chain().extendMarkRange('link').unsetLink().run();
    else if (/^(https?:\/\/|mailto:|tel:)/i.test(url)) chain().extendMarkRange('link').setLink({ href: url }).run();
    setLinkOpen(false);
  };

  return (
    <Box sx={{ border: `1px solid ${error ? '#d93f3f' : tokens.borderStrong}`, borderRadius: 2.5, overflow: 'hidden', bgcolor: '#fff', '&:focus-within': { borderColor: error ? '#d93f3f' : tokens.ink } }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 0.25, p: 0.75, borderBottom: `1px solid ${tokens.border}`, bgcolor: tokens.subtle, position: 'sticky', top: 0, zIndex: 1 }}>
        <Select
          size="small"
          value={state?.block || 'p'}
          onChange={(e) => setBlock(e.target.value)}
          disabled={!editor}
          inputProps={{ 'aria-label': 'Text style' }}
          sx={{ minWidth: 128, mr: 0.5, bgcolor: '#fff', '& .MuiSelect-select': { py: 0.6, fontSize: '.85rem' } }}
        >
          <MenuItem value="p">Paragraph</MenuItem>
          <MenuItem value="h2">Heading 1</MenuItem>
          <MenuItem value="h3">Heading 2</MenuItem>
          <MenuItem value="h4">Heading 3</MenuItem>
        </Select>
        <ToolButton title="Bold (Ctrl+B)" active={state?.bold} onClick={() => chain().toggleBold().run()}><FormatBoldRoundedIcon fontSize="small" /></ToolButton>
        <ToolButton title="Italic (Ctrl+I)" active={state?.italic} onClick={() => chain().toggleItalic().run()}><FormatItalicRoundedIcon fontSize="small" /></ToolButton>
        <ToolButton title="Underline (Ctrl+U)" active={state?.underline} onClick={() => chain().toggleUnderline().run()}><FormatUnderlinedRoundedIcon fontSize="small" /></ToolButton>
        <ToolButton title="Strikethrough" active={state?.strike} onClick={() => chain().toggleStrike().run()}><StrikethroughSRoundedIcon fontSize="small" /></ToolButton>
        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
        <ToolButton title="Bulleted list" active={state?.bullet} onClick={() => chain().toggleBulletList().run()}><FormatListBulletedRoundedIcon fontSize="small" /></ToolButton>
        <ToolButton title="Numbered list" active={state?.ordered} onClick={() => chain().toggleOrderedList().run()}><FormatListNumberedRoundedIcon fontSize="small" /></ToolButton>
        <ToolButton title="Quote" active={state?.quote} onClick={() => chain().toggleBlockquote().run()}><FormatQuoteRoundedIcon fontSize="small" /></ToolButton>
        <ToolButton title="Divider line" onClick={() => chain().setHorizontalRule().run()}><HorizontalRuleRoundedIcon fontSize="small" /></ToolButton>
        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
        <ToolButton title="Align left" active={state?.align === 'left'} onClick={() => chain().setTextAlign('left').run()}><FormatAlignLeftRoundedIcon fontSize="small" /></ToolButton>
        <ToolButton title="Align center" active={state?.align === 'center'} onClick={() => chain().setTextAlign('center').run()}><FormatAlignCenterRoundedIcon fontSize="small" /></ToolButton>
        <ToolButton title="Align right" active={state?.align === 'right'} onClick={() => chain().setTextAlign('right').run()}><FormatAlignRightRoundedIcon fontSize="small" /></ToolButton>
        <ToolButton title="Justify" active={state?.align === 'justify'} onClick={() => chain().setTextAlign('justify').run()}><FormatAlignJustifyRoundedIcon fontSize="small" /></ToolButton>
        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
        <ToolButton title="Add link" active={state?.link} onClick={openLink}><LinkRoundedIcon fontSize="small" /></ToolButton>
        <ToolButton title="Remove link" disabled={!state?.link} onClick={() => chain().unsetLink().run()}><LinkOffRoundedIcon fontSize="small" /></ToolButton>
        <ToolButton title="Clear formatting" onClick={() => chain().unsetAllMarks().clearNodes().run()}><FormatClearRoundedIcon fontSize="small" /></ToolButton>
        <Box sx={{ flex: 1 }} />
        <ToolButton title="Undo" disabled={!state?.canUndo} onClick={() => chain().undo().run()}><UndoRoundedIcon fontSize="small" /></ToolButton>
        <ToolButton title="Redo" disabled={!state?.canRedo} onClick={() => chain().redo().run()}><RedoRoundedIcon fontSize="small" /></ToolButton>
      </Box>

      <Box
        sx={{
          px: 2,
          py: 1.5,
          minHeight: 280,
          maxHeight: 620,
          overflowY: 'auto',
          fontSize: '.95rem',
          lineHeight: 1.7,
          '& .tiptap': { outline: 'none', minHeight: 250 },
          '& .tiptap p.is-editor-empty:first-of-type::before': { content: 'attr(data-placeholder)', color: '#9aa0a8', float: 'left', pointerEvents: 'none', height: 0 },
          '& h2': { fontSize: '1.45rem', fontWeight: 700, m: '1em 0 .4em' },
          '& h3': { fontSize: '1.2rem', fontWeight: 700, m: '1em 0 .4em' },
          '& h4': { fontSize: '1.05rem', fontWeight: 700, m: '1em 0 .4em' },
          '& p': { m: '0 0 .75em' },
          '& blockquote': { borderLeft: `3px solid ${tokens.borderStrong}`, m: '0 0 .75em', pl: 2, color: tokens.muted },
          '& a': { color: '#1a56db', textDecoration: 'underline' },
          '& ul, & ol': { pl: 3 },
          '& hr': { border: 0, borderTop: `1px solid ${tokens.border}`, my: 2 }
        }}
      >
        <EditorContent editor={editor} />
      </Box>

      <Dialog open={linkOpen} onClose={() => setLinkOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Link</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), applyLink())}
            placeholder="https://example.com"
            helperText="Use http(s)://, mailto: or tel:. Leave empty to remove the link."
            sx={{ mt: 0.5 }}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button variant="outlined" onClick={() => setLinkOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={applyLink}>Apply</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
