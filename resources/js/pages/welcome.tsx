import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    ArrowUpRight,
    Cctv,
    Check,
    Disc,
    HardDrive,
    Headphones,
    Laptop,
    MapPin,
    MessageCircle,
    Monitor,
    Network,
    Package,
    Phone,
    Printer,
    Router,
    ShieldCheck,
    Wifi,
    Wrench,
} from 'lucide-react';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { dashboard, login } from '@/routes';
import type { Category, Product } from '@/types/types';

const facebookUrl = 'https://www.facebook.com/tangubcomputerTech';
const phoneDisplay = '0912 918 9977';
const phoneHref = 'tel:+639129189977';

const focusRing =
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1220] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F4F4F2]';

const focusRingOnWhite =
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1220] focus-visible:ring-offset-2 focus-visible:ring-offset-white';

const borderGridPattern = {
    backgroundImage:
        'linear-gradient(to right, rgba(11, 18, 32, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(11, 18, 32, 0.045) 1px, transparent 1px)',
    backgroundSize: '80px 80px',
} as const;

const navLinks = [
    { href: '#shop', label: 'Shop' },
    { href: '#services', label: 'Services' },
    { href: '#cctv', label: 'CCTV' },
    { href: '#wifi', label: 'WiFi' },
    { href: '#contact', label: 'Contact' },
];

const services = [
    {
        icon: Laptop,
        title: 'Computer & laptop sales',
        description:
            'Desktops, laptops, and everyday units for home, school, office, and business use.',
    },
    {
        icon: Wrench,
        title: 'Repair & upgrades',
        description:
            'Diagnostics, cleaning, RAM and SSD upgrades, parts replacement, and tune-ups.',
    },
    {
        icon: Cctv,
        title: 'CCTV installation',
        description:
            'Camera and recorder setup for homes, shops, offices, and small businesses.',
    },
    {
        icon: ShieldCheck,
        title: 'CCTV maintenance',
        description:
            'Checking, cleaning, troubleshooting, and keeping existing systems reliable.',
    },
    {
        icon: Router,
        title: 'Internet connection setup',
        description:
            'Internet connection installation and router setup for homes and businesses, including connection testing and Wi-Fi coverage.',
    },
    {
        icon: Wifi,
        title: 'WiFi vendo installation',
        description:
            'Installation and setup of coin-operated WiFi vendo units for sari-sari stores, shops, and small businesses.',
    },
    {
        icon: Network,
        title: 'Network & cabling',
        description:
            'Cabling, network troubleshooting, and practical improvements for homes, shops, and offices.',
    },
    {
        icon: Printer,
        title: 'Printers & accessories',
        description:
            'Printers, ink, cables, storage, peripherals, and the small parts you need.',
    },
];

const categoryIcon = (name: string) => {
    const value = name.toLowerCase();

    if (value.includes('laptop')) {
        return Laptop;
    }

    if (value.includes('monitor')) {
        return Monitor;
    }

    if (value.includes('printer')) {
        return Printer;
    }

    if (value.includes('network')) {
        return Network;
    }

    if (value.includes('cctv') || value.includes('camera')) {
        return Cctv;
    }

    if (
        value.includes('storage') ||
        value.includes('memory') ||
        value.includes('ram') ||
        value.includes('ssd')
    ) {
        return HardDrive;
    }

    if (value.includes('software')) {
        return Disc;
    }

    if (value.includes('desktop')) {
        return Monitor;
    }

    if (value.includes('audio') || value.includes('headset')) {
        return Headphones;
    }

    return Package;
};

