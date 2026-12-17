import areasJson from './areas.json';

export type AreaItem = { m: string; d: string; s: string; t: string; u: string; w: string[] };
export type Area = {
  slug: string;
  name: string;
  communities: string[];
  towns: string[];
  stations: string[];
  turnout2023: { districts: number; mixed: number; electors: number; voters: number; rate: number | null };
  items: AreaItem[];
  members: { id: string; count: number }[];
};

export const areas = areasJson as Area[];
export const getArea = (slug: string) => areas.find((a) => a.slug === slug);

/** 地域ごとの色（地図の塗りと、ページの差し色） */
export const AREA_TINT: Record<string, { fill: string; tint: string }> = {
  hokubu: { fill: '#2ea86b', tint: 'bg-leaf-tint' },
  seibu: { fill: '#00a3bf', tint: 'bg-sea-tint' },
  chubu: { fill: '#ffd23f', tint: 'bg-sun-tint' },
  tobu: { fill: '#ff8a65', tint: 'bg-coral-tint' },
  nanbu: { fill: '#6b8cff', tint: 'bg-key-tint' },
};

export const AREA_SOURCES = [
  { label: '第4次船橋市地域福祉計画 第7章（5つの行政ブロックと24地区コミュニティ）', url: 'https://www.city.funabashi.lg.jp/kenkou/fukushi/005/p103072_d/fil/7shou.pdf' },
  { label: '船橋市都市計画マスタープラン 第3章（地域別町名一覧）', url: 'https://www.city.funabashi.lg.jp/machi/keikan/001/p020500_d/fil/03toshimasu3.pdf' },
  { label: '令和5年 船橋市議会議員一般選挙 投票区別の投票者数・投票率（船橋市選挙管理委員会）', url: 'https://www.city.funabashi.lg.jp/shisei/senkyo/007/p114954.html' },
];
