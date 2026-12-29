import { Capacitor, registerPlugin } from '@capacitor/core';
import katexCss from 'katex/dist/katex.min.css?inline';
import {
  PAPER_MODE_PRESETS,
  QUESTION_TYPE_META,
  type Grade,
  type MistakeItem,
  type PaperMode,
  type QuestionType,
} from '../types/models';
import { escapeHtml, renderAnswerKey, renderMixedLatex } from '../utils/latex';
import { sanitizeImageDataUrl } from '../utils/sanitize';

interface NativePrintPluginInterface {
  printHtml(options: { title: string; html: string }): Promise<{ started: boolean }>;
  exportAndSharePdf(options: {
    filename: string;
    pages: string[];
  }): Promise<{ shared: boolean; filename: string; pageCount: number }>;
}

interface ShareFilePluginInterface {
  shareBase64File(options: {
    filename: string;
    mimeType: string;
    base64Data: string;
  }): Promise<{ shared: boolean }>;
}

const NativePrint = registerPlugin<NativePrintPluginInterface>('NativePrint');
const ShareFile = registerPlugin<ShareFilePluginInterface>('ShareFile');

const GRADE_LABEL: Record<Grade, string> = { 1: '高一', 2: '高二', 3: '高三' };
const A4_PX_WIDTH = 794;
const A4_PX_HEIGHT = 1123;
const A4_PDF_SCALE = 3;
const A4_PDF_PX_WIDTH = A4_PX_WIDTH * A4_PDF_SCALE; // 2382 (288 DPI)
const A4_PDF_PX_HEIGHT = A4_PX_HEIGHT * A4_PDF_SCALE; // 3369 (288 DPI)
const A4_PAD_V = 52;
const A4_PAD_H = 48;
const A4_CONTENT_HEIGHT = A4_PX_HEIGHT - A4_PAD_V * 2; // 1019px

function getResolvedKatexCss(): string {
  // Collect bundled @font-face rules with Vite-hashed offline asset URLs from active stylesheets
  const fontFaceRules: string[] = [];
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      for (const rule of Array.from(sheet.cssRules)) {
        if (rule.cssText.startsWith('@font-face') && rule.cssText.includes('KaTeX')) {
          fontFaceRules.push(rule.cssText);
        }
      }
    } catch {
      // ignore cross-origin sheets if any
    }
  }
  const stripped = katexCss.replace(/@font-face\s*\{[^}]*\}/g, '');
  return fontFaceRules.length > 0 ? `${fontFaceRules.join('\n')}\n${stripped}` : katexCss;
}

