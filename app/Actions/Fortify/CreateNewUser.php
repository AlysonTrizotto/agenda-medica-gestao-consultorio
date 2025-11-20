<?php

namespace App\Actions\Fortify;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Laravel\Fortify\Contracts\CreatesNewUsers;

class CreateNewUser implements CreatesNewUsers
{
    use PasswordValidationRules;

    /**
     * Validate and create a newly registered user.
     *
     * @param  array<string, string>  $input
     */
    public function create(array $input): User
    {
        Validator::make($input, [
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'string',
                'email',
                'max:255',
                Rule::unique(User::class),
            ],
            'cpf' => [
                'required',
                'string',
                'size:11',
                'regex:/^\d{11}$/',
                Rule::unique(User::class),
            ],
            'phone' => ['nullable', 'string', 'max:20'],
            'crm' => ['nullable', 'string', 'max:20'],
            'crm_uf' => ['nullable', 'string', 'size:2'],
            'password' => $this->passwordRules(),
        ])->validate();

        $user = User::create([
            'name' => $input['name'],
            'email' => $input['email'],
            'cpf' => preg_replace('/\D/', '', $input['cpf']), // Remove formatação
            'phone' => $input['phone'] ?? null,
            'crm' => $input['crm'] ?? null,
            'crm_uf' => $input['crm_uf'] ?? null,
            'password' => Hash::make($input['password']),
            'active' => true,
        ]);

        // Atribuir role padrão (paciente)
        $user->assignRole('paciente');

        return $user;
    }
}
