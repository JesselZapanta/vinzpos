<?php

namespace Database\Seeders;

use App\Models\Role;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class RoleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $roles = [
            ['name' => 'Administrator', 'slug' => 'admin', 'description' => 'Full access to the system.'],
            ['name' => 'Cashier', 'slug' => 'cashier', 'description' => 'Can process sales and manage transactions.'],
            ['name' => 'Technician', 'slug' => 'technician', 'description' => 'Responsible for technical support and maintenance.'],
        ];

        Role::insertorIgnore($roles);
    }
}
