<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\MedicalHistory;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MedicalHistoryController extends Controller
{
    public function edit(Request $request, Appointment $appointment): Response
    {
        $user = $request->user();

        if (! $user || ! $user->hasAnyRole(['admin', 'medico'])) {
            abort(403);
        }

        $appointment->load(['patient', 'doctor', 'clinic']);

        $history = MedicalHistory::firstOrNew([
            'appointment_id' => $appointment->id,
        ], [
            'patient_id' => $appointment->patient_id,
            'doctor_id' => $appointment->doctor_id,
            'clinic_id' => $appointment->clinic_id,
            'date' => $appointment->scheduled_at?->toDateString() ?? now()->toDateString(),
        ]);

        return Inertia::render('Appointments/MedicalRecord', [
            'appointment' => $appointment,
            'medicalHistory' => $history,
        ]);
    }

    public function update(Request $request, Appointment $appointment): RedirectResponse
    {
        $user = $request->user();

        if (! $user || ! $user->hasAnyRole(['admin', 'medico'])) {
            abort(403);
        }

        $appointment->loadMissing(['patient', 'doctor', 'clinic']);

        $data = $request->validate([
            'chief_complaint' => ['nullable', 'string'],
            'diagnosis' => ['nullable', 'string'],
            'treatment' => ['nullable', 'string'],
            'notes' => ['nullable', 'string'],
        ]);

        $history = MedicalHistory::updateOrCreate(
            ['appointment_id' => $appointment->id],
            array_merge($data, [
                'patient_id' => $appointment->patient_id,
                'doctor_id' => $appointment->doctor_id,
                'clinic_id' => $appointment->clinic_id,
                'date' => $appointment->scheduled_at?->toDateString() ?? now()->toDateString(),
            ]),
        );

        return redirect()
            ->route('appointments.medical-record.edit', $appointment->id)
            ->with('success', 'Prontuário salvo com sucesso.');
    }
}
