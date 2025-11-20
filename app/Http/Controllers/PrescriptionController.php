<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\Prescription;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PrescriptionController extends Controller
{
    public function index(Request $request, Appointment $appointment): Response
    {
        $user = $request->user();

        if (! $user || ! $user->hasAnyRole(['admin', 'medico'])) {
            abort(403);
        }

        $appointment->load(['patient', 'doctor', 'clinic']);

        $prescriptions = Prescription::query()
            ->where('appointment_id', $appointment->id)
            ->orderByDesc('issue_date')
            ->get();

        return Inertia::render('Appointments/Prescriptions', [
            'appointment' => $appointment,
            'prescriptions' => $prescriptions,
        ]);
    }

    public function store(Request $request, Appointment $appointment): RedirectResponse
    {
        $user = $request->user();

        if (! $user || ! $user->hasAnyRole(['admin', 'medico'])) {
            abort(403);
        }

        $appointment->loadMissing(['patient', 'doctor', 'clinic']);

        $data = $request->validate([
            'type' => ['required', 'string', 'in:comum,controlada,antimicrobiano'],
            'notes' => ['nullable', 'string', 'max:2000'],
            'medications' => ['required', 'array', 'min:1'],
            'medications.*.name' => ['required', 'string', 'max:255'],
            'medications.*.dosage' => ['nullable', 'string', 'max:255'],
            'medications.*.frequency' => ['nullable', 'string', 'max:255'],
            'medications.*.duration' => ['nullable', 'string', 'max:255'],
            'medications.*.instructions' => ['nullable', 'string', 'max:500'],
        ]);

        Prescription::create([
            'appointment_id' => $appointment->id,
            'patient_id' => $appointment->patient_id,
            'doctor_id' => $appointment->doctor_id,
            'clinic_id' => $appointment->clinic_id,
            'issue_date' => now()->toDateString(),
            'type' => $data['type'],
            'medications' => $data['medications'],
            'notes' => $data['notes'] ?? null,
        ]);

        return redirect()
            ->route('appointments.prescriptions.index', $appointment->id)
            ->with('success', 'Receita emitida com sucesso.');
    }
}
