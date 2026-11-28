import type { MealPledgeMonth } from "@/lib/engine/meal-pledges";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const monthLabel = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

export default function MealPledgeStatement({ months }: { months: MealPledgeMonth[] }) {
  return <section className="eng-panel" aria-labelledby="meal-statement-heading">
    <h2 id="meal-statement-heading">Monthly meal pledge statement</h2>
    <p>At the end of each month, use that month’s total to donate directly to Feeding America. The suggested donation is $0.10 per meal pledged.</p>
    <div className="eng-table">
      <table aria-label="Monthly meal pledges and suggested donations">
        <thead><tr><th scope="col">Month</th><th scope="col">VIP signups</th><th scope="col">Private feedback</th><th scope="col">Meals pledged</th><th scope="col">Suggested donation</th></tr></thead>
        <tbody>{months.map(({ month, vip, feedback, current }) => {
          const meals = vip + feedback;
          return <tr key={month}><th scope="row">{monthLabel.format(new Date(month + "-01T00:00:00Z"))}{current && " (in progress)"}</th>
            <td>{vip}</td><td>{feedback}</td><td>{meals}</td><td>{money.format(meals * 10 / 100)}</td>
          </tr>;
        })}</tbody>
      </table>
    </div>
    <p><a href="https://www.feedingamerica.org/ways-to-give/give-offline">Get Feeding America’s mail-in form and check instructions</a>. Make the donation in your business’s name and keep the receipt. Ask your tax preparer whether it qualifies for a deduction.</p>
  </section>;
}
