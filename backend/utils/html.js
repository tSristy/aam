import sanitizeHtml from 'sanitize-html';

const ALIGN = /^(left|right|center|justify)$/;

// Allow-list matching the toolbar of the admin rich-text editor.
const OPTIONS = {
  allowedTags: [
    'p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'strike', 'mark', 'sub', 'sup',
    'h2', 'h3', 'h4', 'blockquote', 'ul', 'ol', 'li', 'a', 'hr', 'code', 'pre', 'span'
  ],
  allowedAttributes: {
    a: ['href', 'target', 'rel'],
    p: ['style'],
    h2: ['style'],
    h3: ['style'],
    h4: ['style'],
    li: ['style'],
    blockquote: ['style']
  },
  allowedStyles: {
    '*': { 'text-align': [ALIGN] }
  },
  allowedSchemes: ['http', 'https', 'mailto', 'tel'],
  allowProtocolRelative: false,
  transformTags: {
    h1: 'h2',
    a: (tagName, attribs) => {
      const external = /^https?:\/\//i.test(attribs.href || '');
      return {
        tagName,
        attribs: {
          href: attribs.href,
          ...(external ? { target: '_blank', rel: 'noopener noreferrer nofollow' } : {})
        }
      };
    }
  }
};

export function sanitizeRichText(html) {
  if (html === undefined || html === null) return null;
  const clean = sanitizeHtml(String(html), OPTIONS).trim();
  // Editors produce "<p></p>" for an empty document.
  return toPlainText(clean) ? clean : null;
}

export function looksLikeHtml(value = '') {
  return /<\/?[a-z][\s\S]*>/i.test(String(value));
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Legacy posts stored plain text with newlines. Render them as paragraphs.
export function plainTextToHtml(text = '') {
  return String(text)
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => `<p>${escapeHtml(block).replace(/\n/g, '<br>')}</p>`)
    .join('');
}

/** Safe HTML for any stored body, legacy plain text included. */
export function renderableHtml(content) {
  if (!content) return '';
  return looksLikeHtml(content) ? sanitizeHtml(String(content), OPTIONS) : plainTextToHtml(content);
}

const ENTITIES = { '&nbsp;': ' ', '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&#x27;': "'" };

export function toPlainText(html) {
  if (html === undefined || html === null) return '';
  return String(html)
    .replace(/<(br|\/p|\/h[1-6]|\/li|\/blockquote)\s*\/?>/gi, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/&(nbsp|amp|lt|gt|quot|#39|#x27);/g, (m) => ENTITIES[m] || m)
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * ~200-character plain-text excerpt. Cuts at the last word boundary before the
 * limit and adds an ellipsis only when the text was shortened.
 */
export function generateExcerpt(html, limit = 200) {
  const text = toPlainText(html);
  if (!text) return null;
  if (text.length <= limit) return text;
  const slice = text.slice(0, limit + 1);
  const lastSpace = slice.lastIndexOf(' ');
  // Avoid cutting a word unless a single word is longer than ~60% of the limit.
  const cut = lastSpace > limit * 0.6 ? slice.slice(0, lastSpace) : text.slice(0, limit);
  return `${cut.replace(/[\s.,;:!?\-–—]+$/u, '')}…`;
}
