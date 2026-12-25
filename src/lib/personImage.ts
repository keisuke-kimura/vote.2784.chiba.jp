import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { ShareImage } from './seo';

/** 議員・候補者ごとの共有用画像（scripts/build-og-images.py で作る）。まだ作っていない人は undefined を返し、共通の画像になる */
export function personImage(id: string, alt: string): ShareImage | undefined {
  return existsSync(join(process.cwd(), 'public', 'og', `${id}.png`)) ? { url: `/og/${id}.png`, alt } : undefined;
}
