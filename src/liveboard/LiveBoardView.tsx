import type { ReactNode } from "react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { BoardData, Tone } from "./types";

const c = (v: string) => `hsl(var(--${v}))`;
const AXIS = { fontSize: 11, fill: "hsl(var(--muted-foreground))" } as const;
const TIP = { background: "hsl(var(--card))", border: "none", borderRadius: 12, fontSize: 12 } as const;
const toneColor = (t?: Tone) => (t === "danger" ? c("destructive") : t === "warning" ? c("orange") : undefined);
const num = (n?: number | null) => (n == null ? "—" : n.toLocaleString("en-US"));
const some = <T,>(a?: T[]): a is T[] => Array.isArray(a) && a.length > 0;

function Card({ title, note, children, className = "" }: { title?: string; note?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`hq-card p-4 sm:p-5 ${className}`}>
      {title && <h2 className="font-display text-base font-semibold text-foreground">{title}</h2>}
      <div className={title ? "mt-3" : ""}>{children}</div>
      {note && <p className="mt-3 text-[12px] text-muted-foreground">{note}</p>}
    </section>
  );
}

function Chart({ title, h = 170, children }: { title: string; h?: number; children: React.ReactElement }) {
  return (
    <div>
      <div className="mb-1 text-[12px] font-medium text-muted-foreground">{title}</div>
      <div style={{ height: h }}><ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer></div>
    </div>
  );
}

const grid = <CartesianGrid stroke="hsl(var(--foreground) / 0.08)" vertical={false} />;
const xy = (fmt?: (v: number) => string) => [<XAxis key="x" dataKey="label" tick={AXIS} tickLine={false} axisLine={false} interval="preserveStartEnd" />, <YAxis key="y" tick={AXIS} tickLine={false} axisLine={false} width={44} tickFormatter={fmt} />];
const tip = (fmt?: (v: number) => string) => <Tooltip contentStyle={TIP} cursor={{ fill: "hsl(var(--foreground) / 0.06)" }} formatter={(v: number) => (v == null ? "—" : fmt ? fmt(v) : num(v))} />;

