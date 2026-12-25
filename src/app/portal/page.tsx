import { PageHead } from "@/components/Shell";
import Portal from "@/components/portal/Portal";

export const metadata = { title: "Your registration", robots: { index: false } };

export default function Page() {
  return (
    <>
      <PageHead title="Your Registration" />
      <Portal />
    </>
  );
}
