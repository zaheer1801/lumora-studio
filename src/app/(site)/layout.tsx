import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppFab } from "@/components/layout/WhatsAppFab";
import { JsonLd } from "@/components/JsonLd";
import { professionalServiceJsonLd } from "@/lib/seo";

/**
 * Chrome for the main site: sticky navbar, footer, floating WhatsApp button.
 *
 * The `/ai` ad landing page lives in its own route group so it inherits none of
 * this — no main nav, no floating button, and none of their JavaScript.
 */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <JsonLd data={professionalServiceJsonLd()} />
      <Navbar />
      {/* Clears the fixed 4.5rem navbar. */}
      <main id="main" className="flex-1 pt-[4.5rem]">
        {children}
      </main>
      <Footer />
      <WhatsAppFab />
    </>
  );
}