const SHARED_EXAM_CSS = `
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 0;
    background: #fff;
    color: #111827;
    font-family: "Noto Serif SC", "Songti SC", "SimSun", -apple-system, sans-serif;
    font-size: 13.5px;
    line-height: 1.68;
  }
  .a4-page {
    width: ${A4_PX_WIDTH}px;
    height: ${A4_PX_HEIGHT}px;
    padding: ${A4_PAD_V}px ${A4_PAD_H}px;
    background: #fff;
    overflow: hidden;
    position: relative;
  }
  .a4-content { width: 100%; }
  .a4-footer {
    position: absolute;
    left: ${A4_PAD_H}px;
    right: ${A4_PAD_H}px;
    bottom: 20px;
    text-align: center;
    font-size: 11px;
    color: #9ca3af;
  }
  .exam-header {
    text-align: center;
    border-bottom: 1.5px solid #111827;
    padding-bottom: 10px;
    margin-bottom: 14px;
  }
  .exam-header h1 { margin: 0; font-size: 19px; letter-spacing: 0.5px; }
  .exam-header p { margin: 5px 0 0; font-size: 12px; color: #4b5563; }
  .student-meta {
    display: flex;
    justify-content: space-between;
    font-size: 12px;
    color: #374151;
    margin-bottom: 14px;
    padding: 0 2px;
  }
  .exam-section { margin-bottom: 14px; }
  .exam-section h2, .section-heading {
    font-size: 14px;
    font-weight: 700;
    margin: 10px 0 8px;
    padding-left: 8px;
    border-left: 3px solid #111827;
  }
  .question {
    margin-bottom: 12px;
    break-inside: avoid;
    page-break-inside: avoid;
  }
  .q-stem { overflow-wrap: anywhere; word-break: break-word; }
  .q-num { font-weight: 700; margin-right: 4px; }
  .diag { margin: 8px 0 4px 18px; }
  .diag img { max-width: 240px; max-height: 165px; object-fit: contain; border: 1px solid #e5e7eb; padding: 2px; }
  .small-space { height: 18px; }
  .answer-space {
    height: 118px;
    border-bottom: 1px dashed #d1d5db;
    margin-top: 6px;
  }
  .page-break { page-break-before: always; break-before: page; }
  .sheet-header {
    border-bottom: 1.5px solid #2563eb;
    padding-bottom: 8px;
    margin-bottom: 12px;
  }
  .sheet-header h1 { margin: 0; font-size: 17px; color: #1d4ed8; }
  .sheet-header p { margin: 4px 0 0; font-size: 11.5px; color: #4b5563; }
  .ans-row {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    padding: 8px 4px;
    border-bottom: 1px dashed #e5e7eb;
    break-inside: avoid;
  }
  .ans-main { display: flex; align-items: flex-start; gap: 6px; flex: 1; min-width: 0; }
  .ans-meta { white-space: nowrap; flex-shrink: 0; }
  .ans-body { flex: 1; min-width: 0; }
  .ans-num { font-weight: 700; margin-right: 2px; }
  .ans-type { color: #6b7280; font-size: 12px; }
  .ans-structured { display: flex; flex-direction: column; gap: 4px; }
  .ans-subq { font-size: 12px; font-weight: 700; color: #1d4ed8; }
  .ans-subq-sep { margin-top: 5px; padding-top: 5px; border-top: 1px dashed #e5e7eb; }
  .ans-line { display: flex; align-items: flex-start; gap: 6px; }
  .ans-tag { font-size: 10.5px; font-weight: 700; padding: 1px 6px; border-radius: 99px; white-space: nowrap; flex-shrink: 0; margin-top: 2px; }
  .ans-tag-answer { background: #ecfdf5; color: #047857; border: 1px solid #a7f3d0; }
  .ans-tag-idea { background: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; }
  .ans-text { flex: 1; min-width: 0; line-height: 1.58; overflow-wrap: anywhere; word-break: break-word; }
  .ans-text-answer { font-weight: 600; color: #111827; }
  .ans-text-idea { color: #4b5563; font-size: 12.5px; }
  .ans-warn { background: #fffbeb; color: #b45309; padding: 4px 8px; border-radius: 6px; font-size: 12px; }
  .ans-plain { line-height: 1.58; overflow-wrap: anywhere; word-break: break-word; }
  .ans-badge {
    font-size: 11px;
    padding: 1px 7px;
    border-radius: 99px;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .ans-badge.ai { background: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; }
  .ans-badge.manual { background: #ecfdf5; color: #047857; border: 1px solid #a7f3d0; }
`;

export interface ExamPrintParams {
  subjectName: string;
  grade: Grade;
  mode: PaperMode;
  items: MistakeItem[];
  includeAnswerSheet: boolean;
  paperTitle: string;
}

function buildQuestionBlockHtml(m: MistakeItem, num: number): string {
  const safeDiag = sanitizeImageDataUrl(m.diagramImageDataUrl);
  const diag = safeDiag ? `<div class="diag"><img src="${safeDiag}" alt="配图" /></div>` : '';
  const space =
    m.qType === 'solve'
      ? `<div class="answer-space"></div>`
      : m.qType === 'fill'
      ? `<div class="small-space"></div>`
      : '';
  return `
    <div class="question">
      <div class="q-stem"><span class="q-num">${num}.</span> ${renderMixedLatex(m.stemLatex)}</div>
      ${diag}
      ${space}
    </div>
  `;
}

function buildAnswerRowHtml(m: MistakeItem, num: number): string {
  return `
    <div class="ans-row">
      <div class="ans-main">
        <div class="ans-meta">
          <span class="ans-num">${num}.</span>
          <span class="ans-type">[${QUESTION_TYPE_META[m.qType].shortLabel}]</span>
        </div>
        <div class="ans-body">${renderAnswerKey(m.answerKey)}</div>
      </div>
      <span class="ans-badge ${m.answerSource === 'manual' ? 'manual' : 'ai'}">
        ${m.answerSource === 'manual' ? '标准答案' : 'AI参考'}
      </span>
    </div>
  `;
}

