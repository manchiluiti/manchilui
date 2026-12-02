import Link from "next/link";
import PrintButton from "@/components/PrintButton";
import { currentIntakes, managementPage } from "@/lib/admin";

const k = (n: number) => n.toLocaleString("en-ZM", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const day = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

/** Printable list of students who have paid the graduation fee (one intake or all). */
export default async function GraduationReport({ searchParams }: { searchParams: Promise<{ intake?: string }> }) {
  const { intake = "" } = await searchParams;
  const { supabase } = await managementPage();
  const intakes = await currentIntakes(supabase);
  let q = supabase.from("students").select("id,student_no,full_name,session,graduation_paid_on,graduation_amount").not("graduation_paid_on", "is", null).neq("status", "Withdrawn").order("full_name");
  if (intake) q = q.eq("session", intake);
  let all = supabase.from("students").select("id", { count: "exact", head: true }).neq("status", "Withdrawn").is("archived_at", null);
  if (intake) all = all.eq("session", intake);
  const [{ data }, { count: total }] = await Promise.all([q, all]);
  const rows = data ?? [];
  const sum = rows.reduce((t, r) => t + Number(r.graduation_amount ?? 0), 0);
  const today = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lusaka" });
  const link = (i: string) => `/admin/students/graduation/report${i ? `?intake=${encodeURIComponent(i)}` : ""}`;

  return (
    <div className="rep-wrap">
      <div className="noprint" style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "center", marginBottom: 16 }}>
        <nav className="seg" aria-label="Intake" style={{ margin: 0 }}>
          <Link href={link("")} className={!intake ? "on" : ""}>All intakes</Link>
          {intakes.map((i) => <Link key={i} href={link(i)} className={i === intake ? "on" : ""}>{i}</Link>)}
        </nav>
        <div style={{ display: "flex", gap: 8 }}>
          <Link className="btn btn-outline btn-sm" href="/admin/students/graduation">← Back</Link>
          <PrintButton label="Print / save as PDF" />
        </div>
      </div>

      <article className="rep">
        <header className="rep-head">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="" />
          <div>
            <h1>MANCHILUI TRAINING INSTITUTE</h1>
            <p>Graduation fee: students who have paid · <b>{intake || "All intakes"}</b> · as at {today}</p>
          </div>
        </header>

        <table className="rep-table">
          <thead>
            <tr><th>#</th><th>Student</th><th>ID</th>{!intake && <th>Intake</th>}<th>Date paid</th><th className="num">Amount (K)</th></tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.id}>
                <td>{i + 1}</td><td>{r.full_name}</td><td>{r.student_no}</td>{!intake && <td>{r.session}</td>}
                <td>{r.graduation_paid_on ? day(r.graduation_paid_on) : ""}</td><td className="num">{k(Number(r.graduation_amount ?? 0))}</td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={intake ? 5 : 6}>Nobody has paid yet.</td></tr>}
          </tbody>
          <tfoot>
            <tr><td colSpan={intake ? 4 : 5}>Total ({rows.length} paid)</td><td className="num">{k(sum)}</td></tr>
          </tfoot>
        </table>
        <p className="rep-note">{rows.length} of {total ?? rows.length} current students have paid the graduation fee. Amounts in Kwacha.</p>
      </article>
    </div>
  );
}
