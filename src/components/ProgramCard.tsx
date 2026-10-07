type ProgramCardProps = {
  title: string
  description: string
  meta: string
  image: string
  alt: string
}

export function ProgramCard({ title, description, meta, image, alt }: ProgramCardProps) {
  return (
    <article className="group min-w-[220px] overflow-hidden rounded-[1.25rem] bg-white shadow-[0_12px_32px_-20px_rgb(12_31_43/0.35)] transition-transform duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-18px_rgb(12_31_43/0.4)]">
      <div className="aspect-[5/4] overflow-hidden">
        <img
          src={image}
          alt={alt}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="px-4 py-3.5">
        <h3 className="font-display text-lg tracking-wide text-navy uppercase">{title}</h3>
        <p className="mt-0.5 text-sm text-muted">{description}</p>
        <p className="mt-2 text-xs font-semibold tracking-wide text-teal">{meta}</p>
      </div>
    </article>
  )
}
