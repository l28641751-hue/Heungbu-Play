// 돈 적는 법(제작지침 9-1, 2026-12-27 아강님): 엽전 1,000냥부터는 은화 · 금화로 환산해 적는다. 은화 1냥 = 엽전 1,000냥, 금화 1냥 = 은화 10냥.
// 글로 적을 때는 yang, 좁은 칸 · 단추에는 덩이 그림과 수(coinParts · makeMoney)
const split = n => { n = Math.round(n); return [['i_goldingot', '금화', Math.floor(n / 10000)], ['i_silver', '은화', Math.floor(n % 10000 / 1000)], ['i_coin', '엽전', n % 1000]].filter(a => a[2]); };
export const yang = n => { n = Math.round(n); return n < 0 ? '−' + yang(-n) : n < 1000 ? `${n}냥` : split(n).map(a => `${a[1]} ${a[2].toLocaleString()}냥`).join(' '); };
export const coinParts = n => n < 1000 ? [{ t: `${Math.round(n)}냥` }] : split(n).map(a => ({ ic: a[0], t: a[2].toLocaleString() }));
export const purseItems = (icon, n, label = '') => n < 1000 ? [{ icon, n: `${label}${Math.round(n)}냥` }] : [{ icon, n: label.trim() }, ...split(n).map(a => ({ icon: a[0], n: a[2].toLocaleString() }))];   // 위 띠
export function makeMoney({ jtxt, jw, iconAt }) {   // 한 줄로 그리기: 앞말 + 덩이와 수 + 뒷말. 칸(maxW)보다 길면 줄인다
  return (n, x, y, { size = 24, align = 'left', color, pre = '', post = '', maxW = 0 } = {}) => {
    const L = [...(pre ? [{ t: pre }] : []), ...coinParts(n), ...(post ? [{ t: post }] : [])], wide = z => L.reduce((a, p) => a + (p.ic ? z * 1.35 + 3 : 0) + jw(p.t, z), 0) + (L.length - 1) * z * 0.36;
    while (maxW && size > 18 && wide(size) > maxW) size--; const w = wide(size); if (align === 'center') x -= w / 2; else if (align === 'right') x -= w;
    for (const p of L) { if (p.ic) { iconAt(p.ic, x + size * 0.67, y - 1, size * 1.35); x += size * 1.35 + 3; } jtxt(p.t, x, y, { size, color }); x += jw(p.t, size) + size * 0.36; } return w;
  };
}
