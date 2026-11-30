import unittest
from pathlib import Path

import pandas as pd

from performance import load_allocations, load_navs, portfolio_value, trailing_returns

DATA = Path(__file__).resolve().parents[1] / "data"


class PerformanceTests(unittest.TestCase):
    def test_weights_drift_until_rebalance(self):
        dates = pd.date_range("2024-01-01", periods=4)
        prices = pd.DataFrame({"A": [100, 200, 100, 200], "B": [100] * 4}, index=dates)
        allocations = pd.DataFrame({"A": [.5, 0], "B": [.5, 1]}, index=dates[[0, 2]])
        values, rebalances = portfolio_value(prices, allocations)
        self.assertEqual(values.tolist(), [100, 150, 100, 100])
        self.assertEqual(rebalances.tolist(), [dates[0], dates[2]])

    def test_mtd_includes_first_trading_day(self):
        dates = pd.to_datetime(["2026-04-30", "2026-05-01", "2026-05-04"])
        values = pd.Series([100, 110, 121], index=dates)
        returns = trailing_returns(values)
        self.assertAlmostEqual(returns["MTD"], .21)
        self.assertTrue(pd.isna(returns["1 year (CAGR)"]))

    def test_rejects_missing_active_nav(self):
        dates = pd.date_range("2024-01-01", periods=2)
        prices = pd.DataFrame({"A": [None, 100]}, index=dates)
        allocations = pd.DataFrame({"A": [1]}, index=dates[:1])
        with self.assertRaisesRegex(ValueError, "invalid NAV"):
            portfolio_value(prices, allocations)

    def test_demo_data(self):
        prices = load_navs(DATA / "sample_navs.csv")
        for allocations in load_allocations(DATA / "sample_allocations.xlsx").values():
            values, rebalances = portfolio_value(prices, allocations)
            self.assertEqual(len(rebalances), 3)
            self.assertAlmostEqual(values.iloc[0], 100)
            self.assertGreater(values.iloc[-1], 0)


if __name__ == "__main__":
    unittest.main()
