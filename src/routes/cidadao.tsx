import { createFileRoute } from "@tanstack/react-router";
import { ProfileArea } from "@/components/np/Guard";

export const Route = createFileRoute("/cidadao")({
  // The session lives in the browser, so this area renders only there.
  ssr: false,
  component: () => <ProfileArea profile="cidadao" />,
});
