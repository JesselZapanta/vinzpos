<?php

namespace Database\Seeders;

use App\Actions\GenerateProductCodes;
use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(GenerateProductCodes $codes): void
    {
        $products = [
            ['name' => 'ASUS Vivobook 15 Laptop', 'category_id' => 1, 'brand_id' => 1, 'description' => '15.6" FHD, Intel Core i5, 8GB RAM, 512GB SSD', 'unit' => 'pc', 'cost_price' => 28000, 'selling_price' => 34500, 'reorder_level' => 5, 'status' => true],
            ['name' => 'Lenovo IdeaPad Slim 3', 'category_id' => 1, 'brand_id' => 3, 'description' => '15.6" FHD, AMD Ryzen 5, 8GB RAM, 512GB SSD', 'unit' => 'pc', 'cost_price' => 26500, 'selling_price' => 32000, 'reorder_level' => 5, 'status' => true],
            ['name' => 'Acer Aspire 5 Laptop', 'category_id' => 1, 'brand_id' => 2, 'description' => '15.6" FHD, Intel Core i5, 8GB RAM, 256GB SSD', 'unit' => 'pc', 'cost_price' => 25000, 'selling_price' => 30500, 'reorder_level' => 5, 'status' => true],
            ['name' => 'Dell OptiPlex Desktop PC', 'category_id' => 2, 'brand_id' => 4, 'description' => 'Intel Core i5, 8GB RAM, 256GB SSD, Windows 11 Pro', 'unit' => 'pc', 'cost_price' => 32000, 'selling_price' => 38500, 'reorder_level' => 3, 'status' => true],
            ['name' => 'HP All-in-One PC', 'category_id' => 2, 'brand_id' => 5, 'description' => '23.8" FHD, Intel Core i5, 8GB RAM, 512GB SSD', 'unit' => 'pc', 'cost_price' => 35000, 'selling_price' => 42000, 'reorder_level' => 3, 'status' => true],
            ['name' => 'MSI Gaming Desktop', 'category_id' => 2, 'brand_id' => 6, 'description' => 'Intel Core i7, 16GB RAM, RTX 3060, 1TB SSD', 'unit' => 'pc', 'cost_price' => 65000, 'selling_price' => 78000, 'reorder_level' => 2, 'status' => true],
            ['name' => 'Samsung 24" LED Monitor', 'category_id' => 3, 'brand_id' => 11, 'description' => '24" FHD IPS, 75Hz, HDMI/VGA', 'unit' => 'pc', 'cost_price' => 6500, 'selling_price' => 8500, 'reorder_level' => 10, 'status' => true],
            ['name' => 'LG UltraWide Monitor', 'category_id' => 3, 'brand_id' => 12, 'description' => '29" UltraWide FHD, IPS, 75Hz', 'unit' => 'pc', 'cost_price' => 14000, 'selling_price' => 17500, 'reorder_level' => 5, 'status' => true],
            ['name' => 'Logitech USB Keyboard', 'category_id' => 4, 'brand_id' => 10, 'description' => 'Full-size wired keyboard with numpad', 'unit' => 'pc', 'cost_price' => 650, 'selling_price' => 950, 'reorder_level' => 20, 'status' => true],
            ['name' => 'Logitech Wireless Mouse', 'category_id' => 5, 'brand_id' => 10, 'description' => 'Wireless optical mouse, USB receiver', 'unit' => 'pc', 'cost_price' => 550, 'selling_price' => 850, 'reorder_level' => 20, 'status' => true],
            ['name' => 'Canon Inkjet Printer', 'category_id' => 6, 'brand_id' => 18, 'description' => 'All-in-one inkjet printer, scan/copy/print', 'unit' => 'pc', 'cost_price' => 8500, 'selling_price' => 11000, 'reorder_level' => 5, 'status' => true],
            ['name' => 'Epson Laser Printer', 'category_id' => 6, 'brand_id' => 19, 'description' => 'Monochrome laser printer, USB/network', 'unit' => 'pc', 'cost_price' => 12000, 'selling_price' => 15500, 'reorder_level' => 4, 'status' => true],
            ['name' => 'Samsung 512GB SSD', 'category_id' => 7, 'brand_id' => 11, 'description' => '512GB SATA III 2.5" solid state drive', 'unit' => 'pc', 'cost_price' => 2800, 'selling_price' => 3600, 'reorder_level' => 15, 'status' => true],
            ['name' => 'Seagate 1TB Hard Drive', 'category_id' => 7, 'brand_id' => 16, 'description' => '1TB 7200RPM SATA hard drive', 'unit' => 'pc', 'cost_price' => 2600, 'selling_price' => 3400, 'reorder_level' => 15, 'status' => true],
            ['name' => 'Kingston 8GB DDR4 RAM', 'category_id' => 8, 'brand_id' => 9, 'description' => '8GB DDR4 3200MHz desktop memory', 'unit' => 'pc', 'cost_price' => 1400, 'selling_price' => 1900, 'reorder_level' => 20, 'status' => true],
            ['name' => 'Corsair 16GB DDR4 RAM Kit', 'category_id' => 8, 'brand_id' => 8, 'description' => '16GB (2x8GB) DDR4 3600MHz memory kit', 'unit' => 'kit', 'cost_price' => 3200, 'selling_price' => 4200, 'reorder_level' => 10, 'status' => true],
            ['name' => 'NVIDIA GeForce RTX 3060', 'category_id' => 9, 'brand_id' => 15, 'description' => '12GB GDDR6 graphics card', 'unit' => 'pc', 'cost_price' => 18000, 'selling_price' => 22000, 'reorder_level' => 4, 'status' => true],
            ['name' => 'AMD Radeon RX 6600', 'category_id' => 9, 'brand_id' => 14, 'description' => '8GB GDDR6 graphics card', 'unit' => 'pc', 'cost_price' => 13000, 'selling_price' => 16500, 'reorder_level' => 4, 'status' => true],
            ['name' => 'Intel Core i5-12400 Processor', 'category_id' => 10, 'brand_id' => 13, 'description' => '12th Gen Intel Core i5, 6 cores, LGA1700', 'unit' => 'pc', 'cost_price' => 9500, 'selling_price' => 12000, 'reorder_level' => 8, 'status' => true],
            ['name' => 'AMD Ryzen 5 5600 Processor', 'category_id' => 10, 'brand_id' => 14, 'description' => '6 cores, AM4 socket, with cooler', 'unit' => 'pc', 'cost_price' => 7800, 'selling_price' => 9800, 'reorder_level' => 8, 'status' => true],
            ['name' => 'Gigabyte B660M Motherboard', 'category_id' => 11, 'brand_id' => 7, 'description' => 'Micro-ATX, LGA1700, DDR4, M.2', 'unit' => 'pc', 'cost_price' => 6200, 'selling_price' => 7800, 'reorder_level' => 6, 'status' => true],
            ['name' => 'ASUS Prime B450M Motherboard', 'category_id' => 11, 'brand_id' => 1, 'description' => 'Micro-ATX, AM4, DDR4, M.2', 'unit' => 'pc', 'cost_price' => 4800, 'selling_price' => 6200, 'reorder_level' => 6, 'status' => true],
            ['name' => 'Cat6 LAN Cable', 'category_id' => 12, 'brand_id' => 1, 'description' => 'Cat6 ethernet cable, sold per meter', 'unit' => 'meter', 'cost_price' => 25, 'selling_price' => 45, 'reorder_level' => 100, 'status' => true],
            ['name' => 'WiFi USB Adapter', 'category_id' => 12, 'brand_id' => 10, 'description' => 'Wireless N USB adapter with antenna', 'unit' => 'pc', 'cost_price' => 450, 'selling_price' => 700, 'reorder_level' => 15, 'status' => true],
            ['name' => 'HDMI Cable 1.5m', 'category_id' => 13, 'brand_id' => 7, 'description' => 'High-speed HDMI cable, 1.5 meters', 'unit' => 'pc', 'cost_price' => 180, 'selling_price' => 350, 'reorder_level' => 30, 'status' => true],
            ['name' => 'USB-C Hub 6-in-1', 'category_id' => 13, 'brand_id' => 7, 'description' => 'USB-C hub with HDMI, USB 3.0, SD card reader', 'unit' => 'pc', 'cost_price' => 650, 'selling_price' => 950, 'reorder_level' => 15, 'status' => true],
            ['name' => 'Windows 11 Pro License', 'category_id' => 14, 'brand_id' => 13, 'description' => 'Windows 11 Pro digital license, OEM', 'unit' => 'license', 'cost_price' => 8500, 'selling_price' => 12000, 'reorder_level' => 10, 'status' => true],
            ['name' => 'Microsoft Office 2021 License', 'category_id' => 14, 'brand_id' => 13, 'description' => 'Office 2021 Home and Student, digital license', 'unit' => 'license', 'cost_price' => 5500, 'selling_price' => 7500, 'reorder_level' => 10, 'status' => true],
        ];

        foreach ($products as $product) {
            Product::create([
                'sku' => $codes->sku(),
                'barcode' => $codes->barcode(),
                ...$product,
            ]);
        }
    }
}
