import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  CalendarRange,
  Clock3,
  CreditCard,
  KeyRound,
  Lock,
  Mail,
  MailCheck,
  ShieldCheck,
  Smartphone,
  type LucideIcon,
} from "lucide-react";
import { BrandMark } from "@/components/brand-mark";

/** Copy of the prototype's brand panel, per screen. */
interface Aside {
  eyebrow: string;
  title: string;
  points: [LucideIcon, string, string][];
  quote?: [string, string];
}

const ASIDES = {
  signIn: {
    eyebrow: "Welcome back",
    title: "Your next appointment is a few taps away.",
    points: [
      [CalendarRange, "All your visits in one place,", "across every shop you book with."],
      [CreditCard, "Pay online or at the shop —", "card, PayPal, Klarna or cash."],
      [ShieldCheck, "Prices include VAT.", "No surprises at the till."],
    ],
    quote: ["“I rebook my nail studio in under a minute now.”", "Lena H., Berlin"],
  },
  signUp: {
    eyebrow: "Join Morrow",
    title: "Book salons, barbers and studios near you.",
    points: [
      [CalendarRange, "Real availability,", "booked in under a minute."],
      [CreditCard, "Pay online or at the shop,", "whichever you prefer."],
      [ShieldCheck, "Your data stays in the EU", "and is never sold."],
    ],
  },
  verify: {
    eyebrow: "One quick step",
    title: "Let's make sure it's really you.",
    points: [
      [MailCheck, "Codes last 10 minutes", "and work once."],
      [ShieldCheck, "Protects your bookings", "and payment details."],
      [Clock3, "Takes under a minute.", ""],
    ],
  },
  forgot: {
    eyebrow: "Locked out?",
    title: "It happens. We'll get you back in.",
    points: [
      [Mail, "A reset link by e-mail,", "valid for 1 hour."],
      [ShieldCheck, "We never reveal", "which e-mails have accounts."],
      [KeyRound, "Choose a new password", "in under a minute."],
    ],
  },
  reset: {
    eyebrow: "Almost there",
    title: "Choose a new password.",
    points: [
      [Lock, "At least 10 characters,", "upper and lower case, a number."],
      [ShieldCheck, "Each link works once,", "for 1 hour."],
      [KeyRound, "A password manager", "makes this painless."],
    ],
  },
  twoFactor: {
    eyebrow: "Second step",
    title: "A second code keeps your account yours.",
    points: [
      [ShieldCheck, "Even with your password,", "nobody gets in without this code."],
      [Smartphone, "Codes come from", "your authenticator app."],
      [KeyRound, "Lost your phone?", "Use one of your backup codes."],
    ],
  },
} satisfies Record<string, Aside>;

function Brand({ className }: { className?: string }) {
  return (
    <Link href="/" className={`w-fit items-center gap-2.5 rounded-md text-lg font-bold ${className ?? ""}`}>
      <BrandMark className="size-8" />
      Morrow
    </Link>
  );
}

/** Split screen: brand panel | form. Below 900px only the form is shown. */
export function AuthShell({
  variant,
  back = { href: "/", label: "Back to Morrow" },
  children,
}: {
  variant: keyof typeof ASIDES;
  back?: { href: string; label: string };
  children: ReactNode;
}) {
  const aside: Aside = ASIDES[variant];

  return (
    <div className="grid min-h-dvh flex-1 grid-cols-1 lg:grid-cols-11">
      <aside
        aria-label="About Morrow"
        className="relative isolate hidden flex-col justify-between gap-10 overflow-hidden bg-forest px-8 py-10 text-on-forest lg:col-span-5 lg:flex xl:px-12 2xl:px-20"
      >
        <div aria-hidden="true" className="absolute inset-0 -z-20 bg-[url('/morrow-studio.jpg')] bg-cover bg-center opacity-40" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-b from-forest/78 via-forest/92 via-62% to-forest" />
        <Brand className="inline-flex text-white" />
        <div className="grid max-w-md gap-4 xl:gap-5">
          <p className="text-sm font-bold text-on-forest-accent">{aside.eyebrow}</p>
          <h2 className="font-editorial text-3xl leading-tight font-normal tracking-tight text-white xl:text-4xl 2xl:text-5xl">{aside.title}</h2>
          <ul className="mt-2 grid gap-3.5">
            {aside.points.map(([Icon, bold, text]) => (
              <li key={bold} className="flex gap-3 text-sm leading-6 text-on-forest/85 xl:text-base">
                <Icon className="mt-0.5 size-5 shrink-0 text-on-forest-accent" aria-hidden="true" />
                <span>
                  <strong className="font-semibold text-white">{bold}</strong> {text}
                </span>
              </li>
            ))}
          </ul>
        </div>
        {aside.quote ? (
          <figure className="max-w-md border-t border-white/15 pt-6 text-sm leading-6 text-on-forest/80">
            <p>{aside.quote[0]}</p>
            <cite className="mt-2 block text-sm font-semibold text-white not-italic">{aside.quote[1]}</cite>
          </figure>
        ) : (
          <span />
        )}
      </aside>

      <main className="flex min-w-0 flex-col px-5 pt-3 pb-8 sm:px-10 lg:col-span-6 lg:px-12 lg:pt-7 xl:px-16">
        <div className="mb-2 flex min-h-11 items-center justify-between gap-4">
          <Brand className="inline-flex lg:hidden" />
          <Link href={back.href} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold hover:underline">
            <ArrowLeft className="size-4" aria-hidden="true" />
            {back.label}
          </Link>
        </div>
        <div className="grid flex-1 content-center justify-items-center py-6">
          <div className="grid w-full max-w-md gap-5 sm:gap-6">{children}</div>
        </div>
        <p className="pt-4 text-center text-xs text-muted-foreground">© Morrow</p>
      </main>
    </div>
  );
}

export function AuthHead({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div>
      <h1 className="font-editorial text-3xl leading-tight tracking-tight sm:text-4xl">{title}</h1>
      {children ? (
        <p className="mt-2.5 text-sm leading-6 sm:text-base text-muted-foreground [&_a]:font-bold [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-3 [&_strong]:font-semibold [&_strong]:text-foreground">
          {children}
        </p>
      ) : null}
    </div>
  );
}

export function AuthDivider() {
  return (
    <div className="flex items-center gap-3.5 text-xs font-semibold text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
      or
    </div>
  );
}

/** `href` differs per screen so the link always leads somewhere else. */
export function ShopApplyPrompt({ href }: { href: string }) {
  return (
    <p className="text-center text-sm text-muted-foreground">
      Own a salon or barbershop?{" "}
      <Link href={href} className="font-bold text-foreground underline underline-offset-3">
        Apply as a shop
      </Link>
    </p>
  );
}
