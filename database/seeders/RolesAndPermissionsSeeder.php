<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

class RolesAndPermissionsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Se já existe papel admin e permissões, assumimos que este seeder já foi executado
        if (Role::where('name', 'admin')->where('guard_name', 'web')->exists() && Permission::where('guard_name', 'web')->exists()) {
            $this->command?->info('RolesAndPermissionsSeeder já executado, pulando.');
            return;
        }

        // Reset cached roles and permissions
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        // Criar Permissões
        $permissions = [
            // Usuários
            'view users',
            'create users',
            'edit users',
            'delete users',
            
            // Clínicas
            'view clinics',
            'create clinics',
            'edit clinics',
            'delete clinics',
            
            // Pacientes
            'view patients',
            'create patients',
            'edit patients',
            'delete patients',
            
            // Agendamentos
            'view appointments',
            'create appointments',
            'edit appointments',
            'delete appointments',
            'confirm appointments',
            
            // Prontuário
            'view medical records',
            'create medical records',
            'edit medical records',
            
            // Financeiro
            'view financial',
            'manage financial',
            
            // Relatórios
            'view reports',
            'export reports',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(
                ['name' => $permission, 'guard_name' => 'web']
            );
        }

        // Criar Roles e atribuir permissões (idempotente)

        // ADMIN - Acesso total
        $admin = Role::firstOrCreate(['name' => 'admin', 'guard_name' => 'web']);
        $admin->syncPermissions(Permission::all());

        // MÉDICO - Acesso a consultas, pacientes e prontuários
        $medico = Role::firstOrCreate(['name' => 'medico', 'guard_name' => 'web']);
        $medico->givePermissionTo([
            'view patients',
            'create patients',
            'edit patients',
            'view appointments',
            'create appointments',
            'edit appointments',
            'confirm appointments',
            'view medical records',
            'create medical records',
            'edit medical records',
            'view reports',
        ]);

        // RECEPCIONISTA - Agendamentos, pacientes e financeiro
        $recepcionista = Role::firstOrCreate(['name' => 'recepcionista', 'guard_name' => 'web']);
        $recepcionista->givePermissionTo([
            'view patients',
            'create patients',
            'edit patients',
            'view appointments',
            'create appointments',
            'edit appointments',
            'confirm appointments',
            'view financial',
        ]);

        // PACIENTE - Visualização própria
        $paciente = Role::firstOrCreate(['name' => 'paciente', 'guard_name' => 'web']);
        $paciente->givePermissionTo([
            'view appointments',
            'view medical records',
        ]);

        $this->command->info('Roles e Permissões criadas com sucesso!');
        $this->command->info('Roles: admin, medico, recepcionista, paciente');
    }
}
