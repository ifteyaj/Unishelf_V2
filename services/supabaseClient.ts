import { createClient } from '@supabase/supabase-js';

// The Supabase URL and Anon Key are hardcoded here for simplicity in this development environment.
// For a production application, you should use environment variables to keep these keys secure.
const supabaseUrl = 'https://wilffovnvxflgkuwihzd.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndpbGZmb3ZudnhmbGdrdXdpaHpkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY4Mjk0NTMsImV4cCI6MjA3MjQwNTQ1M30.3AviVrvFnqQrN_o1LlwRV5-1sYIbaxq4jxL6rQCye40';

if (!supabaseUrl || !supabaseKey) {
    throw new Error('Supabase URL and Anon Key must be provided.');
}

export const supabase = createClient(supabaseUrl, supabaseKey);