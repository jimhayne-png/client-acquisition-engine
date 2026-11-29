import { cookies } from "next/headers";
import Link from "next/link";
import { database } from "@/lib/engine/data";
import { hasMasterSession, masterCookie, masterEmail, masterAdminConfigured, masterPath } from "@/lib/engine/master-admin";

const action = masterPath + "/action";
const errors: Record<string, string> = {
  login: "Check your email and password.",
  fields: "Check the form values and try again.",
  duplicate: "That business URL is already in use.",
  changed: "This account changed. Review its current access before trying again.",
};
const dateFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium", timeStyle: "short", timeZone: "America/Los_Angeles",
});

export default async function MasterAdmin({ searchParams }: {
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  const query = await searchParams;
  const error = typeof query.error === "string" ? errors[query.error] : null;
  const jar = await cookies();
  if (!hasMasterSession(jar.get(masterCookie)?.value)) {
    return <main className="eng-wrap eng-narrow"><section className="eng-panel">
      <h1>Master admin sign-in</h1>
      {error && <p role="alert">{error}</p>}
      {masterAdminConfigured() ? <form action={action} method="post">
        <input type="hidden" name="action" value="login" />
        <label>Email<input name="email" type="email" defaultValue={masterEmail} autoComplete="username" required /></label>
        <label>Password<input name="password" type="password" autoComplete="current-password" maxLength={128} required /></label>
        <button>Sign in</button>
      </form> : <p>Master admin sign-in has not been configured.</p>}
    </section></main>;
  }

  const sql = database();
  const businesses = await sql`SELECT slug, name, access_mode, access_until, access_version,
    access_until > now() AS current_grant FROM engine_business ORDER BY lower(name), slug`;
  return <main className="eng-wrap">
    <header className="eng-hero">
      <h1>Subscription access</h1>
      <form action={action} method="post"><button name="action" value="logout">Sign out</button></form>
    </header>
    {error && <p role="alert" className="eng-notice">{error}</p>}
    {query.saved && <p role="status" className="eng-notice">{query.saved === "created" ? "Business created with 30 days of access." : "Access updated."}</p>}
    <section className="eng-panel">
      <h2>Add a business</h2>
      <form action={action} method="post">
        <input type="hidden" name="action" value="create" />
        <label>Business name<input name="name" maxLength={120} required /></label>
        <label>Industry<input name="industry" maxLength={120} required /></label>
        <label>Business URL name<input name="business" pattern="[a-z0-9][a-z0-9\-]{0,48}" maxLength={49} required /></label>
        <label>Initial owner password<input type="password" name="password" minLength={16} maxLength={128} autoComplete="new-password" required /></label>
        <button>Create with 30 days of access</button>
      </form>
    </section>
    <section aria-labelledby="business-accounts">
      <h2 id="business-accounts">Business accounts</h2>
      <p>Each grant adds 30 days from today or from the end of any remaining grant. Times are Pacific.</p>
      {businesses.length === 0 && <p>No business accounts yet.</p>}
      <div className="eng-grid">{businesses.map(business => <article className="eng-panel" key={business.slug}>
        <h3>{business.name}</h3>
        <p>{business.access_mode === "ongoing" ? "Ongoing access" : business.access_mode === "paused"
          ? "Paused" : business.current_grant ? "30-day access active" : "Access expired"}</p>
        {business.access_until && <p>Grant ends {dateFormat.format(new Date(business.access_until))}</p>}
        <p><Link href={`/engine/${business.slug}/owner`}>Owner sign-in link</Link></p>
        <form action={action} method="post">
          <input type="hidden" name="business" value={business.slug} />
          <input type="hidden" name="version" value={business.access_version} />
          <button name="action" value="grant">Grant 30 days</button>{" "}
          {business.access_mode !== "paused" && <button name="action" value="pause">Pause access</button>}{" "}
          {business.access_mode !== "ongoing" && <button name="action" value="ongoing">Set ongoing access</button>}
        </form>
      </article>)}</div>
    </section>
  </main>;
}
