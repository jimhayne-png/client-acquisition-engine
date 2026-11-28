import { database } from "./data";

export type MealPledgeMonth = {
  month: string;
  vip: number;
  feedback: number;
  current: boolean;
};

export async function monthlyMealPledges(business: string, timezone: string): Promise<MealPledgeMonth[]> {
  const sql = database();
  const rows = await sql`
    WITH period AS (
      SELECT date_trunc('month', now() AT TIME ZONE ${timezone}) AS current_month
    ), months AS (
      SELECT current_month, generate_series(current_month - interval '11 months', current_month, interval '1 month') AS month
      FROM period
    ), pledges AS (
      SELECT date_trunc('month', created AT TIME ZONE ${timezone}) AS month, true AS vip
      FROM engine_vip, period
      WHERE business = ${business} AND meal_pledged
        AND created >= ((current_month - interval '11 months') AT TIME ZONE ${timezone})
      UNION ALL
      SELECT date_trunc('month', created AT TIME ZONE ${timezone}), false
      FROM engine_feedback, period
      WHERE business = ${business} AND meal_pledged
        AND created >= ((current_month - interval '11 months') AT TIME ZONE ${timezone})
    )
    SELECT to_char(months.month, 'YYYY-MM') AS month,
      count(*) FILTER (WHERE pledges.vip)::int AS vip,
      count(*) FILTER (WHERE NOT pledges.vip)::int AS feedback,
      months.month = months.current_month AS current
    FROM months LEFT JOIN pledges ON pledges.month = months.month
    GROUP BY months.month, months.current_month
    ORDER BY months.month DESC
  `;
  return rows as MealPledgeMonth[];
}
