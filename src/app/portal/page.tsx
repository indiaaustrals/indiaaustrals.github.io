import { PageHead } from "@/components/Shell";
import Portal from "@/components/portal/Portal";

export const metadata = { title: "Your registration", robots: { index: false } };

export default function Page() {
  return (
    <>
      <PageHead kicker="Portal" title="Your registration" />
      <Portal />
    </>
  );
}
