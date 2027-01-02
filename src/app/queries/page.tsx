import { PageHead } from "@/components/Shell";
import Queries from "@/components/portal/Queries";

export const metadata = { title: "Your queries", robots: { index: false } };

export default function Page() {
  return (
    <>
      <PageHead title="Your Queries" lede="Ask the Organising Committee a question, and read our answer here." />
      <Queries />
    </>
  );
}
