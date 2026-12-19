import { SiteChrome } from "@/components/site-chrome";
import { StatusStrip } from "@/components/kit";

/* Every public page is wrapped in the site chrome and ends with the
   honest status strip, before the sticky footer. */
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <SiteChrome>
      {children}
      <StatusStrip />
    </SiteChrome>
  );
}
