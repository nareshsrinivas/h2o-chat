import { createClient } from '@supabase/supabase-js';
import type { Database } from '../types/supabase';

export const supabase = createClient<Database>(
  'https://jvnjrthjqlkdcmazvhtn.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp2bmpydGhqcWxrZGNtYXp2aHRuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDMxMDE4MjIsImV4cCI6MjA1ODY3NzgyMn0.-yG1HQ6Dqyc5mJ5UYqDBFNS0PXxdwZeQYplmAGMa5n8'
);