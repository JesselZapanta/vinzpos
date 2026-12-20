<?php

namespace App\Support;

use Illuminate\Http\Request;
use Illuminate\Support\Str;

class Seo
{
    public const ROBOTS_NOINDEX = 'noindex, nofollow';

    /**
     * Resolve the canonical site origin without a trailing slash.
     */
    public static function baseUrl(): string
    {
        $configured = rtrim((string) config('app.url', ''), '/');

        if ($configured !== '' && filter_var($configured, FILTER_VALIDATE_URL) !== false) {
            return $configured;
        }

        return rtrim(url('/'), '/');
    }

    public static function homeUrl(): string
    {
        return self::baseUrl().'/';
    }

    /**
     * Server-rendered metadata for the public landing page.
     *
     * @return array<string, mixed>
     */
    public static function landing(): array
    {
        $url = self::homeUrl();
        $image = self::baseUrl().config('site.og_image');
        $title = (string) config('site.title');
        $description = (string) config('site.description');
        $ogDescription = (string) config('site.og_description');

        return [
            'title' => $title,
            'description' => $description,
            'canonical' => $url,
            'robots' => 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
            'og' => [
                'type' => 'website',
                'site_name' => (string) config('site.name'),
                'locale' => 'en_PH',
                'title' => $title,
                'description' => $ogDescription,
                'url' => $url,
                'image' => $image,
                'image_type' => 'image/jpeg',
                'image_width' => (int) config('site.og_image_width'),
                'image_height' => (int) config('site.og_image_height'),
                'image_alt' => (string) config('site.og_image_alt'),
            ],
            'twitter' => [
                'card' => 'summary_large_image',
                'title' => $title,
                'description' => $ogDescription,
                'image' => $image,
                'image_alt' => (string) config('site.og_image_alt'),
            ],
            'json_ld' => self::jsonLd($url, $image),
        ];
    }

    /**
     * Server-rendered head defaults for Inertia pages, which are all private.
     *
     * @param  array<string, mixed>  $page
     * @return array{title: string, robots: string}
     */
    public static function inertiaHead(array $page): array
    {
        $component = (string) ($page['component'] ?? '');
        $title = self::titleForComponent($component);
        $appName = (string) config('app.name', 'Vinzpos');

        return [
            'title' => $title !== '' ? "{$title} - {$appName}" : $appName,
            'robots' => self::ROBOTS_NOINDEX,
        ];
    }

    /**
     * Only the public landing route is indexable.
     */
    public static function shouldNoIndex(Request $request): bool
    {
        return trim($request->path(), '/') !== '';
    }

    /**
     * @return array<string, mixed>
     */
    public static function jsonLd(string $url, string $image): array
    {
        $businessId = $url.'#business';
        $logo = self::baseUrl().(string) config('site.logo_image');

        return [
            '@context' => 'https://schema.org',
            '@graph' => [
                [
                    '@type' => ['LocalBusiness', 'ComputerStore'],
                    '@id' => $businessId,
                    'name' => (string) config('site.name'),
                    'alternateName' => (string) config('site.alternate_name'),
                    'description' => (string) config('site.description'),
                    'url' => $url,
                    'image' => $image,
                    'logo' => [
                        '@type' => 'ImageObject',
                        'url' => $logo,
                        'width' => 384,
                        'height' => 384,
                    ],
                    'telephone' => (string) config('site.phone_schema'),
                    'foundingDate' => (string) config('site.founded'),
                    'address' => [
                        '@type' => 'PostalAddress',
                        'addressLocality' => (string) config('site.locality'),
                        'addressRegion' => (string) config('site.region'),
                        'postalCode' => (string) config('site.postal_code'),
                        'addressCountry' => (string) config('site.country'),
                    ],
                    'areaServed' => [
                        '@type' => 'City',
                        'name' => (string) config('site.locality'),
                    ],
                    'sameAs' => [
                        (string) config('site.facebook'),
                    ],
                ],
                [
                    '@type' => 'WebSite',
                    '@id' => $url.'#website',
                    'url' => $url,
                    'name' => (string) config('site.name'),
                    'inLanguage' => 'en',
                    'publisher' => ['@id' => $businessId],
                ],
            ],
        ];
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public static function jsonLdString(array $data): string
    {
        return (string) json_encode(
            $data,
            JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP,
        );
    }

    protected static function titleForComponent(string $component): string
    {
        $title = match ($component) {
            'auth/login' => 'Log in',
            'auth/forgot-password' => 'Forgot password',
            'auth/reset-password' => 'Reset password',
            'auth/confirm-password' => 'Confirm password',
            'auth/verify-email' => 'Email verification',
            'auth/two-factor-challenge' => 'Two-factor authentication',
            'settings/profile' => 'Profile settings',
            'settings/security' => 'Security settings',
            'settings/appearance' => 'Appearance settings',
            'settings/store' => 'Store settings',
            'dashboard' => 'Dashboard',
            'Admin/dashboard' => 'Admin dashboard',
            'Cashier/dashboard' => 'Cashier dashboard',
            'Technician/dashboard' => 'Technician dashboard',
            default => '',
        };

        if ($title !== '') {
            return $title;
        }

        if ($component === '') {
            return '';
        }

        $segments = explode('/', $component);
        $last = end($segments) ?: $component;

        return Str::headline($last);
    }
}
