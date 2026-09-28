import bannerImage from "../../../assets/images/banner.jpg";
import smartbinImage from "../../../assets/images/smartbin2.jpg";
import {
  AboutHero,
  AboutWhatIs,
  AboutWhy,
  AboutCTA,
} from "../../../components/public_web/about";
import { usePageContent } from "../../../hooks/usePageContent";
import { parseCards } from "../../../types/cms";

/** A trimmed field value, or `undefined` so the component's default applies. */
function text(value: string | undefined | null): string | undefined {
  return value?.trim() || undefined;
}

/**
 * The page's copy comes from the `about` CMS sections the admin's About page
 * editor writes (`smartbin-admin-bo` → CMS → Content → About): `hero`,
 * `whatIs`, `why` and `cta`, keyed exactly as that editor's schema names their
 * fields. `heading`/`body`/`imageUrl` are only the summary the backend derives
 * from those fields, so they serve as the fallback for a section saved before
 * the schema-driven editor existed (e.g. the original seeded About hero).
 *
 * Every value is optional here — each component ships the current site copy as
 * its default, so the page renders unchanged when a section is missing,
 * unpublished, or the API is unreachable.
 */
export function About() {
  const { getSection } = usePageContent("about");

  const hero = getSection("hero", { heading: "", body: "" });
  const whatIs = getSection("whatIs", { heading: "", body: "" });
  const why = getSection("why", { heading: "", body: "" });
  const cta = getSection("cta", { heading: "", body: "" });

  return (
    <>
      <AboutHero
        bannerImage={
          text(hero.fields.image) || text(hero.imageUrl) || bannerImage
        }
        eyebrow={text(hero.fields.eyebrow)}
        heading={text(hero.fields.title) || text(hero.heading)}
        body={text(hero.fields.body) || text(hero.body)}
      />
      <AboutWhatIs
        smartbinImage={text(whatIs.fields.image) || smartbinImage}
        eyebrow={text(whatIs.fields.eyebrow)}
        heading={text(whatIs.fields.title) || text(whatIs.heading)}
        body={text(whatIs.fields.body) || text(whatIs.body)}
        steps={parseCards(whatIs.fields.steps)}
      />
      <AboutWhy
        eyebrow={text(why.fields.eyebrow)}
        heading={text(why.fields.title) || text(why.heading)}
        vision={text(why.fields.vision)}
        mission={text(why.fields.mission)}
        cards={parseCards(why.fields.cards)}
      />
      <AboutCTA
        heading={text(cta.fields.title) || text(cta.heading)}
        body={text(cta.fields.body) || text(cta.body)}
      />
    </>
  );
}
