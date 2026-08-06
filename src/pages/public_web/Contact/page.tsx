

import {
  ContactHero,
  ContactInfo,
  ContactForm,
  ContactDetails,
  ContactCTA,
} from "../../../components/public_web/contact";

export function Contact() {
  return (
    <>
      <ContactHero />
      <ContactInfo />

      <section className="pb-16">
        <div className="grid gap-8 lg:grid-cols-2">
          <ContactForm />
          <ContactDetails />
        </div>
      </section>

      <ContactCTA />
    </>
  );
}