export function buildPrintableExamHtml(params: ExamPrintParams): string {
  const { subjectName, grade, mode, items, includeAnswerSheet, paperTitle } = params;
  const preset = PAPER_MODE_PRESETS[mode];
  let seq = 1;
  const orderedTypes: QuestionType[] = ['choice', 'fill', 'judge', 'solve'];
  const orderedAnswers: Array<{ m: MistakeItem; num: number }> = [];

  const sections = orderedTypes
    .map((t) => {
      const group = items.filter((m) => m.qType === t);
      if (group.length === 0) return '';
      const rows = group
        .map((m) => {
          const num = seq++;
          orderedAnswers.push({ m, num });
          return buildQuestionBlockHtml(m, num);
        })
        .join('');
      return `
        <section class="exam-section">
          <h2>${QUESTION_TYPE_META[t].section}（共 ${group.length} 题）</h2>
          ${rows}
        </section>
      `;
    })
    .join('');

  const answerSheetHtml = includeAnswerSheet
    ? `
      <div class="page-break"></div>
      <div class="answer-sheet">
        <div class="sheet-header">
          <h1>${escapeHtml(paperTitle)} · 家长核对单</h1>
          <p>请撕下本页留存，核对完毕后在手机「待批卷」中只需点出孩子依然做错的题即可销账</p>
        </div>
        <div class="answer-list">
          ${orderedAnswers.map(({ m, num }) => buildAnswerRowHtml(m, num)).join('')}
        </div>
      </div>
    `
    : '';

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<title>${escapeHtml(paperTitle)}</title>
<style>
  ${getResolvedKatexCss()}
  @page { size: A4; margin: 16mm 14mm; }
  ${SHARED_EXAM_CSS}
</style>
</head>
<body>
  <div class="exam-header">
    <h1>${escapeHtml(subjectName)} · ${escapeHtml(preset.name)}错题重做卷</h1>
    <p>${GRADE_LABEL[grade]} · 共 ${items.length} 题 · 纯净印刷体排版（独立作答，无原解析）</p>
  </div>
  <div class="student-meta">
    <span>姓名：____________</span>
    <span>用时：______ 分钟</span>
    <span>日期：____ 月 ____ 日</span>
  </div>
  ${sections}
  ${answerSheetHtml}
</body>
</html>`;
}

function measureHtmlHeight(measureRoot: HTMLElement, html: string): number {
  const wrap = document.createElement('div');
  wrap.style.width = '100%';
  wrap.style.display = 'flow-root';
  wrap.innerHTML = html;
  measureRoot.appendChild(wrap);
  const h = wrap.getBoundingClientRect().height;
  wrap.remove();
  return h;
}

function wrapSingleA4PageHtml(
  title: string,
  katexCssResolved: string,
  bodyHtml: string,
  footerText: string
): string {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=${A4_PDF_PX_WIDTH}, initial-scale=1.0" />
<title>${escapeHtml(title)}</title>
<style>
  ${katexCssResolved}
  ${SHARED_EXAM_CSS}
  html, body {
    width: ${A4_PDF_PX_WIDTH}px;
    height: ${A4_PDF_PX_HEIGHT}px;
    margin: 0;
    padding: 0;
    overflow: hidden;
    background: #fff;
    -webkit-font-smoothing: antialiased;
  }
  .a4-page {
    zoom: ${A4_PDF_SCALE};
  }
</style>
</head>
<body>
  <div class="a4-page">
    <div class="a4-content">${bodyHtml}</div>
    <div class="a4-footer">${escapeHtml(footerText)}</div>
  </div>
</body>
</html>`;
}

/**
 * Splits an exam paper + optional parent answer sheet into exact A4-sized standalone HTML pages
 * by measuring actual rendered heights offscreen so no question ever splits mid-line.
 */
