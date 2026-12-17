// 会派の色（デジタル庁デザインシステムの基本色から、互いに見分けやすいものを選んだ）。
// 議席の図・会派の目印にだけ使い、文字色には使わない。クライアント側でも読み込めるよう JSON に依存しない
export const KAIHA_SEAT_COLORS: Record<string, string> = {
  市民民主連合: '#0066be', // light-blue-800
  公明党: '#5c10be', // purple-800
  結: '#197a4b', // green-800
  清風会: '#9a7600', // yellow-1000（反対の色と重ならないように）
  日本共産党: '#006f83', // cyan-900
  飛翔: '#507500', // lime-900
  市政会: '#8b008b', // magenta-900
  無所属: '#7f7f7f', // solid-gray-500
};

export const kaihaColor = (k: string) => KAIHA_SEAT_COLORS[k] ?? '#7f7f7f';
