/* Consistent page opening for every inner page: eyebrow badge, native-font
   headline, optional description and actions. Matches the BlogSection header
   used on /stories so the whole site shares one rhythm. */
export default function PageHeader({
  title,
  accent,
  description,
  children,
}: {
  title: string;
  accent?: string;
  eyebrow?: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="flex w-full flex-col gap-4 py-6 md:py-10">
      <h1 className="m-0 max-w-[22ch] font-heading-big text-[clamp(34px,5.4vw,60px)] font-semibold leading-[1.02] tracking-[-0.025em] text-foreground">
        {title}
        {accent && <span className="text-f1red"> {accent}</span>}
      </h1>
      {description && (
        <p className="m-0 max-w-[64ch] text-base leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}
      {children && <div className="flex flex-wrap items-center gap-3 pt-1">{children}</div>}
    </header>
  );
}
