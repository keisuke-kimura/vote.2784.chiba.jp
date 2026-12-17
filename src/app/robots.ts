import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';

// 検索エンジンにも、AIの検索・回答サービスにも、すべてのページを読んでよいと明示する
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/' },
      ...['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended'].map(
        (userAgent) => ({ userAgent, allow: '/' }),
      ),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
