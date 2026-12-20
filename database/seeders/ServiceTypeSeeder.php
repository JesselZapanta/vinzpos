<?php

namespace Database\Seeders;

use App\Models\ServiceType;
use Illuminate\Database\Seeder;

class ServiceTypeSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $types = [
            'Computer Repair',
            'CCTV Installation',
            'CCTV Maintenance',
            'WiFi Vendo Installation',
            'Internet Connection Setup',
            'Network Cabling',
            'Other',
        ];

        foreach ($types as $name) {
            ServiceType::updateOrCreate(
                ['name' => $name],
                ['status' => true],
            );
        }
    }
}
