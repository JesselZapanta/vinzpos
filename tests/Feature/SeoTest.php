<?php

use App\Models\Category;
use App\Models\Product;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;

uses(RefreshDatabase::class);

beforeEach(function () {
    config([
        'app.url' => 'https://vinzpos.is-best.net',
        'app.name' => 'Vinzpos',
        'inertia.ssr.enabled' => false,
    ]);
});

test('landing page renders complete SEO metadata and content without JavaScript', function () {
    $category = Category::create([
        'name' => 'Laptops',
        'status' => true,
    ]);

    $product = Product::create([
        'sku' => 'SEO-LAPTOP-001',
        'barcode' => '950000000001',
        'name' => 'SEO Featured Laptop',
        'category_id' => $category->id,
        'unit' => 'pc',
        'cost_price' => 20000,
        'selling_price' => 25999,
        'reorder_level' => 1,
        'status' => true,
    ]);

    $response = $this->get(route('home'));

    $response->assertOk();
    $response->assertHeaderMissing('X-Robots-Tag');

    $html = (string) $response->getContent();

    expect($html)
        ->toContain('<title>Vinz-ITech | Computer, CCTV &amp; WiFi in Tangub City</title>')
        ->toContain('<meta name="description" content="Vinz-ITech in Tangub City: computer sales, repairs, CCTV installation, WiFi vendo, internet connection setup, networking, and accessories since 2018.">')
        ->toContain('<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">')
        ->toContain('<link rel="canonical" href="https://vinzpos.is-best.net/">')
        ->toContain('<meta property="og:type" content="website">')
        ->toContain('<meta property="og:site_name" content="Vinz-ITech">')
        ->toContain('<meta property="og:locale" content="en_PH">')
        ->toContain('<meta property="og:url" content="https://vinzpos.is-best.net/">')
        ->toContain('<meta property="og:image" content="https://vinzpos.is-best.net/images/og-vinzpos.jpg">')
        ->toContain('<meta property="og:image:width" content="1200">')
        ->toContain('<meta property="og:image:height" content="630">')
        ->toContain('<meta name="twitter:card" content="summary_large_image">')
        ->toContain('<meta name="twitter:image" content="https://vinzpos.is-best.net/images/og-vinzpos.jpg">')
        ->toContain('Computer &amp; CCTV that works.')
        ->toContain('Shop picks.')
        ->toContain($product->name)
        ->toContain('/images/vinz-itech-logo-384.webp')
        ->not->toContain('noindex')
        ->not->toContain('data-page=');

    expect(substr_count($html, '<h1'))->toBe(1)
        ->and(substr_count($html, '<main'))->toBe(1)
        ->and(substr_count($html, 'application/ld+json'))->toBe(1);

    preg_match('/<script type="application\/ld\+json">(.*?)<\/script>/s', $html, $matches);

    expect($matches)->not->toBeEmpty();

    $jsonLd = json_decode($matches[1], true);

    expect($jsonLd)->toBeArray()
        ->and($jsonLd['@context'] ?? null)->toBe('https://schema.org');

    $nodes = collect($jsonLd['@graph'] ?? []);
    $types = $nodes->pluck('@type')->flatten()->all();

    expect($types)
        ->toContain('LocalBusiness')
        ->toContain('ComputerStore')
        ->toContain('WebSite');

    $business = $nodes->first(fn (array $node) => in_array('LocalBusiness', (array) ($node['@type'] ?? []), true));

    expect($business['name'] ?? null)->toBe('Vinz-ITech')
        ->and($business['telephone'] ?? null)->toBe('+63-912-918-9977')
        ->and($business['address']['addressLocality'] ?? null)->toBe('Tangub City')
        ->and($business['sameAs'][0] ?? null)->toBe('https://www.facebook.com/tangubcomputerTech');
});

