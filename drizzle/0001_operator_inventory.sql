CREATE TABLE operators (
 owner TEXT PRIMARY KEY NOT NULL,
 name TEXT NOT NULL,
 contact TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE coaches (
 id TEXT PRIMARY KEY NOT NULL,
 owner TEXT NOT NULL REFERENCES operators(owner),
 name TEXT NOT NULL,
 registration TEXT NOT NULL UNIQUE,
 capacity INTEGER NOT NULL,
 amenities TEXT NOT NULL,
 photo TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE departures (
 id TEXT PRIMARY KEY NOT NULL,
 coach TEXT NOT NULL REFERENCES coaches(id),
 origin TEXT NOT NULL,
 destination TEXT NOT NULL,
 service_date TEXT NOT NULL,
 departure INTEGER NOT NULL,
 arrival INTEGER NOT NULL,
 pickup TEXT NOT NULL,
 dropoff TEXT NOT NULL,
 price INTEGER NOT NULL,
 published INTEGER NOT NULL DEFAULT 1
);
--> statement-breakpoint
CREATE INDEX departure_search ON departures(origin,destination,service_date,published);
