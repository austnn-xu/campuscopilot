import { sources } from '../sources';

export function Cite({ n }: { n: number }) {
  const s = sources.find((x) => x.id === n)!;
  return (
    <a className="cite" href={`#src-${n}`} aria-label={`Source ${n}: ${s.short}`}>
      [{n}]
    </a>
  );
}
