import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, ImageIcon, Pencil, RefreshCw } from 'lucide-react';
import { useProfile } from '../../auth/AuthProvider';
import { useToast } from '../../components/Toast';
import { CATALOG, CATALOG_BY_CODE, DEFAULT_AMOUNT, defaultFormat, formatAmount, type CurrencyFormat } from './currencies';
import { flagUrl } from './flags';
import { loadRates, type RateTable } from './rates';
import { useFxSettings } from './settings';
import { renderTemplatePng, type ExportBackground } from './exportImage';
import { TemplateEditor } from './TemplateEditor';

type CopyMode = 'values' | 'labeled';
const MAX_AMOUNT = 1e15;

function parseAmount(s: string) {
  const n = Number(s.replace(/,/g, ''));
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

function formatInput(raw: string) {
  const cleaned = raw.replace(/[^\d.]/g, '');
  const [int, ...rest] = cleaned.split('.');
  const intFmt = int ? Number(int).toLocaleString('en-US') : '';
  return rest.length ? `${intFmt || '0'}.${rest.join('').slice(0, 4)}` : intFmt;
}

async function copyText(text: string) {
  await navigator.clipboard.writeText(text);
}

export default function FxCalculator() {
  const profile = useProfile();
  const toast = useToast();
  const { settings, save, defaults } = useFxSettings(profile.uid);

  const [amountText, setAmountText] = useState(DEFAULT_AMOUNT.toLocaleString('en-US'));
  const [table, setTable] = useState<RateTable | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copyMode, setCopyMode] = useState<CopyMode>('values');
  const [bg, setBg] = useState<ExportBackground>('transparent');
  const [editing, setEditing] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const base = settings?.base;

  const fetchRates = useCallback(async (b: string, force = false) => {
    setLoading(true);
    setError(null);
    try {
      setTable(await loadRates(b, force));
    } catch {
      setError('환율을 불러오지 못했어요. 잠시 후 새로고침해 주세요.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (base) void fetchRates(base);
  }, [base, fetchRates]);

  const amount = Math.min(parseAmount(amountText), MAX_AMOUNT);

  const baseFormat: CurrencyFormat = useMemo(
    () => settings?.items.find((i) => i.code === base) ?? defaultFormat(base ?? 'KRW'),
    [settings, base],
  );

  const rows = useMemo(() => {
    if (!settings || !table || table.base !== base) return [];
    return settings.items
      .filter((f) => f.code !== base)
      .map((f) => ({ format: f, value: table.rates[f.code] !== undefined ? amount * table.rates[f.code] : null }));
  }, [settings, table, base, amount]);

  const ready = rows.length > 0 || (settings?.items.length === 0 && !!table);
  const available = rows.filter((r): r is { format: CurrencyFormat; value: number } => r.value !== null);

  const copyAll = async () => {
    const lines = [{ format: baseFormat, value: amount }, ...available].map((r) =>
      copyMode === 'labeled' ? `${r.format.code}\t${formatAmount(r.value, r.format)}` : formatAmount(r.value, r.format),
    );
    try {
      await copyText(lines.join('\n'));
      toast(`${lines.length}개 통화를 복사했어요`);
    } catch {
      toast('복사하지 못했어요');
    }
  };

  const copyOne = async (code: string, text: string) => {
    try {
      await copyText(text);
      setCopiedCode(code);
      window.setTimeout(() => setCopiedCode((c) => (c === code ? null : c)), 1200);
    } catch {
      toast('복사하지 못했어요');
    }
  };

  const makePng = () => renderTemplatePng({ format: baseFormat, value: amount }, available, bg);

  const copyImage = async () => {
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': makePng() })]);
      toast('이미지를 복사했어요 · 포토샵에 붙여넣기 하세요');
    } catch {
      toast('이 브라우저는 이미지 복사를 지원하지 않아요. PNG 저장을 이용해 주세요');
    }
  };

  const downloadPng = async () => {
    const blob = await makePng();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fx-${baseFormat.code}-${amount}.png`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!settings) {
    return (
      <div className="content-loader">
        <span className="spinner" />
      </div>
    );
  }

  const baseFlag = flagUrl(CATALOG_BY_CODE.get(baseFormat.code)?.flag);

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1 className="page-title">환율 계산기</h1>
          <p className="page-sub">금액을 입력하면 템플릿의 모든 통화로 한 번에 바꿔요. 카드를 누르면 그 값만 복사돼요.</p>
        </div>
      </header>

      <section className="card fx-input-card">
        <div className="fx-input-row">
          <label className="fx-amount">
            <span className="sr-only">금액</span>
            <input
              inputMode="decimal"
              autoComplete="off"
              value={amountText}
              onChange={(e) => setAmountText(formatInput(e.target.value))}
              onFocus={(e) => e.target.select()}
              maxLength={24}
            />
          </label>
          <label className="fx-base-select">
            {baseFlag && <img src={baseFlag} alt="" className="flag flag-sm" />}
            <select
              value={base}
              onChange={(e) => void save({ ...settings, base: e.target.value }).catch(() => {})}
              aria-label="기준 통화"
            >
              {CATALOG.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} · {c.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="fx-meta">
          {error ? (
            <span className="fx-meta-error">{error}</span>
          ) : table ? (
            <span>
              <a href={table.sourceUrl} target="_blank" rel="noopener noreferrer">
                {table.source}
              </a>{' '}
              · {table.updatedAt.toLocaleString('ko-KR', { dateStyle: 'medium', timeStyle: 'short' })} 기준 중간시장 환율
            </span>
          ) : (
            <span>환율 불러오는 중…</span>
          )}
          <button
            className="icon-btn icon-btn-sm"
            onClick={() => base && void fetchRates(base, true)}
            disabled={loading}
            aria-label="환율 새로고침"
            title="환율 새로고침"
          >
            <RefreshCw size={15} className={loading ? 'spin' : ''} />
          </button>
        </div>
      </section>

      <div className="toolbar fx-toolbar">
        <div className="toolbar-group">
          <div className="segmented" role="radiogroup" aria-label="복사 형식">
            <button
              role="radio"
              aria-checked={copyMode === 'values'}
              className={`segment ${copyMode === 'values' ? 'segment-active' : ''}`}
              onClick={() => setCopyMode('values')}
            >
              값만
            </button>
            <button
              role="radio"
              aria-checked={copyMode === 'labeled'}
              className={`segment ${copyMode === 'labeled' ? 'segment-active' : ''}`}
              onClick={() => setCopyMode('labeled')}
            >
              코드 + 값
            </button>
          </div>
          <button className="btn btn-primary" onClick={copyAll} disabled={!ready}>
            <Copy size={16} />
            전체 복사
          </button>
        </div>

        <div className="toolbar-group">
          <div className="segmented" role="radiogroup" aria-label="이미지 배경">
            <button
              role="radio"
              aria-checked={bg === 'transparent'}
              className={`segment ${bg === 'transparent' ? 'segment-active' : ''}`}
              onClick={() => setBg('transparent')}
            >
              투명
            </button>
            <button
              role="radio"
              aria-checked={bg === 'panel'}
              className={`segment ${bg === 'panel' ? 'segment-active' : ''}`}
              onClick={() => setBg('panel')}
            >
              회색 패널
            </button>
          </div>
          <button className="btn btn-secondary" onClick={copyImage} disabled={!ready}>
            <ImageIcon size={16} />
            이미지 복사
          </button>
          <button className="btn btn-secondary" onClick={downloadPng} disabled={!ready}>
            <Download size={16} />
            PNG
          </button>
          <button className="btn btn-secondary" onClick={() => setEditing(true)}>
            <Pencil size={16} />
            템플릿 편집
          </button>
        </div>
      </div>

      <section className="fx-grid" aria-busy={!ready}>
        <button
          className="fx-cell fx-cell-base"
          onClick={() => copyOne(baseFormat.code, formatAmount(amount, baseFormat))}
          title="눌러서 복사"
        >
          {baseFlag && <img src={baseFlag} alt="" className="flag flag-lg" />}
          <span className="fx-cell-text">
            <span className="fx-value">{formatAmount(amount, baseFormat)}</span>
            <span className="fx-code">{baseFormat.code} · 기준</span>
          </span>
          {copiedCode === baseFormat.code && <Check className="fx-copied" size={18} />}
        </button>

        {rows.map(({ format, value }) => {
          const info = CATALOG_BY_CODE.get(format.code);
          const flag = flagUrl(info?.flag);
          const text = value === null ? '—' : formatAmount(value, format);
          return (
            <button
              key={format.code}
              className="fx-cell"
              onClick={() => value !== null && copyOne(format.code, text)}
              disabled={value === null}
              title={info ? `${info.name} · 눌러서 복사` : format.code}
            >
              {flag ? <img src={flag} alt="" className="flag" /> : <span className="flag flag-empty" />}
              <span className="fx-cell-text">
                <span className="fx-value">{text}</span>
                <span className="fx-code">{format.code}</span>
              </span>
              {copiedCode === format.code && <Check className="fx-copied" size={18} />}
            </button>
          );
        })}

        {!ready &&
          !error &&
          Array.from({ length: 10 }, (_, i) => <div key={i} className="fx-cell fx-cell-skeleton" aria-hidden="true" />)}
      </section>

      <p className="fine-print">
        표시 값은 반올림된 참고용 중간시장 환율이며, 은행·카드사 환율과 다를 수 있어요. 환율은 1시간 동안 브라우저에 캐시돼요.
      </p>

      {editing && (
        <TemplateEditor
          items={settings.items}
          defaults={defaults.items}
          onClose={() => setEditing(false)}
          onSave={async (items) => {
            await save({ ...settings, items });
            setEditing(false);
            toast('템플릿을 저장했어요');
          }}
        />
      )}
    </div>
  );
}
