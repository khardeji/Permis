import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, CheckCheck, Settings } from "lucide-react";
import { toast } from "sonner";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth, useRoles } from "@/lib/auth";
import { listenForegroundMessages } from "@/lib/firebase-web";
import { fmtRelative } from "@/lib/format";

let sharedAudioCtx: AudioContext | null = null;

function getUnlockedAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === "suspended") {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function playNotificationChime() {
  try {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate([180, 80, 180]);
    }
    const ctx = getUnlockedAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const notes = [
      { freq: 880, start: 0, dur: 0.16, peak: 0.28 },
      { freq: 1174.66, start: 0.13, dur: 0.26, peak: 0.32 },
    ];
    for (const n of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(n.freq, now + n.start);
      gain.gain.setValueAtTime(0.001, now + n.start);
      gain.gain.exponentialRampToValueAtTime(n.peak, now + n.start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.start + n.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + n.start);
      osc.stop(now + n.start + n.dur + 0.02);
    }
  } catch {
    // Ignore autoplay restrictions
  }
}

export function NotificationsBell() {
  const { user } = useAuth();
  const { data: roles = [] } = useRoles();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const seenIdsRef = useRef<Set<string> | null>(null);

  useEffect(() => {
    const unlock = () => {
      getUnlockedAudioContext();
    };
    window.addEventListener("pointerdown", unlock, { passive: true, once: true });
    window.addEventListener("touchstart", unlock, { passive: true, once: true });
    window.addEventListener("keydown", unlock, { passive: true, once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("touchstart", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  const notificationsRoute = roles.includes("admin")
    ? "/admin/notifications"
    : roles.includes("instructor")
      ? "/pro/notifications"
      : "/eleve/notifications";

  const { data = [] } = useQuery({
    queryKey: ["notifications", user?.id],
    enabled: !!user,
    refetchInterval: 30_000,
    queryFn: async () => {
      const { data } = await supabase
        .from("notifications")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(20);
      return data ?? [];
    },
  });

  useEffect(() => {
    if (!user) return;
    let unsubscribe: (() => void) | undefined;
    listenForegroundMessages((payload) => {
      const title = payload.notification?.title || payload.data?.["title"] || "Nouvelle notification";
      const body = payload.notification?.body || payload.data?.["body"];
      playNotificationChime();
      toast.info(title, body ? { description: body } : undefined);
      qc.invalidateQueries({ queryKey: ["notifications"] });
      qc.invalidateQueries({ queryKey: ["notifications-all"] });
    }).then((unsub) => {
      unsubscribe = unsub;
    });
    return () => unsubscribe?.();
  }, [user, qc]);

  useEffect(() => {
    if (!user || data.length === 0) return;
    if (seenIdsRef.current === null) {
      seenIdsRef.current = new Set(data.map((n) => n.id));
      return;
    }
    const fresh = data.filter((n) => !n.read && !seenIdsRef.current!.has(n.id));
    for (const n of data) seenIdsRef.current.add(n.id);
    if (fresh.length > 0) {
      playNotificationChime();
    }
  }, [user, data]);

  const unread = data.filter((n) => !n.read).length;

  async function markOne(id: string) {
    await supabase.from("notifications").update({ read: true }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["notifications"] });
    qc.invalidateQueries({ queryKey: ["notifications-all"] });
  }

  async function markAll() {
    await supabase.from("notifications").update({ read: true }).eq("read", false);
    qc.invalidateQueries({ queryKey: ["notifications"] });
    qc.invalidateQueries({ queryKey: ["notifications-all"] });
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label="Notifications">
          <Bell className="size-5" />
          {unread > 0 && (
            <span className="absolute right-1 top-1 grid size-4 place-items-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <p className="font-semibold text-primary">Notifications</p>
          {unread > 0 && (
            <button
              type="button"
              onClick={markAll}
              className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-primary"
            >
              <CheckCheck className="size-3.5" /> Tout lire
            </button>
          )}
        </div>
        <ul className="max-h-80 overflow-y-auto">
          {data.length === 0 && (
            <li className="px-4 py-8 text-center text-sm text-muted-foreground">Aucune notification</li>
          )}
          {data.map((n) => (
            <li
              key={n.id}
              className={`border-b border-border px-4 py-3 last:border-0 ${n.read ? "" : "bg-brand-soft/50"}`}
            >
              {n.link ? (
                <Link
                  to={n.link}
                  onClick={() => {
                    if (!n.read) markOne(n.id);
                    setOpen(false);
                  }}
                  className="block"
                >
                  <Item n={n} />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => !n.read && markOne(n.id)}
                  className="block w-full text-left"
                >
                  <Item n={n} />
                </button>
              )}
            </li>
          ))}
        </ul>
        <div className="border-t border-border px-4 py-2.5">
          <Link
            to={notificationsRoute}
            onClick={() => setOpen(false)}
            className="flex items-center justify-center gap-1.5 text-xs font-semibold text-primary hover:text-brand"
          >
            <Settings className="size-3.5" /> Voir toutes mes notifications & paramètres
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function Item({ n }: { n: { title: string; body: string | null; created_at: string; read: boolean } }) {
  return (
    <>
      <div className="flex items-center gap-1.5">
        {!n.read && <span className="size-2 shrink-0 rounded-full bg-brand" />}
        <p className="text-sm font-semibold text-primary">{n.title}</p>
      </div>
      {n.body && <p className="mt-0.5 text-xs text-muted-foreground">{n.body}</p>}
      <p className="mt-1 text-[11px] text-muted-foreground">{fmtRelative(n.created_at)}</p>
    </>
  );
}
