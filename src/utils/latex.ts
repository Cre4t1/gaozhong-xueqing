import katex from 'katex';

export function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function tryRender(tex: string, displayMode: boolean): string {
  try {
    return katex.renderToString(tex.trim(), {
      displayMode,
      throwOnError: false,
      strict: false,
      trust: false,
    });
  } catch {
    return `<code>${escapeHtml(tex)}</code>`;
  }
}

/**
 * Safely renders mixed Chinese text and LaTeX ($...$ or $$...$$) using bundled offline KaTeX.
 */
export function renderMixedLatex(input: string): string {
  if (!input) return '';
  const regex = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g;
  let lastIndex = 0;
  let out = '';
  let match: RegExpExecArray | null;

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      out += escapeHtml(input.slice(lastIndex, match.index)).replace(/\n/g, '<br/>');
    }
    const token = match[0];
    if (token.startsWith('$$') && token.endsWith('$$')) {
      out += `<div class="my-1.5 overflow-x-auto text-center">${tryRender(token.slice(2, -2), true)}</div>`;
    } else {
      out += tryRender(token.slice(1, -1), false);
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < input.length) {
    out += escapeHtml(input.slice(lastIndex)).replace(/\n/g, '<br/>');
  }
  return out;
}

/**
 * Renders a pure LaTeX formula line (for knowledge point formula cards).
 */
export function renderFormula(tex: string, displayMode = false): string {
  return tryRender(tex, displayMode);
}

/**
 * Renders a knowledge point formula/framework card in either pure LaTeX or mixed prose+LaTeX mode.
 */
export function renderKpFormula(
  text: string,
  format: 'latex' | 'mixed',
  displayMode = false
): string {
  if (format === 'latex' && !text.includes('$')) {
    return renderFormula(text, displayMode);
  }
  return `<div class="leading-relaxed">${renderMixedLatex(text)}</div>`;
}
