import {
  ContactHero,
  ContactInfo,
  ContactDetails,
} from "../../../components/public_web/contact";

export function Contact() {
  return (
    <>
      <ContactHero />
      <ContactInfo />

      <section className="pb-16">
        <div className="max-w-3xl">
          <ContactDetails />
        </div>
      </section>
    </>
  );
}
