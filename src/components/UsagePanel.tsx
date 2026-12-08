import ResponseDetails from "@/components/ResponseDetails";
import type { LastResponseMetrics, UsageTotals } from "@/types/chat";

type UsagePanelProps = {
  totals: UsageTotals;
  last: LastResponseMetrics | null;
  responses: number;
};

const UsagePanel = ({ totals, last, responses }: UsagePanelProps) => {
  const format = (value: number) => value.toLocaleString("en-US");
  const rows: [string, number][] = [
    ["Prompt tokens", totals.prompt],
    ["Completion tokens", totals.completion],
    ["Total tokens", totals.total],
  ];
  return (
    <div className="flex flex-col gap-5 p-4">
      <div>
        <h2 className="text-sm font-semibold text-slate-900">Token usage</h2>
        <p className="mt-2 text-3xl font-semibold text-slate-900">
          {format(totals.total)}{" "}
          <span className="text-sm font-normal text-slate-600">tokens</span>
        </p>
        <progress
          aria-label="Prompt share of total tokens"
          value={totals.prompt}
          max={Math.max(totals.total, 1)}
          className="mt-3 h-2 w-full overflow-hidden rounded-full [&::-moz-progress-bar]:bg-indigo-700 [&::-webkit-progress-bar]:bg-slate-200 [&::-webkit-progress-value]:bg-indigo-700"
        />
        <dl className="mt-2 divide-y divide-slate-200 text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between py-2">
              <dt className="text-slate-600">{label}</dt>
              <dd className="font-medium text-slate-900">{format(value)}</dd>
            </div>
          ))}
        </dl>
      </div>
      <ResponseDetails last={last} responses={responses} />
      <p className="text-xs text-slate-600">
        Token counts are cumulative for this conversation. Response details show
        the latest reply.
      </p>
    </div>
  );
};

export default UsagePanel;
