"use client";

import { useEffect } from "react";

interface GoogleAnalyticsProps {
  gaId: string;
  dataLayerName?: string;
}

export function GoogleAnalytics({
  gaId,
  dataLayerName = "dataLayer",
}: GoogleAnalyticsProps) {
  useEffect(() => {
    if (!gaId || typeof window === "undefined") return;

    const w = window as unknown as Record<string, unknown>;
    if (!Array.isArray(w[dataLayerName])) {
      w[dataLayerName] = [];
    }
    const dataLayer = w[dataLayerName] as unknown[];

    if (typeof w.gtag !== "function") {
      w.gtag = function gtag() {
        dataLayer.push(arguments);
      };
    }

    const gtag = w.gtag as (...args: unknown[]) => void;
    gtag("js", new Date());
    gtag("config", gaId);

    const scriptId = "_next-ga";
    if (!document.getElementById(scriptId)) {
      const script = document.createElement("script");
      script.id = scriptId;
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
      document.head.appendChild(script);
    }
  }, [gaId, dataLayerName]);

  return null;
}
