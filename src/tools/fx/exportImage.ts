import { CATALOG_BY_CODE, formatAmount, type CurrencyFormat } from './currencies';
import { flagUrl } from './flags';

export interface ExportRow {
  format: CurrencyFormat;
  value: number;
}

export type ExportBackground = 'transparent' | 'panel';

const COLS = 5;
const SCALE = 2;
const PAD = 24;
const COL_W = 254;
const ROW_H = 58;
const FLAG_W = 64;
const FLAG_H = 46;
const GAP = 14;
const FONT_FAMILY = '"Pretendard Variable", Pretendard, system-ui, sans-serif';

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

async function loadFlag(code: string) {
  const url = flagUrl(CATALOG_BY_CODE.get(code)?.flag);
  if (!url) return null;
  try {
    return await loadImage(url);
  } catch {
    return null;
  }
}

function fitFont(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, size: number) {
  let s = size;
  do {
    ctx.font = `italic 800 ${s}px ${FONT_FAMILY}`;
    if (ctx.measureText(text).width <= maxWidth) break;
    s -= 1;
  } while (s > 14);
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

/** 썸네일 템플릿과 같은 배치(기준 통화 2칸 + 5열 그리드)로 PNG를 그린다. */
export async function renderTemplatePng(base: ExportRow, rows: ExportRow[], background: ExportBackground) {
  await document.fonts.load(`italic 800 32px ${FONT_FAMILY}`).catch(() => {});

  const slots = rows.length + 2;
  const rowCount = Math.ceil(slots / COLS);
  const width = PAD * 2 + COLS * COL_W;
  const height = PAD * 2 + rowCount * ROW_H + 12;

  const canvas = document.createElement('canvas');
  canvas.width = width * SCALE;
  canvas.height = height * SCALE;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(SCALE, SCALE);

  if (background === 'panel') {
    ctx.fillStyle = 'rgba(70, 70, 72, 0.92)';
    ctx.fillRect(0, 0, width, height);
  }

  const flags = await Promise.all([base, ...rows].map((r) => loadFlag(r.format.code)));
  ctx.textBaseline = 'middle';

  // 기준 통화: 흰 박스 위 국기 + 어두운 칩 위 금액
  {
    const x = PAD;
    const y = PAD;
    const boxH = ROW_H + 4;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, y - 2, 92, boxH);
    if (flags[0]) ctx.drawImage(flags[0], x + 10, y + (ROW_H - FLAG_H) / 2, FLAG_W, FLAG_H);
    const text = formatAmount(base.value, base.format);
    fitFont(ctx, text, COL_W * 2 - 92 - 40, 34);
    const textW = ctx.measureText(text).width;
    ctx.fillStyle = '#2c2c2e';
    ctx.fillRect(x + 92, y - 2, textW + 40, boxH);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(text, x + 92 + 20, y + ROW_H / 2 + 1);
  }

  rows.forEach((row, i) => {
    const slot = i + 2;
    const x = PAD + (slot % COLS) * COL_W;
    const y = PAD + Math.floor(slot / COLS) * ROW_H + 12;
    const flag = flags[i + 1];
    if (flag) {
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      roundRect(ctx, x + 1, y + (ROW_H - FLAG_H) / 2 + 1, FLAG_W, FLAG_H, 2);
      ctx.drawImage(flag, x, y + (ROW_H - FLAG_H) / 2, FLAG_W, FLAG_H);
    }
    const text = formatAmount(row.value, row.format);
    fitFont(ctx, text, COL_W - FLAG_W - GAP - 18, 32);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(text, x + FLAG_W + GAP, y + ROW_H / 2 + 1);
  });

  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/png'),
  );
}
