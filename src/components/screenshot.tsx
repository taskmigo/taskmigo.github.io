/** A product screenshot. `src` is the path without the theme suffix; `lightOnly` is for images without a dark variant. */
export function Screenshot({ src, alt, lightOnly = false }: { src: string; alt: string; lightOnly?: boolean }) {
  const shared = { alt, width: 1440, height: 900, loading: 'lazy', className: 'm-0 h-auto w-full' } as const;

  return (
    <figure className="not-prose my-6 overflow-hidden rounded-lg border">
      <img {...shared} src={`${src}-light.webp`} className={lightOnly ? shared.className : `${shared.className} dark:hidden`} />
      {lightOnly ? null : (
        <img {...shared} src={`${src}-dark.webp`} className={`${shared.className} hidden dark:block`} />
      )}
    </figure>
  );
}
