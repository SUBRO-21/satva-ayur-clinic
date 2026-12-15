import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { imageMetadata } from 'astro/assets/utils';
import { readdirSync, readFileSync } from 'node:fs';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

// Blog article images sit below the fold. Lazy-load them after build so they don't
// compete with the header photo (Largest Contentful Paint). Markdown output has no
// hook for this in Astro's default processor, so we patch the built HTML.
function lazyBlogImages() {
  return {
    name: 'lazy-blog-images',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const blogDir = join(fileURLToPath(dir), 'blog');
        const entries = await readdir(blogDir, { withFileTypes: true }).catch(() => []);
        for (const e of entries.filter((e) => e.isDirectory())) {
          const file = join(blogDir, e.name, 'index.html');
          const html = await readFile(file, 'utf8').catch(() => null);
          if (!html) continue;
          const start = html.indexOf('class="container narrow prose"');
          if (start < 0) continue;
          const body = html
            .slice(start)
            .replace(/<img(?![^>]*\bloading=)/g, '<img loading="lazy" decoding="async"');
          // Width and height let the browser reserve space, so text doesn't jump as photos load.
          let sized = body;
          for (const [tag, src] of body.matchAll(/<img(?![^>]*\bwidth=)[^>]*\bsrc="(\/images\/[^"]+)"[^>]*>/g)) {
            const data = await readFile(join(fileURLToPath(dir), decodeURI(src))).catch(() => null);
            if (!data) throw new Error(`Blog image not found: ${src} (in ${e.name})`);
            const { width, height } = await imageMetadata(data, src);
            sized = sized.replaceAll(tag, tag.replace('<img', `<img width="${width}" height="${height}"`));
          }
          await writeFile(file, html.slice(0, start) + sized);
        }
      },
    },
  };
}

// Real "last changed" dates for blog posts in the sitemap, from each post's frontmatter.
const postsDir = fileURLToPath(new URL('./src/content/blog/en/', import.meta.url));
const postDates = new Map(
  readdirSync(postsDir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const text = readFileSync(join(postsDir, f), 'utf8');
      const date = text.match(/^updatedDate:\s*(\S+)/m) ?? text.match(/^pubDate:\s*(\S+)/m);
      return [`/blog/${f.slice(0, -3)}/`, date?.[1]];
    }),
);

export default defineConfig({
  // The clinic's domain (used for canonical URLs, sitemap, structured data).
  site: 'https://satvaayur.in',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/404'),
      serialize(item) {
        const date = postDates.get(new URL(item.url).pathname);
        return date ? { ...item, lastmod: new Date(date).toISOString() } : item;
      },
    }),
    lazyBlogImages(),
  ],
});
