<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('teleconsultation_signals', function (Blueprint $table) {
            $table->id();

            $table->foreignId('teleconsultation_session_id')
                ->constrained('teleconsultation_sessions')
                ->onDelete('cascade');

            $table->string('sender_role', 20); // doctor, patient
            $table->string('type', 20); // offer, answer, candidate
            $table->jsonb('payload');

            $table->timestamps();

            $table->index(['teleconsultation_session_id', 'id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('teleconsultation_signals');
    }
};
