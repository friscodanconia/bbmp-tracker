import { pgTable, uuid, text, integer, decimal, date, timestamp, jsonb, varchar, index } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

// Wards table with PostGIS support
export const wards = pgTable('wards', {
  wardUid: uuid('ward_uid').primaryKey().defaultRandom(),
  wardNumberNew: integer('ward_number_new').notNull(),
  wardNumberOld: integer('ward_number_old'),
  wardNameOfficial: text('ward_name_official').notNull(),
  corporation: text('corporation'),
  zone: text('zone'),
  // PostGIS geometry stored as text, queried with ST_ functions
  boundary: text('boundary'), // GeoJSON string
  areaSqKm: decimal('area_sq_km', { precision: 10, scale: 4 }),
  population: integer('population'),
  validFrom: date('valid_from').notNull(),
  validTo: date('valid_to'),
  sourceDoc: text('source_doc'),
  sourceVersion: text('source_version'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
}, (table) => ({
  wardNumberNewIdx: index('idx_wards_number_new').on(table.wardNumberNew),
  wardNameIdx: index('idx_wards_name').on(table.wardNameOfficial),
  validPeriodIdx: index('idx_wards_valid_period').on(table.validFrom, table.validTo),
  zoneIdx: index('idx_wards_zone').on(table.zone),
}));

// Contractors table
export const contractors = pgTable('contractors', {
  contractorId: uuid('contractor_id').primaryKey().defaultRandom(),
  canonicalName: text('canonical_name').notNull().unique(),
  nameVariants: text('name_variants').array(),
  totalWorkOrders: integer('total_work_orders').default(0),
  totalAmountReceived: decimal('total_amount_received', { precision: 15, scale: 2 }).default('0'),
  verifiedQualityScore: decimal('verified_quality_score', { precision: 3, scale: 2 }),
  firstWorkDate: date('first_work_date'),
  lastWorkDate: date('last_work_date'),
  topCategories: jsonb('top_categories'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
}, (table) => ({
  canonicalNameIdx: index('idx_contractors_canonical_name').on(table.canonicalName),
}));

// Work orders table
export const workOrders = pgTable('work_orders', {
  workOrderId: uuid('work_order_id').primaryKey().defaultRandom(),
  workOrderNumber: text('work_order_number').notNull().unique(),
  wardUid: uuid('ward_uid').references(() => wards.wardUid),
  wardNumberOld: integer('ward_number_old'),
  wardNumberNew: integer('ward_number_new'),
  description: text('description').notNull(),
  category: varchar('category', { length: 50 }).notNull(),
  contractorId: uuid('contractor_id').references(() => contractors.contractorId),
  workOrderDate: date('work_order_date').notNull(),
  completionDate: date('completion_date'),
  sanctionedAmount: decimal('sanctioned_amount', { precision: 15, scale: 2 }).notNull(),
  paymentStatus: varchar('payment_status', { length: 20 }),
  locationAddress: text('location_address'),
  locationLat: decimal('location_lat', { precision: 10, scale: 7 }),
  locationLng: decimal('location_lng', { precision: 10, scale: 7 }),
  locationConfidence: decimal('location_confidence', { precision: 3, scale: 2 }),
  verificationStatus: varchar('verification_status', { length: 30 }).default('Unverified'),
  verificationDetails: jsonb('verification_details'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
}, (table) => ({
  wardIdx: index('idx_work_orders_ward').on(table.wardUid),
  contractorIdx: index('idx_work_orders_contractor').on(table.contractorId),
  dateIdx: index('idx_work_orders_date').on(table.workOrderDate),
  categoryIdx: index('idx_work_orders_category').on(table.category),
  verificationIdx: index('idx_work_orders_verification').on(table.verificationStatus),
  amountIdx: index('idx_work_orders_amount').on(table.sanctionedAmount),
  wardNumberIdx: index('idx_work_orders_ward_number').on(table.wardNumberNew),
  compositeWardDateIdx: index('idx_work_orders_ward_date').on(table.wardUid, table.workOrderDate),
}));

// Ward aliases for search
export const wardAliases = pgTable('ward_aliases', {
  aliasId: uuid('alias_id').primaryKey().defaultRandom(),
  wardUid: uuid('ward_uid').references(() => wards.wardUid, { onDelete: 'cascade' }),
  alias: text('alias').notNull(),
  aliasType: varchar('alias_type', { length: 20 }),
  lang: varchar('lang', { length: 5 }).default('en'),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => ({
  aliasIdx: index('idx_ward_aliases_alias').on(table.alias),
  wardIdx: index('idx_ward_aliases_ward').on(table.wardUid),
}));

// Landmarks mapping table for buildings, areas, landmarks, markets, hospitals, schools, malls
export const landmarksMapping = pgTable('landmarks_mapping', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  landmarkName: varchar('landmark_name', { length: 255 }).notNull(),
  wardNumberNew: integer('ward_number_new').notNull(),
  wardUid: uuid('ward_uid').references(() => wards.wardUid),
  landmarkType: varchar('landmark_type', { length: 50 }).notNull(), // 'building', 'area', 'landmark', 'market', 'hospital', 'school', 'mall'
  description: text('description'),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => ({
  landmarkNameIdx: index('idx_landmarks_name').on(table.landmarkName),
  wardUidIdx: index('idx_landmarks_ward_uid').on(table.wardUid),
  wardNumberIdx: index('idx_landmarks_ward_number').on(table.wardNumberNew),
}));

// ETL audit trail
export const etlRuns = pgTable('etl_runs', {
  runId: uuid('run_id').primaryKey().defaultRandom(),
  runType: varchar('run_type', { length: 50 }).notNull(),
  fiscalYear: varchar('fiscal_year', { length: 10 }),
  status: varchar('status', { length: 20 }).notNull(),
  recordsProcessed: integer('records_processed').default(0),
  recordsFailed: integer('records_failed').default(0),
  errorLog: jsonb('error_log'),
  startedAt: timestamp('started_at').defaultNow(),
  completedAt: timestamp('completed_at'),
});
