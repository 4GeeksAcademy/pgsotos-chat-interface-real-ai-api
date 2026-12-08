import ResponseDetails from "@/components/ResponseDetails";
import type { LastResponseMetrics, UsageTotals } from "@/types/chat";

type UsagePanelProps = {
  totals: UsageTotals;
  last: LastResponseMetrics | null;
  responses: number;
};

const UsagePanel = ({ totals, last, responses }: UsagePanelProps) => {
  const format = (value: number) => value.toLocaleString("en-US");
  const rows: [string, number, string][] = [
    ["Prompt tokens", totals.prompt, "bg-primary"],
    ["Completion tokens", totals.completion, "bg-accent"],
    ["Total tokens", totals.total, ""],
  ];
  return (
    <div className="px-7 pt-[42px] pb-6 max-[1100px]:px-[22px] max-[760px]:px-5 max-[760px]:py-7">
      <h2 className="text-[17px] font-semibold tracking-tight">Token usage</h2>
      <div className="mt-7 rounded-[10px] border border-border bg-card p-5 max-[760px]:mt-5">
        <p className="text-[30px] font-semibold tracking-tight">
          {format(totals.total)}{" "}
          <span className="text-xs font-normal tracking-normal text-muted-foreground">
            tokens
          </span>
        </p>
        <progress
          aria-label="Prompt share of total tokens"
          value={totals.prompt}
          max={Math.max(totals.total, 1)}
          className="my-[18px] block h-1.5 w-full overflow-hidden rounded-full [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-secondary [&::-webkit-progress-value]:bg-primary"
        />
        <dl>
          {rows.map(([label, value, dot]) => (
            <div
              key={label}
              className={`mt-3.5 flex items-center justify-between gap-3 text-xs ${dot ? "" : "border-t border-border pt-3.5"}`}
            >
              <dt className="flex items-center gap-2 text-muted-foreground">
                {dot && <span aria-hidden="true" className={`size-[7px] rounded-full ${dot}`} />}
                {label}
              </dt>
              <dd className="font-semibold">{format(value)}</dd>
            </div>
          ))}
        </dl>
      </div>
      <ResponseDetails last={last} responses={responses} />
      <p className="mt-7 border-t border-border pt-5 text-[11px] leading-relaxed text-muted-foreground">
        Token counts are cumulative for this conversation. Response details show
        the latest reply.
      </p>
    </div>
  );
};

export default UsagePanel;
