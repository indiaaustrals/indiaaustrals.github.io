import type { Registration } from "@/lib/portal";

export default function Requested({ reg }: { reg: Registration }) {
  return (
    <dl className="mt-4 flex flex-wrap gap-x-12 gap-y-3 text-[14.5px]">
      {([
        ["Teams", reg.teams_requested],
        ["Adjudicators", reg.adjudicators_requested],
        ["Observers", reg.observers_requested],
      ] as const).map(([k, v]) => (
        <div key={k}><dt className="text-ink/70">{k}</dt><dd className="text-[1.3rem]">{v}</dd></div>
      ))}
    </dl>
  );
}
