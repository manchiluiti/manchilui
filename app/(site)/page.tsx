import Link from "next/link";
import Announcements, { type Announcement } from "@/components/Announcements";
import HeroVisual from "@/components/HeroVisual";
import { IconBook, IconBriefcase, IconClipboard, IconFile, IconTruck, IconUser, IconUsers } from "@/components/Icons";
import { SecHead } from "@/components/PageHeader";
import { createClient } from "@/lib/supabase/server";
import { NEXT_INTAKE, SITE } from "@/lib/site";

export const revalidate = 300;

const START = [
  { href: "/programme", title: "The Programme", text: "What you study, how classes run and where graduates go on to work.", more: "Learn More", Icon: IconBook },
  { href: "/admissions", title: "Admissions", text: "Entry requirements, documents to bring and the steps to apply.", more: "Apply Now", Icon: IconClipboard },
  { href: "/portal", title: "Student Portal", text: "Current students: check registration, fees balance and module results.", more: "Sign In", Icon: IconUser },
];

const WHY = [
  { title: "Built around real documents", text: "Bills of lading, commercial invoices and customs declarations, practised in class.", Icon: IconFile },
  { title: "Small classes", text: "Every student gets direct attention from lecturers who know the trade.", Icon: IconUsers },
  { title: "On the trade corridor", text: "Chipata sits close to the Mwami border, where clearing agents are always needed.", Icon: IconTruck },
  { title: "Career-ready in one year", text: "Finish ready to work for an agency, a transporter, or start your own.", Icon: IconBriefcase },
];

const CAREERS = [
  "Clearing agent",
  "Freight forwarding clerk",
  "Customs documentation officer",
  "Cargo and warehouse handler",
  "Transport and logistics officer",
  "Owner of your own clearing agency",
];

const FAQ = [
  { q: "Where is Manchilui Training Institute?", a: `In Eastrise, Chipata, Eastern Province, Zambia, within easy reach of town and the main road to the Mwami border.` },
  { q: "How long is the diploma?", a: "The Diploma in Clearing and Forwarding takes one year of full-time, practical study." },
  { q: "What do I need to apply?", a: "A Grade 12 certificate or statement of results, a copy of your NRC and two passport-size photos." },
  { q: "How do I apply?", a: "Fill in the online form on the Admissions page, or visit the institute in Eastrise. The admissions office reviews your documents and calls you." },
  { q: "How much are the fees, and can I pay in instalments?", a: "Your acceptance letter gives the full fees. School fees can be paid in instalments. For details, call or WhatsApp the office." },
  { q: "Is there a student portal?", a: "Yes. Every registered student gets a student ID and password to check fees, results, notes and messages online, and can install it on their phone as an app." },
];

export default async function Home() {
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Lusaka" });
  const intakeOpen = today <= NEXT_INTAKE.reports;
  const reportDay = new Date(`${NEXT_INTAKE.reports}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "EducationalOrganization",
        name: SITE.name,
        url: "https://manchilui.com",
        logo: "https://manchilui.com/logo.png",
        email: SITE.email,
        telephone: SITE.phone.replace(/\s/g, ""),
        slogan: "Increasing Value Everyday",
        address: { "@type": "PostalAddress", streetAddress: "Eastrise", addressLocality: "Chipata", addressRegion: "Eastern Province", postOfficeBoxNumber: "510627", addressCountry: "ZM" },
      },
      {
        "@type": "Course",
        name: SITE.programme,
        description: "One year of practical training in customs procedure, shipping documents and cargo handling.",
        provider: { "@type": "EducationalOrganization", name: SITE.name, sameAs: "https://manchilui.com" },
      },
      { "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
    ],
  };
  const supabase = await createClient();
  const { count: moduleCount } = await supabase.from("modules").select("code", { count: "exact", head: true });
  const { data } = await supabase
    .from("announcements")
    .select("id,title,body,posted_on")
    .in("audience", ["public", "website"])
    .order("posted_on", { ascending: false })
    .limit(3);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {intakeOpen && (
        <Link href="/admissions" className="intake-bar">
          <span className="dot" aria-hidden="true" />
          <span><b>Now enrolling: {NEXT_INTAKE.name}.</b> Classes start {reportDay}.</span>
          <span className="go">Apply now →</span>
        </Link>
      )}
      <section className="hero hero-full">
        <HeroVisual />
        <div className="wrap hero-text">
          <div className="anim-l">
            <p className="eyebrow">Practical • Focused • Career-ready</p>
            <h1>Your Career in Trade<br /><span>Starts Here.</span></h1>
            <p className="lede">
              A Diploma in Clearing and Forwarding in Chipata. Learn customs procedure,
              shipping documents and cargo handling, the skills every border post and freight agency needs.
            </p>
            <div className="ctas">
              <Link className="btn btn-orange" href="/admissions">Apply Now</Link>
              <Link className="btn btn-ghost" href="/programme">Learn More</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="stats">
        <div className="wrap">
          <div className="stat"><div className="v">Diploma</div><div className="k">Award</div></div>
          <div className="stat"><div className="v">1 year</div><div className="k">Duration</div></div>
          <div className="stat"><div className="v">{moduleCount ?? 7}</div><div className="k">Core modules</div></div>
          <div className="stat"><div className="v">Chipata</div><div className="k">Campus</div></div>
        </div>
      </section>

      <section className="sec sec-soft">
        <div className="wrap">
          <SecHead eyebrow="Get started" title="Everything In One Place" sub="Find out about the course, apply, or sign in to your student account." />
          <div className="grid3">
            {START.map(({ href, title, text, more, Icon }) => (
              <Link key={href} href={href} className="fcard">
                <div className="ficon"><Icon size={30} /></div>
                <h3>{title}</h3>
                <p>{text}</p>
                <span className="more">{more} →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <SecHead eyebrow="Why Manchilui" title="Training That Gets You Working" />
          <div className="grid2" style={{ gap: 24 }}>
            {WHY.map(({ title, text, Icon }) => (
              <div key={title} className="fcard static" style={{ flexDirection: "row", gap: 20, alignItems: "flex-start" }}>
                <div className="ficon" style={{ marginBottom: 0 }}><Icon size={28} /></div>
                <div><h3 style={{ fontSize: "1.1rem", textTransform: "uppercase", letterSpacing: ".04em" }}>{title}</h3><p>{text}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec sec-soft">
        <div className="wrap">
          <SecHead eyebrow="Where it leads" title="Careers After the Diploma" sub="Graduates are prepared for work wherever goods cross borders, are cleared, stored or transported." />
          <ul className="careers">
            {CAREERS.map((c) => <li key={c}><IconBriefcase size={20} />{c}</li>)}
          </ul>
        </div>
      </section>

      <section className="sec">
        <div className="wrap" style={{ maxWidth: 860 }}>
          <SecHead eyebrow="Questions" title="Frequently Asked Questions" />
          <div className="faq">
            {FAQ.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="sec sec-soft">
        <div className="wrap" style={{ maxWidth: 860 }}>
          <SecHead eyebrow="Notice board" title="Latest Announcements" />
          <Announcements items={(data ?? []) as Announcement[]} empty="No announcements right now. Check back soon." />
        </div>
      </section>

      <section className="cta">
        <div className="wrap">
          <div>
            <h2>Ready to start your career in trade?</h2>
            <p>{intakeOpen ? `Applications are open for the ${NEXT_INTAKE.name}.` : "Applications are open for the next intake."}</p>
          </div>
          <Link className="btn btn-navy" href="/admissions">See How to Apply</Link>
        </div>
      </section>
    </>
  );
}
