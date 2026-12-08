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
      last && last.tokensPerSecond !== null && Number.isFinite(last.tokensPerSecond)
        ? last.tokensPerSecond.toFixed(1)
        : "—",
    ],
    ["Responses", String(responses)],
  ];
  return (
    <div className="mt-[35px]">
      <h3 className="text-sm font-semibold">Last reply</h3>
      <dl>
        {rows.map(([label, value]) => (
          <div
            key={label}
            className="mt-5 flex items-center justify-between gap-3 text-xs"
          >
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-semibold break-all text-right">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
};

export default ResponseDetails;
