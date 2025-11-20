<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $admin = User::updateOrCreate(
            ['email' => 'admin@admin.com'],
            [
                'name' => 'Admin Sistema',
                'cpf' => '00000000000',
                'phone' => '41999999999',
                'password' => Hash::make('password'),
                'active' => true,
                'email_verified_at' => now(),
            ]
        );

        $admin->assignRole('admin');

        $this->command->info('Usuário Admin criado com sucesso!');
        $this->command->info('📧 Email: admin@admin.com');
        $this->command->info('🔑 Senha: password');
    }
}
