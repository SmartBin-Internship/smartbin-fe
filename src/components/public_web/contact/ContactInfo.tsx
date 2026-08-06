import { Mail, Phone, MapPin, Clock } from "lucide-react";

const contactInfo = [
  {
    icon: Mail,
    title: "Email",
    value: "info@smartbin.com.kh",
    description: "Send us an email anytime",
  },
  {
    icon: Phone,
    title: "Phone",
    value: "+855 12 345 678",
    description: "Call us during business hours",
  },
  {
    icon: MapPin,
    title: "Location",
    value: "Phnom Penh, Cambodia",
    description: "Our main office location",
  },
  {
    icon: Clock,
    title: "Hours",
    value: "Mon-Fri: 8AM - 5PM",
    description: "Business hours",
  },
];

export default function ContactInfo() {
  return (
    <section className="pb-16">
      <div className="rounded-[2rem] border border-slate-200 bg-gradient-to-br from-white via-slate-50 to-cyan-50 p-6 shadow-lg shadow-slate-200/60 dark:border-slate-700 dark:from-slate-900 dark:via-slate-800 dark:to-slate-700 dark:text-slate-100 sm:p-8 lg:p-10">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {contactInfo.map((info) => {
            const Icon = info.icon;
            return (
              <div
                key={info.title}
                className="rounded-[1.5rem] border border-slate-200 bg-white p-6 text-center shadow-sm shadow-slate-200/40 dark:border-slate-700 dark:bg-slate-950 dark:shadow-slate-950/20"
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-blue-700 dark:bg-slate-800 dark:text-blue-300">
                  <Icon size={22} />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-slate-950 dark:text-slate-100">{info.title}</h3>
                <p className="mt-1 text-sm font-medium text-blue-600 dark:text-blue-300">{info.value}</p>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{info.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
