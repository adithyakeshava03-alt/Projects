"""Compare portfolio growth and returns using published NAVs, sample data, or uploaded files."""

from pathlib import Path

import numpy as np
import pandas as pd
import streamlit as st

from market_data import BENCHMARK, load_market_navs
from performance import load_allocations, load_navs, portfolio_value, trailing_returns

DATA = Path(__file__).resolve().parent / "data"
MARKET_MODE = "Real fund NAVs"
cached_market_navs = st.cache_data(ttl=3600, show_spinner="Loading published fund NAVs…")(load_market_navs)


def return_cell_style(value):
    if pd.isna(value):
        return ""
    if abs(value) < 0.00005:
        return "background-color: #fff1bf; color: #634800"
    if value < 0:
        return "background-color: #f9dadd; color: #7b2029"
    return "background-color: #d5efdf; color: #155732"


def render_return_table(returns):
    styled = returns.style.format(
        lambda value: "0.00%" if abs(value) < 0.00005 else f"{value:.2%}",
        na_rep="N/A",
    ).map(return_cell_style)
    st.dataframe(styled)

st.set_page_config(page_title="Portfolio Performance", layout="wide")
st.title("Mutual Fund Portfolio Performance")
st.caption("Compare portfolio growth, trailing returns, and benchmark performance.")
st.info(
    "**Public demo.** The built-in portfolios use fictional allocations. "
    "Real fund NAVs mode uses publicly available fund prices. "
    "Confidential company and client data were excluded from the demo."
)

with st.sidebar:
    mode = st.radio("Data source", [MARKET_MODE, "Synthetic demo", "Upload files"])
    if mode != "Upload files":
        allocations_file = DATA / "sample_allocations.xlsx"
        nav_file = DATA / "sample_navs.csv"
    else:
        allocations_file = st.file_uploader("Allocation workbook", type="xlsx")
        nav_file = st.file_uploader("NAV and benchmark CSV", type="csv")

if mode == "Upload files" and (allocations_file is None or nav_file is None):
    st.info("Upload both files. The README describes the required columns.")
    st.stop()

try:
    portfolios = load_allocations(allocations_file)
    prices, fund_names = cached_market_navs() if mode == MARKET_MODE else (load_navs(nav_file), {})
    name = st.sidebar.selectbox("Portfolio", list(portfolios))
    values, rebalances = portfolio_value(prices, portfolios[name])
except (ValueError, OSError) as error:
    st.error(str(error))
    if mode == MARKET_MODE:
        st.info("Select Synthetic demo to explore the dashboard while the NAV feed is unavailable.")
    st.stop()

if len(values) < 2:
    st.warning("This portfolio has only one valuation. Supply a longer NAV history.")
    st.stop()

benchmarks = [column for column in prices if column.startswith("Benchmark:")]
benchmark_options = ["None", *benchmarks]
benchmark = st.sidebar.selectbox(
    "Benchmark", benchmark_options, index=benchmark_options.index(BENCHMARK) if mode == MARKET_MODE else 0
)
if mode == MARKET_MODE:
    st.caption(
        "Fund NAVs via [MFapi.in](https://www.mfapi.in/docs/). "
        f"Latest common valuation: {prices.index[-1]:%d %b %Y}."
    )
    with st.expander("Funds in this demo"):
        for column, label in fund_names.items():
            role = "Benchmark proxy" if column == BENCHMARK else "Holding"
            st.write(f"**{role}** · {label}")

start, end = st.sidebar.select_slider(
    "Chart date range",
    options=values.index.date.tolist(),
    value=(values.index[0].date(), values.index[-1].date()),
)

last = pd.Timestamp(end)
history = values.loc[:last].to_frame("Portfolio")
if benchmark != "None":
    quote = prices.loc[history.index, benchmark]
    if (np.isfinite(quote) & (quote > 0)).all():
        history[benchmark] = quote
    else:
        st.warning("The selected benchmark has missing or invalid NAVs in the analysis history.")

growth = history.loc[pd.Timestamp(start):]
st.subheader("Growth of 100")
st.line_chart(growth.div(growth.iloc[0]).mul(100))
st.subheader("Trailing returns")
st.caption(f"As of {end}. Uses portfolio history through the end date.")
st.caption("Return colors: green = gain · red = loss · amber = rounds to 0.00%.")
trailing = history.apply(trailing_returns).T
render_return_table(trailing)

st.subheader("Calendar year returns")
year_end = history.groupby(history.index.year).tail(1)
yearly = year_end.pct_change(fill_method=None).iloc[1:]
if yearly.empty:
    st.info("At least two calendar years of observations are needed.")
else:
    yearly.index = [
        f"{date.year} (through {date:%b %d})"
        if date == last and (date.month, date.day) != (12, 31)
        else str(date.year)
        for date in yearly.index
    ]
    render_return_table(yearly)

st.subheader("Returns between rebalances")
periodic = history.loc[history.index.intersection(rebalances)].pct_change(fill_method=None).iloc[1:]
if periodic.empty:
    st.info("Returns appear after the second observed rebalance.")
else:
    periodic.index = periodic.index.strftime("%Y-%m-%d")
    render_return_table(periodic)

st.subheader("Month-over-month returns")
month_end = history.groupby(history.index.to_period("M")).tail(1)
monthly = month_end.pct_change(fill_method=None).iloc[1:]
if monthly.empty:
    st.info("At least two months of observations are needed.")
else:
    monthly = monthly.tail(12).iloc[::-1]
    monthly.index = [
        f"{date:%b %Y} (through {date:%b %d})" if date == last and not date.is_month_end
        else f"{date:%b %Y}"
        for date in monthly.index
    ]
    render_return_table(monthly)
