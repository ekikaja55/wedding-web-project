import { pgTable, serial, integer, text, timestamp, index } from 'drizzle-orm/pg-core';

export const guestComment = pgTable(
	'guest_comment',
	{
		id: serial('id').primaryKey(),
		senderName: text('sender_name').notNull(),
		attendance: text('attendance').notNull().default('hadir'),
		message: text('message').notNull().default(''),
		orderIndex: integer('order_index').notNull().default(0),
		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
	},
	(table) => [index('guest_comment_order_idx').on(table.orderIndex, table.createdAt)]
);

export type GuestComment = typeof guestComment.$inferSelect;
export type NewGuestComment = typeof guestComment.$inferInsert;

export * from './auth.schema';
