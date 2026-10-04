import { DISCO_LOGOS } from "@/lib/disco-logos";
import { getDisco } from "@/lib/discos";

interface DiscoLogoProps {
  code: string;
  className?: string;
}

export function DiscoLogo({ code, className = "size-10" }: DiscoLogoProps) {
  const logo = DISCO_LOGOS[code];
  const disco = getDisco(code);

  return (
    <span
      className={`grid shrink-0 place-items-center overflow-hidden rounded-lg bg-foreground p-1 ${className}`}
      aria-hidden="true"
    >
      {logo ? (
        <img src={logo} alt="" className="h-full w-full object-contain" />
      ) : (
        <span className="text-[0.65rem] font-black text-background">{disco?.short ?? code.slice(0, 2)}</span>
      )}
    </span>
  );
}