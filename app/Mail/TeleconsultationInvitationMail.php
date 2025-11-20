<?php

namespace App\Mail;

use App\Models\Appointment;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class TeleconsultationInvitationMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public Appointment $appointment,
        public string $joinUrl,
    ) {
    }

    public function build(): self
    {
        return $this->subject('Convite para teleconsulta')
            ->view('emails.teleconsultation_invitation')
            ->with([
                'appointment' => $this->appointment,
                'joinUrl' => $this->joinUrl,
            ]);
    }
}
