<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;

uses(RefreshDatabase::class);

test('backfill migration renumbers old invoices without colliding with daily numbers', function () {
    $cashier = User::create([
        'first_name' => 'Backfill',
        'last_name' => 'Cashier',
        'role_id' => 1,
        'email' => 'backfill@example.com',
        'password' => bcrypt('password'),
        'status' => true,
    ]);

    $today = now()->format('Ymd');
    $sale = [
        'cashier_id' => $cashier->id,
        'status' => 'completed',
        'subtotal' => 100,
        'total' => 100,
        'sold_at' => now(),
    ];

    $oldId = DB::table('sales')->insertGetId(array_merge($sale, [
        'invoice_number' => 'INV-2026-0001',
    ]));

    DB::table('sales')->insert(array_merge($sale, [
        'invoice_number' => 'INV-'.$today.'-0001',
    ]));

    $migration = require database_path(
        'migrations/2026_12_02_062119_backfill_pos_invoice_numbers.php',
    );

    $migration->up();

    $oldSale = DB::table('sales')->where('id', $oldId)->first();

    expect($oldSale->invoice_number)->toBe('INV-'.$today.'-0002');
    expect($oldSale->notes)->toContain('Renumbered from INV-2026-0001');
    expect(DB::table('sales')->count())->toBe(2);
    expect(DB::table('sales')->distinct()->count('invoice_number'))->toBe(2);

    $migration->down();

    expect(DB::table('sales')->where('id', $oldId)->value('invoice_number'))
        ->toBe('INV-2026-0001');
    expect(DB::table('sales')->where('id', $oldId)->value('notes'))->toBeNull();
});
