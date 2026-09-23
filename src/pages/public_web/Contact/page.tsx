import {
  ContactHero,
  ContactInfo,
  ContactDetails,
} from "../../../components/public_web/contact";
import { usePageContent } from "../../../hooks/usePageContent";
import { parseCards } from "../../../types/cms";

/**
 * The page's copy comes from the `contact` CMS sections the admin's Contact
 * page editor writes (`smartbin-admin-bo` → CMS → Content → Contact): `hero`,
 * `info` and `details`, keyed exactly as that editor's schema names their
 * fields. `heading`/`body` are only the summary the backend derives from those
 * fields, so they serve as the fallback for a section saved before the
 * schema-driven editor existed.
 *
 * Every value is optional here — each component ships the current site copy as
 * its default, so the page renders unchanged when a section is missing,
 * unpublished, or the API is unreachable.
 */
export function Contact() {
  const { getSection } = usePageContent("contact");

  const hero = getSection("hero", { heading: "", body: "" });
  const info = getSection("info", { heading: "", body: "" });
  const details = getSection("details", { heading: "", body: "" });

  return (
    <>
      <ContactHero
        eyebrow={hero.fields.eyebrow?.trim() || undefined}
        heading={hero.fields.title?.trim() || hero.heading || undefined}
        body={hero.fields.body?.trim() || hero.body || undefined}
      />

      <ContactInfo
        phone={info.fields.phone?.trim() || undefined}
        location={info.fields.location?.trim() || undefined}
        hours={info.fields.hours?.trim() || undefined}
      />

      <section className="pb-16">
        <ContactDetails
          eyebrow={details.fields.eyebrow?.trim() || undefined}
          heading={details.fields.title?.trim() || details.heading || undefined}
          intro={details.fields.body?.trim() || details.body || undefined}
          cards={parseCards(details.fields.cards)}
        />
      </section>
    </>
  );
}
