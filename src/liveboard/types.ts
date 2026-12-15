/** Shape of /workspace/jobs/live-board/YYYY-MM-DD.json (CEO Live Board). Every field may be missing: the view then hides it or shows "—". */
export type Tone = "warning" | "danger";
export type BoardData = {
  date?: string;
  updated?: string;
  headline?: string;
  metrics?: { value?: string; label?: string; detail?: string; tone?: Tone }[];
  alerts?: { bot?: string; title?: string; detail?: string; status?: string; tone?: Tone }[];
  adsTrend?: { label: string; spend?: number | null; chats?: number | null; costPerChat?: number | null }[];
  adsNote?: string;
  catalog?: { label: string; filled?: number | null; left?: number | null }[];
  catalogFacts?: { label?: string; value?: string }[];
  balances?: { label?: string; value?: number | null; display?: string; meta?: string }[];
  cash?: { label: string; value?: number | null }[];
  cashNote?: string;
  encarAdds?: { label: string; value?: number | null }[];
  macDisk?: { label: string; value?: number | null }[];
  encarNote?: string;
  website?: { label: string; visitors?: number | null; sessions?: number | null; whatsapp?: number | null; phone?: number | null }[];
  websiteNote?: string;
  bots?: { name?: string; bullets?: string[] }[];
  decisions?: { n?: number; bot?: string; item?: string; yes?: string; no?: string }[];
  inbox?: { real?: number; phishing?: number; note?: string };
  security?: { title?: string; detail?: string; status?: string; tone?: Tone }[];
};
