import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, RotateCcw, Trash2, X } from 'lucide-react';
import { CATALOG, CATALOG_BY_CODE, defaultFormat, formatAmount, type CurrencyFormat } from './currencies';
import { flagUrl } from './flags';

interface Props {
  items: CurrencyFormat[];
  defaults: CurrencyFormat[];
  onClose: () => void;
  onSave: (items: CurrencyFormat[]) => Promise<void>;
}

export function TemplateEditor({ items: initial, defaults, onClose, onSave }: Props) {
  const [items, setItems] = useState(initial);
  const [adding, setAdding] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const used = new Set(items.map((i) => i.code));
  const addable = CATALOG.filter((c) => !used.has(c.code));

  const patch = (idx: number, p: Partial<CurrencyFormat>) =>
    setItems((list) => list.map((it, i) => (i === idx ? { ...it, ...p } : it)));

  const move = (idx: number, dir: -1 | 1) =>
    setItems((list) => {
      const j = idx + dir;
      if (j < 0 || j >= list.length) return list;
      const next = [...list];
      [next[idx], next[j]] = [next[j], next[idx]];
      return next;
    });

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      await onSave(items);
    } catch {
      setError('저장하지 못했어요. 잠시 후 다시 시도해 주세요.');
      setSaving(false);
    }
  };

  return (
    <div className="modal-scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="tpl-title">
        <header className="modal-head">
          <div>
            <h2 id="tpl-title" className="modal-title">
              템플릿 편집
            </h2>
            <p className="page-sub">순서, 기호, 소수점 자리를 바꿀 수 있어요. 순서는 썸네일 배치와 같아요.</p>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="닫기">
            <X size={18} />
          </button>
        </header>

        <div className="modal-body">
          <ul className="tpl-list">
            {items.map((it, idx) => {
              const info = CATALOG_BY_CODE.get(it.code);
              const flag = flagUrl(info?.flag);
              return (
                <li key={it.code} className="tpl-row">
                  <span className="tpl-index">{idx + 1}</span>
                  {flag ? <img src={flag} alt="" className="flag flag-sm" /> : <span className="flag flag-sm flag-empty" />}
                  <span className="tpl-name">
                    <strong>{it.code}</strong>
                    <span>{info?.name}</span>
                  </span>
                  <input
                    className="input input-sm tpl-affix"
                    value={it.prefix}
                    onChange={(e) => patch(idx, { prefix: e.target.value.slice(0, 8) })}
                    placeholder="앞"
                    aria-label={`${it.code} 앞 기호`}
                  />
                  <input
                    className="input input-sm tpl-affix"
                    value={it.suffix}
                    onChange={(e) => patch(idx, { suffix: e.target.value.slice(0, 8) })}
                    placeholder="뒤"
                    aria-label={`${it.code} 뒤 기호`}
                  />
                  <select
                    className="input input-sm tpl-decimals"
                    value={it.decimals}
                    onChange={(e) => patch(idx, { decimals: Number(e.target.value) })}
                    aria-label={`${it.code} 소수점 자리`}
                  >
                    {[0, 1, 2, 3].map((d) => (
                      <option key={d} value={d}>
                        소수 {d}
                      </option>
                    ))}
                  </select>
                  <span className="tpl-preview">{formatAmount(1234.5678, it)}</span>
                  <span className="tpl-actions">
                    <button className="icon-btn icon-btn-sm" onClick={() => move(idx, -1)} disabled={idx === 0} aria-label="위로">
                      <ArrowUp size={15} />
                    </button>
                    <button
                      className="icon-btn icon-btn-sm"
                      onClick={() => move(idx, 1)}
                      disabled={idx === items.length - 1}
                      aria-label="아래로"
                    >
                      <ArrowDown size={15} />
                    </button>
                    <button
                      className="icon-btn icon-btn-sm icon-btn-danger"
                      onClick={() => setItems((l) => l.filter((_, i) => i !== idx))}
                      aria-label="삭제"
                    >
                      <Trash2 size={15} />
                    </button>
                  </span>
                </li>
              );
            })}
          </ul>

          <div className="tpl-add">
            <select className="input" value={adding} onChange={(e) => setAdding(e.target.value)} aria-label="추가할 통화">
              <option value="">통화 추가…</option>
              {addable.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} · {c.name}
                </option>
              ))}
            </select>
            <button
              className="btn btn-secondary"
              disabled={!adding || items.length >= 120}
              onClick={() => {
                setItems((l) => [...l, defaultFormat(adding)]);
                setAdding('');
              }}
            >
              <Plus size={16} />
              추가
            </button>
          </div>
        </div>

        <footer className="modal-foot">
          <button className="btn btn-ghost" onClick={() => setItems(defaults)}>
            <RotateCcw size={15} />
            기본 템플릿으로
          </button>
          <span className="spacer" />
          {error && <span className="fx-meta-error">{error}</span>}
          <button className="btn btn-secondary" onClick={onClose}>
            취소
          </button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? '저장 중…' : '저장'}
          </button>
        </footer>
      </div>
    </div>
  );
}
