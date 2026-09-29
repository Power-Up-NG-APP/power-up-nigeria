import { Link } from "@tanstack/react-router";
import { BoltIcon, GearIcon, HomeIcon, ReceiptShieldIcon, SparkIcon } from "./icons";

const TABS = [
  { to: "/", label: "Home", Icon: HomeIcon },
  { to: "/recharge", label: "Recharge", Icon: BoltIcon },
  { to: "/ai", label: "Voltify AI", Icon: SparkIcon },
  { to: "/receipts", label: "Receipts", Icon: ReceiptShieldIcon },
  { to: "/settings", label: "Settings", Icon: GearIcon },
] as const;

export function BottomNav() {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/85 backdrop-blur-xl"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="mx-auto flex max-w-md items-stretch justify-between px-2 py-2">
        {TABS.map(({ to, label, Icon }) => (
          <li key={to} className="flex-1">
            <Link
              to={to}
              activeOptions={{ exact: to === "/" }}
              className="tactile flex flex-col items-center gap-1 rounded-xl py-2 text-[0.68rem] font-semibold text-muted-foreground"
              activeProps={{ className: "!text-primary" }}
            >
              <Icon width={22} height={22} />
              <span>{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
