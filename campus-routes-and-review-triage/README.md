# Campus Routes and Review Triage

Two browser tools with sample inputs and no dependencies. [Open the live app](https://adithyakeshava03-alt.github.io/Projects/projects/campus-routes-and-review-triage.html) or open [the HTML source](../docs/projects/campus-routes-and-review-triage.html) in a browser.

## Campus Shuttle Planner

Compare the fastest route and the route with the fewest legs on a fictional campus shuttle network. The app models stops as a graph and uses breadth-first search to minimize legs and Dijkstra’s algorithm to minimize travel time. It reconstructs both paths and recalculates when a stop closes.

Try Union South to Memorial Union. The fastest route takes 10 minutes in three legs, while the route with the fewest legs takes 18 minutes in two legs. Close Engineering and compare the updated routes. Travel times are fixed examples in a fictional network.

## Customer Review Triage

Paste one review per line, optionally prefixed with a rating such as `4 |`. The app normalizes text, checks for issue phrases and low ratings, and ranks reviews in a follow-up queue. Each flagged review shows what triggered its priority. Reviews with the same priority keep their original order.

Try `4 | I was charged twice for the same order.` and `2 | I expected better.` The billing issue goes first. The second review is flagged for follow-up based on the rating. These rules flag known phrases and can miss issues described with different wording. The app processes text locally in the browser.
