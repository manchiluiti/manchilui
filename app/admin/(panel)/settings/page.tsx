import ActionForm from "@/components/ActionForm";
import { kwacha, managementPage } from "@/lib/admin";
import { smsConfigured } from "@/lib/sms";
import { addFeeItem, removeFeeItem, saveFeeItem } from "../../actions";
import { feeItems } from "@/lib/otherFees";
import { addCalendarPeriod, disconnectDrive, moveFilesToDrive, removeCalendarPeriod, saveSettings, sendTestSms } from "../../actions";
import { driveConfigured } from "@/lib/drive";
import { DEFAULT_BALANCE_DUE_DATE, DEFAULT_BALANCE_REMINDER_TEMPLATE } from "@/lib/sms";

const KIND: Record<string, string> = { balance_reminder: "Balance reminder", monthly_reminder: "Monthly reminder", salary_paid: "Salary paid", test: "Test" };
const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lusaka" });
const d = (s: string) => new Date(s + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

const DRIVE_MSG: Record<string, [string, boolean]> = {
  connected: ["Google Drive connected. New notes and registered students' documents will be saved there.", true],
  cancelled: ["Google Drive wasn't connected: the approval was cancelled.", false],
  expired: ["That took too long. Click Connect Google Drive again.", false],
  "no-refresh": ["Google didn't give a lasting key. Remove Manchilui Portal at myaccount.google.com/permissions, then connect again.", false],
  "missing-keys": ["Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in Vercel, redeploy, then connect.", false],
  "save-failed": ["Couldn't save the connection. Run the 0014_google_drive.sql update in Supabase first.", false],
  failed: ["Google Drive couldn't be connected. Try again.", false],
};

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ drive?: string }> }) {
  const { drive: driveMsg } = await searchParams;
  const { supabase } = await managementPage();
  const [{ data: driveRows }, { count: notesWaiting }, { count: appsWaiting }] = await Promise.all([
    supabase.rpc("drive_status"),
    supabase.from("notes").select("id", { count: "exact", head: true }).is("drive_id", null),
    supabase.from("applications").select("id", { count: "exact", head: true }).eq("status", "Registered").is("files_moved_at", null),
  ]);
  const items = await feeItems(supabase);
  const drive = (driveRows as { email: string | null; connected_at: string }[] | null)?.[0];
  const waiting = (notesWaiting ?? 0) + (appsWaiting ?? 0);
  const [{ data: s }, { data: cal }, { data: log }] = await Promise.all([
    supabase.from("app_settings").select("*").maybeSingle(),
    supabase.from("fee_calendar").select("*").order("starts_on", { ascending: false }),
    supabase.from("sms_log").select("id,kind,to_phone,message,status,detail,cost,created_at").order("created_at", { ascending: false }).limit(50),
  ]);
  const configured = smsConfigured();
  const today = new Date(Date.now() + 2 * 3600e3).toISOString().slice(0, 10);
  const inCalendar = (cal ?? []).some((c) => c.starts_on <= today && c.ends_on >= today);

  return (
    <>
      <div className="ahead"><div><p className="eyebrow" style={{ fontSize: ".72rem" }}>Settings</p><h1>SMS, calendar and payroll</h1></div></div>

      {!configured && <div className="warnbox">SMS isn&apos;t connected yet. Add AT_USERNAME and AT_API_KEY (Africa&apos;s Talking) in Vercel, then redeploy.</div>}

      {driveMsg && DRIVE_MSG[driveMsg] && <div className={DRIVE_MSG[driveMsg][1] ? "ok-msg" : "err"} style={{ marginBottom: 16 }}>{DRIVE_MSG[driveMsg][0]}</div>}

      <section className="rec" style={{ marginBottom: 24 }}>
        <div className="rec-h"><div><h2>Other fees &amp; requirements</h2><small className="sub">Charged on top of tuition. Edit each student&apos;s balances on Students &gt; Other fees.</small></div></div>
        <div className="rec-b" style={{ paddingBlock: 16, display: "grid", gap: 10 }}>
          {items.map((f) => (
            <details key={f.code} className="feeitem">
              <summary><span>{f.name}</span><span className="hint" style={{ margin: 0 }}>{f.kind === "fee" ? kwacha(f.amount ?? 0) : "Requirement"}</span></summary>
              <div style={{ paddingTop: 10, display: "grid", gap: 10 }}>
                <ActionForm action={saveFeeItem.bind(null, f.code)} submit="Save" variant="navy">
                  <div className="fgrid">
                    <div className="field"><label htmlFor={`fi-n-${f.code}`}>Name</label><input id={`fi-n-${f.code}`} name="name" defaultValue={f.name} /></div>
                    {f.kind === "fee" && <div className="field"><label htmlFor={`fi-a-${f.code}`}>Amount (K)</label><input id={`fi-a-${f.code}`} name="amount" inputMode="decimal" defaultValue={String(f.amount ?? 0)} /></div>}
                  </div>
                </ActionForm>
                <form action={removeFeeItem.bind(null, f.code)}><button className="del" type="submit">Remove {f.name} (deletes it from every student)</button></form>
              </div>
            </details>
          ))}
          <details className="feeitem">
            <summary><span>+ Add a fee or requirement</span></summary>
            <div style={{ paddingTop: 10 }}>
              <ActionForm action={addFeeItem} submit="Add" resetOnSuccess>
                <div className="fgrid">
                  <div className="field"><label htmlFor="fi-new-n">Name</label><input id="fi-new-n" name="name" placeholder="e.g. Exam fee" /></div>
                  <div className="field"><label htmlFor="fi-new-k">Type</label><select id="fi-new-k" name="kind" defaultValue="fee"><option value="fee">Fee (money)</option><option value="item">Requirement (item brought)</option></select></div>
                  <div className="field"><label htmlFor="fi-new-a">Amount (K, fees only)</label><input id="fi-new-a" name="amount" inputMode="decimal" placeholder="150" /></div>
                </div>
              </ActionForm>
            </div>
          </details>
        </div>
      </section>

      <section className="rec" style={{ marginBottom: 24 }}>
        <div className="rec-h">
          <div><h2>Google Drive storage</h2><small className="sub">Lecture notes and registered students&apos; documents are kept in the institute&apos;s Google Drive (folder &ldquo;Manchilui Portal&rdquo;).</small></div>
          <span className={`pill ${drive ? "ok" : "wait"}`}>{drive ? "Connected" : "Not connected"}</span>
        </div>
        <div className="rec-b" style={{ paddingBlock: 16, display: "grid", gap: 12 }}>
          {drive ? (
            <>
              <div className="kv"><span className="k">Account</span><span className="v">{drive.email ?? "Google account"}</span></div>
              <div className="kv"><span className="k">Waiting to move</span><span className="v">{waiting ? `${notesWaiting ?? 0} note(s), ${appsWaiting ?? 0} student file set(s)` : "Nothing. All files are in Drive."}</span></div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "flex-start" }}>
                {waiting > 0 && <ActionForm action={moveFilesToDrive} submit="Move files to Drive now" variant="navy" className="inline-form"><span /></ActionForm>}
                <form action={disconnectDrive}><button className="btn btn-outline btn-sm" type="submit">Disconnect</button></form>
              </div>
              <p className="hint">New files move automatically within a minute; anything missed is moved by the daily job. Files already in Drive stay there if you disconnect.</p>
            </>
          ) : (
            <>
              {!driveConfigured() && <p className="hint">First add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in Vercel and redeploy.</p>}
              <div><a className="btn btn-orange btn-sm" href="/api/google/connect">Connect Google Drive</a></div>
              <p className="hint">Sign in with manchiluiti@gmail.com when Google asks. Until Drive is connected, files stay in Supabase as now.</p>
            </>
          )}
        </div>
      </section>

      <div className="grid2" style={{ gap: 24, alignItems: "start" }}>
        <div style={{ display: "grid", gap: 24 }}>
          <section className="rec">
            <div className="rec-h"><h2>General settings</h2></div>
            <div className="rec-b" style={{ paddingBlock: 20 }}>
              <ActionForm action={saveSettings} submit="Save settings" variant="navy">
                <h3 className="subhead">Text messages</h3>
                <div className="checks"><label><input type="checkbox" name="sms_enabled" defaultChecked={s?.sms_enabled} /> SMS switched on</label></div>
                <p className="hint">Only three kinds of text are ever sent: balance reminders you send by clicking, salary-paid texts to staff, and the monthly reminder below.</p>
                <div className="field"><label htmlFor="rd">Monthly fee reminder day</label>
                  <select id="rd" name="reminder_day" defaultValue={String(s?.reminder_day ?? 15)}>
                    {Array.from({ length: 28 }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}{n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : n === 21 ? "st" : n === 22 ? "nd" : n === 23 ? "rd" : "th"} of each month</option>)}
                  </select>
                </div>
                <h3 className="subhead">Balance reminder message</h3>
                <div className="field"><label htmlFor="due-date">Payment due date in message</label><input id="due-date" name="balance_due_date" defaultValue={s?.balance_due_date ?? DEFAULT_BALANCE_DUE_DATE} placeholder="e.g. 15th December" /></div>
                <div className="field"><label htmlFor="balance-template">SMS message</label><textarea id="balance-template" name="balance_reminder_template" rows={5} maxLength={500} defaultValue={s?.balance_reminder_template ?? DEFAULT_BALANCE_REMINDER_TEMPLATE} /></div>
                <p className="hint">Use [Name], [amount], and [due date] where those values should appear. This message is used by the student reminder button and automatic monthly reminders. Keep it concise to limit SMS costs.</p>
                <h3 className="subhead">Fees</h3>
                <div className="field"><label htmlFor="tf">Tuition fee per student (K)</label><input id="tf" name="tuition_fee" inputMode="decimal" defaultValue={String((s as { tuition_fee?: number } | null)?.tuition_fee ?? 6000)} /></div>
                <h3 className="subhead">Statutory deductions on payslips</h3>
                <div className="fgrid">
                  <div className="field"><label htmlFor="napsa">NAPSA (% of gross)</label><input id="napsa" name="napsa_rate" inputMode="decimal" defaultValue={String(s?.napsa_rate ?? 0)} /></div>
                  <div className="field"><label htmlFor="nhima">NHIMA (% of gross)</label><input id="nhima" name="nhima_rate" inputMode="decimal" defaultValue={String(s?.nhima_rate ?? 0)} /></div>
                  <div className="field"><label htmlFor="paye">PAYE (% of gross)</label><input id="paye" name="paye_rate" inputMode="decimal" defaultValue={String(s?.paye_rate ?? 0)} /></div>
                </div>
                <p className="hint">Set at 0% for now. Confirm the correct rates with your accountant before changing. PAYE is banded in law; a flat rate here is a simplification.</p>
                <h3 className="subhead">Features</h3>
                <div className="checks"><label><input type="checkbox" name="results_statement_enabled" defaultChecked={s?.results_statement_enabled} /> Statement of results (currently frozen)</label></div>
              </ActionForm>
            </div>
          </section>

          <section className="rec">
            <div className="rec-h"><h2>Fee calendar</h2><span className={`pill ${inCalendar ? "ok" : "wait"}`}>{inCalendar ? "Reminders active today" : "Outside calendar today"}</span></div>
            <div className="rec-b" style={{ paddingBlock: 16 }}>
              <p className="hint" style={{ marginBottom: 12 }}>Monthly reminders only go out on the reminder day when today falls inside one of these periods, and only to students who owe.</p>
              {(cal ?? []).map((c) => (
                <div className="row" key={c.id}>
                  <div><b>{c.label}</b><small>{d(c.starts_on)} to {d(c.ends_on)}</small></div>
                  <form action={removeCalendarPeriod.bind(null, c.id)}><button className="del" type="submit">Remove</button></form>
                </div>
              ))}
              <div style={{ marginTop: 16 }}>
                <ActionForm action={addCalendarPeriod} submit="Add period" resetOnSuccess>
                  <div className="field"><label htmlFor="cl">Name</label><input id="cl" name="label" placeholder="July – December 2026 session" /></div>
                  <div className="fgrid">
                    <div className="field"><label htmlFor="cs">Starts</label><input id="cs" name="starts_on" type="date" /></div>
                    <div className="field"><label htmlFor="ce">Ends</label><input id="ce" name="ends_on" type="date" /></div>
                  </div>
                </ActionForm>
              </div>
            </div>
          </section>
        </div>

        <div style={{ display: "grid", gap: 24 }}>
          <section className="rec">
            <div className="rec-h"><h2>Send a test SMS</h2></div>
            <div className="rec-b" style={{ paddingBlock: 20 }}>
              <ActionForm action={sendTestSms} submit="Send test" variant="navy">
                <div className="field"><label htmlFor="tp">Phone number</label><input id="tp" name="phone" inputMode="tel" placeholder="0977 123 456" /></div>
              </ActionForm>
            </div>
          </section>

          <section className="rec">
            <div className="rec-h"><h2>SMS log</h2><span className="hint" style={{ margin: 0 }}>Last 50</span></div>
            <div className="rec-b">
              {(log ?? []).length === 0 && <p className="muted-row">No texts sent yet.</p>}
              {(log ?? []).map((l) => (
                <details className="msg" key={l.id}>
                  <summary>
                    <div style={{ minWidth: 0 }}><b>{KIND[l.kind] ?? l.kind} · {l.to_phone}</b><small>{when(l.created_at)}{l.cost ? ` · ${l.cost}` : ""}</small></div>
                    <span className={`pill ${l.status === "sent" ? "ok" : "warn"}`}>{l.status === "sent" ? "Sent" : "Failed"}</span>
                  </summary>
                  <p className="abody">{l.message}</p>
                  {l.status !== "sent" && <p className="hint">{l.detail}</p>}
                </details>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
