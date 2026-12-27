import { useRef, useState } from "react";
import { toPng } from "html-to-image";

interface Props {
  country: string;
  iso2: string;
  gap: number;
  year: number;
  salary: number;
  womensEarnings: number;
  annualGap: number;
  currency: string;
  equalPayDay: string;
  daysUnpaid: number;
}

export function ShareCard(props: Props) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<string>("");

  const fmt = (n: number) =>
    new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(Math.round(n));

  const sentence =
    props.daysUnpaid > 0
      ? `The day in ${props.year + 1} women in ${props.country} catch up to men's ${props.year} earnings — ${props.daysUnpaid} days in, a ${props.gap.toFixed(1)}% gap.`
      : `Women in ${props.country} earned ${props.gap < 0 ? `${Math.abs(props.gap).toFixed(1)}% more than` : "as much as"} men in ${props.year}. There is no Equal Pay Day in ${props.year + 1}.`;

  const handleDownload = async () => {
    if (!cardRef.current) return;
    setStatus("Rendering…");
    try {
      const dataUrl = await toPng(cardRef.current, { pixelRatio: 2, cacheBust: true });
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `pay-gap-${props.country.toLowerCase().replace(/\s+/g, "-")}.png`;
      a.click();
      setStatus("Downloaded ✓");
    } catch {
      setStatus("Failed");
    }
    setTimeout(() => setStatus(""), 2000);
  };

  const handleShare = async () => {
    const text =
      props.daysUnpaid > 0
        ? `Equal Pay Day ${props.year + 1} in ${props.country}: ${props.equalPayDay}. That's how far into the year women must work to match what men earned in ${props.year} (${props.daysUnpaid} days, ${props.gap.toFixed(1)}% gap).`
        : sentence;
    try {
      if (navigator.share) {
        await navigator.share({ title: "EU Pay Gap", text });
        setStatus("Shared ✓");
      } else {
        await navigator.clipboard.writeText(text);
        setStatus("Copied ✓");
      }
    } catch (error) {
      // closing the share sheet is not a failure
      if (!(error instanceof DOMException && error.name === "AbortError")) setStatus("Failed");
    }
    setTimeout(() => setStatus(""), 2000);
  };

  return (
    <div className="space-y-3 border-t border-border pt-6">
      <div className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        Shareable card
      </div>

      <div
        ref={cardRef}
        className="relative overflow-hidden rounded-lg border border-border bg-[var(--paper)] p-8"
        style={{
          backgroundImage:
            "radial-gradient(circle at 80% 10%, oklch(0.58 0.24 0 / 0.08), transparent 50%)",
        }}
      >
        <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--accent-magenta)]">
          Equal Pay Day · {props.country}
        </div>
        <div className="mt-4 font-display text-6xl leading-[0.95] text-foreground">
          {props.equalPayDay}
        </div>
        <div className="mt-2 max-w-[32ch] font-display text-xl italic leading-snug text-muted-foreground">
          {sentence}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-border pt-4">
          <div>
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
              On a salary of
            </div>
            <div className="font-display text-2xl">
              {props.currency}
              {fmt(props.salary)}
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
              {props.annualGap < 0 ? "Women earn more by" : "Women lose"}
            </div>
            <div className="font-display text-2xl text-[var(--accent-magenta)]">
              {props.currency}
              {fmt(Math.abs(props.annualGap))}
            </div>
          </div>
        </div>

        <div className="mt-6 text-[10px] uppercase tracking-widest text-muted-foreground">
          Source: Eurostat TESEM180 · The Unpaid Year
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={handleDownload}
          className="rounded-md bg-[var(--accent-magenta)] px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
        >
          Download PNG
        </button>
        <button
          onClick={handleShare}
          className="rounded-md border border-border bg-background px-4 py-2 text-sm font-semibold transition-colors hover:bg-secondary"
        >
          Share / Copy text
        </button>
        {status && <span className="self-center text-xs text-muted-foreground">{status}</span>}
      </div>
    </div>
  );
}
