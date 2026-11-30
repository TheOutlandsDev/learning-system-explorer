-- Only synthetic rows. Run against :memory:, never a live database.
CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  label TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (typeof(quantity) = 'integer' AND quantity BETWEEN 1 AND 10000),
  unit_price_cents INTEGER NOT NULL CHECK (typeof(unit_price_cents) = 'integer' AND unit_price_cents BETWEEN 0 AND 1000000)
);
INSERT INTO orders VALUES (1, 'Widget', 2, 1250), (2, 'Cable', 3, 500);
SELECT SUM(quantity * unit_price_cents) AS total_cents FROM orders;
