import Banner from "../../../components/public_web/home/banner";
import { Feature } from "../../../components/public_web/home/feature";
import HomeFAQ from "../../../components/public_web/home/HomeFAQ";
import HomeOverview from "../../../components/public_web/home/homeOverview";
import NewArrival from "../../../components/public_web/home/newArrival";
import { usePageContent } from "../../../hooks/usePageContent";
import { parseGallery } from "../../../types/cms";

export function Home() {
  const { getSection } = usePageContent("home");
  /*
   * The hero's editable copy lives in the section's `fields` — the same
   * `eyebrow`/`title`/`subtitle`/`slides` keys the admin's Home page editor
   * writes and its preview renders. `heading`/`body` are only the summary the
   * backend derives from those, so they serve as the fallback for a hero saved
   * before the schema-driven editor (which has no `fields` at all). Blank
   * fallbacks here because `Banner` supplies the real default copy — passing it
   * again would mean two places to keep in step.
   */
  const hero = getSection("hero", { heading: "", body: "" });
  const overview = getSection("overview", {
    heading: "A connected ecosystem for cleaner, smarter communities",
    body: "SmartBin brings together live sensor data, intelligent alerts, and actionable reporting so cities and teams can manage waste with confidence.",
  });

  return (
    <div>
      <Banner
        eyebrow={hero.fields.eyebrow}
        heading={hero.fields.title?.trim() || hero.heading}
        body={hero.fields.subtitle?.trim() || hero.body}
        slides={parseGallery(hero.fields.slides)}
      />
      <HomeOverview heading={overview.heading} body={overview.body} />
      <NewArrival />
      <Feature />
      <HomeFAQ />
    </div>
  );
}
