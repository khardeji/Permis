import { workspaceHead } from "@/lib/workspace-head";
import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { fetchRoles, homeForRoles, useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/espace")({
  beforeLoad: async ({ context }) => {
    const roles = await fetchRoles(context.user.id);
    throw redirect({ to: homeForRoles(roles), replace: true });
  },
  head: () => workspaceHead("Mon espace"),
  component: EspaceRedirect,
});

function EspaceRedirect() {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;
    fetchRoles(user.id).then((roles) => {
      navigate({ to: homeForRoles(roles), replace: true });
    });
  }, [user, navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center gap-2 text-muted-foreground">
      <Loader2 className="size-5 animate-spin" />
      <span>Ouverture de votre espace…</span>
    </div>
  );
}
