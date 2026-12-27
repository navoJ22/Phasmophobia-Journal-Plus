# Search and social previews

The page includes Open Graph metadata for Discord, Telegram, Reddit, and other link preview services. It also includes a large image card for X and compatible services. All previews use `assets/journal plus.png`.

Before publishing, run this command with the actual public URL of the journal.

```sh
node configure-seo.mjs https://your-domain.example/journal/
```

The command updates the metadata in `index.html` with absolute image and canonical URLs and creates `sitemap.xml`. Run it again if the public URL changes. Deploy the updated HTML, sitemap, and banner together.

The initial HTML uses a relative banner URL until this command is run. Social crawlers often require an absolute, publicly accessible image URL. The tags must be present in the served HTML for previews to work reliably.

For Google, submit the sitemap in Search Console and request indexing of the journal URL. Google decides whether and when to index the page and may choose its own title or snippet. Social services may cache old previews.
