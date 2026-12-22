import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://vskmfytezwwcdzcvziij.supabase.co";
const supabaseKey = "sb_publishable_z9TxYnawXcLtvB9zwSSBUg_QVVeiLPg";

export const supabase = createClient(supabaseUrl, supabaseKey);
