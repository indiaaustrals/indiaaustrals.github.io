import Link from "next/link";
import { Prose } from "./Shell";
import { contactEmail, registrationContacts } from "@/content/site";
import { softEmail } from "@/lib/softEmail";

/** How to ask us something: the query tickets first, then email and the people to reach. */
export default function Questions() {
  return (
    <div className="mt-4 grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
      <div>
        <Prose>
          <p>
            We have set up a ticketing system on our website, through which you can raise a query ticket to ask any and all
            questions you may have. You will be emailed the response to the query raised.
          </p>
          <p>Additionally, feel free to also mail us at <a href={`mailto:${contactEmail}`}>{softEmail(contactEmail)}</a>.</p>
        </Prose>
        <Link href="/queries" prefetch={false} className="btn mt-5">Raise a Query</Link>
      </div>
      <div>
        <h3 className="text-[18px] text-navy">Registration Points of Contact</h3>
        <ul className="mt-3 grid gap-4 sm:grid-cols-2">
          {registrationContacts.map((c) => (
            <li key={c.name} className="card px-5 py-4">
              <p className="font-display text-[17px] font-semibold text-navy">{c.name}</p>
              <p className="mt-1.5">
                WhatsApp:{" "}
                <a href={`https://wa.me/${c.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="whitespace-nowrap underline decoration-current/40 underline-offset-4">{c.whatsapp}</a>
              </p>
              <p className="mt-1">
                <a href={c.facebook} target="_blank" rel="noopener noreferrer" aria-label={`${c.name} on Facebook`} className="underline decoration-current/40 underline-offset-4">Facebook</a>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