test('auth pages render server-side titles and noindex metadata', function () {
    $response = $this->get(route('login'));

    $response->assertOk();
    $response->assertHeader('X-Robots-Tag', 'noindex, nofollow');
    $response->assertSee('<title>Log in - Vinzpos</title>', false);
    $response->assertSee('<meta name="robots" content="noindex, nofollow">', false);

    $html = (string) $response->getContent();

    expect(substr_count($html, '<title>'))->toBe(1)
        ->and(substr_count($html, '<meta name="robots"'))->toBe(1);
});

test('private inertia pages render server-side noindex metadata and header', function () {
    $role = Role::firstOrCreate(
        ['slug' => 'admin'],
        [
            'name' => 'Administrator',
            'description' => 'Administrator',
        ],
    );

    $user = User::create([
        'first_name' => 'SEO',
        'last_name' => 'Admin',
        'role_id' => $role->id,
        'email' => 'seo-admin@example.com',
        'password' => Hash::make('password'),
        'status' => true,
    ]);

    $response = $this->actingAs($user)->get(route('admin.dashboard'));

    $response->assertOk();
    $response->assertHeader('X-Robots-Tag', 'noindex, nofollow');
    $response->assertSee('<title>Admin dashboard - Vinzpos</title>', false);
    $response->assertSee('<meta name="robots" content="noindex, nofollow">', false);

    $html = (string) $response->getContent();

    expect(substr_count($html, '<meta name="robots"'))->toBe(1);
});

test('redirects and error pages send the noindex header', function () {
    $this->get(route('dashboard'))
        ->assertRedirect(route('login'))
        ->assertHeader('X-Robots-Tag', 'noindex, nofollow');

    $this->get('/does-not-exist')
        ->assertNotFound()
        ->assertHeader('X-Robots-Tag', 'noindex, nofollow');
});

test('robots, sitemap, llms and SEO assets are present and consistent', function () {
    $robots = (string) file_get_contents(public_path('robots.txt'));

    expect($robots)
        ->toContain('Sitemap: https://vinzpos.is-best.net/sitemap.xml')
        ->toContain('Allow: /')
        ->toContain('Disallow: /admin/')
        ->toContain('Disallow: /cashier/')
        ->toContain('Disallow: /technician/')
        ->toContain('Disallow: /settings/')
        ->toContain('Disallow: /dashboard');

    expect(preg_match('/^Disallow: \/\s*$/m', $robots))->toBe(0);

    $sitemap = simplexml_load_file(public_path('sitemap.xml'));

    expect($sitemap)->not->toBeFalse();

    $sitemap->registerXPathNamespace('s', 'http://www.sitemaps.org/schemas/sitemap/0.9');
    $locs = $sitemap->xpath('//s:url/s:loc');

    expect($locs)->toHaveCount(1)
        ->and((string) $locs[0])->toBe('https://vinzpos.is-best.net/');

    $llms = (string) file_get_contents(public_path('llms.txt'));

    expect($llms)
        ->toContain('# Vinz-ITech')
        ->toContain('https://vinzpos.is-best.net/')
        ->toContain('https://www.facebook.com/tangubcomputerTech');

    $og = getimagesize(public_path('images/og-vinzpos.jpg'));

    expect($og)->not->toBeFalse()
        ->and($og[0])->toBe(1200)
        ->and($og[1])->toBe(630)
        ->and(filesize(public_path('images/og-vinzpos.jpg')))->toBeLessThan(300 * 1024);

    foreach ([128, 384, 768] as $size) {
        $logo = getimagesize(public_path("images/vinz-itech-logo-{$size}.webp"));

        expect($logo)->not->toBeFalse()
            ->and($logo[0])->toBe($size)
            ->and($logo[1])->toBe($size);
    }

    $htaccess = (string) file_get_contents(public_path('.htaccess'));

    expect($htaccess)
        ->toContain('Strict-Transport-Security')
        ->toContain('^www\\.')
        ->toContain('X-Forwarded-Proto');
});
