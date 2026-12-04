INSERT INTO "universe" ("code", "name", "icon") VALUES
	('CTHULHU', 'Call of Cthulhu', 'cthulhu.png'),
	('DND', 'Donjons & Dragons', 'dnd.png');
--> statement-breakpoint
INSERT INTO "adventure" ("name", "uuid", "universe_code") VALUES
	('Test', '58e01c81-a0d6-4bd4-9a0b-a0c0cf9389c6', 'CTHULHU'),
	('Baldur''s Gate 3', '6516d655-a88f-42f8-aeb6-7c2aa0411488', 'DND');
