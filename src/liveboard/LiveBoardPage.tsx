import { useEffect, useState } from "react";
import { FN_BASE } from "@/lib/fn";
import { useAuth } from "@/hub/auth";
import { Skeleton } from "@/components/ui/skeleton";
import { LiveBoardView } from "./LiveBoardView";
import type { BoardData } from "./types";

/** Reads the daily CEO Live Board JSON through the private edge function `hq-liveboard`. */
export default function LiveBoardPage() {
  const { token } = useAuth();
  const [data, setData] = useState<BoardData | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (!token) return;
    let alive = true;
    const load = () =>
      fetch(`${FN_BASE}/hq-liveboard`, { headers: { Authorization: `Bearer ${token}` } })
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status === 404 ? "No live board data yet" : `Error ${r.status}`))))
        .then((j) => alive && (setData(j), setError(null)))
        .catch((e) => alive && setError(String(e.message || e)));
    void load();
    const id = setInterval(load, 10 * 60e3);
    return () => { alive = false; clearInterval(id); };
  }, [token]);
  if (data) return <LiveBoardView data={data} />;
  if (error) return <p className="mx-auto mt-10 max-w-md text-center text-sm text-muted-foreground" data-testid="liveboard-error">{error}</p>;
  return <div className="mx-auto max-w-6xl space-y-3"><Skeleton className="h-10 w-64" /><Skeleton className="h-32 w-full" /><Skeleton className="h-64 w-full" /></div>;
}
