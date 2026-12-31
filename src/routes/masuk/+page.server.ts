import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ locals, url }) => {
	if (locals.userId) redirect(303, '/');
	return { confirm: url.searchParams.has('konfirmasi') };
};

async function credentials(request: Request) {
	const data = await request.formData();
	return { email: String(data.get('email') ?? '').trim(), password: String(data.get('password') ?? '') };
}

const messages: Record<string, string> = {
	invalid_credentials: 'Email atau kata sandi salah.',
	email_not_confirmed: 'Email ini belum dikonfirmasi. Buka tautan di kotak masukmu.',
	user_already_exists: 'Email ini sudah punya akun. Pakai tombol Masuk.',
	weak_password: 'Kata sandi minimal 8 huruf.',
	validation_failed: 'Isi email dan kata sandi dengan benar.',
	email_address_invalid: 'Alamat email ini tidak bisa dipakai.',
	over_request_rate_limit: 'Terlalu banyak percobaan. Tunggu beberapa menit.',
	over_email_send_rate_limit: 'Terlalu banyak email terkirim. Coba lagi satu jam lagi.'
};
const explain = (code?: string) => messages[code ?? ''] ?? 'Server login tidak bisa dihubungi. Coba lagi sebentar.';

export const actions: Actions = {
	masuk: async ({ request, locals: { supabase } }) => {
		const { email, password } = await credentials(request);
		const { error } = await supabase.auth.signInWithPassword({ email, password });
		if (error) return fail(400, { email, message: explain(error.code) });
		redirect(303, '/');
	},
	daftar: async ({ request, url, locals: { supabase } }) => {
		const { email, password } = await credentials(request);
		const { data, error } = await supabase.auth.signUp({
			email,
			password,
			options: { emailRedirectTo: `${url.origin}/auth/confirm` }
		});
		if (error) return fail(400, { email, message: explain(error.code) });
		if (!data.session) return { email, sent: true };
		redirect(303, '/');
	},
	keluar: async ({ locals: { supabase } }) => {
		await supabase.auth.signOut({ scope: 'local' });
		redirect(303, '/masuk');
	}
};
