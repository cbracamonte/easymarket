"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  startTransition,
} from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";

const LoadingContext = createContext({
  isLoading: false,
  startLoading: () => {},
  stopLoading: () => {},
});

export function useLoading() {
  return useContext(LoadingContext);
}

export function LoadingProvider({ children }: { children: React.ReactNode }) {
  const [count, setCount] = useState(0);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const prevPath = useRef(pathname + searchParams.toString());
  const navTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const isLoading = count > 0;

  const startLoading = useCallback(() => {
    setCount((c) => c + 1);
  }, []);

  const stopLoading = useCallback(() => {
    setCount((c) => Math.max(0, c - 1));
  }, []);

  // Detect route changes — mark loading done when path settles
  useEffect(() => {
    const current = pathname + searchParams.toString();
    if (prevPath.current !== current) {
      prevPath.current = current;
      // Route changed: clear any navigation loading
      setCount(0);
    }
  }, [pathname, searchParams]);

  // Intercept link clicks for navigation loading
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      const anchor = (e.target as HTMLElement).closest("a");
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (
        !href ||
        href.startsWith("#") ||
        href.startsWith("http") ||
        href.startsWith("mailto:") ||
        anchor.target === "_blank"
      ) {
        return;
      }

      const current = pathname + searchParams.toString();
      if (href !== current) {
        startLoading();
        // Safety timeout — if route never changes (e.g. same page), clear after 8s
        clearTimeout(navTimer.current);
        navTimer.current = setTimeout(() => setCount(0), 8000);
      }
    }

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, [pathname, searchParams, startLoading]);

  // Intercept fetch for API loading
  useEffect(() => {
    const originalFetch = window.fetch;

    window.fetch = async function (...args) {
      const url = typeof args[0] === "string" ? args[0] : (args[0] as Request)?.url || "";

      // Only intercept our own API calls, not Next.js internals
      const isApiCall =
        url.startsWith("/api/") ||
        url.includes("/api/");
      const isServerAction =
        (args[1]?.method === "POST" && args[1]?.headers &&
          ((args[1].headers as Record<string, string>)["Next-Action"] !== undefined));

      if (!isApiCall && !isServerAction) {
        return originalFetch.apply(this, args);
      }

      startLoading();
      try {
        const response = await originalFetch.apply(this, args);
        return response;
      } finally {
        // Small delay so the spinner doesn't flash
        setTimeout(stopLoading, 150);
      }
    };

    return () => {
      window.fetch = originalFetch;
    };
  }, [startLoading, stopLoading]);

  return (
    <LoadingContext.Provider value={{ isLoading, startLoading, stopLoading }}>
      {children}

      {/* Top progress bar */}
      {isLoading && (
        <div className="fixed inset-x-0 top-0 z-[100]">
          <div className="h-0.5 w-full overflow-hidden bg-zinc-200 dark:bg-zinc-800">
            <div className="h-full animate-progress bg-zinc-900 dark:bg-zinc-100" />
          </div>
        </div>
      )}

      {/* Centered spinner overlay */}
      {isLoading && (
        <div className="pointer-events-none fixed inset-0 z-[99] flex items-start justify-center pt-[45vh]">
          <div className="pointer-events-auto rounded-xl border border-zinc-200 bg-white/90 px-4 py-3 shadow-lg backdrop-blur-sm dark:border-zinc-700 dark:bg-zinc-900/90">
            <Loader2 className="h-6 w-6 animate-spin text-zinc-900 dark:text-zinc-100" />
          </div>
        </div>
      )}
    </LoadingContext.Provider>
  );
}
