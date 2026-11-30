<?php

namespace Database\Seeders;

use App\Models\StoreSetting;
use Illuminate\Database\Seeder;

class StoreSettingSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $setting = [
                'store_name' => 'Vinz Computer Store',
                'address_line1' => 'Kalaw Street, Tangub City, Misamis Occidental',
                'address_line2' => null,
                'city' => 'Tangub City',
                'province' => 'Misamis Occidental',
                'postal_code' => '7214',
                'country' => 'Philippines',
                'phone' => null,
                'email' => 'vinzitech@gmail.com',
                'tin' => '123-432-563',
                'currency' => 'PHP',
                'tax_rate' => 12.00,
                'prices_include_tax' => true,
                'receipt_footer' => 'Offers services for your Computer and CCTV needs. From installation to maintenance, Vinz i-Tech Computers got you covered.',
                'invoice_prefix' => 'INV',
                'return_prefix' => 'RET',
            ];
        
            StoreSetting::insertOrIgnore($setting);
    }
}
