<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $users = [
            [
                'first_name' => 'Vinz',
                'middle_name' => 'I',
                'last_name' => 'Tech',
                'suffix' => 'N/A',
                'email' => 'vinzitech@gmail.com',
                'email_verified_at' => now(),
                'password' => bcrypt('password'),
                'role_id' => 1,
                'status' => true,
            ],
            [
                'first_name' => 'Juan',
                'middle_name' => 'D',
                'last_name' => 'Cruz',
                'suffix' => 'N/A',
                'email' => 'cashier@vinzpos.com',
                'email_verified_at' => now(),
                'password' => bcrypt('password'),
                'role_id' => 2,
                'status' => true,
            ],
            [
                'first_name' => 'Maria',
                'middle_name' => 'S',
                'last_name' => 'Santos',
                'suffix' => 'N/A',
                'email' => 'technician@vinzpos.com',
                'email_verified_at' => now(),
                'password' => bcrypt('password'),
                'role_id' => 3,
                'status' => true,
            ],
            [
                'first_name' => 'Mark',
                'middle_name' => 'D',
                'last_name' => 'Reyes',
                'suffix' => 'N/A',
                'email' => 'technician2@vinzpos.com',
                'email_verified_at' => now(),
                'password' => bcrypt('password'),
                'role_id' => 3,
                'status' => true,
            ],
            [
                'first_name' => 'Anna',
                'middle_name' => 'L',
                'last_name' => 'Garcia',
                'suffix' => 'N/A',
                'email' => 'technician3@vinzpos.com',
                'email_verified_at' => now(),
                'password' => bcrypt('password'),
                'role_id' => 3,
                'status' => true,
            ],
        ];

        User::insertOrIgnore($users);
    }
}
