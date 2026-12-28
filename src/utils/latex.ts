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
  const regex = /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\$[^$\n]+?\$|\\\([\s\S]+?\\\))/g;
  let lastIndex = 0;
  let out = '';
  let match: RegExpExecArray | null;

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      out += escapeHtml(input.slice(lastIndex, match.index)).replace(/\n/g, '<br/>');
    }
    const token = match[0];
    if (
      (token.startsWith('$$') && token.endsWith('$$')) ||
      (token.startsWith('\\[') && token.endsWith('\\]'))
    ) {
      out += `<div class="my-1.5 overflow-x-auto text-center">${tryRender(token.slice(2, -2), true)}</div>`;
    } else if (token.startsWith('\\(') && token.endsWith('\\)')) {
      out += tryRender(token.slice(2, -2), false);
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

/**
 * Renders structured reference answers cleanly separating "答案" vs "思路",
 * and grouping multi-part questions by (1), (2), (3) for effortless parent checking.
 */
export function renderAnswerKey(input: string): string {
  if (!input || !input.trim()) return '';

  // Gently normalize older single-line strings without breaking formulas or prose
  let normalized = input.replace(/\r\n/g, '\n');
  normalized = normalized.replace(
    /([^\n])\s*(【(?:最终)?答案】|【(?:解题|关键)?思路】)/g,
    '$1\n$2'
  );
  normalized = normalized.replace(
    /([。；！？])\s*((?:最终)?答案\s*[：:]|(?:解题|关键)?思路\s*[：:]|解析\s*[：:])/g,
    '$1\n$2'
  );

  const lines = normalized
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const blocks: string[] = [];
  const subqRe = /^[（(]([1-9一二三四])[）)]\s*(.*)$/;
  const answerRe = /^(?:【(?:最终)?答案】|(?:最终)?答案\s*[：:])\s*(.*)$/;
  const ideaRe = /^(?:【(?:解题|关键)?思路】|(?:解题|关键)?思路\s*[：:]|解析\s*[：:])\s*(.*)$/;

  const pushBodyLine = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    if (trimmed.startsWith('⚠️')) {
      blocks.push(`<div class="ans-warn">${renderMixedLatex(trimmed)}</div>`);
      return;
    }
    const ansMatch = answerRe.exec(trimmed);
    if (ansMatch) {
      blocks.push(
        `<div class="ans-line ans-line-answer"><span class="ans-tag ans-tag-answer">答案</span><div class="ans-text ans-text-answer">${renderMixedLatex(ansMatch[1])}</div></div>`
      );
      return;
    }
    const ideaMatch = ideaRe.exec(trimmed);
    if (ideaMatch) {
      blocks.push(
        `<div class="ans-line ans-line-idea"><span class="ans-tag ans-tag-idea">思路</span><div class="ans-text ans-text-idea">${renderMixedLatex(ideaMatch[1])}</div></div>`
      );
      return;
    }
    blocks.push(`<div class="ans-plain">${renderMixedLatex(trimmed)}</div>`);
  };

  for (const line of lines) {
    const subqMatch = subqRe.exec(line);
    if (subqMatch) {
      const rest = subqMatch[2].trim();
      const firstChar = rest[0] ?? '';
      // Guard against coordinates/intervals starting at line head like "(1, 2)"
      if (firstChar !== ',' && firstChar !== '，') {
        const divCls = blocks.length > 0 ? 'ans-subq ans-subq-sep' : 'ans-subq';
        blocks.push(`<div class="${divCls}">第 (${escapeHtml(subqMatch[1])}) 问</div>`);
        if (rest) pushBodyLine(rest);
        continue;
      }
    }
    pushBodyLine(line);
  }

  return `<div class="ans-structured">${blocks.join('')}</div>`;
}
