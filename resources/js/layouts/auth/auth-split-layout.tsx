import { ArrowRight, FileText, Monitor, Package } from 'lucide-react';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

const borderGridPattern = {
    backgroundImage:
        'linear-gradient(to right, rgba(11, 18, 32, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(11, 18, 32, 0.045) 1px, transparent 1px)',
    backgroundSize: '80px 80px',
} as const;

const focusRing =
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1220] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F4F4F2]';

const accessPoints = [
    { icon: Monitor, label: 'Point of sale and receipts' },
    { icon: Package, label: 'Live stock and inventory' },
    { icon: FileText, label: 'Sales history and reports' },
];

export default function AuthSplitLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div
            className="min-h-svh bg-[#F4F4F2] font-sans text-[#0B1220] antialiased selection:bg-[#FFD400]/60"
            style={borderGridPattern}
        >
            <div className="mx-auto grid min-h-svh w-full max-w-6xl lg:grid-cols-[1.05fr_0.95fr]">
                <aside className="hidden flex-col justify-between border-r border-black/10 p-10 lg:flex xl:p-14">
                    <a
                        href={home().url}
                        aria-label="Vinz-ITech home"
                        className={`flex w-fit items-center gap-3 ${focusRing}`}
                    >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-black/10 bg-white p-1 shadow-sm">
                            <img
                                src="/images/vinz-itech-logo-128.webp"
                                alt="Vinz-ITech Computer & CCTV logo"
                                width="128"
                                height="128"
                                decoding="async"
                                className="h-full w-full object-contain"
                            />
                        </span>
                        <span>
                            <span className="block text-sm font-semibold tracking-tight">
                                Vinz-ITech
                            </span>
                            <span className="block text-[10px] font-medium tracking-[0.18em] text-slate-600 uppercase">
                                Computer &amp; CCTV
                            </span>
                        </span>
                    </a>

                    <div className="max-w-lg">
                        <p className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] text-[#0B4EA2] uppercase">
                            <span
                                className="h-1.5 w-1.5 rounded-full bg-[#FFD400]"
                                aria-hidden="true"
                            />
                            Staff access
                        </p>
                        <p className="mt-5 text-5xl leading-[0.98] font-semibold tracking-[-0.045em]">
                            Welcome back
                            <span className="mt-1 block">to the counter.</span>
                        </p>
                        <p className="mt-5 max-w-md text-sm leading-relaxed text-slate-600 sm:text-base">
                            Sign in to record sales, check stock, and keep the
                            store moving.
                        </p>

                        <ul className="mt-8 grid gap-3 text-sm text-slate-600">
                            {accessPoints.map(({ icon: Icon, label }) => (
                                <li
                                    key={label}
                                    className="flex items-center gap-3"
                                >
                                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-black/5 bg-white text-[#0B4EA2] shadow-sm">
                                        <Icon
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    {label}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="flex items-center justify-between gap-4 border-t border-black/10 pt-5 text-xs text-slate-600">
                        <span>Tangub City · Since 2018</span>
                        <a
                            href={home().url}
                            className={`inline-flex items-center gap-1.5 font-medium text-[#0B4EA2] transition-colors duration-200 hover:text-[#0B1220] motion-reduce:transition-none ${focusRing}`}
                        >
                            Back to storefront
                            <ArrowRight
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                            />
                        </a>
                    </div>
                </aside>

                <div className="flex flex-col px-4 py-6 sm:px-6 lg:p-10 xl:p-14">
                    <div className="flex items-center justify-between gap-4 lg:hidden">
                        <a
                            href={home().url}
                            aria-label="Vinz-ITech home"
                            className={`flex items-center gap-3 ${focusRing}`}
                        >
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-black/10 bg-white p-1 shadow-sm">
                                <img
                                    src="/images/vinz-itech-logo-128.webp"
                                    alt="Vinz-ITech Computer & CCTV logo"
                                    width="128"
                                    height="128"
                                    decoding="async"
                                    className="h-full w-full object-contain"
                                />
                            </span>
                            <span>
                                <span className="block text-sm font-semibold tracking-tight">
                                    Vinz-ITech
                                </span>
                                <span className="block text-[10px] font-medium tracking-[0.18em] text-slate-600 uppercase">
                                    Computer &amp; CCTV
                                </span>
                            </span>
                        </a>
                        <a
                            href={home().url}
                            className={`text-sm font-medium text-[#0B4EA2] transition-colors duration-200 hover:text-[#0B1220] motion-reduce:transition-none ${focusRing}`}
                        >
                            Storefront
                        </a>
                    </div>

                    <div className="flex flex-1 items-center justify-center py-8 lg:py-0">
                        <div className="w-full max-w-md">
                            <div className="overflow-hidden rounded-2xl border border-black/10 bg-white shadow-[0_30px_70px_-40px_rgba(11,18,32,0.45)]">
                                <div
                                    className="h-1.5 bg-[#FFD400]"
                                    aria-hidden="true"
                                />
                                <div className="p-6 sm:p-8">
                                    <p className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.18em] text-[#0B4EA2] uppercase">
                                        <span
                                            className="h-1.5 w-1.5 rounded-full bg-[#FFD400]"
                                            aria-hidden="true"
                                        />
                                        Staff login
                                    </p>
                                    <h1 className="mt-3 text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
                                        {title ?? 'Staff login'}
                                    </h1>
                                    {description && (
                                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                            {description}
                                        </p>
                                    )}
                                    <div className="mt-6">{children}</div>
                                </div>
                            </div>
                            <p className="mt-5 text-center text-xs leading-relaxed text-slate-600">
                                Use the account provided by the store
                                administrator.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center justify-center border-t border-black/10 pt-4 text-xs text-slate-600">
                        <span>© {new Date().getFullYear()} Vinz-ITech</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
