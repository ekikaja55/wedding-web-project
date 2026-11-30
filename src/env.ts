import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	DATABASE_URL: { description: 'The database connection string.' },
	ORIGIN: {
		description: 'The app origin (base URL), e.g. `http://localhost:5173`.'
	},
	BETTER_AUTH_SECRET: {
		description: 'Secret used to sign tokens. For production use 32 characters generated with high entropy. See [Better Auth installation](https://www.better-auth.com/docs/installation).'
	},
	ADMIN_EMAIL: {
		description: 'Email of the single administrator, auto-provisioned on the first valid login.'
	},
	ADMIN_PASSWORD: {
		description: 'Password of the single administrator, compared against the login form input.'
	},
	UPSTASH_REDIS_REST_URL: {
		description: 'Upstash Redis REST endpoint used for rate limiting and visit analytics.'
	},
	UPSTASH_REDIS_REST_TOKEN: {
		description: 'Upstash Redis REST token.'
	}
});
