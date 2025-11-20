<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TeleconsultationSignal extends Model
{
    use HasFactory;

    protected $fillable = [
        'teleconsultation_session_id',
        'sender_role',
        'type',
        'payload',
    ];

    protected $casts = [
        'payload' => 'array',
    ];

    public function session()
    {
        return $this->belongsTo(TeleconsultationSession::class, 'teleconsultation_session_id');
    }
}
