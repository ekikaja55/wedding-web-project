import postgres from 'postgres';

const dbUrl = process.env.DATABASE_URL;
const adminEmail = (process.env.ADMIN_EMAIL ?? '').trim();

if (!dbUrl || !adminEmail) {
	console.error('DATABASE_URL and ADMIN_EMAIL must be defined in .env');
	process.exit(1);
}

const sql = postgres(dbUrl);
try {
	await sql`DELETE FROM "user" WHERE email = ${adminEmail}`;
	console.info(
		`[auth:seed] Reset admin slot for ${adminEmail}. Log in at /login with ADMIN_EMAIL & ADMIN_PASSWORD to provision a fresh Better Auth session.`
	);
} finally {
	await sql.end();
}
