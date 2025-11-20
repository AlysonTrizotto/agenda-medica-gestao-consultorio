<?php

namespace App\Http\Controllers;

use App\Mail\TeleconsultationInvitationMail;
use App\Models\Appointment;
use App\Models\TeleconsultationSession;
use App\Models\TeleconsultationSignal;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class TeleconsultationController extends Controller
{
    public function start(Request $request, Appointment $appointment): RedirectResponse
    {
        $user = $request->user();

        if (! $user || ! $user->hasAnyRole(['admin', 'medico'])) {
            abort(403);
        }

        $appointment->loadMissing(['patient', 'doctor', 'clinic']);

        $session = TeleconsultationSession::firstOrCreate(
            ['appointment_id' => $appointment->id],
            [
                'patient_id' => $appointment->patient_id,
                'doctor_id' => $appointment->doctor_id,
                'clinic_id' => $appointment->clinic_id,
                'room_id' => (string) Str::uuid(),
                'patient_token' => Str::random(40),
                'status' => 'pendente',
            ],
        );

        $baseUrl = rtrim(env('TELECONSULTATION_URL', config('app.url')), '/');
        $path = route('teleconsultations.patient.join', $session->patient_token, false);
        $joinUrl = $baseUrl.$path;

        if ($appointment->patient && $appointment->patient->email) {
            Mail::to($appointment->patient->email)->send(
                new TeleconsultationInvitationMail($appointment, $joinUrl),
            );
        }

        return redirect()
            ->route('teleconsultations.doctor.room', $appointment->id)
            ->with('success', 'Teleconsulta iniciada e link enviado ao paciente.');
    }

    public function resend(Request $request, Appointment $appointment): RedirectResponse
    {
        $user = $request->user();

        if (! $user || ! $user->hasAnyRole(['admin', 'medico'])) {
            abort(403);
        }

        $appointment->loadMissing(['patient', 'doctor', 'clinic']);

        $session = TeleconsultationSession::firstOrCreate(
            ['appointment_id' => $appointment->id],
            [
                'patient_id' => $appointment->patient_id,
                'doctor_id' => $appointment->doctor_id,
                'clinic_id' => $appointment->clinic_id,
                'room_id' => (string) Str::uuid(),
                'patient_token' => Str::random(40),
                'status' => 'pendente',
            ],
        );

        $baseUrl = rtrim(env('TELECONSULTATION_URL', config('app.url')), '/');
        $path = route('teleconsultations.patient.join', $session->patient_token, false);
        $joinUrl = $baseUrl.$path;

        if ($appointment->patient && $appointment->patient->email) {
            Mail::to($appointment->patient->email)->send(
                new TeleconsultationInvitationMail($appointment, $joinUrl),
            );
        }

        return redirect()
            ->back()
            ->with('success', 'Link de teleconsulta reenviado para o paciente.');
    }

    public function doctorRoom(Request $request, Appointment $appointment): Response
    {
        $user = $request->user();

        if (! $user || ! $user->hasAnyRole(['admin', 'medico'])) {
            abort(403);
        }

        $appointment->load(['patient', 'doctor', 'clinic']);

        $session = TeleconsultationSession::where('appointment_id', $appointment->id)->firstOrFail();

        $baseUrl = rtrim(env('TELECONSULTATION_URL', config('app.url')), '/');
        $path = route('teleconsultations.patient.join', $session->patient_token, false);
        $patientJoinUrl = $baseUrl.$path;

        return Inertia::render('Teleconsultations/DoctorRoom', [
            'appointment' => $appointment,
            'session' => [
                'room_id' => $session->room_id,
                'status' => $session->status,
                'patient_join_url' => $patientJoinUrl,
            ],
        ]);
    }

    public function end(Request $request, Appointment $appointment): RedirectResponse
    {
        $user = $request->user();

        if (! $user || ! $user->hasAnyRole(['admin', 'medico'])) {
            abort(403);
        }

        $session = TeleconsultationSession::where('appointment_id', $appointment->id)->first();

        if ($session) {
            if (! $session->started_at) {
                $session->started_at = now();
            }

            $session->status = 'encerrada';
            $session->ended_at = now();
            $session->save();
        }

        if ($appointment->status !== 'realizada') {
            $appointment->status = 'realizada';
            $appointment->save();
        }

        return redirect()
            ->route('appointments.index')
            ->with('success', 'Teleconsulta encerrada e consulta marcada como realizada.');
    }

    public function patientRoom(string $token): Response
    {
        $session = TeleconsultationSession::where('patient_token', $token)
            ->with(['appointment.patient', 'appointment.doctor', 'appointment.clinic'])
            ->firstOrFail();

        $appointment = $session->appointment;

        return Inertia::render('Teleconsultations/PatientRoom', [
            'appointment' => [
                'id' => $appointment->id,
                'scheduled_at' => $appointment->scheduled_at,
                'patient' => [
                    'id' => $appointment->patient->id,
                    'name' => $appointment->patient->name,
                ],
                'doctor' => [
                    'id' => $appointment->doctor->id,
                    'name' => $appointment->doctor->name,
                ],
                'clinic' => [
                    'id' => $appointment->clinic->id,
                    'name' => $appointment->clinic->name,
                ],
            ],
            'session' => [
                'room_id' => $session->room_id,
                'status' => $session->status,
            ],
        ]);
    }

    public function storeSignal(Request $request, string $roomId): JsonResponse
    {
        $data = $request->validate([
            'role' => ['required', 'string', 'in:doctor,patient'],
            'type' => ['required', 'string', 'in:offer,answer,candidate'],
            'payload' => ['required', 'array'],
        ]);

        $session = TeleconsultationSession::where('room_id', $roomId)->firstOrFail();

        $signal = TeleconsultationSignal::create([
            'teleconsultation_session_id' => $session->id,
            'sender_role' => $data['role'],
            'type' => $data['type'],
            'payload' => $data['payload'],
        ]);

        return response()->json([
            'id' => $signal->id,
        ], 201);
    }

    public function fetchSignals(Request $request, string $roomId): JsonResponse
    {
        $data = $request->validate([
            'role' => ['required', 'string', 'in:doctor,patient'],
            'since_id' => ['nullable', 'integer', 'min:0'],
        ]);

        $session = TeleconsultationSession::where('room_id', $roomId)->firstOrFail();

        $query = $session->signals()
            ->where('sender_role', '!=', $data['role'])
            ->orderBy('id');

        if (! empty($data['since_id'])) {
            $query->where('id', '>', $data['since_id']);
        }

        $signals = $query->limit(50)->get();

        return response()->json([
            'signals' => $signals,
            'last_id' => $signals->last()->id ?? ($data['since_id'] ?? null),
        ]);
    }
}
