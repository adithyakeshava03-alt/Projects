"""Load a shared valuation calendar for the public NAV demonstration."""

import json
from concurrent.futures import ThreadPoolExecutor
from urllib.error import URLError
from urllib.request import urlopen

import numpy as np
import pandas as pd

DEMO_SCHEMES = {"DEMO-1": "122639", "DEMO-2": "120684", "DEMO-3": "120828"}
BENCHMARK = "Benchmark: UTI Nifty 50 Index Fund (fund proxy)"
HISTORIES = {**DEMO_SCHEMES, BENCHMARK: "120716"}


def fetch_history(code):
    """Read and validate a scheme's official-name metadata and published NAVs."""
    try:
        with urlopen(f"https://api.mfapi.in/mf/{code}", timeout=10) as response:
            payload = json.load(response)
        name = payload["meta"]["scheme_name"]
        quotes = pd.DataFrame(payload["data"])
        dates = pd.to_datetime(quotes["date"], format="%d-%m-%Y")
        navs = pd.to_numeric(quotes["nav"]).to_numpy()
        if len(dates) < 2 or dates.isna().any() or dates.duplicated().any():
            raise ValueError("Expected unique NAV dates.")
        if not (np.isfinite(navs) & (navs > 0)).all():
            raise ValueError("Expected positive, finite NAVs.")
    except (URLError, TimeoutError, ValueError, KeyError, TypeError, AttributeError) as error:
        raise ValueError(f"NAV history is unavailable for scheme {code}.") from error
    return name, pd.Series(navs, index=pd.DatetimeIndex(dates)).sort_index()


def load_market_navs():
    """Keep dates with an observed valuation for each fund and benchmark."""
    names, histories = {}, {}
    with ThreadPoolExecutor(max_workers=len(HISTORIES)) as workers:
        results = workers.map(fetch_history, HISTORIES.values())
        for column, (name, history) in zip(HISTORIES, results, strict=True):
            names[column], histories[column] = name, history
    prices = pd.concat(histories, axis=1, join="inner").sort_index()
    if len(prices) < 2:
        raise ValueError("The funds do not have enough overlapping NAV dates.")
    return prices, names
