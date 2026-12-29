import { Capacitor } from '@capacitor/core';
import {
  appState,
  requestRender,
  resetCapture,
} from '../../app/state';
import {
  exportFullBackupZip,
  importFullBackupZip,
  importSubjectPack,
  initAndLoadAll,
  saveSettings,
} from '../../db/storage';
import { testApiConnection } from '../../services/llm';
import { shareBackupFile } from '../../services/printExport';
import { escapeHtml } from '../../utils/latex';
import { sanitizeCssColor } from '../../utils/sanitize';
import { closeSheet, openSheet, showToast } from '../sheet';

function pickJsonFile(): Promise<string | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return resolve(null);
      resolve(await file.text());
    };
    input.click();
  });
}

function pickZipFile(): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.zip,application/zip';
    input.onchange = () => resolve(input.files?.[0] ?? null);
    input.click();
  });
}

export function openSubjectDrawer(): void {
  const body = `
    <p class="text-[11px]" style="color:var(--p-muted)">
      已内置江苏新高考全部 9 科离线知识点与解题方法，各学科的数据、薄弱榜、错题柜与待批改卷完全隔离。也支持在设置中导入自定义 JSON 知识包。
    </p>
    <div class="grid grid-cols-2 gap-2">
      ${appState.subjects
        .map((s) => {
          const active = s.id === appState.settings.currentSubject;
          const safeC = sanitizeCssColor(s.color, '#2563eb');
          const safeC2 = sanitizeCssColor(s.accent2, '#6366f1');
          return `
            <button data-pick-subj="${escapeHtml(s.id)}" class="m3-btn p-3 rounded-[20px] text-left border transition-all flex items-start gap-2.5 ${
              s.available ? '' : 'opacity-65'
            }" style="${active ? `background:var(--p-accent-soft);border-color:${safeC}` : 'background:var(--sub-surface);border-color:var(--sub-border)'}">
              <div class="w-8 h-8 rounded-xl flex items-center justify-center text-white font-bold text-xs shrink-0"
                   style="background:linear-gradient(135deg, ${safeC}, ${safeC2})">${escapeHtml(s.symbol)}</div>
              <div class="min-w-0">
                <div class="text-xs font-bold truncate">${escapeHtml(s.name)}</div>
                <div class="text-[10px] leading-snug mt-0.5 line-clamp-2" style="color:var(--p-muted)">${escapeHtml(s.available ? s.textbookNote : '待导入知识包')}</div>
              </div>
            </button>`;
        })
        .join('')}
    </div>
  `;
  openSheet('切换学科', body, (el) => {
    el.querySelectorAll('[data-pick-subj]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const sid = (btn as HTMLElement).dataset.pickSubj!;
        const target = appState.subjects.find((x) => x.id === sid);
        if (!target) return;
        if (!target.available) {
          showToast(`「${target.name}」暂未安装知识包，可在设置中导入 JSON 扩展`);
          return;
        }
        appState.settings = await saveSettings({ currentSubject: sid });
        appState.collapsedBooks.clear();
        appState.draftPaperIds = [];
        resetCapture();
        closeSheet();
        requestRender();
      });
    });
  });
}

