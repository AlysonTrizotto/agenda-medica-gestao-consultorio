<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('clinic_settings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('clinic_id')->constrained('clinics')->onDelete('cascade');

            // Configurações de agenda
            $table->unsignedInteger('appointment_duration')->default(30); // minutos
            $table->boolean('allow_patient_cancel')->default(true);
            $table->unsignedInteger('cancel_hours_before')->default(24);
            $table->string('timezone')->default('America/Sao_Paulo');

            // Flags adicionais
            $table->boolean('enable_sms_reminders')->default(false);
            $table->boolean('enable_email_reminders')->default(true);

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('clinic_settings');
    }
};
