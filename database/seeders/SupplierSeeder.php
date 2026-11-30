<?php

namespace Database\Seeders;

use App\Models\Supplier;
use Illuminate\Database\Seeder;

class SupplierSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $suppliers = [
            [
                'name' => 'CDO Computer Supply',
                'contact_first_name' => 'Juan',
                'contact_last_name' => 'Dela Cruz',
                'phone' => '088-8555-1001',
                'email' => 'sales@cdocomputer.com',
                'address_line1' => '2nd Floor, Gaisano Mall',
                'address_line2' => 'Masterson Avenue',
                'city' => 'Cagayan de Oro City',
                'province' => 'Misamis Oriental',
                'postal_code' => '9000',
                'country' => 'Philippines',
                'notes' => 'Laptops, motherboards, and components distributor in CDO.',
                'status' => true,
            ],
            [
                'name' => 'Davao Digital Devices',
                'contact_first_name' => 'Maria',
                'contact_last_name' => 'Santos',
                'phone' => '082-8555-1002',
                'email' => 'orders@davaodigital.com',
                'address_line1' => 'Unit 15, Davao Central Mall',
                'address_line2' => 'J.P. Laurel Avenue',
                'city' => 'Davao City',
                'province' => 'Davao del Sur',
                'postal_code' => '8000',
                'country' => 'Philippines',
                'notes' => 'Laptops, desktops, and accessories supplier in Davao.',
                'status' => true,
            ],
            [
                'name' => 'Gensan Tech Trading',
                'contact_first_name' => 'Pedro',
                'contact_last_name' => 'Reyes',
                'phone' => '083-8555-1003',
                'email' => 'sales@gensantech.com',
                'address_line1' => '3rd Floor, SM General Santos',
                'address_line2' => 'Magsaysay Avenue',
                'city' => 'General Santos City',
                'province' => 'South Cotabato',
                'postal_code' => '9500',
                'country' => 'Philippines',
                'notes' => 'OptiPlex desktops, Latitude laptops, and enterprise solutions.',
                'status' => true,
            ],
            [
                'name' => 'Zamboanga Computer Center',
                'contact_first_name' => 'Ana',
                'contact_last_name' => 'Garcia',
                'phone' => '062-8555-1004',
                'email' => 'info@zambocomputer.com',
                'address_line1' => 'Ground Floor, Zamboanga Mall',
                'address_line2' => 'Cawa-Cawa Boulevard',
                'city' => 'Zamboanga City',
                'province' => 'Zamboanga del Sur',
                'postal_code' => '7000',
                'country' => 'Philippines',
                'notes' => 'Aspire laptops and gaming monitors in Zamboanga.',
                'status' => true,
            ],
            [
                'name' => 'Iligan Components Depot',
                'contact_first_name' => 'Rico',
                'contact_last_name' => 'Mendoza',
                'phone' => '063-8555-1005',
                'email' => 'sales@iligancomponents.com',
                'address_line1' => 'Unit 8, Iligan City Mall',
                'address_line2' => 'Quezon Avenue',
                'city' => 'Iligan City',
                'province' => 'Lanao del Norte',
                'postal_code' => '9200',
                'country' => 'Philippines',
                'notes' => 'Motherboards, graphics cards, and peripherals.',
                'status' => true,
            ],
            [
                'name' => 'Butuan Memory & Storage',
                'contact_first_name' => 'Liza',
                'contact_last_name' => 'Bautista',
                'phone' => '085-8555-1006',
                'email' => 'orders@butuanmemory.com',
                'address_line1' => '2nd Floor, Guingona Building',
                'address_line2' => 'J.C. Aquino Avenue',
                'city' => 'Butuan City',
                'province' => 'Agusan del Norte',
                'postal_code' => '8600',
                'country' => 'Philippines',
                'notes' => 'Memory modules and storage devices in Butuan.',
                'status' => true,
            ],
            [
                'name' => 'Ozamiz Peripheral Hub',
                'contact_first_name' => 'Miguel',
                'contact_last_name' => 'Torres',
                'phone' => '088-8555-1007',
                'email' => 'cs@ozamizperipherals.com',
                'address_line1' => 'Ground Floor, Ozamiz City Mall',
                'address_line2' => 'Rizal Avenue',
                'city' => 'Ozamiz City',
                'province' => 'Misamis Occidental',
                'postal_code' => '7200',
                'country' => 'Philippines',
                'notes' => 'Keyboards, mice, webcams, and audio peripherals near Tangub.',
                'status' => true,
            ],
            [
                'name' => 'Dipolog Digital Store',
                'contact_first_name' => 'Celia',
                'contact_last_name' => 'Fernandez',
                'phone' => '065-8555-1008',
                'email' => 'sales@dipologdigital.com',
                'address_line1' => 'Unit 4, Dipolog City Mall',
                'address_line2' => 'Magsaysay Avenue',
                'city' => 'Dipolog City',
                'province' => 'Zamboanga del Norte',
                'postal_code' => '7100',
                'country' => 'Philippines',
                'notes' => 'HDDs, SSDs, and external storage solutions in Dipolog.',
                'status' => true,
            ],
        ];

        Supplier::insertOrIgnore($suppliers);
    }
}
