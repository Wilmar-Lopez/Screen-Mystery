// supabase-config.js
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm'

// TUS CREDENCIALES QUE SÍ FUNCIONAN
const supabaseUrl = 'https://vydcdnlrlqjlqvqslbtp.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5ZGNkbmxybHFqbHF2cXNsYnRwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA5MjM4MjIsImV4cCI6MjA3NjQ5OTgyMn0.so6TIcv3ltNGNPZm6pr_F9tPlXXWVgTVXdWDKA67mF4'

export const supabase = createClient(supabaseUrl, supabaseKey)