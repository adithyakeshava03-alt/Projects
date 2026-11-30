import unittest
from unittest.mock import patch

import pandas as pd

from market_data import BENCHMARK, HISTORIES, load_market_navs


class MarketDataTests(unittest.TestCase):
    def test_combines_only_observed_dates(self):
        dates = pd.date_range("2025-01-01", periods=3)
        benchmark_code = HISTORIES[BENCHMARK]

        def feed(code):
            if code == benchmark_code:
                return code, pd.Series([90, 95], index=dates[1:])
            return code, pd.Series([100, 102, 103], index=dates)

        with patch("market_data.fetch_history", side_effect=feed):
            prices, names = load_market_navs()

        self.assertEqual(list(prices.index), list(dates[1:]))
        self.assertEqual(list(prices.columns), list(HISTORIES))
        self.assertEqual(names[BENCHMARK], benchmark_code)

    def test_unavailable_feed_raises(self):
        with patch("market_data.fetch_history", side_effect=ValueError("Unavailable")):
            with self.assertRaisesRegex(ValueError, "Unavailable"):
                load_market_navs()
