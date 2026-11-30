"""Validate the project data and regenerate the tables, metrics, and charts."""

import argparse
import json
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from matplotlib.ticker import FormatStrFormatter
from scipy.stats import pearsonr, spearmanr

ROOT = Path(__file__).resolve().parent
FIELDS = {
    "State": "state",
    "Region": "region",
    "Median Household Income": "household_income_usd",
    "Median Home Value": "zhvi_usd",
    "Gini Index": "gini",
    "Median Rent": "monthly_rent_usd",
}
DC = "District of Columbia"
REGIONS = {
    "West": "#156D76",
    "Northeast": "#6B4DA0",
    "South": "#A35811",
    "Midwest": "#425D81",
}


def load_data(path):
    if path.suffix.lower() in {".xlsm", ".xlsx"}:
        raw = pd.read_excel(path, sheet_name="Main")
        frame = raw.rename(columns=FIELDS)[list(FIELDS.values())].copy()
        cached = raw["Housing Affordability Ratio"]
        calculated = frame["zhvi_usd"] / frame["household_income_usd"]
        if not np.allclose(cached, calculated, rtol=1e-9, atol=1e-9):
            raise ValueError("Workbook ratios disagree with the supplied income and value fields.")
    else:
        frame = pd.read_csv(path)[list(FIELDS.values())].copy()

    if len(frame) != 51 or frame.isna().any().any() or frame.state.duplicated().any():
        raise ValueError("Expected 51 complete, unique state and D.C. rows.")
    states = frame.loc[frame.state != DC]
    expected_counts = {"West": 13, "Northeast": 9, "South": 16, "Midwest": 12}
    if DC not in frame.state.values or states.region.value_counts().to_dict() != expected_counts:
        raise ValueError("Geography does not match the expected 50 states and D.C.")
    dollars = frame[["household_income_usd", "zhvi_usd", "monthly_rent_usd"]]
    if not (np.isfinite(dollars) & (dollars > 0)).all().all():
        raise ValueError("Dollar values must be finite and positive.")
    if not frame.gini.between(0, 1).all():
        raise ValueError("The Gini index must fall between zero and one.")
    return frame.sort_values("state").reset_index(drop=True)


def metrics(frame):
    pearson = pearsonr(frame.gini, frame.price_to_income)
    return {
        "observations": len(frame),
        "pearson_r": float(pearson.statistic),
        "spearman_rho": float(spearmanr(frame.gini, frame.price_to_income).statistic),
        "ols_r_squared": float(pearson.statistic ** 2),
    }


def save_chart(fig, output, name):
    for extension in ("png", "svg"):
        fig.savefig(output / f"{name}.{extension}", dpi=180, bbox_inches="tight")
    plt.close(fig)


def make_charts(states, regions, output):
    plt.rcParams.update({
        "font.family": "DejaVu Sans",
        "axes.spines.top": False,
        "axes.spines.right": False,
        "axes.labelcolor": "#25364B",
        "text.color": "#192B40",
        "xtick.color": "#35465A",
        "ytick.color": "#35465A",
        "svg.fonttype": "none",
    })
    fig, ax = plt.subplots(figsize=(8, 4.3), layout="constrained")
    ascending = regions.sort_values("mean_ratio")
    bars = ax.barh(ascending.index, ascending.mean_ratio,
                   color=[REGIONS[region] for region in ascending.index], height=0.56)
    ax.bar_label(bars, labels=[f"{val:.2f}×" for val in ascending.mean_ratio], padding=7)
    ax.set(xlim=(0, 6.7), xlabel="Typical home value ÷ annual median household income")
    ax.set_title("The West had the highest average price-to-income ratio",
                 loc="left", fontsize=14, fontweight="bold", pad=15)
    ax.set_axisbelow(True)
    ax.grid(axis="x", color="#E4E9EF")
    fig.text(0.02, -0.035, "2024 project data · Equal-weight averages of state ratios · Sources: Zillow Research and U.S. Census Bureau ACS",
             fontsize=8.2, color="#35465A")
    save_chart(fig, output, "regional-affordability")

    fig, ax = plt.subplots(figsize=(8, 5), layout="constrained")
    for region, color in REGIONS.items():
        points = states.loc[states.region == region]
        ax.scatter(points.gini, points.price_to_income, color=color, label=region,
                   s=36, alpha=0.9, edgecolors="white", linewidths=0.4)
    x = np.linspace(states.gini.min(), states.gini.max(), 100)
    slope, intercept = np.polyfit(states.gini, states.price_to_income, 1)
    ax.plot(x, slope * x + intercept, color="#53667D", linestyle="--", linewidth=1.3)
    offsets = {"Hawaii": (-10, 5), "California": (7, 3), "West Virginia": (7, -6)}
    for name, offset in offsets.items():
        point = states.loc[states.state == name].iloc[0]
        ax.annotate(name, (point.gini, point.price_to_income), xytext=offset,
                    textcoords="offset points", fontsize=9,
                    ha="right" if offset[0] < 0 else "left")
    ax.set(xlabel="Gini index", ylabel="Typical home value ÷ annual median household income",
           ylim=(2.45, 9), xlim=(0.413, 0.528))
    ax.xaxis.set_major_formatter(FormatStrFormatter("%.2f"))
    ax.set_title("Income inequality had little association with affordability",
                 loc="left", fontsize=14, fontweight="bold", pad=15)
    ax.legend(frameon=False, ncols=4, loc="upper right", fontsize=9)
    ax.set_axisbelow(True)
    ax.grid(color="#E4E9EF")
    r = metrics(states)["pearson_r"]
    fig.text(0.02, -0.035, f"2024 project data · 50 states · Pearson r = {r:.3f} · Sources: Zillow Research and U.S. Census Bureau ACS",
             fontsize=8.2, color="#35465A")
    save_chart(fig, output, "inequality-and-affordability")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", type=Path, required=True, help="Path to the project Excel workbook or a compatible CSV.")
    parser.add_argument("--output", type=Path, default=ROOT / "outputs")
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    data = load_data(args.input)

    data["price_to_income"] = data.zhvi_usd / data.household_income_usd
    states = data.loc[data.state != DC].copy()
    rankings = states.sort_values("price_to_income", ascending=False)
    regions = states.groupby("region").price_to_income.agg(
        state_count="size", mean_ratio="mean", median_ratio="median"
    ).sort_values("mean_ratio", ascending=False)
    rankings.to_csv(args.output / "state-rankings.csv", index=False, float_format="%.8f")
    regions.to_csv(args.output / "regional-summary.csv", float_format="%.8f")
    data.to_csv(args.output / "tableau-data.csv", index=False, float_format="%.8f")
    summary = {"states_only": metrics(states), "including_dc": metrics(data)}
    (args.output / "metrics.json").write_text(json.dumps(summary, indent=2) + "\n", encoding="utf-8")
    make_charts(states, regions, args.output)


if __name__ == "__main__":
    main()
