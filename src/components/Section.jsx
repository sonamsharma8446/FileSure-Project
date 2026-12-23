export default function Section({ id, title, intro, children, action }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="border-t border-line py-12 sm:py-16">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h2 id={`${id}-title`} className="text-2xl font-semibold tracking-tight text-forest sm:text-3xl">{title}</h2>
          {intro && <p className="mt-2 text-muted">{intro}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
