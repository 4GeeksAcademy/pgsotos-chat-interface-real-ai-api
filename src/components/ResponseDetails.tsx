import type { LastResponseMetrics } from "@/types/chat";

type ResponseDetailsProps = {
  last: LastResponseMetrics | null;
  responses: number;
};

const ResponseDetails = ({ last, responses }: ResponseDetailsProps) => {
  const rows: [string, string][] = [
    ["Model", last ? last.model : "—"],
    ["Response time", last ? `${(last.responseTimeMs / 1000).toFixed(2)} s` : "—"],
    [
      "Tokens / second",
      last && last.tokensPerSecond !== null
        ? last.tokensPerSecond.toFixed(1)
        : "—",
    ],
    ["Responses", String(responses)],
  ];
  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-900">Last reply</h3>
      <dl className="mt-2 divide-y divide-slate-200 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3 py-2">
            <dt className="text-slate-600">{label}</dt>
            <dd className="break-all text-right font-medium text-slate-900">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
};

export default ResponseDetails;
