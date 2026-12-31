import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '#lib/database.types.js';

declare global {
	namespace App {
		interface Locals {
			supabase: SupabaseClient<Database>;
			userId: string | null;
			profile: { name: string; email: string; photo?: string };
		}
	}
}

export {};
