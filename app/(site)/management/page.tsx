import PageHeader from "@/components/PageHeader";
import TeamGrid, { type Person } from "@/components/TeamGrid";

export const metadata = { title: "Management", description: "The people who run Manchilui Training Institute in Eastrise, Chipata.", alternates: { canonical: "/management" } };

// Add each person as their details come in. photo: a file in /public/team (portrait, 4:5).
// email / phone: their own contacts; leave out to show the office's.
const PEOPLE: Person[] = [
  { name: "Madam Jere", role: "Director / Principal", photo: "/team/madam-jere.jpg", email: "eliness.j@manchilui.com" },
  { name: "Mr Simon Phiri", role: "Training Manager, ICT", photo: "/team/simon-phiri.jpg", email: "simon.p@manchilui.com" },
  { name: "Mr Patrick Chunga", role: "Lecturer", photo: "/team/p-chunga.jpg", email: "patrick.c@manchilui.com" },
];

export default function Management() {
  return (
    <div className="page-soft">
      <PageHeader eyebrow="Management" title="The People Behind Manchilui" sub="The team that runs the institute and supports every student." />
      <section className="sec">
        <TeamGrid people={PEOPLE} />
      </section>
    </div>
  );
}