export function buildPaginatedA4PagesHtml(params: ExamPrintParams): string[] {
  const { subjectName, grade, mode, items, includeAnswerSheet, paperTitle } = params;
  const preset = PAPER_MODE_PRESETS[mode];
  const katexCssResolved = getResolvedKatexCss();
  const orderedTypes: QuestionType[] = ['choice', 'fill', 'judge', 'solve'];

  // Measure blocks offscreen using identical typography & A4 inner width
  const host = document.createElement('div');
  host.style.cssText = `
    position: fixed;
    left: -99999px;
    top: 0;
    width: ${A4_PX_WIDTH - A4_PAD_H * 2}px;
    visibility: hidden;
    pointer-events: none;
    background: #fff;
    color: #111827;
    font-family: "Noto Serif SC", "Songti SC", "SimSun", -apple-system, sans-serif;
    font-size: 13.5px;
    line-height: 1.68;
  `;
  const styleEl = document.createElement('style');
  styleEl.textContent = `.exam-measure-scope ${SHARED_EXAM_CSS.replace(/\.exam-measure-scope\s+/g, '')}`;
  host.appendChild(styleEl);
  const measureBody = document.createElement('div');
  measureBody.className = 'exam-measure-scope';
  host.appendChild(measureBody);
  document.body.appendChild(host);

  try {
    const pageHtmlList: Array<{ html: string; label: string }> = [];
    const examHeaderHtml = `
      <div class="exam-header">
        <h1>${escapeHtml(subjectName)} · ${escapeHtml(preset.name)}错题重做卷</h1>
        <p>${GRADE_LABEL[grade]} · 共 ${items.length} 题 · 纯净印刷体排版（独立作答，无原解析）</p>
      </div>
      <div class="student-meta">
        <span>姓名：____________</span>
        <span>用时：______ 分钟</span>
        <span>日期：____ 月 ____ 日</span>
      </div>
    `;

    let curHtml = examHeaderHtml;
    let curHeight = measureHtmlHeight(measureBody, examHeaderHtml);
    let seq = 1;
    const orderedAnswers: Array<{ m: MistakeItem; num: number }> = [];
    const usableHeight = A4_CONTENT_HEIGHT - 16;

    for (const t of orderedTypes) {
      const group = items.filter((m) => m.qType === t);
      if (group.length === 0) continue;
      const headingHtml = `<div class="section-heading">${QUESTION_TYPE_META[t].section}（共 ${group.length} 题）</div>`;
      const headingH = measureHtmlHeight(measureBody, headingHtml);
      let headingPending = true;

      for (const m of group) {
        const num = seq++;
        orderedAnswers.push({ m, num });
        const qHtml = buildQuestionBlockHtml(m, num);
        const qH = measureHtmlHeight(measureBody, qHtml);
        const needed = (headingPending ? headingH : 0) + qH;

        if (curHeight > 0 && curHeight + needed > usableHeight) {
          pageHtmlList.push({ html: curHtml, label: '试卷' });
          curHtml = '';
          curHeight = 0;
        }
        if (headingPending) {
          curHtml += headingHtml;
          curHeight += headingH;
          headingPending = false;
        }
        curHtml += qHtml;
        curHeight += qH;
      }
    }
    if (curHtml.trim()) {
      pageHtmlList.push({ html: curHtml, label: '试卷' });
    }

    if (includeAnswerSheet && orderedAnswers.length > 0) {
      const ansHeaderHtml = `
        <div class="sheet-header">
          <h1>${escapeHtml(paperTitle)} · 家长核对单</h1>
          <p>请撕下本页留存，核对完毕后在手机「待批卷」中只需点出孩子依然做错的题即可销账</p>
        </div>
      `;
      let aHtml = ansHeaderHtml;
      let aHeight = measureHtmlHeight(measureBody, ansHeaderHtml);

      for (const { m, num } of orderedAnswers) {
        const rowHtml = buildAnswerRowHtml(m, num);
        const rowH = measureHtmlHeight(measureBody, rowHtml);
        if (aHeight > 0 && aHeight + rowH > usableHeight) {
          pageHtmlList.push({ html: aHtml, label: '家长核对单' });
          aHtml = ansHeaderHtml;
          aHeight = measureHtmlHeight(measureBody, ansHeaderHtml);
        }
        aHtml += rowHtml;
        aHeight += rowH;
      }
      if (aHtml.trim()) {
        pageHtmlList.push({ html: aHtml, label: '家长核对单' });
      }
    }

    const total = pageHtmlList.length;
    return pageHtmlList.map((entry, idx) =>
      wrapSingleA4PageHtml(
        paperTitle,
        katexCssResolved,
        entry.html,
        `${paperTitle} · ${entry.label} · 第 ${idx + 1} / ${total} 页`
      )
    );
  } finally {
    host.remove();
  }
}

export async function exportAndShareExamPdf(params: ExamPrintParams): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    const pages = buildPaginatedA4PagesHtml(params);
    const safeTitle = params.paperTitle.replace(/[\\/:*?"<>|\s]+/g, '_');
    const filename = `${safeTitle}.pdf`;
    await NativePrint.exportAndSharePdf({ filename, pages });
    return;
  }
  const html = buildPrintableExamHtml(params);
  await exportExamPdf({ title: params.paperTitle, html });
}

export async function exportExamPdf(params: {
  title: string;
  html: string;
}): Promise<void> {
  try {
    await NativePrint.printHtml({ title: params.title, html: params.html });
    return;
  } catch {
    // Web browser fallback
    const win = window.open('', '_blank');
    if (win) {
      win.document.open();
      win.document.write(params.html);
      win.document.close();
      setTimeout(() => win.print(), 300);
      return;
    }
    throw new Error('无法拉起系统打印预览，请检查应用权限');
  }
}

export async function shareBackupFile(params: {
  filename: string;
  blob?: Blob;
  base64?: string;
}): Promise<void> {
  if (params.base64) {
    try {
      await ShareFile.shareBase64File({
        filename: params.filename,
        mimeType: 'application/zip',
        base64Data: params.base64,
      });
      return;
    } catch (err) {
      if (!params.blob) throw err;
    }
  }
  if (params.blob) {
    // Web download fallback
    const url = URL.createObjectURL(params.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = params.filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }
  throw new Error('备份文件生成失败');
}
