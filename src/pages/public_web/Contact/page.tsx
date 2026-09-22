import {
  ContactHero,
  ContactInfo,
  ContactDetails,
} from "../../../components/public_web/contact";
import { usePageContent } from "../../../hooks/usePageContent";

export function Contact() {
  const { getSection } = usePageContent("contact");
  const details = getSection("details", {
    heading: "Let's build something great together",
    body: "",
  });

  return (
    <>
      <ContactHero />
      <ContactInfo />

      <section className="pb-16">
        <ContactDetails
          heading={details.heading}
          intro={details.body || undefined}
        />
      </section>
    </>
  );
}
