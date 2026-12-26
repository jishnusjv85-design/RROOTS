import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";
import { GA_MEASUREMENT_ID } from "@/lib/analytics";

let tagLoaded = false;

function loadGtag(id) {
  if (tagLoaded) return;
  tagLoaded = true;

  window.dataLayer = window.dataLayer || [];
  window.gtag =
    window.gtag ||
    function gtag() {
      window.dataLayer.push(arguments);
    };
  window.gtag("js", new Date());
  // Page views are sent manually below so in-app navigation is counted once per page.
  window.gtag("config", id, { send_page_view: false });

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(script);
}

// Sends a GA4 page_view on first load and on every in-app route change,
// so catalog browsing (/videos, category filters, video pages) is counted.
export default function GoogleAnalytics() {
  const page = useRouterState({ select: (s) => s.location.pathname + s.location.searchStr });

  useEffect(() => {
    if (!GA_MEASUREMENT_ID) return;
    loadGtag(GA_MEASUREMENT_ID);
    const timer = window.setTimeout(() => {
      window.gtag("event", "page_view", {
        page_path: page,
        page_location: window.location.href,
        page_title: document.title,
      });
    }, 0);
    return () => window.clearTimeout(timer);
  }, [page]);

  return null;
}