const formatPrice = (value: number | string) =>
    `₱${Number(value).toLocaleString('en-PH', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;

function SectionLabel({ children }: { children: ReactNode }) {
    return (
        <p className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] text-[#0B4EA2] uppercase">
            <span
                className="h-1.5 w-1.5 rounded-full bg-[#FFD400]"
                aria-hidden="true"
            />
            {children}
        </p>
    );
}

type ShopCategory = Category & { products_count: number };

type Props = {
    categories: ShopCategory[];
    featuredProducts: Product[];
};

export default function Welcome({ categories, featuredProducts }: Props) {
    const { auth } = usePage().props;
    const accountHref = auth.user ? dashboard() : login();
    const accountLabel = auth.user ? 'Dashboard' : 'Staff login';

    return (
        <>
            <Head title="Vinz-ITech | Computer & CCTV in Tangub City">
                <meta
                    name="description"
                    content="Vinz-ITech in Tangub City: computer sales, repairs, CCTV installation, WiFi vendo, internet connection setup, networking, and accessories since 2018."
                />
                <meta property="og:type" content="website" />
                <meta
                    property="og:title"
                    content="Vinz-ITech | Computer & CCTV in Tangub City"
                />
                <meta
                    property="og:description"
                    content="Sales, installation, repair, and after-sales support for computers, CCTV, WiFi vendo, and internet connections in Tangub City since 2018."
                />
                <meta
                    property="og:image"
                    content="/images/vinz-itech-logo.png"
                />
            </Head>

            <div
                className="min-h-screen bg-[#F4F4F2] font-sans text-[#0B1220] antialiased selection:bg-[#FFD400]/60"
                style={borderGridPattern}
            >
                <a
                    href="#main"
                    className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-lg focus:bg-[#0B1220] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
                >
                    Skip to content
                </a>

                <div className="h-1.5 bg-[#FFD400]" aria-hidden="true" />

                <header className="sticky top-0 z-50 border-b border-black/10 bg-[#F4F4F2]/85 backdrop-blur-xl">
                    <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:h-20 sm:px-6">
                        <a
                            href="#top"
                            className={cn(
                                'flex min-w-0 items-center gap-3',
                                focusRing,
                            )}
                            aria-label="Vinz-ITech home"
                        >
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-black/10 bg-white p-1 shadow-sm">
                                <img
                                    src="/images/vinz-itech-logo.png"
                                    alt="Vinz-ITech Computer & CCTV logo"
                                    className="h-full w-full object-contain"
                                />
                            </span>
                            <span className="min-w-0">
                                <span className="block truncate text-sm font-semibold tracking-tight">
                                    Vinz-ITech
                                </span>
                                <span className="block text-[10px] font-medium tracking-[0.18em] text-slate-600 uppercase">
                                    Computer &amp; CCTV
                                </span>
                            </span>
                        </a>

                        <nav
                            aria-label="Main navigation"
                            className="hidden items-center gap-0.5 rounded-xl border border-black/5 bg-white/70 p-1 text-sm text-slate-600 shadow-sm backdrop-blur md:flex"
                        >
                            {navLinks.map((link) => (
                                <a
                                    key={link.href}
                                    href={link.href}
                                    className={cn(
                                        'rounded-lg px-3 py-2 transition-colors duration-200 hover:bg-[#F0F3F8] hover:text-[#0B1220] motion-reduce:transition-none',
                                        focusRing,
                                    )}
                                >
                                    {link.label}
                                </a>
                            ))}
                        </nav>

                        <div className="flex items-center gap-4">
                            <Link
                                href={accountHref}
                                className={cn(
                                    'hidden h-11 items-center justify-center rounded-lg border border-black/5 bg-white/70 px-5 text-sm font-medium text-slate-600 shadow-sm backdrop-blur transition-colors duration-200 hover:bg-white hover:text-[#0B1220] motion-reduce:transition-none lg:inline-flex lg:w-36',
                                    focusRing,
                                )}
                            >
                                {accountLabel}
                            </Link>
                            <Button
                                asChild
                                className="h-11 rounded-lg border border-[#0B1220]/10 bg-[#FFD400] px-5 text-sm font-semibold text-[#0B1220] shadow-lg shadow-[#FFD400]/30 transition-all duration-200 hover:bg-[#FFE04D] hover:shadow-xl hover:shadow-[#FFD400]/30 focus-visible:ring-[#0B1220] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F7F5] lg:w-36"
                            >
                                <a
                                    href={facebookUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    <MessageCircle
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                    />
                                    <span className="hidden sm:inline">
                                        Message us
                                    </span>
                                    <span className="sm:hidden">Message</span>
                                </a>
                            </Button>
                        </div>
                    </div>
                </header>

                <main id="main">
                    <section
                        id="top"
                        className="scroll-mt-24 border-b border-black/10"
                    >
                        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center lg:gap-16">
                            <div>
                                <p className="inline-flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border border-black/5 bg-white/70 px-4 py-2 text-[11px] font-semibold tracking-[0.18em] text-slate-600 uppercase shadow-sm backdrop-blur">
                                    <span
                                        className="h-1.5 w-1.5 rounded-full bg-[#FFD400]"
                                        aria-hidden="true"
                                    />
                                    Tangub City
                                    <span
                                        className="text-black/20"
                                        aria-hidden="true"
                                    >
                                        /
                                    </span>
                                    Since 2018
                                </p>

                                <h1 className="mt-6 text-[2.5rem] leading-[0.98] font-semibold tracking-[-0.045em] text-balance sm:text-6xl lg:text-[4rem]">
                                    Tech that works.
                                    <span className="mt-1 block">
                                        People who show up.
                                    </span>
                                </h1>

                                <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-slate-600 sm:text-lg">
                                    Vinz-ITech is your local computer and CCTV
                                    shop — sales, repairs, installations, WiFi
                                    vendo, internet setup, and the support that
                                    comes after.
                                </p>

                                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                                    <Button
                                        asChild
                                        size="lg"
                                        className="h-12 w-full rounded-lg border border-[#0B1220]/10 bg-[#FFD400] px-6 text-[#0B1220] shadow-lg shadow-[#FFD400]/30 transition-all duration-200 hover:bg-[#FFE04D] hover:shadow-xl hover:shadow-[#FFD400]/30 focus-visible:ring-[#0B1220] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F7F5] sm:w-60"
                                    >
                                        <a
                                            href={facebookUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            Message the shop
                                            <ArrowRight
                                                className="h-4 w-4"
                                                aria-hidden="true"
                                            />
                                        </a>
                                    </Button>
                                    <Button
                                        asChild
                                        size="lg"
                                        variant="outline"
                                        className="h-12 w-full rounded-lg border-black/10 bg-white/80 px-6 text-[#0B1220] shadow-sm backdrop-blur transition-all duration-200 hover:border-black/20 hover:bg-white hover:shadow-md focus-visible:ring-[#0B1220] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F7F5] sm:w-60"
                                    >
                                        <a href={phoneHref}>
                                            <Phone
                                                className="h-4 w-4"
                                                aria-hidden="true"
                                            />
                                            {phoneDisplay}
                                        </a>
                                    </Button>
                                </div>

                                <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-600">
                                    {[
                                        'Walk-in welcome',
                                        'Stock checks by message',
                                        'After-sales support',
                                    ].map((item) => (
                                        <li
                                            key={item}
                                            className="flex items-center gap-2"
                                        >
                                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#EDF3FF]">
                                                <Check
                                                    className="h-3 w-3 text-[#0B4EA2]"
                                                    aria-hidden="true"
                                                />
                                            </span>
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="mx-auto w-full max-w-md lg:mx-0 lg:max-w-none">
                                <div className="overflow-hidden rounded-2xl border border-black/10 bg-white shadow-[0_30px_70px_-40px_rgba(11,18,32,0.45)]">
                                    <div
                                        className="h-1.5 bg-[#FFD400]"
                                        aria-hidden="true"
                                    />
                                    <div className="p-2.5 sm:p-3">
                                        <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-lg bg-[#F7F7F5] p-8 sm:p-12">
                                            <img
                                                src="/images/vinz-itech-logo.png"
                                                alt="Vinz-ITech Computer & CCTV logo"
                                                className="h-full w-full object-contain"
                                            />
                                        </div>
                                    </div>
                                    <dl className="grid grid-cols-1 divide-y divide-black/5 border-t border-black/5 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                                        {[
                                            ['Local shop', 'Tangub City'],
                                            ['Since', '2018'],
                                            ['Focus', 'Computer, CCTV & Internet'],
                                        ].map(([label, value]) => (
                                            <div
                                                key={label}
                                                className="px-4 py-3.5"
                                            >
                                                <dt className="text-[10px] font-medium tracking-[0.14em] text-slate-600 uppercase">
                                                    {label}
                                                </dt>
                                                <dd className="mt-1 text-sm font-semibold">
                                                    {value}
                                                </dd>
                                            </div>
                                        ))}
                                    </dl>
                                    <div className="flex items-center gap-2 border-t border-black/5 bg-[#F7F7F5] px-4 py-3 text-[11px] font-medium text-[#0B4EA2]">
                                        <span
                                            className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#FFD400]"
                                            aria-hidden="true"
                                        />
                                        Walk-ins welcome at the counter
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section
                        id="shop"
                        className="scroll-mt-24 border-b border-black/10 bg-[#FAFAF8]"
                    >
                        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
                            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                                <div>
                                    <SectionLabel>On the shelf</SectionLabel>
                                    <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
                                        Shop picks.
                                    </h2>
                                    <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600">
                                        A look at what is moving through the
                                        store. Message us for current stock and
                                        pricing.
                                    </p>
                                </div>
                                <a
                                    href={facebookUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className={cn(
                                        'inline-flex min-h-11 w-fit items-center gap-2 rounded-lg border border-black/10 bg-white px-5 text-sm font-medium shadow-sm transition-all duration-200 hover:border-[#0B4EA2]/30 hover:shadow-md motion-reduce:transition-none',
                                        focusRingOnWhite,
                                    )}
                                >
                                    Ask for availability
                                    <ArrowUpRight
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                    />
                                </a>
                            </div>

                            {featuredProducts.length > 0 ? (
                                <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
                                    {featuredProducts.map((product) => {
                                        const Icon = categoryIcon(
                                            product.category?.name ?? '',
                                        );

                                        return (
                                            <article
                                                key={product.id}
                                                className="group flex flex-col overflow-hidden rounded-xl border border-black/5 bg-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#0B4EA2]/20 hover:shadow-[0_22px_45px_-25px_rgba(11,18,32,0.35)] motion-reduce:transform-none motion-reduce:transition-none"
                                            >
                                                <div className="flex aspect-square items-center justify-center bg-[#F5F5F2]">
                                                    {product.photo_url ? (
                                                        <img
                                                            src={
                                                                product.photo_url
                                                            }
                                                            alt={product.name}
                                                            className="h-full w-full object-contain p-5 transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transform-none motion-reduce:transition-none"
                                                            loading="lazy"
                                                        />
                                                    ) : (
                                                        <Icon
                                                            className="h-9 w-9 text-slate-500"
                                                            aria-hidden="true"
                                                        />
                                                    )}
                                                </div>
                                                <div className="flex flex-1 flex-col border-t border-black/5 p-3 sm:p-4">
                                                    <span className="inline-flex w-fit max-w-full truncate rounded-md bg-[#EDF3FF] px-2.5 py-1 text-[9px] font-semibold tracking-[0.12em] text-[#0B4EA2] uppercase">
                                                        {product.category
                                                            ?.name ??
                                                            'Shop item'}
                                                    </span>
                                                    <h3 className="mt-3 line-clamp-2 min-h-10 text-sm leading-snug font-semibold">
                                                        {product.name}
                                                    </h3>
                                                    <div className="mt-auto flex items-end justify-between gap-2 pt-4">
                                                        <span className="text-base font-semibold tabular-nums">
                                                            {formatPrice(
                                                                product.selling_price,
                                                            )}
                                                        </span>
                                                        <a
                                                            href={facebookUrl}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            aria-label={`Message about ${product.name}`}
                                                            className={cn(
                                                                'flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-black/5 bg-[#F7F7F5] shadow-sm transition-colors duration-200 hover:border-[#0B1220] hover:bg-[#0B1220] hover:text-white motion-reduce:transition-none',
                                                                focusRingOnWhite,
                                                            )}
                                                        >
                                                            <ArrowUpRight
                                                                className="h-4 w-4"
                                                                aria-hidden="true"
                                                            />
                                                        </a>
                                                    </div>
                                                </div>
                                            </article>
                                        );
                                    })}
                                </div>
                            ) : (
                                <p className="mt-10 rounded-xl border border-dashed border-black/15 bg-white/70 px-6 py-10 text-center text-sm text-slate-600 backdrop-blur">
                                    Message us for current stock.
                                </p>
                            )}

                            {categories.length > 0 && (
                                <div className="mt-10 border-t border-black/10 pt-6">
                                    <p className="text-[10px] font-semibold tracking-[0.18em] text-slate-600 uppercase">
                                        Also on hand
                                    </p>
                                    <ul className="mt-3 flex flex-wrap gap-2 text-xs font-medium text-slate-600">
                                        {categories.map((category) => {
                                            const Icon = categoryIcon(
                                                category.name,
                                            );

                                            return (
                                                <li
                                                    key={category.id}
                                                    className="flex items-center gap-1.5 rounded-lg border border-black/5 bg-white/80 px-3 py-1.5 shadow-sm backdrop-blur"
                                                >
                                                    <Icon
                                                        className="h-3.5 w-3.5 text-[#0B4EA2]"
                                                        aria-hidden="true"
                                                    />
                                                    {category.name}
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </div>
                            )}
                        </div>
                    </section>

                    <section
                        id="services"
                        className="scroll-mt-24 border-b border-black/10"
                    >
                        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
                            <div className="max-w-2xl">
                                <SectionLabel>Services</SectionLabel>
                                <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
                                    One shop for the tech you depend on.
                                </h2>
                                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                                    From a single upgrade to a full CCTV, WiFi
                                    vendo, or internet setup, we keep the
                                    process clear and the work practical.
                                </p>
                            </div>

                            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                {services.map((service, index) => (
                                    <article
                                        key={service.title}
                                        className="group rounded-xl border border-black/5 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#0B4EA2]/15 hover:shadow-[0_22px_45px_-28px_rgba(11,18,32,0.3)] motion-reduce:transform-none motion-reduce:transition-none sm:p-6"
                                    >
                                        <div className="flex items-start justify-between gap-4">
                                            <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#FFF4C2] text-[#0B1220] ring-1 ring-[#FFD400]/40 transition-colors duration-200 group-hover:bg-[#FFD400] motion-reduce:transition-none">
                                                <service.icon
                                                    className="h-5 w-5"
                                                    aria-hidden="true"
                                                />
                                            </span>
                                            <span className="text-[10px] font-medium tracking-[0.18em] text-[#0B4EA2] tabular-nums">
                                                {String(index + 1).padStart(
                                                    2,
                                                    '0',
                                                )}
                                            </span>
                                        </div>
                                        <h3 className="mt-5 text-base font-semibold tracking-tight">
                                            {service.title}
                                        </h3>
                                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                            {service.description}
                                        </p>
                                    </article>
                                ))}
                            </div>
                        </div>
                    </section>

                    <section
                        id="cctv"
                        className="scroll-mt-24 border-b border-black/10"
                    >
                        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1fr_0.9fr] lg:gap-20">
                            <div>
                                <SectionLabel>CCTV</SectionLabel>
                                <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
                                    A setup, not just cameras.
                                </h2>
                                <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
                                    We check the space, the angles, and how you
                                    want to monitor it, then install cleanly and
                                    test before we leave.
                                </p>
                                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                                    <Button
                                        asChild
                                        size="lg"
                                        className="h-12 w-full rounded-lg border border-[#0B1220]/10 bg-[#FFD400] px-6 text-[#0B1220] shadow-lg shadow-[#FFD400]/30 transition-all duration-200 hover:bg-[#FFE04D] hover:shadow-xl hover:shadow-[#FFD400]/30 focus-visible:ring-[#0B1220] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F7F5] sm:w-60"
                                    >
                                        <a
                                            href={facebookUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            Ask for a CCTV quote
                                            <ArrowRight
                                                className="h-4 w-4"
                                                aria-hidden="true"
                                            />
                                        </a>
                                    </Button>
                                </div>
                            </div>

                            <dl className="divide-y divide-black/5 rounded-2xl border border-black/5 bg-white p-2 shadow-[0_24px_60px_-40px_rgba(11,18,32,0.35)]">
                                <div className="flex gap-4 rounded-lg px-4 py-5 transition-colors duration-200 hover:bg-[#F7F9FF] motion-reduce:transition-none">
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EDF3FF] text-[#0B4EA2]">
                                        <MapPin
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div className="min-w-0">
                                        <dt className="text-[10px] font-semibold tracking-[0.16em] text-slate-600 uppercase">
                                            Site check
                                        </dt>
                                        <dd className="mt-1 text-sm leading-relaxed font-medium">
                                            We check the space, angles, and
                                            coverage before the quote.
                                        </dd>
                                    </div>
                                </div>
                                <div className="flex gap-4 rounded-lg px-4 py-5 transition-colors duration-200 hover:bg-[#F7F9FF] motion-reduce:transition-none">
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EDF3FF] text-[#0B4EA2]">
                                        <Cctv
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div className="min-w-0">
                                        <dt className="text-[10px] font-semibold tracking-[0.16em] text-slate-600 uppercase">
                                            Camera &amp; recorder
                                        </dt>
                                        <dd className="mt-1 text-sm leading-relaxed font-medium">
                                            Camera and recorder setup for
                                            homes, shops, offices, and small
                                            businesses.
                                        </dd>
                                    </div>
                                </div>
                                <div className="flex gap-4 rounded-lg px-4 py-5 transition-colors duration-200 hover:bg-[#F7F9FF] motion-reduce:transition-none">
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EDF3FF] text-[#0B4EA2]">
                                        <Wrench
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div className="min-w-0">
                                        <dt className="text-[10px] font-semibold tracking-[0.16em] text-slate-600 uppercase">
                                            Mounting &amp; cabling
                                        </dt>
                                        <dd className="mt-1 text-sm leading-relaxed font-medium">
                                            Clean mounting and cable runs for a
                                            tidy installation.
                                        </dd>
                                    </div>
                                </div>
                                <div className="flex gap-4 rounded-lg px-4 py-5 transition-colors duration-200 hover:bg-[#F7F9FF] motion-reduce:transition-none">
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EDF3FF] text-[#0B4EA2]">
                                        <ShieldCheck
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div className="min-w-0">
                                        <dt className="text-[10px] font-semibold tracking-[0.16em] text-slate-600 uppercase">
                                            Testing
                                        </dt>
                                        <dd className="mt-1 text-sm leading-relaxed font-medium">
                                            Viewing and playback tested before we
                                            leave.
                                        </dd>
                                    </div>
                                </div>
                            </dl>
                        </div>
                    </section>

                    <section
                        id="wifi"
                        className="scroll-mt-24 border-b border-black/10"
                    >
                        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1fr_0.9fr] lg:gap-20">
                            <div>
                                <SectionLabel>WiFi &amp; Internet</SectionLabel>
                                <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
                                    WiFi vendo and internet, set up properly.
                                </h2>
                                <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
                                    We install coin-operated WiFi vendo units and
                                    set up internet connections for sari-sari
                                    stores, shops, homes, and small businesses —
                                    from router configuration to final testing.
                                </p>
                                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                                    <Button
                                        asChild
                                        size="lg"
                                        className="h-12 w-full rounded-lg border border-[#0B1220]/10 bg-[#FFD400] px-6 text-[#0B1220] shadow-lg shadow-[#FFD400]/30 transition-all duration-200 hover:bg-[#FFE04D] hover:shadow-xl hover:shadow-[#FFD400]/30 focus-visible:ring-[#0B1220] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F7F5] sm:w-60"
                                    >
                                        <a
                                            href={facebookUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            Ask about WiFi &amp; internet
                                            <ArrowRight
                                                className="h-4 w-4"
                                                aria-hidden="true"
                                            />
                                        </a>
                                    </Button>
                                </div>
                            </div>

                            <dl className="divide-y divide-black/5 rounded-2xl border border-black/5 bg-white p-2 shadow-[0_24px_60px_-40px_rgba(11,18,32,0.35)]">
                                <div className="flex gap-4 rounded-lg px-4 py-5 transition-colors duration-200 hover:bg-[#F7F9FF] motion-reduce:transition-none">
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EDF3FF] text-[#0B4EA2]">
                                        <Wifi
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div className="min-w-0">
                                        <dt className="text-[10px] font-semibold tracking-[0.16em] text-slate-600 uppercase">
                                            WiFi vendo
                                        </dt>
                                        <dd className="mt-1 text-sm leading-relaxed font-medium">
                                            Coin-operated unit setup for
                                            sari-sari stores, shops, and small
                                            businesses.
                                        </dd>
                                    </div>
                                </div>
                                <div className="flex gap-4 rounded-lg px-4 py-5 transition-colors duration-200 hover:bg-[#F7F9FF] motion-reduce:transition-none">
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EDF3FF] text-[#0B4EA2]">
                                        <Router
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div className="min-w-0">
                                        <dt className="text-[10px] font-semibold tracking-[0.16em] text-slate-600 uppercase">
                                            Internet connection
                                        </dt>
                                        <dd className="mt-1 text-sm leading-relaxed font-medium">
                                            Router setup and Wi-Fi coverage for
                                            homes, shops, and small offices.
                                        </dd>
                                    </div>
                                </div>
                                <div className="flex gap-4 rounded-lg px-4 py-5 transition-colors duration-200 hover:bg-[#F7F9FF] motion-reduce:transition-none">
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EDF3FF] text-[#0B4EA2]">
                                        <ShieldCheck
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div className="min-w-0">
                                        <dt className="text-[10px] font-semibold tracking-[0.16em] text-slate-600 uppercase">
                                            Included
                                        </dt>
                                        <dd className="mt-1 text-sm leading-relaxed font-medium">
                                            Installation, configuration, and
                                            final connection testing before
                                            handover.
                                        </dd>
                                    </div>
                                </div>
                            </dl>
                        </div>
                    </section>

                    <section
                        id="contact"
                        className="scroll-mt-24 border-t border-black/10 bg-[#FAFAF8]"
                    >
                        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1fr_0.9fr] lg:gap-20">
                            <div>
                                <SectionLabel>Contact</SectionLabel>
                                <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
                                    Bring it in, or message us first.
                                </h2>
                                <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
                                    For repairs, include the unit and the issue.
                                    For CCTV, tell us about the space and what
                                    you want to monitor. For WiFi vendo or
                                    internet setup, tell us the location and
                                    what you need covered.
                                </p>
                                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                                    <Button
                                        asChild
                                        size="lg"
                                        className="h-12 w-full rounded-lg bg-[#0B1220] px-6 text-white shadow-lg shadow-[#0B1220]/15 transition-all duration-200 hover:bg-[#1E293B] hover:shadow-xl hover:shadow-[#0B1220]/15 focus-visible:ring-[#0B1220] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F7F5] sm:w-60"
                                    >
                                        <a
                                            href={facebookUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            <MessageCircle
                                                className="h-4 w-4"
                                                aria-hidden="true"
                                            />
                                            Message on Facebook
                                        </a>
                                    </Button>
                                    <Button
                                        asChild
                                        size="lg"
                                        variant="outline"
                                        className="h-12 w-full rounded-lg border-black/10 bg-white/80 px-6 text-[#0B1220] shadow-sm backdrop-blur transition-all duration-200 hover:border-black/20 hover:bg-white hover:shadow-md focus-visible:ring-[#0B1220] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F7F5] sm:w-60"
                                    >
                                        <a href={phoneHref}>
                                            <Phone
                                                className="h-4 w-4"
                                                aria-hidden="true"
                                            />
                                            {phoneDisplay}
                                        </a>
                                    </Button>
                                </div>
                            </div>

                            <dl className="divide-y divide-black/5 rounded-2xl border border-black/5 bg-white p-2 shadow-[0_24px_60px_-40px_rgba(11,18,32,0.35)]">
                                <div className="flex gap-4 rounded-lg px-4 py-5 transition-colors duration-200 hover:bg-[#F7F9FF] motion-reduce:transition-none">
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EDF3FF] text-[#0B4EA2]">
                                        <MapPin
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div className="min-w-0">
                                        <dt className="text-[10px] font-semibold tracking-[0.16em] text-slate-600 uppercase">
                                            Location
                                        </dt>
                                        <dd className="mt-1 text-sm leading-relaxed font-medium">
                                            Tangub City, Misamis Occidental 7214
                                        </dd>
                                    </div>
                                </div>
                                <div className="flex gap-4 rounded-lg px-4 py-5 transition-colors duration-200 hover:bg-[#F7F9FF] motion-reduce:transition-none">
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EDF3FF] text-[#0B4EA2]">
                                        <MessageCircle
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div className="min-w-0">
                                        <dt className="text-[10px] font-semibold tracking-[0.16em] text-slate-600 uppercase">
                                            Facebook
                                        </dt>
                                        <dd className="mt-1 text-sm leading-relaxed font-medium break-all">
                                            <a
                                                href={facebookUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                                className={cn(
                                                    'underline-offset-4 hover:underline',
                                                    focusRing,
                                                )}
                                            >
                                                facebook.com/tangubcomputerTech
                                            </a>
                                        </dd>
                                    </div>
                                </div>
                                <div className="flex gap-4 rounded-lg px-4 py-5 transition-colors duration-200 hover:bg-[#F7F9FF] motion-reduce:transition-none">
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EDF3FF] text-[#0B4EA2]">
                                        <ShieldCheck
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div className="min-w-0">
                                        <dt className="text-[10px] font-semibold tracking-[0.16em] text-slate-600 uppercase">
                                            Availability
                                        </dt>
                                        <dd className="mt-1 text-sm leading-relaxed font-medium">
                                            Message us for current store hours
                                            and service schedules.
                                        </dd>
                                    </div>
                                </div>
                            </dl>
                        </div>
                    </section>
                </main>

                <footer className="border-t border-black/10 bg-[#F4F4F2]">
                    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between">
                        <div className="flex items-center gap-3">
                            <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-lg border border-black/10 bg-white p-1 shadow-sm">
                                <img
                                    src="/images/vinz-itech-logo.png"
                                    alt=""
                                    className="h-full w-full object-contain"
                                    aria-hidden="true"
                                />
                            </span>
                            <p className="text-xs text-slate-600">
                                Vinz-ITech Computer, CCTV &amp; Internet · Tangub City
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-600">
                            <a
                                href="#shop"
                                className={cn(
                                    'rounded-lg px-2 py-1 transition-colors duration-200 hover:bg-white/80 hover:text-[#0B1220] motion-reduce:transition-none',
                                    focusRing,
                                )}
                            >
                                Shop
                            </a>
                            <a
                                href="#services"
                                className={cn(
                                    'rounded-lg px-2 py-1 transition-colors duration-200 hover:bg-white/80 hover:text-[#0B1220] motion-reduce:transition-none',
                                    focusRing,
                                )}
                            >
                                Services
                            </a>
                            <a
                                href="#wifi"
                                className={cn(
                                    'rounded-lg px-2 py-1 transition-colors duration-200 hover:bg-white/80 hover:text-[#0B1220] motion-reduce:transition-none',
                                    focusRing,
                                )}
                            >
                                WiFi
                            </a>
                            <a
                                href="#contact"
                                className={cn(
                                    'rounded-lg px-2 py-1 transition-colors duration-200 hover:bg-white/80 hover:text-[#0B1220] motion-reduce:transition-none',
                                    focusRing,
                                )}
                            >
                                Contact
                            </a>
                            <Link
                                href={accountHref}
                                className={cn(
                                    'rounded-lg px-2 py-1 transition-colors duration-200 hover:bg-white/80 hover:text-[#0B1220] motion-reduce:transition-none',
                                    focusRing,
                                )}
                            >
                                {accountLabel}
                            </Link>
                            <span>© {new Date().getFullYear()} Vinz-ITech</span>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}
