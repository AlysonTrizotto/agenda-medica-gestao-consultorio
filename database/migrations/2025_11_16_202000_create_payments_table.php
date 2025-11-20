<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();

            $table->foreignId('appointment_id')->constrained()->onDelete('cascade');
            $table->foreignId('patient_id')->constrained()->onDelete('cascade');
            $table->foreignId('clinic_id')->constrained()->onDelete('cascade');

            $table->decimal('amount', 10, 2);
            $table->string('method', 30); // dinheiro, cartao_credito, cartao_debito, pix, convenio
            $table->string('status', 20)->default('pendente'); // pendente, pago
            $table->timestamp('paid_at')->nullable();

            $table->text('notes')->nullable();

            $table->timestamps();

            $table->unique('appointment_id');
            $table->index(['patient_id', 'clinic_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};
