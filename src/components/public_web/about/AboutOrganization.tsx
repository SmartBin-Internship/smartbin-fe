type OrganizationInfo = {
  organizationName: string;
  location: string;
  projectType: string;
  focus: string;
};

const organizationFields: { label: string; key: keyof OrganizationInfo }[] = [
  { label: "Organization Name", key: "organizationName" },
  { label: "Location", key: "location" },
  { label: "Project Type", key: "projectType" },
  { label: "Focus", key: "focus" },
];

const organizationInfo: OrganizationInfo | null = null;

export default function AboutOrganization() {
  if (!organizationInfo) {
    return null;
  }

  return (
    <section className="pb-16">
      <div className="rounded-4xl border border-slate-200 bg-white p-6 shadow-lg shadow-slate-200/60 sm:p-8 lg:p-10 dark:border-slate-700 dark:bg-slate-900 dark:shadow-slate-950/40">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-600 dark:text-blue-400">
          About the organization
        </p>
        <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-slate-100">
          Project and organization information
        </h2>
        <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
          This content should be managed through CMS, not hard-coded in the
          public frontend.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {organizationFields.map((field) => (
            <div
              key={field.key}
              className="rounded-[1.25rem] bg-slate-50 p-5 ring-1 ring-slate-100 dark:bg-slate-800 dark:ring-slate-700"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-500 dark:text-slate-400">
                {field.label}
              </p>
              <p className="mt-2 text-lg font-semibold text-slate-900 dark:text-slate-100">
                {organizationInfo[field.key]}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
