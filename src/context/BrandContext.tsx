import React, { createContext, useContext, useEffect, useState } from 'react';
import { AppSettings } from '../types/database';
import { dataService } from '../lib/dataService';
import { INITIAL_APP_SETTINGS } from '../lib/mockData';

interface BrandContextType {
  settings: AppSettings;
  updateSettings: (updates: Partial<AppSettings>) => Promise<void>;
  isLoading: boolean;
}

const BrandContext = createContext<BrandContextType | undefined>(undefined);

export const BrandProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AppSettings>(INITIAL_APP_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const loaded = await dataService.getSettings();
        setSettings(loaded);
      } catch (err) {
        console.error('Failed to load settings', err);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  const updateSettings = async (updates: Partial<AppSettings>) => {
    try {
      const saved = await dataService.updateSettings(updates);
      setSettings(saved);
    } catch (err) {
      console.error('Failed to update brand settings', err);
      throw err;
    }
  };

  return (
    <BrandContext.Provider value={{ settings, updateSettings, isLoading }}>
      {children}
    </BrandContext.Provider>
  );
};

export const useBrand = () => {
  const context = useContext(BrandContext);
  if (!context) throw new Error('useBrand must be used within BrandProvider');
  return context;
};

