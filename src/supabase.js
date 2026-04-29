import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://zlelonnquvrvwycfpiaf.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpsZWxvbm5xdXZydnd5Y2ZwaWFmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc0MTk1MTcsImV4cCI6MjA5Mjk5NTUxN30.jiEqkoTczruvBJMcuW6Ri5JadiCG8xfwXfCX08Ipv5M'

export const supabase = createClient(supabaseUrl, supabaseKey)


