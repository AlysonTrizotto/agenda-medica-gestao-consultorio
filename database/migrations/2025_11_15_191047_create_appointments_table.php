<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('appointments', function (Blueprint $table) {
            $table->id();

            $table->unsignedBigInteger('patient_id');
            $table->unsignedBigInteger('doctor_id'); // user_id do médico
            $table->unsignedBigInteger('clinic_id');

            $table->timestamp('scheduled_at');
            $table->integer('duration')->default(30); // minutos
            $table->string('type', 30)->default('presencial');
            $table->string('status', 30)->default('agendada');

            $table->text('notes')->nullable();
            $table->text('cancellation_reason')->nullable();

            $table->unsignedBigInteger('created_by'); // user_id que criou o agendamento

            $table->timestamps();

            $table->index('scheduled_at');
            $table->index('doctor_id');
            $table->index('clinic_id');
            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('appointments');
    }
};
