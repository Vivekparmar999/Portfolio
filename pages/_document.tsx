import { Html, Head, Main, NextScript } from 'next/document';
import { GA_MEASUREMENT_ID } from '@/helpers/analytics';

export default function Document() {
  return (
    <Html lang="en" className="dark">
      <Head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* Add Google Analytics Global Site Tag */}
          <script
            dangerouslySetInnerHTML={{
              __html: `
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('set', ${JSON.stringify({
                  send_page_view: false,
                })});
                gtag('js', new Date());
              `,
            }}
          ></script>
          <script
            async
            src={`https://www.googletagmanager.com/gtm.js?id=${GA_MEASUREMENT_ID}`}
          ></script>
      </Head>
      <body className="bg-white dark:bg-v9-primary-black text-black dark:text-white transition-colors duration-300 custom-scroll-bar-x">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
