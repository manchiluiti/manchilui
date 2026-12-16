"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { IconMail, IconPhone, IconUser, IconX } from "@/components/Icons";
import { SITE } from "@/lib/site";

export type Person = { name: string; role: string; photo?: string; initials?: string; email?: string; phone?: string };

/** Institute Gmail used for staff contact unless a person has their own. */
const STAFF_EMAIL = "manchiluiti@gmail.com";

const tel = (p: string) => `tel:${p.replace(/[^\d+]/g, "")}`;

/** Management cards; clicking one opens the person's position and contact details. */
export default function TeamGrid({ people }: { people: Person[] }) {
  const [open, setOpen] = useState<Person | null>(null);
  const dlg = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const email = open?.email ?? STAFF_EMAIL;
  const phone = open?.phone ?? SITE.phone;

  return (
    <>
      <div className="wrap team">
        {people.map((p) => (
          <button key={p.name + p.role} type="button" className="tcard" onClick={() => setOpen(p)} aria-label={`${p.name}, ${p.role}: show contact details`}>
            <div className="tphoto">
              {p.photo ? (
                <Image src={p.photo} alt={p.name} fill sizes="(max-width: 600px) 100vw, 270px" style={{ objectFit: "cover" }} />
              ) : (
                <span className="tinit">{p.initials}</span>
              )}
            </div>
            <div className="tbody">
              <h3>{p.name}</h3>
              <div className="role">{p.role}</div>
              <span className="tmore">Contact details →</span>
            </div>
          </button>
        ))}
      </div>

      <dialog ref={dlg} className="tdialog" onClose={() => setOpen(null)} onClick={(e) => { if (e.target === dlg.current) setOpen(null); }}>
        {open && (
          <div className="tdlg">
            <button type="button" className="tclose" onClick={() => setOpen(null)} aria-label="Close"><IconX size={20} /></button>
            {open.photo && (
              <div className="tdlg-photo"><Image src={open.photo} alt={open.name} fill sizes="160px" style={{ objectFit: "cover", objectPosition: "50% 20%" }} /></div>
            )}
            <h2>{open.name}</h2>
            <div className="trows">
              <div className="trow"><IconUser size={20} /><div><small>Position</small><b>{open.role}</b></div></div>
              <a className="trow" href={tel(phone)}><IconPhone size={20} /><div><small>{open.phone ? "Phone" : "Phone (office)"}</small><b>{phone}</b></div></a>
              <a className="trow" href={`mailto:${email}`}><IconMail size={20} /><div><small>Email</small><b>{email}</b></div></a>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
