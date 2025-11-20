<?php

namespace App\Http\Controllers;

use App\Models\Clinic;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ProfessionalController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->toString();
        $clinicId = $request->integer('clinic_id');
        $status = $request->string('status')->toString(); // 'active', 'inactive' ou ''
        $role = $request->string('role')->toString(); // nome da role (medico, recepcionista, admin)

        $query = User::query()
            ->with(['roles', 'clinics'])
            ->orderBy('name');

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'ilike', "%{$search}%")
                    ->orWhere('email', 'ilike', "%{$search}%");
            });
        }

        if ($clinicId) {
            $query->whereHas('clinics', function ($q) use ($clinicId) {
                $q->where('clinics.id', $clinicId);
            });
        }

        if ($status === 'active') {
            $query->where('active', true);
        } elseif ($status === 'inactive') {
            $query->where('active', false);
        }

        if ($role !== '') {
            $query->whereHas('roles', function ($q) use ($role) {
                $q->where('name', $role);
            });
        }

        $professionals = $query
            ->paginate(10)
            ->withQueryString();

        $clinics = Clinic::query()
            ->orderBy('name')
            ->get(['id', 'name']);

        // Perfis disponíveis (mesmo conjunto usado nas telas de criar/editar)
        $roleOptions = [
            ['name' => 'medico', 'label' => 'Médico'],
            ['name' => 'recepcionista', 'label' => 'Recepcionista'],
            ['name' => 'admin', 'label' => 'Administrador'],
        ];

        return Inertia::render('Admin/Professionals/Index', [
            'professionals' => $professionals,
            'clinics' => $clinics,
            'roleOptions' => $roleOptions,
            'filters' => [
                'search' => $search,
                'clinic_id' => $clinicId ?: null,
                'status' => $status,
                'role' => $role,
            ],
        ]);
    }

    public function create(): Response
    {
        $clinics = Clinic::query()
            ->orderBy('name')
            ->get(['id', 'name']);

        // Perfis disponíveis (nomes de roles do Spatie)
        $roles = [
            ['name' => 'medico', 'label' => 'Médico'],
            ['name' => 'recepcionista', 'label' => 'Recepcionista'],
            ['name' => 'admin', 'label' => 'Administrador'],
        ];

        return Inertia::render('Admin/Professionals/Create', [
            'clinics' => $clinics,
            'roles' => $roles,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'cpf' => ['nullable', 'digits:11', 'unique:users,cpf'],
            'phone' => ['nullable', 'digits_between:10,11'],
            'crm' => ['nullable', 'string', 'max:50'],
            'role' => ['required', 'string'],
            'clinic_id' => ['nullable', 'integer', 'exists:clinics,id'],
            'active' => ['boolean'],
        ]);

        $temporaryPassword = Str::random(12);

        try {
            DB::transaction(function () use ($data, $temporaryPassword) {
                $user = User::create([
                    'name' => $data['name'],
                    'email' => $data['email'],
                    'cpf' => $data['cpf'] ?? null,
                    'phone' => $data['phone'] ?? null,
                    'crm' => $data['crm'] ?? null,
                    'password' => bcrypt($temporaryPassword),
                    'active' => $data['active'] ?? true,
                    'must_change_password' => true,
                ]);

                if (! empty($data['role'])) {
                    $user->syncRoles([$data['role']]);
                }

                if (! empty($data['clinic_id'])) {
                    $user->clinics()->attach($data['clinic_id'], [
                        'role' => $data['role'],
                        'is_primary' => true,
                    ]);
                }
            });
        } catch (UniqueConstraintViolationException $e) {
            // Garante que qualquer violação de unicidade de CPF vire erro de validação amigável
            if (str_contains($e->getMessage(), 'users_cpf_unique')) {
                throw ValidationException::withMessages([
                    'cpf' => 'Já existe um profissional cadastrado com este CPF.',
                ]);
            }

            throw $e;
        }

        return redirect()
            ->route('admin.professionals.index')
            ->with('success', "Profissional criado com sucesso. Senha temporária: {$temporaryPassword}");
    }

    public function edit(User $user): Response
    {
        $user->load(['roles', 'clinics']);

        $clinics = Clinic::query()
            ->orderBy('name')
            ->get(['id', 'name']);

        $roles = [
            ['name' => 'medico', 'label' => 'Médico'],
            ['name' => 'recepcionista', 'label' => 'Recepcionista'],
            ['name' => 'admin', 'label' => 'Administrador'],
        ];

        return Inertia::render('Admin/Professionals/Edit', [
            'professional' => $user,
            'clinics' => $clinics,
            'roles' => $roles,
        ]);
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email,' . $user->id],
            'cpf' => ['nullable', 'digits:11', 'unique:users,cpf,' . $user->id],
            'phone' => ['nullable', 'digits_between:10,11'],
            'crm' => ['nullable', 'string', 'max:50'],
            'role' => ['required', 'string'],
            'clinic_id' => ['nullable', 'integer', 'exists:clinics,id'],
            'active' => ['boolean'],
        ]);

        try {
            DB::transaction(function () use ($data, $user) {
                $user->update([
                    'name' => $data['name'],
                    'email' => $data['email'],
                    'cpf' => $data['cpf'] ?? null,
                    'phone' => $data['phone'] ?? null,
                    'crm' => $data['crm'] ?? null,
                    'active' => $data['active'] ?? true,
                ]);

                if (! empty($data['role'])) {
                    $user->syncRoles([$data['role']]);
                }

                // Atualizar vínculo principal com clínica
                $user->clinics()->detach();
                if (! empty($data['clinic_id'])) {
                    $user->clinics()->attach($data['clinic_id'], [
                        'role' => $data['role'],
                        'is_primary' => true,
                    ]);
                }
            });
        } catch (UniqueConstraintViolationException $e) {
            if (str_contains($e->getMessage(), 'users_cpf_unique')) {
                throw ValidationException::withMessages([
                    'cpf' => 'Já existe um profissional cadastrado com este CPF.',
                ]);
            }

            throw $e;
        }

        return redirect()
            ->route('admin.professionals.index');
    }

    public function toggleStatus(User $user): RedirectResponse
    {
        $user->update([
            'active' => ! $user->active,
        ]);

        return back();
    }
}
