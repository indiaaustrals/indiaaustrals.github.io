import Link from "next/link";
import { Prose } from "./Shell";
import { contactEmail } from "@/content/site";
import { softEmail } from "@/lib/softEmail";

/** How to ask us something: the query tickets first, then email. */
export default function Questions() {
  return (
    <>
      <Prose className="mt-4">
        <p>
          We have set up a ticketing system on our website, through which you can raise a query ticket to ask any and all
          questions you may have. You will be emailed the response to the query raised.
        </p>
        <p>Additionally, feel free to also mail us at <a href={`mailto:${contactEmail}`}>{softEmail(contactEmail)}</a>.</p>
      </Prose>
      <Link href="/queries" prefetch={false} className="btn mt-5">Raise a Query</Link>
    </>
  );
}
