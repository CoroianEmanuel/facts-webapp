import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://sgmkfmfanhfzzunqsclj.supabase.co'
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNnbWtmbWZhbmhmenp1bnFzY2xqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMxMTc1NDYsImV4cCI6MjA3ODY5MzU0Nn0.F-wf4F1sN5uyiAfMp4wB6vhPuJeBjw1aF2Yr7ccvtzI";
const supabase = createClient(supabaseUrl, supabaseKey)

export default supabase;