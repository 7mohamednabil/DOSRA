/// <reference types="vite/client" />
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder_key';

// Suppress known Supabase auto-refresh console errors that flag as generic app errors
const originalConsoleError = console.error;
console.error = (...args: any[]) => {
  if (typeof args[0] === 'string' && args[0].includes('Refresh Token')) return;
  if (args[0]?.message && args[0].message.includes('Refresh Token')) return;
  originalConsoleError(...args);
};

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
