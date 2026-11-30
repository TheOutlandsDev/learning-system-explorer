"""All DB state lives in memory. Read exactly the adjacent learning SQL file."""
from pathlib import Path
import sqlite3
import unittest


class SyntheticOrderTests(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(':memory:')
        self.addCleanup(self.db.close)
        self.db.executescript(Path(__file__).with_name('orders.sql').read_text())

    def test_total_and_rows(self):
        self.assertEqual((4000, 2), self.db.execute('SELECT SUM(quantity * unit_price_cents), COUNT(*) FROM orders').fetchone())

    def test_reject_invalid_quantity_and_price(self):
        for quantity, price in [(0,1250),(-1,1250),(10001,1),(1,-1),(1,1000001),(1.5,100)]:
            with self.subTest(quantity=quantity, price=price):
                with self.assertRaises(sqlite3.IntegrityError):
                    self.db.execute('INSERT INTO orders VALUES (3, ?, ?, ?)', ('Synthetic',quantity,price))

    def test_upper_boundary_is_integer(self):
        self.db.execute('INSERT INTO orders VALUES (3, ?, ?, ?)', ('Boundary',10000,1000000))
        self.assertEqual((10000000000, 'integer'), self.db.execute('SELECT quantity*unit_price_cents, typeof(quantity*unit_price_cents) FROM orders WHERE id=3').fetchone())

    def test_primary_key_and_required_label(self):
        with self.assertRaises(sqlite3.IntegrityError):
            self.db.execute("INSERT INTO orders VALUES (1, 'Duplicate', 1, 1)")
        with self.assertRaises(sqlite3.IntegrityError):
            self.db.execute('INSERT INTO orders VALUES (3, NULL, 1, 1)')


if __name__ == '__main__':
    unittest.main(verbosity=2)
