<?php

namespace Database\Seeders;

use App\Models\Brand;
use Illuminate\Database\Seeder;

class BrandSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $brands = [
            ['name' => 'ASUS', 'description' => 'Laptops, motherboards, and components.', 'status' => true],
            ['name' => 'Acer', 'description' => 'Laptops and desktop computers.', 'status' => true],
            ['name' => 'Lenovo', 'description' => 'Laptops, desktops, and accessories.', 'status' => true],
            ['name' => 'Dell', 'description' => 'Laptops, desktops, and monitors.', 'status' => true],
            ['name' => 'HP', 'description' => 'Computers, printers, and accessories.', 'status' => true],
            ['name' => 'MSI', 'description' => 'Laptops, motherboards, and graphics cards.', 'status' => true],
            ['name' => 'Gigabyte', 'description' => 'Motherboards, graphics cards, and laptops.', 'status' => true],
            ['name' => 'Corsair', 'description' => 'Memory, power supplies, and PC accessories.', 'status' => true],
            ['name' => 'Kingston', 'description' => 'Memory and storage devices.', 'status' => true],
            ['name' => 'Logitech', 'description' => 'Keyboards, mice, and peripherals.', 'status' => true],
            ['name' => 'Samsung', 'description' => 'Monitors, storage, and memory.', 'status' => true],
            ['name' => 'LG', 'description' => 'Monitors and displays.', 'status' => true],
            ['name' => 'Intel', 'description' => 'Processors and networking components.', 'status' => true],
            ['name' => 'AMD', 'description' => 'Processors and graphics cards.', 'status' => true],
            ['name' => 'NVIDIA', 'description' => 'Graphics cards and GPUs.', 'status' => true],
            ['name' => 'Seagate', 'description' => 'Hard drives and storage devices.', 'status' => true],
            ['name' => 'Western Digital', 'description' => 'Hard drives and SSDs.', 'status' => true],
            ['name' => 'Canon', 'description' => 'Printers and scanners.', 'status' => true],
            ['name' => 'Epson', 'description' => 'Printers and scanners.', 'status' => true],
        ];

        Brand::insertOrIgnore($brands);
    }
}
