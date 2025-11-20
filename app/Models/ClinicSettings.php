<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ClinicSettings extends Model
{
    use HasFactory;

    protected $fillable = [
        'clinic_id',
        'appointment_duration',
        'allow_patient_cancel',
        'cancel_hours_before',
        'timezone',
        'enable_sms_reminders',
        'enable_email_reminders',
    ];

    protected $casts = [
        'appointment_duration' => 'integer',
        'allow_patient_cancel' => 'boolean',
        'cancel_hours_before' => 'integer',
        'enable_sms_reminders' => 'boolean',
        'enable_email_reminders' => 'boolean',
    ];

    public function clinic()
    {
        return $this->belongsTo(Clinic::class);
    }
}
