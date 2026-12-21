import Head from 'next/head';
import seo from '@/data/seo.json';
import profile from '@/data/profile.json';
import experience from '@/data/experience.json';
import skills from '@/data/skills.json';
import projects from '@/data/projects.json';
import { URLS } from '@/helpers/helpers';

const stripHtml = (text: string) =>
  text.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

const knowsAbout = Array.from(
  new Set([...skills.professional, ...skills.databases, ...skills.tools, ...seo.skills])
);
const currentJob = experience[0];
const sortedProjects = [...projects].sort((a, b) => b.priority - a.priority);
const imageUrl = `${seo.siteUrl}${seo.image}`;
const personId = `${seo.siteUrl}/#person`;
const websiteId = `${seo.siteUrl}/#website`;

export default function MetaTags({ pathname }: { pathname: string }) {
  const isHome = pathname === '/';
  const isResume = pathname === '/resume';
  const isIndexable = isHome || isResume;
  const metadata = isResume ? seo.resume : seo.home;
  const canonicalUrl = `${seo.siteUrl}${isHome ? '' : pathname}`;
  const breadcrumbId = `${canonicalUrl}#breadcrumb`;
  const robotsContent = isIndexable
    ? 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
    : 'noindex, follow';

  const breadcrumbItems = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Home',
      item: seo.siteUrl,
    },
    ...(isResume
      ? [
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Resume',
            item: canonicalUrl,
          },
        ]
      : []),
  ];

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Person',
      '@id': personId,
      name: seo.name,
      givenName: seo.givenName,
      familyName: seo.familyName,
      url: seo.siteUrl,
      image: {
        '@type': 'ImageObject',
        url: imageUrl,
        width: seo.imageWidth,
        height: seo.imageHeight,
      },
      jobTitle: seo.jobTitle,
      description: profile.summary,
      ...(currentJob
        ? {
            worksFor: {
              '@type': 'Organization',
              name: currentJob.company,
              url: currentJob.companyUrl,
            },
          }
        : {}),
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Ahmedabad',
        addressRegion: 'Gujarat',
        addressCountry: 'IN',
      },
      homeLocation: {
        '@type': 'Place',
        name: profile.location,
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Ahmedabad',
          addressRegion: 'Gujarat',
          addressCountry: 'IN',
        },
      },
      hasOccupation: {
        '@type': 'Occupation',
        name: seo.jobTitle,
        occupationLocation: {
          '@type': 'City',
          name: 'Ahmedabad',
        },
        skills: knowsAbout.join(', '),
      },
      ...(profile.certifications?.length
        ? {
            hasCredential: profile.certifications.map((cert) => ({
              '@type': 'EducationalOccupationalCredential',
              name: cert,
              credentialCategory: 'certification',
              ...(cert.includes('Sitecore')
                ? {
                    recognizedBy: {
                      '@type': 'Organization',
                      name: 'Sitecore',
                    },
                  }
                : {}),
            })),
          }
        : {}),
      knowsAbout,
      sameAs: [URLS.linkedin, URLS.github],
      mainEntityOfPage: { '@id': `${seo.siteUrl}#webpage` },
    },
    {
      '@type': 'WebSite',
      '@id': websiteId,
      url: seo.siteUrl,
      name: seo.siteName,
      description: seo.home.description,
      inLanguage: seo.language,
      author: { '@id': personId },
      publisher: { '@id': personId },
    },
    {
      '@type': 'ProfilePage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: metadata.title,
      description: metadata.description,
      inLanguage: seo.language,
      dateModified: seo.lastUpdated,
      isPartOf: { '@id': websiteId },
      mainEntity: { '@id': personId },
      about: { '@id': personId },
      primaryImageOfPage: {
        '@type': 'ImageObject',
        url: imageUrl,
        width: seo.imageWidth,
        height: seo.imageHeight,
      },
      breadcrumb: { '@id': breadcrumbId },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': breadcrumbId,
      itemListElement: breadcrumbItems,
    },
  ];

  if (isHome) {
    graph.push({
      '@type': 'ItemList',
      '@id': `${seo.siteUrl}/#projects`,
      name: `${seo.name} Projects`,
      itemListElement: sortedProjects.map((project, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': 'SoftwareApplication',
          name: project.title,
          description: stripHtml(project.tagline),
          applicationCategory: project.category,
          keywords: project.badges.join(', '),
          author: { '@id': personId },
          ...(project.demo_url
            ? { url: project.demo_url }
            : project.github_url
              ? { url: project.github_url }
              : {}),
        },
      })),
    });
  }

  if (isResume) {
    graph.push({
      '@type': 'DigitalDocument',
      '@id': `${canonicalUrl}#pdf`,
      name: `${seo.name} Resume (PDF)`,
      url: `${seo.siteUrl}/vivek%20Resume.pdf`,
      encodingFormat: 'application/pdf',
      inLanguage: seo.language,
      dateModified: seo.lastUpdated,
      author: { '@id': personId },
      about: { '@id': personId },
    });
  }

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': graph,
  };

  return (
    <Head>
      <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
      <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
      <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
      <link rel="manifest" href="/site.webmanifest" />
      <link rel="mask-icon" href="/logo.svg" color="#5bbad5" />
      <meta name="msapplication-TileColor" content="#2b5797" />
      <meta name="theme-color" content="#162447" />
      <meta name="author" content={seo.name} />
      <meta name="referrer" content="strict-origin-when-cross-origin" />
      <meta name="format-detection" content="telephone=no" />
      <meta name="robots" content={robotsContent} key="robots" />
      <meta name="googlebot" content={robotsContent} key="googlebot" />
      <meta name="google-site-verification" content="P2GFX4aApNjQAZRqGxblrilFSA6PmgeWmMIuRVS8PxM" />
      <meta name="application-name" content={seo.siteName} />
      <meta name="apple-mobile-web-app-title" content={seo.siteName} />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      {isIndexable && (
        <>
          <title>{metadata.title}</title>
          <meta name="description" content={metadata.description} key="description" />
          <meta name="keywords" content={seo.keywords.join(', ')} key="keywords" />
          <link rel="canonical" href={canonicalUrl} key="canonical" />
          <link rel="author" href={seo.siteUrl} />
          <link rel="me" href={URLS.linkedin} />
          <link rel="me" href={URLS.github} />
          <link
            rel="alternate"
            type="text/plain"
            href={`${seo.siteUrl}/llms.txt`}
            title="LLMs.txt — Machine-readable portfolio summary"
          />
          <link
            rel="alternate"
            type="text/plain"
            href={`${seo.siteUrl}/llms-full.txt`}
            title="LLMs-full.txt — Complete machine-readable portfolio and experience"
          />
          <meta property="og:type" content={isHome ? 'profile' : 'website'} />
          {isHome && <meta property="profile:first_name" content={seo.givenName} />}
          {isHome && <meta property="profile:last_name" content={seo.familyName} />}
          {isHome && <meta property="profile:username" content="Vivekparmar999" />}
          <meta property="og:locale" content={seo.locale} />
          <meta property="og:locale:alternate" content="en_US" />
          <meta property="og:site_name" content={seo.siteName} />
          <meta property="og:url" content={canonicalUrl} />
          <meta property="og:title" content={metadata.title} />
          <meta property="og:description" content={metadata.description} />
          <meta property="og:image" content={imageUrl} />
          <meta property="og:image:secure_url" content={imageUrl} />
          <meta property="og:image:type" content="image/png" />
          <meta property="og:image:width" content={String(seo.imageWidth)} />
          <meta property="og:image:height" content={String(seo.imageHeight)} />
          <meta property="og:image:alt" content={seo.imageAlt} />
          <meta name="twitter:card" content="summary_large_image" />
          <meta name="twitter:url" content={canonicalUrl} />
          <meta name="twitter:title" content={metadata.title} />
          <meta name="twitter:description" content={metadata.description} />
          <meta name="twitter:image" content={imageUrl} />
          <meta name="twitter:image:alt" content={seo.imageAlt} />
          <script
            type="application/ld+json"
            key="profile-schema"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }}
          />
        </>
      )}
    </Head>
  );
}