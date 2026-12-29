import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { SITE_CONFIG } from '../data/mock';
import { fetchSettings } from './api';

const SiteContext = createContext({
  site: SITE_CONFIG,
  refreshSite: () => {},
});

export function SiteProvider({ children }) {
  const [site, setSite] = useState(SITE_CONFIG);

  const refreshSite = useCallback(async () => {
    try {
      const remote = await fetchSettings();
      if (remote && Object.keys(remote).length > 0) {
        setSite((prev) => {
          const merged = { ...prev };
          Object.keys(remote).forEach((key) => {
            if (remote[key] !== '') {
              merged[key] = remote[key];
            }
          });
          return merged;
        });
      }
    } catch {
      // Tetap gunakan fallback SITE_CONFIG jika settings belum tersedia
    }
  }, []);

  useEffect(() => {
    refreshSite();
  }, [refreshSite]);

  return (
    <SiteContext.Provider value={{ site, refreshSite }}>
      {children}
    </SiteContext.Provider>
  );
}

export function useSiteConfig() {
  return useContext(SiteContext);
}