export function openSettingsSheet(): void {
  const s = appState.settings;
  const body = `
    <div class="space-y-2.5">
      <div class="font-bold">唯一外部接口：多模态大模型 API</div>
      <div class="flex flex-wrap gap-1.5 text-[11px]">
        <button data-preset="deepseek" class="m3-btn px-2.5 py-1 rounded-full sub-glass font-medium">DeepSeek 视觉</button>
        <button data-preset="qwen" class="m3-btn px-2.5 py-1 rounded-full sub-glass font-medium">通义千问 Qwen-VL</button>
        <button data-preset="gemini" class="m3-btn px-2.5 py-1 rounded-full sub-glass font-medium">Gemini 兼容</button>
        <button data-preset="openai" class="m3-btn px-2.5 py-1 rounded-full sub-glass font-medium">OpenAI</button>
      </div>
      <label class="block space-y-1">
        <span style="color:var(--p-muted)">接口地址（OpenAI 兼容 Base URL）</span>
        <input id="setBaseUrl" type="text" value="${escapeHtml(s.apiBaseUrl)}" class="sub-glass w-full px-3 py-2 rounded-xl text-xs" />
      </label>
      <label class="block space-y-1">
        <span style="color:var(--p-muted)">模型名称</span>
        <input id="setModel" type="text" value="${escapeHtml(s.apiModel)}" class="sub-glass w-full px-3 py-2 rounded-xl text-xs" />
      </label>
      <label class="block space-y-1">
        <span style="color:var(--p-muted)">API Key（仅存本机，不上传任何服务器）</span>
        <input id="setKey" type="password" value="${escapeHtml(s.apiKey)}" placeholder="sk-..." class="sub-glass w-full px-3 py-2 rounded-xl text-xs" />
      </label>
      <div class="grid grid-cols-2 gap-2 pt-0.5">
        <button id="btnTestApi" class="m3-btn sub-glass py-2 rounded-full font-semibold">测试连通性</button>
        <button id="btnSaveApi" class="m3-btn py-2 rounded-full text-white font-bold" style="background:var(--p-accent)">保存配置</button>
      </div>
    </div>

    <div class="pt-3 border-t space-y-2" style="border-color:var(--sub-border)">
      <div class="font-bold">换机完整备份（ZIP 含全部配图与原图）</div>
      <p class="text-[11px] leading-relaxed" style="color:var(--p-muted)">
        为防止微信分享泄露密钥，导出的备份会自动剔除 API Key；恢复时会保留本机已有 Key。
      </p>
      <div class="grid grid-cols-2 gap-2">
        <button id="btnExportZip" class="m3-btn sub-glass py-2.5 rounded-full font-semibold">导出 ZIP 备份</button>
        <button id="btnImportZip" class="m3-btn sub-glass py-2.5 rounded-full font-semibold">导入恢复备份</button>
      </div>
    </div>

    <div class="pt-3 border-t space-y-2" style="border-color:var(--sub-border)">
      <div class="font-bold">导入自定义扩展学科（JSON 知识包）</div>
      <p class="text-[11px] leading-relaxed" style="color:var(--p-muted)">
        高中九科已全部内置；如需新增自定义扩展学科或替换定制考点包，可选择标准 JSON 导入。
      </p>
      <button id="btnImportPack" class="m3-btn sub-glass w-full py-2.5 rounded-full font-semibold" style="color:var(--p-accent)">
        选择自定义 JSON 知识包导入
      </button>
    </div>

    <div class="pt-2 text-center text-[11px]" style="color:var(--p-muted)">
      高中错题学情 v1.4.1 · 全九科(江苏) 离线学情版
    </div>
  `;

  openSheet('设置与备份（纯单机本地）', body, (el) => {
    const urlInput = el.querySelector('#setBaseUrl') as HTMLInputElement;
    const modelInput = el.querySelector('#setModel') as HTMLInputElement;
    const keyInput = el.querySelector('#setKey') as HTMLInputElement;

    el.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = (btn as HTMLElement).dataset.preset;
        if (p === 'deepseek') {
          urlInput.value = 'https://api.deepseek.com';
          modelInput.value = 'deepseek-flash';
        } else if (p === 'qwen') {
          urlInput.value = 'https://dashscope.aliyuncs.com/compatible-mode/v1';
          modelInput.value = 'qwen-vl-plus';
        } else if (p === 'gemini') {
          urlInput.value = 'https://generativelanguage.googleapis.com/v1beta/openai';
          modelInput.value = 'gemini-2.5-flash';
        } else if (p === 'openai') {
          urlInput.value = 'https://api.openai.com/v1';
          modelInput.value = 'gpt-4o-mini';
        }
      });
    });

    el.querySelector('#btnSaveApi')?.addEventListener('click', async () => {
      appState.settings = await saveSettings({
        apiBaseUrl: urlInput.value.trim(),
        apiModel: modelInput.value.trim(),
        apiKey: keyInput.value.trim(),
      });
      showToast('API 配置已保存至本机');
    });

    el.querySelector('#btnTestApi')?.addEventListener('click', async () => {
      const btn = el.querySelector('#btnTestApi') as HTMLButtonElement;
      btn.textContent = '测试中...';
      btn.disabled = true;
      try {
        await testApiConnection({
          ...appState.settings,
          apiBaseUrl: urlInput.value.trim(),
          apiModel: modelInput.value.trim(),
          apiKey: keyInput.value.trim(),
        });
        showToast('连接成功！接口可正常使用');
      } catch (err) {
        showToast(err instanceof Error ? err.message : '连接失败');
      } finally {
        btn.textContent = '测试连通性';
        btn.disabled = false;
      }
    });

    el.querySelector('#btnExportZip')?.addEventListener('click', async () => {
      try {
        showToast('正在打包 ZIP 备份（已自动剔除 API Key）...');
        const pkg = await exportFullBackupZip({
          format: Capacitor.isNativePlatform() ? 'base64' : 'blob',
        });
        await shareBackupFile(pkg);
        showToast(`已生成 ${pkg.filename}`);
      } catch (err) {
        showToast(err instanceof Error ? err.message : '备份导出失败');
      }
    });

    el.querySelector('#btnImportZip')?.addEventListener('click', async () => {
      const file = await pickZipFile();
      if (!file) return;
      try {
        const res = await importFullBackupZip(file);
        const hydrated = await initAndLoadAll();
        Object.assign(appState, hydrated, { draftPaperIds: [] });
        closeSheet();
        showToast(`已恢复 ${res.mistakeCount} 道错题与 ${res.paperCount} 张待批改卷`);
        requestRender();
      } catch (err) {
        showToast(err instanceof Error ? err.message : '恢复失败，请检查 ZIP 文件');
      }
    });

    el.querySelector('#btnImportPack')?.addEventListener('click', async () => {
      const text = await pickJsonFile();
      if (!text) return;
      try {
        const res = await importSubjectPack(text);
        const hydrated = await initAndLoadAll();
        Object.assign(appState, hydrated);
        showToast(`已导入「${res.subject.name}」（${res.count} 个知识点）`);
      } catch (err) {
        showToast(err instanceof Error ? err.message : '导入失败，请检查 JSON 格式');
      }
    });
  });
}