export function LiveBoardView({ data }: { data: BoardData }) {
  const d = data;
  return (
    <div className="mx-auto w-full max-w-6xl space-y-4 pb-10" data-testid="liveboard">
      <header>
        <h1 className="font-display text-2xl font-semibold text-foreground">Live Board</h1>
        <p className="mt-1 text-[13px] text-muted-foreground" data-testid="liveboard-updated">{d.date ?? "—"} · Updated {d.updated ?? "—"}</p>
        {d.headline && <p className="mt-3 text-[15px] text-foreground">{d.headline}</p>}
      </header>

      {some(d.metrics) && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          {d.metrics.map((m, i) => (
            <div key={i} className="hq-card p-4" data-testid="liveboard-metric">
              <div className="text-[22px] font-semibold leading-tight text-foreground" style={{ color: toneColor(m.tone) }}>{m.value ?? "—"}</div>
              <div className="mt-1 text-[13px] text-foreground/90">{m.label ?? "—"}</div>
              {m.detail && <div className="mt-0.5 text-[12px] text-muted-foreground">{m.detail}</div>}
            </div>
          ))}
        </div>
      )}

      {some(d.alerts) && (
        <Card title="Alerts">
          <ul className="space-y-2">
            {d.alerts.map((a, i) => (
              <li key={i} className="rounded-xl bg-foreground/[0.05] p-3">
                <div className="flex flex-wrap items-center gap-2 text-[12px]">
                  <span className="font-semibold text-muted-foreground">{a.bot}</span>
                  {a.status && <span className="rounded-full px-2 py-0.5 font-medium" style={{ background: "hsl(var(--foreground) / 0.08)", color: toneColor(a.tone) }}>{a.status}</span>}
                </div>
                <div className="mt-1 text-[14px] font-medium text-foreground">{a.title}</div>
                {a.detail && <div className="mt-0.5 text-[13px] text-muted-foreground">{a.detail}</div>}
              </li>
            ))}
          </ul>
        </Card>
      )}

      {some(d.adsTrend) && (
        <Card title="Facebook Ads" note={d.adsNote}>
          <div className="grid gap-4 md:grid-cols-3">
            <Chart title="Spend (USD)"><LineChart data={d.adsTrend}>{grid}{xy((v) => `$${v}`)}{tip((v) => `$${v}`)}<Line isAnimationActive={false} dataKey="spend" stroke={c("orange")} strokeWidth={2} dot={{ r: 2 }} /></LineChart></Chart>
            <Chart title="Chats"><LineChart data={d.adsTrend}>{grid}{xy()}{tip()}<Line isAnimationActive={false} dataKey="chats" stroke={c("success")} strokeWidth={2} dot={{ r: 2 }} /></LineChart></Chart>
            <Chart title="Cost per chat (USD)"><LineChart data={d.adsTrend}>{grid}{xy((v) => `$${v}`)}{tip((v) => `$${v}`)}<Line isAnimationActive={false} dataKey="costPerChat" stroke={c("teal")} strokeWidth={2} dot={{ r: 2 }} connectNulls={false} /></LineChart></Chart>
          </div>
        </Card>
      )}

      {(some(d.catalog) || some(d.catalogFacts)) && (
        <Card title="Website catalog refill">
          <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
            {some(d.catalog) && <Chart title="Filled and left (cars)"><BarChart data={d.catalog}>{grid}{xy((v) => `${Math.round(v / 1000)}k`)}{tip()}<Bar isAnimationActive={false} dataKey="filled" stackId="a" fill={c("success")} /><Bar isAnimationActive={false} dataKey="left" stackId="a" fill="hsl(var(--foreground) / 0.18)" radius={[6, 6, 0, 0]} /></BarChart></Chart>}
            {some(d.catalogFacts) && (
              <dl className="space-y-2 self-center text-[13px]">
                {d.catalogFacts.map((f, i) => <div key={i} className="flex justify-between gap-3"><dt className="text-muted-foreground">{f.label}</dt><dd className="text-right font-medium text-foreground">{f.value ?? "—"}</dd></div>)}
              </dl>
            )}
          </div>
        </Card>
      )}

      {(some(d.balances) || some(d.cash)) && (
        <Card title="Money" note={d.cashNote}>
          <div className="grid gap-5 md:grid-cols-2">
            {some(d.balances) && (
              <ul className="space-y-3">
                {(() => { const max = Math.max(...d.balances.map((b) => b.value ?? 0), 1); return d.balances.map((b, i) => (
                  <li key={i}>
                    <div className="flex justify-between text-[13px]"><span className="text-foreground">{b.label}</span><span className="font-semibold text-foreground">{b.display ?? num(b.value)}</span></div>
                    <div className="mt-1 h-2 rounded-full bg-foreground/[0.08]"><div className="h-2 rounded-full" style={{ width: `${Math.max(2, ((b.value ?? 0) / max) * 100)}%`, background: c("teal") }} /></div>
                    {b.meta && <div className="mt-0.5 text-[11px] text-muted-foreground">{b.meta}</div>}
                  </li>
                )); })()}
              </ul>
            )}
            {some(d.cash) && <Chart title="Cash spending (EUR)"><BarChart data={d.cash}>{grid}{xy((v) => `€${v}`)}{tip((v) => `€${num(v)}`)}<Bar isAnimationActive={false} dataKey="value" fill={c("orange")} radius={[6, 6, 0, 0]} /></BarChart></Chart>}
          </div>
        </Card>
      )}

      {(some(d.encarAdds) || some(d.macDisk)) && (
        <Card title="VPS Encar and Mac disk" note={d.encarNote}>
          <div className="grid gap-4 md:grid-cols-2">
            {some(d.encarAdds) && <Chart title="Encar cars added per 24h"><BarChart data={d.encarAdds}>{grid}{xy()}{tip()}<Bar isAnimationActive={false} dataKey="value" fill={c("teal")} radius={[6, 6, 0, 0]} /></BarChart></Chart>}
            {some(d.macDisk) && <Chart title="Mac free disk (GB)"><LineChart data={d.macDisk}>{grid}{xy()}{tip((v) => `${v} GB`)}<Line isAnimationActive={false} dataKey="value" stroke={c("pink")} strokeWidth={2} dot={{ r: 2 }} /></LineChart></Chart>}
          </div>
        </Card>
      )}

      {some(d.website) && (
        <Card title="Website traffic" note={d.websiteNote}>
          <div className="grid gap-4 md:grid-cols-2">
            <Chart title="Visitors and sessions"><BarChart data={d.website}>{grid}{xy()}{tip()}<Bar isAnimationActive={false} dataKey="visitors" fill={c("success")} radius={[6, 6, 0, 0]} /><Bar isAnimationActive={false} dataKey="sessions" fill="hsl(var(--foreground) / 0.25)" radius={[6, 6, 0, 0]} /></BarChart></Chart>
            <div className="overflow-x-auto"><table className="w-full text-[13px]">
              <thead><tr className="text-left text-[11px] text-muted-foreground"><th className="py-1 pr-2 font-medium">Day</th><th className="pr-2 font-medium">Visitors</th><th className="pr-2 font-medium">Sessions</th><th className="pr-2 font-medium">WhatsApp</th><th className="font-medium">Phone</th></tr></thead>
              <tbody>{d.website.map((w, i) => <tr key={i} className="border-t border-foreground/10"><td className="py-1.5 pr-2">{w.label}</td><td className="pr-2">{num(w.visitors)}</td><td className="pr-2">{num(w.sessions)}</td><td className="pr-2">{num(w.whatsapp)}</td><td>{num(w.phone)}</td></tr>)}</tbody>
            </table></div>
          </div>
        </Card>
      )}

      {some(d.bots) && (
        <div>
          <h2 className="mb-3 font-display text-base font-semibold text-foreground">Bot news</h2>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {d.bots.map((b, i) => (
              <div key={i} className="hq-card p-4" data-testid="liveboard-bot">
                <div className="text-[13px] font-semibold text-foreground">{b.name ?? "—"}</div>
                <ul className="mt-2 space-y-1.5 text-[13px] text-muted-foreground">{(b.bullets ?? []).map((t, j) => <li key={j}>{t}</li>)}</ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {Array.isArray(d.decisions) && (
        <Card title="Waiting on Robert">
          {d.decisions.length === 0 ? <p className="text-[13px] text-muted-foreground">None waiting</p> : (
            <ul className="space-y-2">
              {d.decisions.map((x, i) => (
                <li key={i} className="rounded-xl bg-foreground/[0.05] p-3 text-[13px]">
                  <div className="text-[12px] text-muted-foreground">#{x.n ?? i + 1} · {x.bot}</div>
                  <div className="mt-0.5 font-medium text-foreground">{x.item}</div>
                  {x.yes && <div className="mt-1 text-muted-foreground"><b className="text-[hsl(var(--success))]">Yes:</b> {x.yes}</div>}
                  {x.no && <div className="text-muted-foreground"><b className="text-[hsl(var(--orange))]">No:</b> {x.no}</div>}
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {(d.inbox || some(d.security)) && (
        <Card title="Inbox and security">
          {d.inbox && <p className="text-[13px] text-foreground" data-testid="liveboard-inbox">Inbox: {num(d.inbox.real)} real, {num(d.inbox.phishing)} phishing.{d.inbox.note ? <span className="text-muted-foreground"> {d.inbox.note}</span> : null}</p>}
          {some(d.security) && (
            <ul className="mt-3 space-y-2">
              {d.security.map((s, i) => (
                <li key={i} className="flex flex-wrap items-baseline justify-between gap-2 rounded-xl bg-foreground/[0.05] p-3 text-[13px]">
                  <div><div className="font-medium text-foreground">{s.title}</div><div className="text-muted-foreground">{s.detail}</div></div>
                  {s.status && <span className="font-medium" style={{ color: toneColor(s.tone) ?? c("success") }}>{s.status}</span>}
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}
    </div>
  );
}
