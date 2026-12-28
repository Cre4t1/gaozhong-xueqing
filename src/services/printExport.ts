import { registerPlugin } from '@capacitor/core';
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

export function buildPrintableExamHtml(params: {
  subjectName: string;
  grade: Grade;
  mode: PaperMode;
  items: MistakeItem[];
  includeAnswerSheet: boolean;
  paperTitle: string;
}): string {
  const { subjectName, grade, mode, items, includeAnswerSheet, paperTitle } = params;
  const preset = PAPER_MODE_PRESETS[mode];
  let seq = 1;
  const orderedTypes: QuestionType[] = ['choice', 'fill', 'judge', 'solve'];

  const sections = orderedTypes
    .map((t) => {
      const group = items.filter((m) => m.qType === t);
      if (group.length === 0) return '';
      const rows = group
        .map((m) => {
          const num = seq++;
          const safeDiag = sanitizeImageDataUrl(m.diagramImageDataUrl);
          const diag = safeDiag
            ? `<div class="diag"><img src="${safeDiag}" alt="配图" /></div>`
            : '';
          const space =
            t === 'solve'
              ? `<div class="answer-space"></div>`
              : t === 'fill'
              ? `<div class="small-space"></div>`
              : '';
          return `
            <div class="question">
              <div class="q-stem"><span class="q-num">${num}.</span> ${renderMixedLatex(m.stemLatex)}</div>
              ${diag}
              ${space}
            </div>
          `;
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
          ${items
            .map(
              (m, i) => `
              <div class="ans-row">
                <div class="ans-main">
                  <div class="ans-meta">
                    <span class="ans-num">${i + 1}.</span>
                    <span class="ans-type">[${QUESTION_TYPE_META[m.qType].shortLabel}]</span>
                  </div>
                  <div class="ans-body">${renderAnswerKey(m.answerKey)}</div>
                </div>
                <span class="ans-badge ${m.answerSource === 'manual' ? 'manual' : 'ai'}">
                  ${m.answerSource === 'manual' ? '标准答案' : 'AI参考'}
                </span>
              </div>
            `
            )
            .join('')}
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
  .exam-header {
    text-align: center;
    border-bottom: 1.5px solid #111827;
    padding-bottom: 10px;
    margin-bottom: 16px;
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
  .exam-section h2 {
    font-size: 14px;
    margin: 12px 0 8px;
    padding-left: 8px;
    border-left: 3px solid #111827;
  }
  .question {
    margin-bottom: 12px;
    break-inside: avoid;
    page-break-inside: avoid;
  }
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
    margin-bottom: 14px;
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
  .ans-text { flex: 1; min-width: 0; line-height: 1.58; }
  .ans-text-answer { font-weight: 600; color: #111827; }
  .ans-text-idea { color: #4b5563; font-size: 12.5px; }
  .ans-warn { background: #fffbeb; color: #b45309; padding: 4px 8px; border-radius: 6px; font-size: 12px; }
  .ans-plain { line-height: 1.58; }
  .ans-badge {
    font-size: 11px;
    padding: 1px 7px;
    border-radius: 99px;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .ans-badge.ai { background: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; }
  .ans-badge.manual { background: #ecfdf5; color: #047857; border: 1px solid #a7f3d0; }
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
