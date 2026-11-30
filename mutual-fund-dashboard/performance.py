"""Input validation and close-to-close portfolio performance calculations."""

import numpy as np
import pandas as pd


def load_allocations(source):
    portfolios = {}
    for name, sheet in pd.read_excel(source, sheet_name=None, engine="openpyxl").items():
        sheet = sheet.dropna(how="all").dropna(how="all", axis=1)
        if sheet.empty:
            continue
        if sheet.columns[0] != "Scheme Code" or sheet.shape[1] < 2:
            raise ValueError(f"{name}: expected Scheme Code followed by allocation dates.")
        codes = sheet.iloc[:, 0].astype("string").str.strip()
        dates = pd.to_datetime(sheet.columns[1:], errors="coerce")
        if codes.isna().any() or (codes == "").any() or codes.duplicated().any():
            raise ValueError(f"{name}: scheme codes must be present and unique.")
        if dates.hasnans or dates.duplicated().any():
            raise ValueError(f"{name}: allocation dates must be valid and unique.")
        weights = sheet.iloc[:, 1:].apply(pd.to_numeric, errors="coerce").T
        weights.index = dates
        weights.columns = codes.tolist()
        if not np.isfinite(weights.to_numpy()).all() or (weights < 0).any().any():
            raise ValueError(f"{name}: supply a nonnegative weight for every fund and date.")
        totals = weights.sum(axis=1)
        valid = np.isclose(totals, 1, atol=0.001) | np.isclose(totals, 100, atol=0.1)
        if not valid.all():
            raise ValueError(f"{name}: each allocation must total 1 or 100.")
        portfolios[name] = weights.div(totals, axis=0).sort_index()
    if not portfolios:
        raise ValueError("The workbook contains no allocation sheets.")
    return portfolios


def load_navs(source):
    raw = pd.read_csv(source)
    if "Date" not in raw or raw.shape[1] < 2:
        raise ValueError("The NAV CSV requires a Date column and at least one series.")
    dates = pd.to_datetime(raw.pop("Date"), errors="coerce")
    if len(dates) < 2 or dates.isna().any() or dates.duplicated().any():
        raise ValueError("Supply at least two valid, unique NAV dates.")
    prices = raw.apply(pd.to_numeric, errors="coerce")
    prices.index = pd.DatetimeIndex(dates)
    return prices.sort_index()


def portfolio_value(prices, allocations, initial_value=100.0):
    """Rebalance at the first observed close on or after each allocation date."""
    active_codes = allocations.columns[(allocations > 0).any()]
    missing = active_codes.difference(prices.columns)
    if len(missing):
        raise ValueError(f"Missing NAV series: {', '.join(missing)}.")
    if allocations.index[0] < prices.index[0]:
        raise ValueError("NAV history must begin on or before the first allocation date.")
    positions = prices.index.searchsorted(allocations.index)
    effective = allocations.loc[positions < len(prices)].copy()
    if effective.empty:
        raise ValueError("There are no NAV observations on or after the first allocation.")
    effective.index = prices.index[positions[positions < len(prices)]]
    effective = effective.loc[~effective.index.duplicated(keep="last")]

    value = initial_value
    segments = []
    for i, (date, weights) in enumerate(effective.iterrows()):
        has_next = i + 1 < len(effective)
        stop = effective.index[i + 1] if has_next else prices.index[-1]
        held = weights[weights > 0]
        period = prices.loc[date:stop, held.index]
        if not (np.isfinite(period.to_numpy()) & (period.to_numpy() > 0)).all():
            raise ValueError(f"Missing or invalid NAV for an active holding between {date.date()} and {stop.date()}.")
        growth = period.div(period.iloc[0]).mul(held).sum(axis=1) * value
        value = growth.iloc[-1]
        segments.append(growth.iloc[:-1] if has_next else growth)
    return pd.concat(segments), effective.index


def trailing_returns(values):
    end = values.index[-1]
    targets = {
        "MTD": end.replace(day=1) - pd.Timedelta(days=1),
        "YTD": pd.Timestamp(end.year - 1, 12, 31),
        "1 month": end - pd.DateOffset(months=1),
        "3 months": end - pd.DateOffset(months=3),
        "6 months": end - pd.DateOffset(months=6),
        "1 year (CAGR)": end - pd.DateOffset(years=1),
        "3 years (CAGR)": end - pd.DateOffset(years=3),
        "5 years (CAGR)": end - pd.DateOffset(years=5),
    }
    returns = {}
    for label, target in targets.items():
        position = values.index.searchsorted(target, side="right") - 1
        if position < 0 or position == len(values) - 1:
            returns[label] = np.nan
            continue
        growth = values.iloc[-1] / values.iloc[position]
        if label.endswith("(CAGR)"):
            growth **= 365.25 / (end - values.index[position]).days
        returns[label] = growth - 1
    return pd.Series(returns)
