import { FormEventHandler } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';

interface PersonSummary {
    id: number;
    name: string;
}

interface ClinicSummary {
    id: number;
    name: string;
}

interface AppointmentSummary {
    id: number;
    scheduled_at: string;
    patient?: PersonSummary;
    doctor?: PersonSummary;
    clinic?: ClinicSummary;
}

interface MedicalHistory {
    id?: number;
    chief_complaint?: string | null;
    diagnosis?: string | null;
    treatment?: string | null;
    notes?: string | null;
}

interface MedicalRecordPageProps {
    appointment: AppointmentSummary;
    medicalHistory: MedicalHistory;
}

export default function MedicalRecord() {
    const { appointment, medicalHistory } = usePage().props as unknown as MedicalRecordPageProps;

    const { data, setData, put, processing, errors } = useForm({
        chief_complaint: medicalHistory.chief_complaint || '',
        diagnosis: medicalHistory.diagnosis || '',
        treatment: medicalHistory.treatment || '',
        notes: medicalHistory.notes || '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        put(route('appointments.medical-record.update', appointment.id));
    };

    const scheduledAt = new Date(appointment.scheduled_at);

    return (
        <AppLayout
            title="Prontuário"
            subtitle="Registro clínico da consulta."
            rightSlot={
                <Link
                    href={route('appointments.index')}
                    className="text-sm font-medium text-gray-600 hover:text-gray-900"
                >
                    Voltar para agendamentos
                </Link>
            }
        >
            <Head title="Prontuário" />

            <div className="max-w-4xl space-y-4">
                <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4 text-sm">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                        <div>
                            <p className="text-xs uppercase text-gray-500 font-semibold mb-1">Paciente</p>
                            <p className="text-sm text-gray-900 font-medium">
                                {appointment.patient?.name}
                            </p>
                        </div>
                        <div>
                            <p className="text-xs uppercase text-gray-500 font-semibold mb-1">Médico</p>
                            <p className="text-sm text-gray-900 font-medium">
                                {appointment.doctor?.name}
                            </p>
                        </div>
                        <div>
                            <p className="text-xs uppercase text-gray-500 font-semibold mb-1">Clínica</p>
                            <p className="text-sm text-gray-900 font-medium">
                                {appointment.clinic?.name}
                            </p>
                        </div>
                        <div>
                            <p className="text-xs uppercase text-gray-500 font-semibold mb-1">Data / Hora</p>
                            <p className="text-sm text-gray-900 font-medium">
                                {scheduledAt.toLocaleString('pt-BR')}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
                    <form onSubmit={submit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Queixa principal</label>
                            <textarea
                                value={data.chief_complaint}
                                onChange={(e) => setData('chief_complaint', e.target.value)}
                                className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                    errors.chief_complaint ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                }`}
                                rows={3}
                            />
                            {errors.chief_complaint && (
                                <p className="mt-1 text-xs text-red-600">{errors.chief_complaint}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Diagnóstico</label>
                            <textarea
                                value={data.diagnosis}
                                onChange={(e) => setData('diagnosis', e.target.value)}
                                className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                    errors.diagnosis ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                }`}
                                rows={3}
                            />
                            {errors.diagnosis && (
                                <p className="mt-1 text-xs text-red-600">{errors.diagnosis}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Conduta / Tratamento</label>
                            <textarea
                                value={data.treatment}
                                onChange={(e) => setData('treatment', e.target.value)}
                                className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                    errors.treatment ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                }`}
                                rows={4}
                            />
                            {errors.treatment && (
                                <p className="mt-1 text-xs text-red-600">{errors.treatment}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Observações adicionais</label>
                            <textarea
                                value={data.notes}
                                onChange={(e) => setData('notes', e.target.value)}
                                className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                    errors.notes ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                }`}
                                rows={3}
                            />
                            {errors.notes && (
                                <p className="mt-1 text-xs text-red-600">{errors.notes}</p>
                            )}
                        </div>

                        <div className="border-t border-gray-200 pt-4 flex items-center justify-between">
                            <p className="text-xs text-gray-500">
                                Apenas médicos e administradores podem visualizar e editar este prontuário.
                            </p>
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex items-center px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {processing ? 'Salvando...' : 'Salvar prontuário'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
