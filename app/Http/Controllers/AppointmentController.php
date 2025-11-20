<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\Clinic;
use App\Models\Patient;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AppointmentController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();

        if (! $user || ! $user->hasAnyRole(['admin', 'medico', 'recepcionista'])) {
            abort(403);
        }

        $search = $request->string('search')->toString();
        $patientId = $request->integer('patient_id');
        $doctorId = $request->integer('doctor_id');
        $clinicId = $request->integer('clinic_id');
        $status = $request->string('status')->toString();
        $date = $request->string('date')->toString(); // YYYY-MM-DD

        $query = Appointment::query()
            ->with(['patient', 'doctor', 'clinic'])
            ->orderByDesc('scheduled_at');

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->whereHas('patient', function ($qp) use ($search) {
                    $qp->where('name', 'ilike', "%{$search}%")
                        ->orWhere('cpf', 'like', "%{$search}%");
                })->orWhereHas('doctor', function ($qd) use ($search) {
                    $qd->where('name', 'ilike', "%{$search}%");
                })->orWhere('notes', 'ilike', "%{$search}%");
            });
        }

        if ($patientId) {
            $query->where('patient_id', $patientId);
        }

        if ($doctorId) {
            $query->where('doctor_id', $doctorId);
        }

        if ($clinicId) {
            $query->where('clinic_id', $clinicId);
        }

        if ($status !== '') {
            $query->where('status', $status);
        }

        if ($date !== '') {
            $query->whereDate('scheduled_at', $date);
        }

        $appointments = $query
            ->paginate(10)
            ->withQueryString();

        $patients = Patient::query()
            ->orderBy('name')
            ->get(['id', 'name']);

        $doctors = User::role('medico')
            ->active()
            ->orderBy('name')
            ->get(['id', 'name']);

        $clinics = Clinic::query()
            ->orderBy('name')
            ->get(['id', 'name']);

        $canManage = $user->hasAnyRole(['admin', 'recepcionista']);
        $canChangeStatus = $user->hasAnyRole(['admin', 'recepcionista', 'medico']);
        $canViewMedicalRecord = $user->hasAnyRole(['admin', 'medico']);
        $canStartTeleconsultation = $user->hasAnyRole(['admin', 'medico']);

        return Inertia::render('Appointments/Index', [
            'appointments' => $appointments,
            'patients' => $patients,
            'doctors' => $doctors,
            'clinics' => $clinics,
            'filters' => [
                'search' => $search,
                'patient_id' => $patientId ?: null,
                'doctor_id' => $doctorId ?: null,
                'clinic_id' => $clinicId ?: null,
                'status' => $status,
                'date' => $date,
            ],
            'permissions' => [
                'can_manage' => $canManage,
                'can_change_status' => $canChangeStatus,
                'can_view_medical_record' => $canViewMedicalRecord,
                'can_start_teleconsultation' => $canStartTeleconsultation,
            ],
        ]);
    }

    public function create(Request $request): Response
    {
        $user = $request->user();

        if (! $user || ! $user->hasAnyRole(['admin', 'recepcionista'])) {
            abort(403);
        }

        $fromAppointmentId = $request->integer('from_appointment');

        $patients = Patient::query()
            ->orderBy('name')
            ->get(['id', 'name']);

        $doctors = User::role('medico')
            ->active()
            ->orderBy('name')
            ->get(['id', 'name']);

        $clinics = Clinic::query()
            ->orderBy('name')
            ->get(['id', 'name']);

        $prefill = null;

        if ($fromAppointmentId) {
            $source = Appointment::query()
                ->where('id', $fromAppointmentId)
                ->first();

            if ($source) {
                $prefill = [
                    'patient_id' => $source->patient_id,
                    'doctor_id' => $source->doctor_id,
                    'clinic_id' => $source->clinic_id,
                    'type' => $source->type,
                    'duration' => $source->duration,
                ];
            }
        }

        return Inertia::render('Appointments/Create', [
            'patients' => $patients,
            'doctors' => $doctors,
            'clinics' => $clinics,
            'prefill' => $prefill,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $user = $request->user();

        if (! $user || ! $user->hasAnyRole(['admin', 'recepcionista'])) {
            abort(403);
        }

        $data = $request->validate([
            'patient_id' => ['required', 'integer', 'exists:patients,id'],
            'doctor_id' => ['required', 'integer', 'exists:users,id'],
            'clinic_id' => ['required', 'integer', 'exists:clinics,id'],
            'scheduled_at' => ['required', 'date_format:Y-m-d\TH:i', 'after_or_equal:now'],
            'duration' => ['required', 'integer', 'min:10', 'max:240'],
            'type' => ['required', 'string', 'in:presencial,teleconsulta,retorno,primeira_consulta'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        Appointment::create([
            'patient_id' => $data['patient_id'],
            'doctor_id' => $data['doctor_id'],
            'clinic_id' => $data['clinic_id'],
            'scheduled_at' => $data['scheduled_at'],
            'duration' => $data['duration'],
            'type' => $data['type'],
            'status' => 'agendada',
            'notes' => $data['notes'] ?? null,
            'cancellation_reason' => null,
            'created_by' => $user->id,
        ]);

        return redirect()
            ->route('appointments.index')
            ->with('success', 'Agendamento criado com sucesso.');
    }

    public function edit(Request $request, Appointment $appointment): Response
    {
        $user = $request->user();

        if (! $user || ! $user->hasAnyRole(['admin', 'recepcionista'])) {
            abort(403);
        }

        $patients = Patient::query()
            ->orderBy('name')
            ->get(['id', 'name']);

        $doctors = User::role('medico')
            ->active()
            ->orderBy('name')
            ->get(['id', 'name']);

        $clinics = Clinic::query()
            ->orderBy('name')
            ->get(['id', 'name']);

        return Inertia::render('Appointments/Edit', [
            'appointment' => $appointment,
            'patients' => $patients,
            'doctors' => $doctors,
            'clinics' => $clinics,
        ]);
    }

    public function update(Request $request, Appointment $appointment): RedirectResponse
    {
        $user = $request->user();

        if (! $user || ! $user->hasAnyRole(['admin', 'recepcionista'])) {
            abort(403);
        }

        $data = $request->validate([
            'patient_id' => ['required', 'integer', 'exists:patients,id'],
            'doctor_id' => ['required', 'integer', 'exists:users,id'],
            'clinic_id' => ['required', 'integer', 'exists:clinics,id'],
            'scheduled_at' => ['required', 'date_format:Y-m-d\TH:i', 'after_or_equal:now'],
            'duration' => ['required', 'integer', 'min:10', 'max:240'],
            'type' => ['required', 'string', 'in:presencial,teleconsulta,retorno,primeira_consulta'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $appointment->update([
            'patient_id' => $data['patient_id'],
            'doctor_id' => $data['doctor_id'],
            'clinic_id' => $data['clinic_id'],
            'scheduled_at' => $data['scheduled_at'],
            'duration' => $data['duration'],
            'type' => $data['type'],
            'notes' => $data['notes'] ?? null,
        ]);

        return redirect()
            ->route('appointments.index')
            ->with('success', 'Agendamento atualizado com sucesso.');
    }

    public function changeStatus(Request $request, Appointment $appointment): RedirectResponse
    {
        $user = $request->user();

        if (! $user || ! $user->hasAnyRole(['admin', 'recepcionista', 'medico'])) {
            abort(403);
        }

        $data = $request->validate([
            'status' => ['required', 'string', 'in:agendada,confirmada,realizada,cancelada,falta,em_andamento'],
            'cancellation_reason' => ['nullable', 'string', 'max:1000'],
        ]);

        $currentStatus = $appointment->status;
        $newStatus = $data['status'];

        $allowedTransitions = [
            'agendada' => ['confirmada', 'cancelada', 'falta'],
            'confirmada' => ['realizada', 'cancelada', 'falta'],
            'em_andamento' => ['realizada', 'cancelada', 'falta'],
            'realizada' => [],
            'cancelada' => [],
            'falta' => [],
        ];

        $allowed = $allowedTransitions[$currentStatus] ?? [];

        if (! in_array($newStatus, $allowed, true)) {
            return redirect()
                ->back()
                ->withErrors([
                    'status' => 'Mudança de status inválida para este agendamento.',
                ]);
        }

        $appointment->status = $newStatus;

        if ($newStatus === 'cancelada') {
            $appointment->cancellation_reason = $data['cancellation_reason'] ?? $appointment->cancellation_reason;
        }

        $appointment->save();

        return redirect()
            ->back()
            ->with('success', 'Status do agendamento atualizado.');
    }
}
