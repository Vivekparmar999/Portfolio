import '@/styles/globals.css';
import type { AppProps } from 'next/app';
import Context from '../context';
import Cursor from '../components/Cursor';
import Header from '@/components/Header';
import { useEffect } from 'react';
import { useRouter } from 'next/router';
import MetaTags from '@/components/meta/MetaTags';
import seo from '@/data/seo.json';
import { trackPageView } from '@/helpers/analytics';
import { Analytics } from '@vercel/analytics/next';
import ChatWidget from '@/components/ChatWidget';

export default function App({ Component, pageProps }: AppProps) {
  const clientRouter = useRouter();
  //pathname: /resume
  const currentLink = clientRouter.pathname.split("/")[1];

  useEffect(()=>{
    if (clientRouter.isReady) trackPageView();
  },[clientRouter.isReady, clientRouter.asPath]);

  return (
    <>
      <Context>
        <MetaTags pathname={clientRouter.pathname} />
        <Cursor />
        <Header currentLink={currentLink}/>
        <main id="main-content" className="w-full flex justify-center">
          <div className="px-4 w-full sm:w-[600px] md:w-[700px] lg:w-[800px] xl:w-[1000px] 2x1:w-[1200px]">
            <Component {...pageProps} />
          </div>
        </main>
        <footer className="w-full flex justify-center border-t border-gray-100/10 mt-16">
          <div className="px-4 py-6 w-full sm:w-[600px] md:w-[700px] lg:w-[800px] xl:w-[1000px] 2x1:w-[1200px] text-center text-sm text-v9-light-grey">
            <p>{seo.name}</p>
          </div>
        </footer>
      </Context>
      <ChatWidget />
      <Analytics />
    </>
  );
}
