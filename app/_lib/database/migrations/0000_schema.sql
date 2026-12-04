CREATE TABLE "adventure" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "adventure_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"name" varchar NOT NULL,
	"uuid" varchar NOT NULL,
	"universe_code" varchar,
	CONSTRAINT "adventure_uuid_unique" UNIQUE("uuid")
);
--> statement-breakpoint
CREATE TABLE "universe" (
	"code" varchar PRIMARY KEY NOT NULL,
	"name" varchar NOT NULL,
	"icon" varchar
);
--> statement-breakpoint
ALTER TABLE "adventure" ADD CONSTRAINT "adventure_universe_code_universe_code_fk" FOREIGN KEY ("universe_code") REFERENCES "public"."universe"("code") ON DELETE no action ON UPDATE no action;