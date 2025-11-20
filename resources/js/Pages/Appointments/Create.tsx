import { FormEventHandler } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';

interface SimpleEntity {
    id: number;
    name: string;
}

interface CreateAppointmentPageProps {
    patients: SimpleEntity[];
    doctors: SimpleEntity[];
    clinics: SimpleEntity[];
    prefill: {
        patient_id: number;
        doctor_id: number;
        clinic_id: number;
        type: string;
        duration: number;
    } | null;
}

export default function AppointmentsCreate() {
    const { patients, doctors, clinics, prefill } = usePage().props as unknown as CreateAppointmentPageProps;

    const { data, setData, post, processing, errors } = useForm({
        patient_id: prefill?.patient_id?.toString() ?? '',
        doctor_id: prefill?.doctor_id?.toString() ?? '',
        clinic_id: prefill?.clinic_id?.toString() ?? '',
        scheduled_at: '',
        duration: prefill?.duration ?? 30,
        type: prefill?.type ?? 'presencial',
        notes: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('appointments.store'));
    };

    return (
        <AppLayout
            title="Novo agendamento"
            subtitle="Agende uma nova consulta para o paciente."
            rightSlot={
                <Link
                    href={route('appointments.index')}
                    className="text-sm font-medium text-gray-600 hover:text-gray-900"
                >
                    Voltar para lista
                </Link>
            }
        >
            <Head title="Novo agendamento" />

            <div className="max-w-3xl">
                {prefill && (
                    <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
                        Este é um reagendamento. Paciente, médico, clínica, tipo e duração foram preenchidos com base no
                        agendamento anterior.
                    </div>
                )}

                <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
                    <form onSubmit={submit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Paciente</label>
                                <select
                                    value={data.patient_id}
                                    onChange={(e) => setData('patient_id', e.target.value)}
                                    className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                        errors.patient_id ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                    }`}
                                    required
                                >
                                    <option value="">Selecione um paciente</option>
                                    {patients.map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.name}
                                        </option>
                                    ))}
                                </select>
                                {errors.patient_id && (
                                    <p className="mt-1 text-xs text-red-600">{errors.patient_id}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Médico</label>
                                <select
                                    value={data.doctor_id}
                                    onChange={(e) => setData('doctor_id', e.target.value)}
                                    className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                        errors.doctor_id ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                    }`}
                                    required
                                >
                                    <option value="">Selecione um médico</option>
                                    {doctors.map((d) => (
                                        <option key={d.id} value={d.id}>
                                            {d.name}
                                        </option>
                                    ))}
                                </select>
                                {errors.doctor_id && (
                                    <p className="mt-1 text-xs text-red-600">{errors.doctor_id}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Clínica</label>
                                <select
                                    value={data.clinic_id}
                                    onChange={(e) => setData('clinic_id', e.target.value)}
                                    className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                        errors.clinic_id ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                    }`}
                                    required
                                >
                                    <option value="">Selecione uma clínica</option>
                                    {clinics.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.name}
                                        </option>
                                    ))}
                                </select>
                                {errors.clinic_id && (
                                    <p className="mt-1 text-xs text-red-600">{errors.clinic_id}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Data e horário</label>
                                <input
                                    type="datetime-local"
                                    value={data.scheduled_at}
                                    onChange={(e) => setData('scheduled_at', e.target.value)}
                                    className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                        errors.scheduled_at ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                    }`}
                                    required
                                />
                                {errors.scheduled_at && (
                                    <p className="mt-1 text-xs text-red-600">{errors.scheduled_at}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Duração (minutos)</label>
                                <input
                                    type="number"
                                    value={data.duration}
                                    min={10}
                                    max={240}
                                    onChange={(e) => setData('duration', Number(e.target.value) || 0)}
                                    className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                        errors.duration ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                    }`}
                                    required
                                />
                                {errors.duration && (
                                    <p className="mt-1 text-xs text-red-600">{errors.duration}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de consulta</label>
                                <select
                                    value={data.type}
                                    onChange={(e) => setData('type', e.target.value)}
                                    className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                        errors.type ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                    }`}
                                    required
                                >
                                    <option value="presencial">Presencial</option>
                                    <option value="teleconsulta">Teleconsulta</option>
                                    <option value="retorno">Retorno</option>
                                    <option value="primeira_consulta">Primeira consulta</option>
                                </select>
                                {errors.type && (
                                    <p className="mt-1 text-xs text-red-600">{errors.type}</p>
                                )}
                            </div>
                        </div>

                        <div className="border-t border-gray-200 pt-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Observações</label>
                            <textarea
                                value={data.notes}
                                onChange={(e) => setData('notes', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                rows={3}
                                placeholder="Informações adicionais relevantes para a consulta"
                            />
                            {errors.notes && (
                                <p className="mt-1 text-xs text-red-600">{errors.notes}</p>
                            )}
                        </div>

                        <div className="border-t border-gray-200 pt-4 flex items-center justify-between">
                            <p className="text-xs text-gray-500">
                                O status inicial será <span className="font-semibold">agendada</span>.
                            </p>
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex items-center px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {processing ? 'Salvando...' : 'Salvar agendamento'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
