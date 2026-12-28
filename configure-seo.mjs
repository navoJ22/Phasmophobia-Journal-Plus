import { readFile, writeFile } from 'node:fs/promises';

const input = process.argv[2];
if (!input) {
	console.error('Usage: node configure-seo.mjs https://your-domain.example/journal/');
	process.exit(1);
}

let site;
try {
	site = new URL(input);
	if (!['http:', 'https:'].includes(site.protocol) || site.username || site.password || site.search || site.hash) {
		throw new Error('Use a public HTTP(S) URL without credentials, query parameters, or a fragment.');
	}
} catch (error) {
	console.error(error.message);
	process.exit(1);
}

site.pathname = site.pathname.replace(/\/index\.html$/i, '/');
if (!site.pathname.endsWith('/')) site.pathname += '/';

const image = new URL('assets/journal%20plus.png', site).href;
const title = 'Phasmophobia Journal+ | Ghost Evidence & Investigation Guide';
const description = 'Use Journal+ to track Phasmophobia evidence, compare ghost traits, and look up equipment, cursed possessions, and investigation objectives.';
const imageAlt = 'Phasmophobia Journal+ banner with glowing lettering and ghostly handprints';
const escapeHTML = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const schema = JSON.stringify({
	'@context': 'https://schema.org',
	'@type': 'WebSite',
	name: 'Phasmophobia Journal+',
	url: site.href,
	description,
	image,
	inLanguage: 'en'
}).replaceAll('<', '\\u003c');

const metadata = `<!-- SEO:START -->
	<title>${escapeHTML(title)}</title>
	<meta name="description" content="${escapeHTML(description)}">
	<meta name="application-name" content="Phasmophobia Journal+">
	<meta name="robots" content="index, follow, max-image-preview:large">
	<meta name="theme-color" content="#a52491">
	<link rel="canonical" href="${escapeHTML(site.href)}">
	<meta property="og:type" content="website">
	<meta property="og:site_name" content="Phasmophobia Journal+">
	<meta property="og:title" content="${escapeHTML(title)}">
	<meta property="og:description" content="${escapeHTML(description)}">
	<meta property="og:url" content="${escapeHTML(site.href)}">
	<meta property="og:image" content="${escapeHTML(image)}">
	${site.protocol === 'https:' ? `<meta property="og:image:secure_url" content="${escapeHTML(image)}">` : ''}
	<meta property="og:image:type" content="image/png">
	<meta property="og:image:width" content="1920">
	<meta property="og:image:height" content="1080">
	<meta property="og:image:alt" content="${escapeHTML(imageAlt)}">
	<meta name="twitter:card" content="summary_large_image">
	<meta name="twitter:title" content="${escapeHTML(title)}">
	<meta name="twitter:description" content="${escapeHTML(description)}">
	<meta name="twitter:image" content="${escapeHTML(image)}">
	<meta name="twitter:image:alt" content="${escapeHTML(imageAlt)}">
	<script type="application/ld+json">
	${schema}
	</script>
	<!-- SEO:END -->`;

const indexPath = new URL('./index.html', import.meta.url);
const html = await readFile(indexPath, 'utf8');
const marker = /<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->/;
if (!marker.test(html)) {
	console.error('SEO markers were not found in index.html.');
	process.exit(1);
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${escapeHTML(site.href)}</loc></url>
</urlset>
`;

await writeFile(indexPath, html.replace(marker, () => metadata), 'utf8');
await writeFile(new URL('./sitemap.xml', import.meta.url), sitemap, 'utf8');
console.log(`Updated index.html and sitemap.xml for ${site.href}`);
