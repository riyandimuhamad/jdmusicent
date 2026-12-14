import { Suspense } from "react";
import InvitationTheme from "@/components/invitations/InvitationTheme";

export default function ThemeDemoPage() {
  return (
    <Suspense fallback={null}>
      <InvitationTheme />
    </Suspense>
  );
}
