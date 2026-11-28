// 국기 SVG는 번들에 포함해 외부 CDN 없이 표시하고, PNG 내보내기 시 캔버스가 오염되지 않게 한다.
// 출처: flag-icons (MIT) — src/assets/flags/LICENSE
const files = import.meta.glob<string>('../../assets/flags/*.svg', { eager: true, query: '?url', import: 'default' });

const byCode = new Map(
  Object.entries(files).map(([path, url]) => [path.slice(path.lastIndexOf('/') + 1, -4), url]),
);

export function flagUrl(flag: string | undefined) {
  return (flag && byCode.get(flag)) || null;
}
