import Image from "next/image";
import PageHeader from "@/components/PageHeader";

export const metadata = { title: "Management", description: "The people who run Manchilui Training Institute in Eastrise, Chipata.", alternates: { canonical: "/management" } };

// Add each person as their details come in. photo: a file in /public/team (portrait, 4:5).
const PEOPLE: { name: string; role: string; photo?: string; initials?: string }[] = [
  { name: "Madam Jere", role: "Director / Principal", photo: "/team/madam-jere.jpg" },
  { name: "Mr Simon Phiri", role: "Training Manager, ICT", photo: "/team/simon-phiri.jpg" },
  { name: "Mr P Chunga", role: "Lecturer", photo: "/team/p-chunga.jpg" },
];

export default function Management() {
  return (
    <div className="page-soft">
      <PageHeader eyebrow="Management" title="The People Behind Manchilui" sub="The team that runs the institute and supports every student." />
      <section className="sec">
        <div className="wrap team">
          {PEOPLE.map((p) => (
            <article key={p.name + p.role} className="tcard">
              <div className="tphoto">
                {p.photo ? (
                  <Image src={p.photo} alt={p.name} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" style={{ objectFit: "cover" }} />
                ) : (
                  <span className="tinit">{p.initials}</span>
                )}
              </div>
              <div className="tbody">
                <h3>{p.name}</h3>
                <div className="role">{p.role}</div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
