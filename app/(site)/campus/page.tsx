import PageHeader from "@/components/PageHeader";
import { SITE } from "@/lib/site";

export const metadata = { title: "Campus", description: "Manchilui Training Institute's campus in Eastrise, Chipata, within easy reach of town and the road to the Mwami border.", alternates: { canonical: "/campus" } };

// Put photos in /public/campus and swap these placeholders for <Image> tags.
const PHOTOS = ["Classroom photo", "Front of building", "Students in a practical session"];

export default function Campus() {
  return (
    <div className="page-soft">
      <PageHeader eyebrow="Campus" title="Our Home in Eastrise, Chipata" sub="Within easy reach of town and the main road to the Mwami border." />
      <section className="sec">
        <div className="wrap">
          <div className="grid3">{PHOTOS.map((p) => <div key={p} className="ph">{p}</div>)}</div>
          <div className="panel" style={{ marginTop: 32 }}>
            <h2>Learning Space</h2>
            <p>Classrooms are set up for small groups so every student gets direct attention. Practical sessions use the same document formats students will meet in their first jobs.</p>
          </div>
          <div className="panel" style={{ marginTop: 32 }}>
            <h2>Find Us</h2>
            <p style={{ marginBottom: 16 }}>Eastrise, Chipata, Eastern Province. Call or WhatsApp {SITE.phone} for directions.</p>
            <div className="mapbox">
              <iframe title="Map of Eastrise, Chipata" src="https://www.google.com/maps?q=Eastrise,+Chipata,+Zambia&output=embed" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            </div>
            <p style={{ marginTop: 12 }}><a className="copy" href="https://www.google.com/maps/search/?api=1&query=Eastrise%2C+Chipata%2C+Zambia" target="_blank" rel="noreferrer">Open in Google Maps →</a></p>
          </div>
        </div>
      </section>
    </div>
  );
}
