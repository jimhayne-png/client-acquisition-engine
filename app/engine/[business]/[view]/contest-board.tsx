import { MessageSquare, Trophy, UserPlus, Users } from "lucide-react";
import ContestRefresh from "./contest-refresh";

type Row = { slug: string; name: string; vip: number; feedback: number; points: number; hours: string | number; score: string | null };
type Contest = { starts: string; ends: string; prizes: string };
const number = new Intl.NumberFormat("en-US");
const date = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export default function ContestBoard({ contest, rows, timezone, demo = false }: {
  contest: Contest | null;
  rows: Row[];
  timezone: string;
  demo?: boolean;
}) {
  const now = new Date();
  const localDay = new Intl.DateTimeFormat("en-CA", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  const ended = Boolean(contest && localDay >= contest.ends);
  const ranked = rows.map((row, index) => ({ ...row, rank: row.score === null ? null : rows.findIndex(other => other.score === row.score && other.score !== null) + 1 || index + 1 }));
  const leaders = ranked.filter(row => row.rank === 1);
  const stats = [
    { label: "Employees ranked", value: ranked.filter(row => row.rank !== null).length, icon: Users },
    { label: "VIP signups", value: rows.reduce((sum, row) => sum + row.vip, 0), icon: UserPlus },
    { label: "Private feedback", value: rows.reduce((sum, row) => sum + row.feedback, 0), icon: MessageSquare },
  ];
  return <div className="eng-contest">
    {!demo && <ContestRefresh />}
    <section className="eng-contest-hero" aria-labelledby="contest-standings">
      <div>
        <p className="eng-contest-status">{demo ? "Sample contest" : contest ? ended ? "Contest closed" : "Contest in progress" : "Awaiting start"}</p>
        <h2 id="contest-standings">Employee leaderboard</h2>
        {contest ? <p>{date.format(new Date(contest.starts))} – {date.format(new Date(Date.parse(contest.ends) - 86_400_000))}</p> : <p>Set a contest start date and prizes to open the leaderboard.</p>}
        {!demo && contest && <p>Updated {new Intl.DateTimeFormat("en-US", { timeZone: timezone, dateStyle: "medium", timeStyle: "short" }).format(now)}</p>}
      </div>
      <div className="eng-contest-feature">
        {leaders.length > 0 && <div className="eng-contest-leader">
          <span>{leaders.length > 1 ? "Tied for first" : ended && !demo ? "Contest winner" : "Current leader"}</span>
          <strong>{leaders.map(row => row.name).join(", ")}</strong>
          <p>{leaders[0].score} points / hour</p>
        </div>}
        <div className="eng-contest-prize"><Trophy size={26} aria-hidden="true"/><div><strong>Contest prizes</strong><p className="eng-lines">{contest?.prizes || "Add prizes in contest settings."}</p></div></div>
      </div>
    </section>
    {contest && <>
      <div className="eng-contest-stats">{stats.map(({label,value,icon:Icon}) => <div key={label} className="eng-panel"><Icon size={20} aria-hidden="true"/><strong>{number.format(value)}</strong><span>{label}</span></div>)}</div>
      <section className="eng-panel"><h3>Staff standings</h3><p>Earn 100 points per VIP signup and 200 per private feedback submission. Rank is based on points per hour worked.</p>
      <div className="eng-table"><table><thead><tr>{["Rank","Employee","VIP","Feedback","Points","Hours","Points / hour"].map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
      <tbody>{ranked.map(row => <tr key={row.slug}><td>{row.rank ?? "—"}</td><th scope="row">{row.name}</th><td>{row.vip}</td><td>{row.feedback}</td><td>{number.format(row.points)}</td><td>{number.format(Number(row.hours))}</td><td>{row.score ?? "Awaiting hours"}</td></tr>)}</tbody></table></div>
      </section>
    </>}
  </div>;
}
