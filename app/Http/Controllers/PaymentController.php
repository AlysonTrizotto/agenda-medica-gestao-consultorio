<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\Clinic;
use App\Models\Payment;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PaymentController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();

        if (! $user || ! $user->hasAnyRole(['admin'])) {
            abort(403);
        }

        $status = $request->string('status')->toString();
        $clinicId = $request->integer('clinic_id');
        $dateFrom = $request->string('date_from')->toString();
        $dateTo = $request->string('date_to')->toString();

        $query = Payment::query()
            ->with(['appointment.patient', 'clinic'])
            ->orderByDesc('paid_at')
            ->orderByDesc('created_at');

        if ($status !== '') {
            $query->where('status', $status);
        }

        if ($clinicId) {
            $query->where('clinic_id', $clinicId);
        }

        if ($dateFrom !== '') {
            $query->whereDate('paid_at', '>=', $dateFrom);
        }

        if ($dateTo !== '') {
            $query->whereDate('paid_at', '<=', $dateTo);
        }

        $payments = $query
            ->paginate(10)
            ->withQueryString();

        $clinics = Clinic::query()
            ->orderBy('name')
            ->get(['id', 'name']);

        return Inertia::render('Finance/Payments/Index', [
            'payments' => $payments,
            'clinics' => $clinics,
            'filters' => [
                'status' => $status,
                'clinic_id' => $clinicId ?: null,
                'date_from' => $dateFrom,
                'date_to' => $dateTo,
            ],
        ]);
    }

    public function create(Request $request, Appointment $appointment): Response
    {
        $user = $request->user();

        if (! $user || ! $user->hasAnyRole(['admin', 'recepcionista'])) {
            abort(403);
        }

        $appointment->load(['patient', 'clinic']);

        $existingPayment = Payment::where('appointment_id', $appointment->id)->first();

        return Inertia::render('Finance/Payments/Create', [
            'appointment' => $appointment,
            'existingPayment' => $existingPayment,
        ]);
    }

    public function store(Request $request, Appointment $appointment): RedirectResponse
    {
        $user = $request->user();

        if (! $user || ! $user->hasAnyRole(['admin', 'recepcionista'])) {
            abort(403);
        }

        $appointment->loadMissing(['patient', 'clinic']);

        $data = $request->validate([
            'amount' => ['required', 'numeric', 'min:0.01', 'max:999999.99'],
            'method' => ['required', 'string', 'in:dinheiro,cartao_credito,cartao_debito,pix,convenio'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $existingPayment = Payment::where('appointment_id', $appointment->id)->first();

        if ($existingPayment) {
            $existingPayment->update([
                'amount' => $data['amount'],
                'method' => $data['method'],
                'status' => 'pago',
                'paid_at' => now(),
                'notes' => $data['notes'] ?? null,
            ]);
        } else {
            Payment::create([
                'appointment_id' => $appointment->id,
                'patient_id' => $appointment->patient_id,
                'clinic_id' => $appointment->clinic_id,
                'amount' => $data['amount'],
                'method' => $data['method'],
                'status' => 'pago',
                'paid_at' => now(),
                'notes' => $data['notes'] ?? null,
            ]);
        }

        if ($appointment->status === 'agendada' || $appointment->status === 'confirmada') {
            $appointment->status = 'confirmada';
            $appointment->save();
        }

        return redirect()
            ->route('appointments.index')
            ->with('success', 'Pagamento registrado com sucesso.');
    }
}
