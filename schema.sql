CREATE TABLE IF NOT EXISTS menu(id int PRIMARY KEY CHECK(id BETWEEN 0 AND 15), price int NOT NULL CHECK(price BETWEEN 0 AND 150000), available boolean NOT NULL DEFAULT true);
INSERT INTO menu(id,price) SELECT ord-1,p FROM unnest(array[6000,22000,17000,18000,23000,5000,7000,18000,0,4000,0,0,0,0,3000,8000]) WITH ORDINALITY t(p,ord) ON CONFLICT DO NOTHING;
CREATE TABLE IF NOT EXISTS orders(id uuid PRIMARY KEY, created timestamptz DEFAULT now(), plates jsonb NOT NULL, total int NOT NULL, service text NOT NULL, stage int NOT NULL DEFAULT 0 CHECK(stage BETWEEN 0 AND 4));
CREATE INDEX IF NOT EXISTS orders_created ON orders(created DESC);
CREATE TABLE IF NOT EXISTS events(created timestamptz DEFAULT now(), actor text NOT NULL, detail text NOT NULL);
CREATE TABLE IF NOT EXISTS limits(bucket text PRIMARY KEY, hits int NOT NULL, expires timestamptz NOT NULL);
