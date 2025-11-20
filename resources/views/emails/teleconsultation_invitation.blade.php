<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <title>Convite para teleconsulta</title>
</head>
<body>
<p>Olá {{ $appointment->patient->name }},</p>

<p>Você tem uma teleconsulta agendada com o(a) Dr(a). {{ $appointment->doctor->name }} na clínica {{ $appointment->clinic->name }}.</p>

<p><strong>Data e hora:</strong> {{ $appointment->scheduled_at->format('d/m/Y H:i') }}</p>

<p>Para entrar na teleconsulta no horário agendado, acesse o link abaixo:</p>

<p><a href="{{ $joinUrl }}" target="_blank" rel="noopener noreferrer">Entrar na teleconsulta</a></p>

<p>Se você não reconhece este agendamento, ignore este e-mail.</p>

<p>Atenciosamente,<br>
{{ config('app.name') }}</p>
</body>
</html>
