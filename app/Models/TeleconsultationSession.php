<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TeleconsultationSession extends Model
{
    use HasFactory;

    protected $fillable = [
        'appointment_id',
        'patient_id',
        'doctor_id',
        'clinic_id',
        'room_id',
        'patient_token',
        'status',
        'doctor_joined_at',
        'patient_joined_at',
        'started_at',
        'ended_at',
    ];

    protected $casts = [
        'doctor_joined_at' => 'datetime',
        'patient_joined_at' => 'datetime',
        'started_at' => 'datetime',
        'ended_at' => 'datetime',
    ];

    public function appointment()
    {
        return $this->belongsTo(Appointment::class);
    }

    public function patient()
    {
        return $this->belongsTo(Patient::class);
    }

    public function doctor()
    {
        return $this->belongsTo(User::class, 'doctor_id');
    }

    public function clinic()
    {
        return $this->belongsTo(Clinic::class);
    }

    public function signals()
    {
        return $this->hasMany(TeleconsultationSignal::class, 'teleconsultation_session_id');
    }
}
