<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $users = [
                'first_name' => 'Vinz',
                'middle_name' => 'I',
                'last_name' => 'Tech',
                'suffix' => 'N/A',
                'email' => 'vinzitech@gmail.com',
                'email_verified_at' => now(),
                'password' => bcrypt('password'), 
                'role_id' => 1, 
        ];

        User::insertOrIgnore($users);
    }
}
