CREATE TABLE reservations (
 ref TEXT PRIMARY KEY NOT NULL,
 owner TEXT NOT NULL,
 trip TEXT NOT NULL,
 seats TEXT NOT NULL,
 amount INTEGER NOT NULL,
 expires INTEGER NOT NULL,
 departure INTEGER NOT NULL,
 state TEXT NOT NULL,
 details TEXT,
 created INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX trip_seats ON reservations(trip,state,expires);
--> statement-breakpoint
CREATE INDEX my_trips ON reservations(owner,created);
