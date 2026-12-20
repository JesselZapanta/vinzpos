@php
    $facebookUrl = config('site.facebook');
    $phoneDisplay = config('site.phone_display');
    $phoneHref = 'tel:'.config('site.phone_e164');
    $accountHref = auth()->check()
        ? route('dashboard', absolute: false)
        : route('login', absolute: false);
    $accountLabel = auth()->check() ? 'Dashboard' : 'Staff login';

    $navLinks = [
        ['href' => '#shop', 'label' => 'Shop'],
        ['href' => '#services', 'label' => 'Services'],
        ['href' => '#cctv', 'label' => 'CCTV'],
        ['href' => '#wifi', 'label' => 'WiFi'],
        ['href' => '#contact', 'label' => 'Contact'],
    ];

    $services = [
        [
            'icon' => 'laptop',
            'title' => 'Computer & laptop sales',
            'description' => 'Desktops, laptops, and everyday units for home, school, office, and business use.',
        ],
        [
            'icon' => 'wrench',
            'title' => 'Repair & upgrades',
            'description' => 'Diagnostics, cleaning, RAM and SSD upgrades, parts replacement, and tune-ups.',
        ],
        [
            'icon' => 'cctv',
            'title' => 'CCTV installation',
            'description' => 'Camera and recorder setup for homes, shops, offices, and small businesses.',
        ],
        [
            'icon' => 'shield-check',
            'title' => 'CCTV maintenance',
            'description' => 'Checking, cleaning, troubleshooting, and keeping existing systems reliable.',
        ],
        [
            'icon' => 'router',
            'title' => 'Internet connection setup',
            'description' => 'Internet connection installation and router setup for homes and businesses, including connection testing and Wi-Fi coverage.',
        ],
        [
            'icon' => 'wifi',
            'title' => 'WiFi vendo installation',
            'description' => 'Installation and setup of coin-operated WiFi vendo units for sari-sari stores, shops, and small businesses.',
        ],
        [
            'icon' => 'network',
            'title' => 'Network & cabling',
            'description' => 'Cabling, network troubleshooting, and practical improvements for homes, shops, and offices.',
        ],
        [
            'icon' => 'printer',
            'title' => 'Printers & accessories',
            'description' => 'Printers, ink, cables, storage, peripherals, and the small parts you need.',
        ],
    ];

    $categoryIcon = static function (string $name): string {
        $value = strtolower($name);

        if (str_contains($value, 'laptop')) {
            return 'laptop';
        }

        if (str_contains($value, 'monitor')) {
            return 'monitor';
        }

        if (str_contains($value, 'printer')) {
            return 'printer';
        }

        if (str_contains($value, 'network')) {
            return 'network';
        }

        if (str_contains($value, 'cctv') || str_contains($value, 'camera')) {
            return 'cctv';
        }

        if (
            str_contains($value, 'storage') ||
            str_contains($value, 'memory') ||
            str_contains($value, 'ram') ||
            str_contains($value, 'ssd')
        ) {
            return 'hard-drive';
        }

        if (str_contains($value, 'software')) {
            return 'disc';
        }

        if (str_contains($value, 'desktop')) {
            return 'monitor';
        }

        if (str_contains($value, 'audio') || str_contains($value, 'headset')) {
            return 'headphones';
        }

        return 'package';
    };

    $focusRing =
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1220] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F4F4F2]';
    $focusRingOnWhite =
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1220] focus-visible:ring-offset-2 focus-visible:ring-offset-white';
@endphp
<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        <title>{{ $seo['title'] }}</title>
        <meta name="description" content="{{ $seo['description'] }}">
        <meta name="robots" content="{{ $seo['robots'] }}">
        <link rel="canonical" href="{{ $seo['canonical'] }}">

        <meta property="og:type" content="{{ $seo['og']['type'] }}">
        <meta property="og:site_name" content="{{ $seo['og']['site_name'] }}">
        <meta property="og:locale" content="{{ $seo['og']['locale'] }}">
        <meta property="og:title" content="{{ $seo['og']['title'] }}">
        <meta property="og:description" content="{{ $seo['og']['description'] }}">
        <meta property="og:url" content="{{ $seo['og']['url'] }}">
        <meta property="og:image" content="{{ $seo['og']['image'] }}">
        <meta property="og:image:type" content="{{ $seo['og']['image_type'] }}">
        <meta property="og:image:width" content="{{ $seo['og']['image_width'] }}">
        <meta property="og:image:height" content="{{ $seo['og']['image_height'] }}">
        <meta property="og:image:alt" content="{{ $seo['og']['image_alt'] }}">

        <meta name="twitter:card" content="{{ $seo['twitter']['card'] }}">
        <meta name="twitter:title" content="{{ $seo['twitter']['title'] }}">
        <meta name="twitter:description" content="{{ $seo['twitter']['description'] }}">
        <meta name="twitter:image" content="{{ $seo['twitter']['image'] }}">
        <meta name="twitter:image:alt" content="{{ $seo['twitter']['image_alt'] }}">

        <link rel="icon" href="/favicon.ico" sizes="any">
        <link rel="icon" href="/favicon.svg" type="image/svg+xml">
        <link rel="icon" href="/favicon-32x32.png" type="image/png" sizes="32x32">
        <link rel="icon" href="/favicon-16x16.png" type="image/png" sizes="16x16">
        <link rel="icon" href="/favicon-48x48.png" type="image/png" sizes="48x48">
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180">

        @fonts
        @vite(['resources/css/app.css'])

        <script type="application/ld+json">{!! \App\Support\Seo::jsonLdString($seo['json_ld']) !!}</script>
    </head>
    <body class="font-sans antialiased">
        <div
            class="min-h-screen bg-[#F4F4F2] font-sans text-[#0B1220] antialiased selection:bg-[#FFD400]/60"
            style="background-image: linear-gradient(to right, rgba(11, 18, 32, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(11, 18, 32, 0.045) 1px, transparent 1px); background-size: 80px 80px;"
        >
            <a
                href="#main"
                class="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:inline-flex focus:min-h-12 focus:items-center focus:rounded-lg focus:bg-[#0B1220] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
            >
                Skip to content
            </a>

            <div class="h-1.5 bg-[#FFD400]" aria-hidden="true"></div>

            <header class="sticky top-0 z-50 border-b border-black/10 bg-[#F4F4F2]/85 backdrop-blur-xl">
                <div class="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-2 px-4 sm:h-20 sm:gap-4 sm:px-6">
                    <a
                        href="#top"
                        class="flex min-h-12 min-w-0 items-center gap-3 {{ $focusRing }}"
                        aria-label="Vinz-ITech home"
                    >
                        <span class="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-black/10 bg-white p-1 shadow-sm sm:h-10 sm:w-10">
                            <img
                                src="/images/vinz-itech-logo-128.webp"
                                alt="Vinz-ITech Computer & CCTV logo"
                                width="128"
                                height="128"
                                class="h-full w-full object-contain"
                                decoding="async"
                            >
                        </span>
                        <span class="min-w-0">
                            <span class="block truncate text-sm font-semibold tracking-tight">
                                Vinz-ITech
                            </span>
                            <span class="block text-[10px] font-medium tracking-[0.18em] text-slate-600 uppercase">
                                Computer &amp; CCTV
                            </span>
                        </span>
                    </a>

                    <nav
                        aria-label="Main navigation"
                        class="hidden items-center gap-0.5 rounded-xl border border-black/5 bg-white/70 p-1 text-sm text-slate-600 shadow-sm backdrop-blur md:flex"
                    >
                        @foreach ($navLinks as $link)
                            <a
                                href="{{ $link['href'] }}"
                                class="inline-flex min-h-12 items-center rounded-lg px-3 py-2 transition-colors duration-200 hover:bg-[#F0F3F8] hover:text-[#0B1220] motion-reduce:transition-none {{ $focusRing }}"
                            >
                                {{ $link['label'] }}
                            </a>
                        @endforeach
                    </nav>

                    <div class="flex shrink-0 items-center gap-2 sm:gap-3">
                        <a
                            href="{{ $accountHref }}"
                            class="hidden h-12 items-center justify-center rounded-lg border border-black/5 bg-white/70 px-5 text-sm font-medium text-slate-600 shadow-sm backdrop-blur transition-colors duration-200 hover:bg-white hover:text-[#0B1220] motion-reduce:transition-none lg:inline-flex lg:w-36 {{ $focusRing }}"
                        >
                            {{ $accountLabel }}
                        </a>
                        <a
                            href="{{ $facebookUrl }}"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Message us on Facebook"
                            class="inline-flex h-12 min-w-12 items-center justify-center gap-2 rounded-lg border border-[#0B1220]/10 bg-[#FFD400] px-3 text-sm font-semibold text-[#0B1220] shadow-lg shadow-[#FFD400]/30 transition-all duration-200 hover:bg-[#FFE04D] hover:shadow-xl hover:shadow-[#FFD400]/30 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1220] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F7F5] sm:px-5"
                        >
                            <x-landing-icon name="message-circle" class="h-4 w-4" />
                            <span class="hidden sm:inline">Message us</span>
                        </a>

                        <details class="relative md:hidden">
                            <summary
                                class="flex h-12 w-12 cursor-pointer list-none items-center justify-center rounded-lg border border-black/5 bg-white/70 text-[#0B1220] shadow-sm backdrop-blur [&::-webkit-details-marker]:hidden {{ $focusRing }}"
                                aria-label="Open section menu"
                            >
                                <x-landing-icon name="menu" class="h-5 w-5" />
                            </summary>
                            <nav
                                aria-label="Mobile navigation"
                                class="absolute top-14 right-0 z-50 w-56 rounded-xl border border-black/10 bg-white p-2 shadow-xl"
                            >
                                @foreach ($navLinks as $link)
                                    <a
                                        href="{{ $link['href'] }}"
                                        class="flex min-h-12 items-center rounded-lg px-4 text-base font-medium text-slate-700 transition-colors duration-200 hover:bg-[#F0F3F8] hover:text-[#0B1220] motion-reduce:transition-none {{ $focusRingOnWhite }}"
                                    >
                                        {{ $link['label'] }}
                                    </a>
                                @endforeach
                                <a
                                    href="{{ $accountHref }}"
                                    class="mt-1 flex min-h-12 items-center rounded-lg border-t border-black/5 px-4 text-base font-medium text-[#0B4EA2] transition-colors duration-200 hover:bg-[#F0F3F8] hover:text-[#0B1220] motion-reduce:transition-none {{ $focusRingOnWhite }}"
                                >
                                    {{ $accountLabel }}
                                </a>
                            </nav>
                        </details>
                    </div>
                </div>
            </header>

            <main id="main">
                <section id="top" class="scroll-mt-24 border-b border-black/10">
                    <div class="mx-auto grid w-full max-w-6xl grid-cols-1 gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center lg:gap-16">
                        <div>
                            <p class="inline-flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border border-black/5 bg-white/70 px-4 py-2 text-[11px] font-semibold tracking-[0.18em] text-slate-600 uppercase shadow-sm backdrop-blur">
                                <span class="h-1.5 w-1.5 rounded-full bg-[#FFD400]" aria-hidden="true"></span>
                                Tangub City
                                <span class="text-black/20" aria-hidden="true">/</span>
                                Since 2018
                            </p>

                            <h1 class="mt-6 text-[2.25rem] leading-[1.02] font-semibold tracking-[-0.045em] text-balance sm:text-5xl lg:text-[3.5rem]">
                                Computer &amp; CCTV that works.
                                <span class="mt-1 block">People who show up in Tangub City.</span>
                            </h1>

                            <p class="mt-6 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                                Vinz-ITech is your local computer and CCTV shop — sales, repairs, installations, WiFi vendo, internet setup, and the support that comes after.
                            </p>

                            <div class="mt-8 flex flex-col gap-3 sm:flex-row">
                                <a
                                    href="{{ $facebookUrl }}"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    class="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-[#0B1220]/10 bg-[#FFD400] px-6 text-sm font-medium text-[#0B1220] shadow-lg shadow-[#FFD400]/30 transition-all duration-200 hover:bg-[#FFE04D] hover:shadow-xl hover:shadow-[#FFD400]/30 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1220] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F7F5] sm:w-60"
                                >
                                    Message the shop
                                    <x-landing-icon name="arrow-right" class="h-4 w-4" />
                                </a>
                                <a
                                    href="{{ $phoneHref }}"
                                    class="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-black/10 bg-white/80 px-6 text-sm font-medium text-[#0B1220] shadow-sm backdrop-blur transition-all duration-200 hover:border-black/20 hover:bg-white hover:shadow-md motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1220] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F7F5] sm:w-60"
                                >
                                    <x-landing-icon name="phone" class="h-4 w-4" />
                                    {{ $phoneDisplay }}
                                </a>
                            </div>

                            <ul class="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-600">
                                @foreach (['Walk-in welcome', 'Stock checks by message', 'After-sales support'] as $item)
                                    <li class="flex items-center gap-2">
                                        <span class="flex h-5 w-5 items-center justify-center rounded-full bg-[#EDF3FF]">
                                            <x-landing-icon name="check" class="h-3 w-3 text-[#0B4EA2]" />
                                        </span>
                                        {{ $item }}
                                    </li>
                                @endforeach
                            </ul>
                        </div>

                        <div class="mx-auto w-full max-w-md lg:mx-0 lg:max-w-none">
                            <div class="overflow-hidden rounded-2xl border border-black/10 bg-white shadow-[0_30px_70px_-40px_rgba(11,18,32,0.45)]">
                                <div class="h-1.5 bg-[#FFD400]" aria-hidden="true"></div>
                                <div class="p-2.5 sm:p-3">
                                    <div class="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-lg bg-[#F7F7F5] p-8 sm:p-12">
                                        <img
                                            src="/images/vinz-itech-logo-384.webp"
                                            srcset="/images/vinz-itech-logo-384.webp 384w, /images/vinz-itech-logo-768.webp 768w"
                                            sizes="(max-width: 640px) 60vw, 320px"
                                            width="384"
                                            height="384"
                                            alt="Vinz-ITech Computer & CCTV logo"
                                            fetchpriority="high"
                                            decoding="async"
                                            class="h-full w-full object-contain"
                                        >
                                    </div>
                                </div>
                                <dl class="grid grid-cols-1 divide-y divide-black/5 border-t border-black/5 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                                    @foreach ([['Local shop', 'Tangub City'], ['Since', '2018'], ['Focus', 'Computer, CCTV & Internet']] as [$label, $value])
                                        <div class="px-4 py-3.5">
                                            <dt class="text-[10px] font-medium tracking-[0.14em] text-slate-600 uppercase">
                                                {{ $label }}
                                            </dt>
                                            <dd class="mt-1 text-sm font-semibold">
                                                {{ $value }}
                                            </dd>
                                        </div>
                                    @endforeach
                                </dl>
                                <div class="flex items-center gap-2 border-t border-black/5 bg-[#F7F7F5] px-4 py-3 text-[11px] font-medium text-[#0B4EA2]">
                                    <span class="h-1.5 w-1.5 shrink-0 rounded-full bg-[#FFD400]" aria-hidden="true"></span>
                                    Walk-ins welcome at the counter
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <section id="shop" class="scroll-mt-24 border-b border-black/10 bg-[#FAFAF8]">
                    <div class="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
                        <div class="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                            <div>
                                <x-landing-section-label>On the shelf</x-landing-section-label>
                                <h2 class="mt-3 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
                                    Shop picks.
                                </h2>
                                <p class="mt-3 max-w-md text-base leading-relaxed text-slate-600">
                                    A look at what is moving through the store. Message us for current stock and pricing.
                                </p>
                            </div>
                            <a
                                href="{{ $facebookUrl }}"
                                target="_blank"
                                rel="noopener noreferrer"
                                class="inline-flex min-h-12 w-fit items-center gap-2 rounded-lg border border-black/10 bg-white px-5 text-sm font-medium shadow-sm transition-all duration-200 hover:border-[#0B4EA2]/30 hover:shadow-md motion-reduce:transition-none {{ $focusRingOnWhite }}"
                            >
                                Ask for availability
                                <x-landing-icon name="arrow-up-right" class="h-4 w-4" />
                            </a>
                        </div>

                        @if ($featuredProducts->isNotEmpty())
                            <div class="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
                                @foreach ($featuredProducts as $product)
                                    <article class="group flex flex-col overflow-hidden rounded-xl border border-black/5 bg-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#0B4EA2]/20 hover:shadow-[0_22px_45px_-25px_rgba(11,18,32,0.35)] motion-reduce:transform-none motion-reduce:transition-none">
                                        <div class="flex aspect-square items-center justify-center bg-[#F5F5F2]">
                                            @if ($product->photo_url)
                                                <img
                                                    src="{{ $product->photo_url }}"
                                                    alt="{{ $product->name }}"
                                                    width="400"
                                                    height="400"
                                                    loading="lazy"
                                                    decoding="async"
                                                    class="h-full w-full object-contain p-5 transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transform-none motion-reduce:transition-none"
                                                >
                                            @else
                                                <x-landing-icon
                                                    :name="$categoryIcon($product->category?->name ?? '')"
                                                    class="h-9 w-9 text-slate-500"
                                                />
                                            @endif
                                        </div>
                                        <div class="flex flex-1 flex-col border-t border-black/5 p-3 sm:p-4">
                                            <span class="inline-flex w-fit max-w-full truncate rounded-md bg-[#EDF3FF] px-2.5 py-1 text-[9px] font-semibold tracking-[0.12em] text-[#0B4EA2] uppercase">
                                                {{ $product->category?->name ?? 'Shop item' }}
                                            </span>
                                            <h3 class="mt-3 line-clamp-2 min-h-10 text-sm leading-snug font-semibold">
                                                {{ $product->name }}
                                            </h3>
                                            <div class="mt-auto flex items-end justify-between gap-2 pt-4">
                                                <span class="text-base font-semibold tabular-nums">
                                                    ₱{{ number_format((float) $product->selling_price, 2) }}
                                                </span>
                                                <a
                                                    href="{{ $facebookUrl }}"
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    aria-label="Message about {{ $product->name }}"
                                                    class="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-black/5 bg-[#F7F7F5] shadow-sm transition-colors duration-200 hover:border-[#0B1220] hover:bg-[#0B1220] hover:text-white motion-reduce:transition-none {{ $focusRingOnWhite }}"
                                                >
                                                    <x-landing-icon name="arrow-up-right" class="h-4 w-4" />
                                                </a>
                                            </div>
                                        </div>
                                    </article>
                                @endforeach
                            </div>
                        @else
                            <p class="mt-10 rounded-xl border border-dashed border-black/15 bg-white/70 px-6 py-10 text-center text-base text-slate-600 backdrop-blur">
                                Message us for current stock.
                            </p>
                        @endif

                        @if ($categories->isNotEmpty())
                            <div class="mt-10 border-t border-black/10 pt-6">
                                <p class="text-[10px] font-semibold tracking-[0.18em] text-slate-600 uppercase">
                                    Also on hand
                                </p>
                                <ul class="mt-3 flex flex-wrap gap-2 text-xs font-medium text-slate-600">
                                    @foreach ($categories as $category)
                                        <li class="flex items-center gap-1.5 rounded-lg border border-black/5 bg-white/80 px-3 py-1.5 shadow-sm backdrop-blur">
                                            <x-landing-icon :name="$categoryIcon($category->name)" class="h-3.5 w-3.5 text-[#0B4EA2]" />
                                            {{ $category->name }}
                                        </li>
                                    @endforeach
                                </ul>
                            </div>
                        @endif
                    </div>
                </section>

                <section id="services" class="scroll-mt-24 border-b border-black/10">
                    <div class="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
                        <div class="max-w-2xl">
                            <x-landing-section-label>Services</x-landing-section-label>
                            <h2 class="mt-3 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
                                One shop for the tech you depend on.
                            </h2>
                            <p class="mt-3 text-base leading-relaxed text-slate-600">
                                From a single upgrade to a full CCTV, WiFi vendo, or internet setup, we keep the process clear and the work practical.
                            </p>
                        </div>

                        <div class="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            @foreach ($services as $service)
                                <article class="group rounded-xl border border-black/5 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#0B4EA2]/15 hover:shadow-[0_22px_45px_-28px_rgba(11,18,32,0.3)] motion-reduce:transform-none motion-reduce:transition-none sm:p-6">
                                    <div class="flex items-start justify-between gap-4">
                                        <span class="flex h-11 w-11 items-center justify-center rounded-lg bg-[#FFF4C2] text-[#0B1220] ring-1 ring-[#FFD400]/40 transition-colors duration-200 group-hover:bg-[#FFD400] motion-reduce:transition-none">
                                            <x-landing-icon :name="$service['icon']" class="h-5 w-5" />
                                        </span>
                                        <span class="text-[10px] font-medium tracking-[0.18em] text-[#0B4EA2] tabular-nums">
                                            {{ str_pad((string) $loop->iteration, 2, '0', STR_PAD_LEFT) }}
                                        </span>
                                    </div>
                                    <h3 class="mt-5 text-base font-semibold tracking-tight">
                                        {{ $service['title'] }}
                                    </h3>
                                    <p class="mt-2 text-base leading-relaxed text-slate-600">
                                        {{ $service['description'] }}
                                    </p>
                                </article>
                            @endforeach
                        </div>
                    </div>
                </section>

                <section id="cctv" class="scroll-mt-24 border-b border-black/10">
                    <div class="mx-auto grid w-full max-w-6xl grid-cols-1 gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1fr_0.9fr] lg:gap-20">
                        <div>
                            <x-landing-section-label>CCTV</x-landing-section-label>
                            <h2 class="mt-3 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
                                A setup, not just cameras.
                            </h2>
                            <p class="mt-3 max-w-xl text-base leading-relaxed text-slate-600">
                                We check the space, the angles, and how you want to monitor it, then install cleanly and test before we leave.
                            </p>
                            <div class="mt-8 flex flex-col gap-3 sm:flex-row">
                                <a
                                    href="{{ $facebookUrl }}"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    class="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-[#0B1220]/10 bg-[#FFD400] px-6 text-sm font-medium text-[#0B1220] shadow-lg shadow-[#FFD400]/30 transition-all duration-200 hover:bg-[#FFE04D] hover:shadow-xl hover:shadow-[#FFD400]/30 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1220] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F7F5] sm:w-60"
                                >
                                    Ask for a CCTV quote
                                    <x-landing-icon name="arrow-right" class="h-4 w-4" />
                                </a>
                            </div>
                        </div>

                        <dl class="divide-y divide-black/5 rounded-2xl border border-black/5 bg-white p-2 shadow-[0_24px_60px_-40px_rgba(11,18,32,0.35)]">
                            @foreach ([
                                ['icon' => 'map-pin', 'label' => 'Site check', 'text' => 'We check the space, angles, and coverage before the quote.'],
                                ['icon' => 'cctv', 'label' => 'Camera & recorder', 'text' => 'Camera and recorder setup for homes, shops, offices, and small businesses.'],
                                ['icon' => 'wrench', 'label' => 'Mounting & cabling', 'text' => 'Clean mounting and cable runs for a tidy installation.'],
                                ['icon' => 'shield-check', 'label' => 'Testing', 'text' => 'Viewing and playback tested before we leave.'],
                            ] as $item)
                                <div class="flex gap-4 rounded-lg px-4 py-5 transition-colors duration-200 hover:bg-[#F7F9FF] motion-reduce:transition-none">
                                    <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EDF3FF] text-[#0B4EA2]">
                                        <x-landing-icon :name="$item['icon']" class="h-4 w-4" />
                                    </span>
                                    <div class="min-w-0">
                                        <dt class="text-[10px] font-semibold tracking-[0.16em] text-slate-600 uppercase">
                                            {{ $item['label'] }}
                                        </dt>
                                        <dd class="mt-1 text-base leading-relaxed font-medium">
                                            {{ $item['text'] }}
                                        </dd>
                                    </div>
                                </div>
                            @endforeach
                        </dl>
                    </div>
                </section>

                <section id="wifi" class="scroll-mt-24 border-b border-black/10">
                    <div class="mx-auto grid w-full max-w-6xl grid-cols-1 gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1fr_0.9fr] lg:gap-20">
                        <div>
                            <x-landing-section-label>WiFi &amp; Internet</x-landing-section-label>
                            <h2 class="mt-3 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
                                WiFi vendo and internet, set up properly.
                            </h2>
                            <p class="mt-3 max-w-xl text-base leading-relaxed text-slate-600">
                                We install coin-operated WiFi vendo units and set up internet connections for sari-sari stores, shops, homes, and small businesses — from router configuration to final testing.
                            </p>
                            <div class="mt-8 flex flex-col gap-3 sm:flex-row">
                                <a
                                    href="{{ $facebookUrl }}"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    class="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-[#0B1220]/10 bg-[#FFD400] px-6 text-sm font-medium whitespace-nowrap text-[#0B1220] shadow-lg shadow-[#FFD400]/30 transition-all duration-200 hover:bg-[#FFE04D] hover:shadow-xl hover:shadow-[#FFD400]/30 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1220] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F7F5] sm:w-auto"
                                >
                                    Ask about WiFi &amp; internet
                                    <x-landing-icon name="arrow-right" class="h-4 w-4" />
                                </a>
                            </div>
                        </div>

                        <dl class="divide-y divide-black/5 rounded-2xl border border-black/5 bg-white p-2 shadow-[0_24px_60px_-40px_rgba(11,18,32,0.35)]">
                            @foreach ([
                                ['icon' => 'wifi', 'label' => 'WiFi vendo', 'text' => 'Coin-operated unit setup for sari-sari stores, shops, and small businesses.'],
                                ['icon' => 'router', 'label' => 'Internet connection', 'text' => 'Router setup and Wi-Fi coverage for homes, shops, and small offices.'],
                                ['icon' => 'shield-check', 'label' => 'Included', 'text' => 'Installation, configuration, and final connection testing before handover.'],
                            ] as $item)
                                <div class="flex gap-4 rounded-lg px-4 py-5 transition-colors duration-200 hover:bg-[#F7F9FF] motion-reduce:transition-none">
                                    <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EDF3FF] text-[#0B4EA2]">
                                        <x-landing-icon :name="$item['icon']" class="h-4 w-4" />
                                    </span>
                                    <div class="min-w-0">
                                        <dt class="text-[10px] font-semibold tracking-[0.16em] text-slate-600 uppercase">
                                            {{ $item['label'] }}
                                        </dt>
                                        <dd class="mt-1 text-base leading-relaxed font-medium">
                                            {{ $item['text'] }}
                                        </dd>
                                    </div>
                                </div>
                            @endforeach
                        </dl>
                    </div>
                </section>

                <section id="contact" class="scroll-mt-24 border-t border-black/10 bg-[#FAFAF8]">
                    <div class="mx-auto grid w-full max-w-6xl grid-cols-1 gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1fr_0.9fr] lg:gap-20">
                        <div>
                            <x-landing-section-label>Contact</x-landing-section-label>
                            <h2 class="mt-3 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
                                Bring it in, or message us first.
                            </h2>
                            <p class="mt-3 max-w-xl text-base leading-relaxed text-slate-600">
                                For repairs, include the unit and the issue. For CCTV, tell us about the space and what you want to monitor. For WiFi vendo or internet setup, tell us the location and what you need covered.
                            </p>
                            <div class="mt-8 flex flex-col gap-3 sm:flex-row">
                                <a
                                    href="{{ $facebookUrl }}"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    class="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#0B1220] px-6 text-sm font-medium text-white shadow-lg shadow-[#0B1220]/15 transition-all duration-200 hover:bg-[#1E293B] hover:shadow-xl hover:shadow-[#0B1220]/15 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1220] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F7F5] sm:w-60"
                                >
                                    <x-landing-icon name="message-circle" class="h-4 w-4" />
                                    Message on Facebook
                                </a>
                                <a
                                    href="{{ $phoneHref }}"
                                    class="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-black/10 bg-white/80 px-6 text-sm font-medium text-[#0B1220] shadow-sm backdrop-blur transition-all duration-200 hover:border-black/20 hover:bg-white hover:shadow-md motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1220] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F7F5] sm:w-60"
                                >
                                    <x-landing-icon name="phone" class="h-4 w-4" />
                                    {{ $phoneDisplay }}
                                </a>
                            </div>
                        </div>

                        <dl class="divide-y divide-black/5 rounded-2xl border border-black/5 bg-white p-2 shadow-[0_24px_60px_-40px_rgba(11,18,32,0.35)]">
                            <div class="flex gap-4 rounded-lg px-4 py-5 transition-colors duration-200 hover:bg-[#F7F9FF] motion-reduce:transition-none">
                                <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EDF3FF] text-[#0B4EA2]">
                                    <x-landing-icon name="map-pin" class="h-4 w-4" />
                                </span>
                                <div class="min-w-0">
                                    <dt class="text-[10px] font-semibold tracking-[0.16em] text-slate-600 uppercase">
                                        Location
                                    </dt>
                                    <dd class="mt-1 text-base leading-relaxed font-medium">
                                        Tangub City, Misamis Occidental 7214
                                    </dd>
                                </div>
                            </div>
                            <div class="flex gap-4 rounded-lg px-4 py-5 transition-colors duration-200 hover:bg-[#F7F9FF] motion-reduce:transition-none">
                                <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EDF3FF] text-[#0B4EA2]">
                                    <x-landing-icon name="message-circle" class="h-4 w-4" />
                                </span>
                                <div class="min-w-0">
                                    <dt class="text-[10px] font-semibold tracking-[0.16em] text-slate-600 uppercase">
                                        Facebook
                                    </dt>
                                    <dd class="mt-1 text-base leading-relaxed font-medium break-all">
                                        <a
                                            href="{{ $facebookUrl }}"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            class="inline-flex min-h-12 items-center underline-offset-4 hover:underline {{ $focusRing }}"
                                        >
                                            facebook.com/tangubcomputerTech
                                        </a>
                                    </dd>
                                </div>
                            </div>
                            <div class="flex gap-4 rounded-lg px-4 py-5 transition-colors duration-200 hover:bg-[#F7F9FF] motion-reduce:transition-none">
                                <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EDF3FF] text-[#0B4EA2]">
                                    <x-landing-icon name="shield-check" class="h-4 w-4" />
                                </span>
                                <div class="min-w-0">
                                    <dt class="text-[10px] font-semibold tracking-[0.16em] text-slate-600 uppercase">
                                        Availability
                                    </dt>
                                    <dd class="mt-1 text-base leading-relaxed font-medium">
                                        Message us for current store hours and service schedules.
                                    </dd>
                                </div>
                            </div>
                        </dl>
                    </div>
                </section>
            </main>

            <footer class="border-t border-black/10 bg-[#F4F4F2]">
                <div class="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between">
                    <div class="flex items-center gap-3">
                        <span class="flex h-10 w-10 items-center justify-center overflow-hidden rounded-lg border border-black/10 bg-white p-1 shadow-sm">
                            <img
                                src="/images/vinz-itech-logo-128.webp"
                                alt=""
                                width="128"
                                height="128"
                                aria-hidden="true"
                                class="h-full w-full object-contain"
                                decoding="async"
                            >
                        </span>
                        <p class="text-base text-slate-600">
                            Vinz-ITech Computer, CCTV &amp; Internet · Tangub City
                        </p>
                    </div>
                    <div class="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-600">
                        <a
                            href="#shop"
                            class="inline-flex min-h-12 items-center rounded-lg px-3 transition-colors duration-200 hover:bg-white/80 hover:text-[#0B1220] motion-reduce:transition-none {{ $focusRing }}"
                        >
                            Shop
                        </a>
                        <a
                            href="#services"
                            class="inline-flex min-h-12 items-center rounded-lg px-3 transition-colors duration-200 hover:bg-white/80 hover:text-[#0B1220] motion-reduce:transition-none {{ $focusRing }}"
                        >
                            Services
                        </a>
                        <a
                            href="#wifi"
                            class="inline-flex min-h-12 items-center rounded-lg px-3 transition-colors duration-200 hover:bg-white/80 hover:text-[#0B1220] motion-reduce:transition-none {{ $focusRing }}"
                        >
                            WiFi
                        </a>
                        <a
                            href="#contact"
                            class="inline-flex min-h-12 items-center rounded-lg px-3 transition-colors duration-200 hover:bg-white/80 hover:text-[#0B1220] motion-reduce:transition-none {{ $focusRing }}"
                        >
                            Contact
                        </a>
                        <a
                            href="{{ $accountHref }}"
                            class="inline-flex min-h-12 items-center rounded-lg px-3 transition-colors duration-200 hover:bg-white/80 hover:text-[#0B1220] motion-reduce:transition-none {{ $focusRing }}"
                        >
                            {{ $accountLabel }}
                        </a>
                        <span class="px-2">© {{ now()->year }} Vinz-ITech</span>
                    </div>
                </div>
            </footer>
        </div>
    </body>
</html>
