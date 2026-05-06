import Link from "next/link";

export function Header({
  title,
  eyebrow
}: {
  title: string;
  eyebrow?: string;
}) {
  return (
    <header className="px-5 pb-4 pt-7">
      {eyebrow ? (
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold">
          {eyebrow}
        </p>
      ) : null}
      <h1 className="mt-2 text-2xl font-bold tracking-normal text-bark">
        {title}
      </h1>
    </header>
  );
}

export function Card({
  children,
  className = ""
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-lg border border-moss/10 bg-paper p-4 shadow-soft ${className}`}
    >
      {children}
    </section>
  );
}

export function PrimaryLink({
  href,
  children
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-12 w-full items-center justify-center rounded-md bg-moss px-4 text-sm font-semibold text-paper"
    >
      {children}
    </Link>
  );
}

export function SecondaryLink({
  href,
  children
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-12 w-full items-center justify-center rounded-md border border-moss/20 bg-paper px-4 text-sm font-semibold text-moss"
    >
      {children}
    </Link>
  );
}

export function FieldLabel({ children }: { children: React.ReactNode }) {
  return <label className="text-sm font-semibold text-bark">{children}</label>;
}

export const inputClass =
  "mt-2 min-h-12 w-full rounded-md border border-moss/15 bg-white px-3 text-base text-bark outline-none transition focus:border-moss focus:ring-2 focus:ring-moss/15";

export const selectClass = inputClass;

export const textareaClass =
  "mt-2 min-h-24 w-full rounded-md border border-moss/15 bg-white px-3 py-3 text-base text-bark outline-none transition focus:border-moss focus:ring-2 focus:ring-moss/15";
