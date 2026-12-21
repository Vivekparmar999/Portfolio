const seo = require('./data/seo.json');

module.exports = {
    siteUrl: seo.siteUrl,
    generateRobotsTxt: true, // (optional)
    generateIndexSitemap: true,
    autoLastmod: false,
    changefreq: 'monthly',
    exclude: ['/404', '/500'],
    transform: async (config, path) => ({
      loc: path,
      changefreq: path === '/' ? 'weekly' : config.changefreq,
      priority: path === '/' ? 1.0 : path === '/resume' ? 0.8 : 0.7,
      lastmod: seo.lastUpdated,
    }),
    robotsTxtOptions: {
      policies: [
        { userAgent: '*', allow: '/' },
        { userAgent: 'Googlebot', allow: '/' },
        { userAgent: 'Google-Extended', allow: '/' },
        { userAgent: 'Bingbot', allow: '/' },
        { userAgent: 'GPTBot', allow: '/' },
        { userAgent: 'OAI-SearchBot', allow: '/' },
        { userAgent: 'ChatGPT-User', allow: '/' },
        { userAgent: 'ClaudeBot', allow: '/' },
        { userAgent: 'Claude-SearchBot', allow: '/' },
        { userAgent: 'Claude-User', allow: '/' },
        { userAgent: 'PerplexityBot', allow: '/' },
        { userAgent: 'Perplexity-User', allow: '/' },
        { userAgent: 'Applebot', allow: '/' },
        { userAgent: 'Applebot-Extended', allow: '/' },
        { userAgent: 'Meta-ExternalAgent', allow: '/' },
        { userAgent: 'DuckAssistBot', allow: '/' },
        { userAgent: 'Amazonbot', allow: '/' },
        { userAgent: 'YouBot', allow: '/' },
      ],
    },
    // ...other options
    //Reference: Sitecore website - https://github.com/Sitecore/developer-portal/blob/main/apps/devportal/next-sitemap.config.js
  }