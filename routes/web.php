<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Cache;
use Inertia\Inertia;
use App\Http\Controllers\ClinicController;
use App\Http\Controllers\ProfessionalController;
use App\Http\Controllers\PasswordChangeController;
use App\Http\Controllers\PatientController;
use App\Http\Controllers\AppointmentController;
use App\Http\Controllers\MedicalHistoryController;
use App\Http\Controllers\PrescriptionController;
use App\Http\Controllers\TeleconsultationController;
use App\Http\Controllers\PaymentController;

// Página inicial - Landing page
Route::get('/', function () {
    return Inertia::render('Welcome');
});

// Sobre o sistema
Route::get('/about', function () {
    return Inertia::render('Dashboard');
});

// Rotas autenticadas
Route::middleware(['auth', 'verified', 'force.password.change'])->group(function () {
    Route::get('/dashboard', function () {
        return Inertia::render('Dashboard', [
            'user' => auth()->user()->load('roles'),
        ]);
    })->name('dashboard');

    // Troca de senha obrigatória / opcional
    Route::get('/password/change', [PasswordChangeController::class, 'edit'])
        ->name('password.change.form');

    Route::post('/password/change', [PasswordChangeController::class, 'update'])
        ->name('password.change.update');

    // Clínicas
    Route::resource('clinics', ClinicController::class)
        ->parameters(['clinics' => 'clinic'])
        ->except(['show']);

    // Pacientes
    Route::resource('patients', PatientController::class)
        ->parameters(['patients' => 'patient'])
        ->except(['show']);

    // Agendamentos (visão geral e gerenciamento)
    Route::get('/appointments', [AppointmentController::class, 'index'])
        ->name('appointments.index');

    Route::get('/appointments/create', [AppointmentController::class, 'create'])
        ->name('appointments.create');

    Route::post('/appointments', [AppointmentController::class, 'store'])
        ->name('appointments.store');

    Route::get('/appointments/{appointment}/edit', [AppointmentController::class, 'edit'])
        ->name('appointments.edit');

    Route::put('/appointments/{appointment}', [AppointmentController::class, 'update'])
        ->name('appointments.update');

    Route::post('/appointments/{appointment}/change-status', [AppointmentController::class, 'changeStatus'])
        ->name('appointments.change-status');

    // Teleconsulta vinculada ao agendamento
    Route::post('/appointments/{appointment}/teleconsultations/start', [TeleconsultationController::class, 'start'])
        ->name('teleconsultations.start');

    Route::post('/appointments/{appointment}/teleconsultations/resend', [TeleconsultationController::class, 'resend'])
        ->name('teleconsultations.resend');

    Route::get('/appointments/{appointment}/teleconsultations/room', [TeleconsultationController::class, 'doctorRoom'])
        ->name('teleconsultations.doctor.room');

    Route::post('/appointments/{appointment}/teleconsultations/end', [TeleconsultationController::class, 'end'])
        ->name('teleconsultations.end');

    // Prontuário vinculado ao agendamento
    Route::get('/appointments/{appointment}/medical-record', [MedicalHistoryController::class, 'edit'])
        ->name('appointments.medical-record.edit');

    Route::put('/appointments/{appointment}/medical-record', [MedicalHistoryController::class, 'update'])
        ->name('appointments.medical-record.update');

    // Receitas vinculadas ao agendamento
    Route::get('/appointments/{appointment}/prescriptions', [PrescriptionController::class, 'index'])
        ->name('appointments.prescriptions.index');

    Route::post('/appointments/{appointment}/prescriptions', [PrescriptionController::class, 'store'])
        ->name('appointments.prescriptions.store');

    // Pagamentos
    Route::get('/payments', [PaymentController::class, 'index'])
        ->name('payments.index');

    Route::get('/appointments/{appointment}/payments/create', [PaymentController::class, 'create'])
        ->name('appointments.payments.create');

    Route::post('/appointments/{appointment}/payments', [PaymentController::class, 'store'])
        ->name('appointments.payments.store');

    // Profissionais (visão administrativa geral)
    Route::get('/admin/professionals', [ProfessionalController::class, 'index'])
        ->name('admin.professionals.index');

    Route::get('/admin/professionals/create', [ProfessionalController::class, 'create'])
        ->name('admin.professionals.create');

    Route::post('/admin/professionals', [ProfessionalController::class, 'store'])
        ->name('admin.professionals.store');

    Route::get('/admin/professionals/{user}/edit', [ProfessionalController::class, 'edit'])
        ->name('admin.professionals.edit');

    Route::put('/admin/professionals/{user}', [ProfessionalController::class, 'update'])
        ->name('admin.professionals.update');

    Route::post('/admin/professionals/{user}/toggle-status', [ProfessionalController::class, 'toggleStatus'])
        ->name('admin.professionals.toggle-status');
});

// Teleconsulta - entrada do paciente via link
Route::get('/teleconsultations/join/{token}', [TeleconsultationController::class, 'patientRoom'])
    ->name('teleconsultations.patient.join');

// Teleconsulta - sinalização WebRTC (médico e paciente)
Route::post('/teleconsultations/{roomId}/signals', [TeleconsultationController::class, 'storeSignal'])
    ->name('teleconsultations.signals.store');

Route::get('/teleconsultations/{roomId}/signals', [TeleconsultationController::class, 'fetchSignals'])
    ->name('teleconsultations.signals.fetch');

// Rota de teste/health check
Route::get('/test', function () {
    return response()->json([
        'status' => 'OK',
        'message' => 'Laravel + Inertia configurado com sucesso!',
        'environment' => app()->environment(),
        'php_version' => PHP_VERSION,
        'laravel_version' => app()->version(),
        'packages' => [
            'inertia' => class_exists('Inertia\\Inertia') ? 'Instalado' : 'Não instalado',
            'fortify' => class_exists('Laravel\\Fortify\\Fortify') ? 'Instalado' : 'Não instalado',
            'ziggy' => class_exists('Tighten\\Ziggy\\Output\\Script') ? 'Instalado' : 'Não instalado',
        ],
        'database' => [
            'connection' => config('database.default'),
            'connected' => DB::connection()->getPdo() ? 'Conectado' : 'Desconectado',
        ],
        'cache' => [
            'driver' => config('cache.default'),
        ],
    ]);
});
