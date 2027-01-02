import Social from "@/components/Social";
import { PageHead, Band } from "@/components/Shell";
import Link from "next/link";
import { portalLive } from "@/lib/portal";
import { contactEmail } from "@/content/site";
import { softEmail } from "@/lib/softEmail";

export const metadata = { title: "Contact Us" };

const mail = (subject: string) => `mailto:${contactEmail}?subject=${encodeURIComponent(`India Australs 2027: ${subject}`)}`;

const cards = [
  { h: "Organising Committee", p: "For questions about registration, visas, travel or anything else about the championship.", cta: "Email the Organising Committee", subject: "General enquiry" },
  { h: "Chief Adjudicators", p: "For questions about adjudication.", cta: "Email the Chief Adjudicators", subject: "For the Chief Adjudication Panel" },
  { h: "Sponsors and Institutions", p: "For brands, universities and organisations looking to support India Australs 2027.", cta: "Email Us About Partnering", subject: "Partnerships" },
];

export default function Contact() {
  return (
    <>
      <PageHead title="Contact Us" lede="Write to us here:">
        <p className="mt-1 text-[19px] font-bold"><a href={`mailto:${contactEmail}`} className="underline underline-offset-4">{softEmail(contactEmail)}</a></p>
        {portalLive && (
          <p className="mt-4">
            <Link href="/queries" prefetch={false} className="btn btn-gold">Ask the Organising Committee</Link>
          </p>
        )}
      </PageHead>
      <Band>
        <ul className="grid gap-4 lg:grid-cols-3">
          {cards.map((c) => (
            <li key={c.h} className="card flex flex-col items-start p-5">
              <h2 className="text-[19px] text-navy">{c.h}</h2>
              <p className="mb-5 mt-1.5">{c.p}</p>
              <a href={mail(c.subject)} className="btn btn-line mt-auto w-full">{c.cta}</a>
            </li>
          ))}
        </ul>
        <h2 className="mt-10 text-[22px] text-navy">Follow Us</h2>
        <Social className="mt-4 text-navy" />
      </Band>
    </>
  );
}
