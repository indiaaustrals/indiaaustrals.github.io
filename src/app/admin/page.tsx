import { PageHead } from "@/components/Shell";
import Admin from "@/components/portal/Admin";

export const metadata = { title: "Tournament admin", robots: { index: false } };

export default function Page() {
  return (
    <>
      <PageHead title="Tournament Admin" />
      <Admin />
    </>
  );
}
