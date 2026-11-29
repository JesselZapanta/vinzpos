<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $categories = [
            ['name' => 'Laptops', 'description' => 'Portable computers and notebooks.', 'status' => true],
            ['name' => 'Desktop Computers', 'description' => 'Desktop PCs and all-in-one systems.', 'status' => true],
            ['name' => 'Monitors', 'description' => 'Displays and monitors.', 'status' => true],
            ['name' => 'Keyboards', 'description' => 'Keyboards and keypads.', 'status' => true],
            ['name' => 'Mice', 'description' => 'Mice and pointing devices.', 'status' => true],
            ['name' => 'Printers', 'description' => 'Printers, scanners, and multifunction devices.', 'status' => true],
            ['name' => 'Storage Devices', 'description' => 'SSDs, HDDs, and external storage.', 'status' => true],
            ['name' => 'Memory', 'description' => 'RAM modules and memory upgrades.', 'status' => true],
            ['name' => 'Graphics Cards', 'description' => 'GPUs and graphics accelerators.', 'status' => true],
            ['name' => 'Processors', 'description' => 'CPUs and processors.', 'status' => true],
            ['name' => 'Motherboards', 'description' => 'Motherboards and system boards.', 'status' => true],
            ['name' => 'Networking', 'description' => 'Routers, switches, and network adapters.', 'status' => true],
            ['name' => 'Accessories', 'description' => 'Cables, adapters, and other computer accessories.', 'status' => true],
            ['name' => 'Software', 'description' => 'Operating systems and software licenses.', 'status' => true],
        ];

        Category::insertOrIgnore($categories);
    }
}
