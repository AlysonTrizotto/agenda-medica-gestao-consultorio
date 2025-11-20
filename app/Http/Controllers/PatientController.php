<?php

namespace App\Http\Controllers;

use App\Models\Patient;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PatientController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->toString();
        $status = $request->string('status')->toString();

        $query = Patient::query();

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'ilike', "%{$search}%")
                    ->orWhere('cpf', 'like', "%{$search}%")
                    ->orWhere('email', 'ilike', "%{$search}%")
                    ->orWhere('sus_card', 'like', "%{$search}%")
                    ->orWhere('address_city', 'ilike', "%{$search}%");
            });
        }

        if ($status === 'active') {
            $query->where('active', true);
        } elseif ($status === 'inactive') {
            $query->where('active', false);
        }

        $patients = $query
            ->orderBy('name')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Patients/Index', [
            'patients' => $patients,
            'filters' => [
                'search' => $search,
                'status' => $status,
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Patients/Create');
    }

    public function store(Request $request): RedirectResponse
    {
        if (! $request->user() || ! $request->user()->hasAnyRole(['admin', 'recepcionista'])) {
            abort(403);
        }

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'cpf' => ['required', 'digits:11', 'unique:patients,cpf'],
            'birth_date' => ['required', 'date'],
            'gender' => ['nullable', 'string', 'max:10'],
            'phone' => ['required', 'digits_between:10,11'],
            'email' => ['nullable', 'email', 'max:255'],
            'address_street' => ['nullable', 'string', 'max:255'],
            'address_number' => ['nullable', 'string', 'max:20'],
            'address_complement' => ['nullable', 'string', 'max:255'],
            'address_district' => ['nullable', 'string', 'max:255'],
            'address_city' => ['nullable', 'string', 'max:255'],
            'address_state' => ['nullable', 'string', 'size:2'],
            'address_zipcode' => ['nullable', 'digits:8'],
            'sus_card' => ['nullable', 'digits:15'],
            'emergency_contact_name' => ['nullable', 'string', 'max:255'],
            'emergency_contact_phone' => ['nullable', 'digits_between:10,11'],
            'allergies' => ['nullable', 'string'],
            'chronic_conditions' => ['nullable', 'string'],
            'active' => ['boolean'],
        ]);

        Patient::create($data);

        return redirect()
            ->route('patients.index')
            ->with('success', 'Paciente criado com sucesso.');
    }

    public function edit(Patient $patient): Response
    {
        return Inertia::render('Patients/Edit', [
            'patient' => $patient,
        ]);
    }

    public function update(Request $request, Patient $patient): RedirectResponse
    {
        if (! $request->user() || ! $request->user()->hasAnyRole(['admin', 'recepcionista'])) {
            abort(403);
        }

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'cpf' => ['required', 'digits:11', 'unique:patients,cpf,' . $patient->id],
            'birth_date' => ['required', 'date'],
            'gender' => ['nullable', 'string', 'max:10'],
            'phone' => ['required', 'digits_between:10,11'],
            'email' => ['nullable', 'email', 'max:255'],
            'address_street' => ['nullable', 'string', 'max:255'],
            'address_number' => ['nullable', 'string', 'max:20'],
            'address_complement' => ['nullable', 'string', 'max:255'],
            'address_district' => ['nullable', 'string', 'max:255'],
            'address_city' => ['nullable', 'string', 'max:255'],
            'address_state' => ['nullable', 'string', 'size:2'],
            'address_zipcode' => ['nullable', 'digits:8'],
            'sus_card' => ['nullable', 'digits:15'],
            'emergency_contact_name' => ['nullable', 'string', 'max:255'],
            'emergency_contact_phone' => ['nullable', 'digits_between:10,11'],
            'allergies' => ['nullable', 'string'],
            'chronic_conditions' => ['nullable', 'string'],
            'active' => ['boolean'],
        ]);

        $patient->update($data);

        return redirect()
            ->route('patients.index')
            ->with('success', 'Paciente atualizado com sucesso.');
    }
}
