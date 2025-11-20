import { FormEventHandler, useState } from 'react';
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

interface MedicationForm {
    name: string;
    dosage: string;
    frequency: string;
    duration: string;
    instructions: string;
}

interface Prescription {
    id: number;
    issue_date: string;
    type: string;
    medications: MedicationForm[];
    notes?: string | null;
}

interface PrescriptionsPageProps {
    appointment: AppointmentSummary;
    prescriptions: Prescription[];
}

export default function PrescriptionsPage() {
    const { appointment, prescriptions } = usePage().props as unknown as PrescriptionsPageProps;

    const [medications, setMedications] = useState<MedicationForm[]>([
        { name: '', dosage: '', frequency: '', duration: '', instructions: '' },
    ]);

    const { data, setData, post, processing, errors } = useForm({
        type: 'comum',
        notes: '',
        medications: medications as MedicationForm[],
    });

    const addMedication = () => {
        setMedications((prev) => [
            ...prev,
            { name: '', dosage: '', frequency: '', duration: '', instructions: '' },
        ]);
    };

    const updateMedicationField = (index: number, field: keyof MedicationForm, value: string) => {
        const updated = medications.map((m, i) => (i === index ? { ...m, [field]: value } : m));
        setMedications(updated);
        setData('medications', updated as any);
    };

    const removeMedication = (index: number) => {
        const updated = medications.filter((_, i) => i !== index);
        setMedications(updated.length > 0 ? updated : [
            { name: '', dosage: '', frequency: '', duration: '', instructions: '' },
        ]);
        setData('medications', (updated.length > 0 ? updated : [
            { name: '', dosage: '', frequency: '', duration: '', instructions: '' },
        ]) as any);
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('appointments.prescriptions.store', appointment.id));
    };

    const scheduledAt = new Date(appointment.scheduled_at);

    return (
        <AppLayout
            title="Receitas"
            subtitle="Emissão de receitas vinculadas à consulta."
            rightSlot={
                <Link
                    href={route('appointments.index')}
                    className="text-sm font-medium text-gray-600 hover:text-gray-900"
                >
                    Voltar para agendamentos
                </Link>
            }
        >
            <Head title="Receitas" />

            {(usePage().props as any)?.flash?.success && (
                <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-xs text-green-800">
                    {(usePage().props as any).flash.success}
                </div>
            )}

            <div className="max-w-5xl space-y-6">
                {/* Cabeçalho da consulta */}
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

                {/* Formulário de nova receita */}
                <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
                    <form onSubmit={submit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de receita</label>
                                <select
                                    value={data.type}
                                    onChange={(e) => setData('type', e.target.value)}
                                    className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                        errors.type ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                    }`}
                                    required
                                >
                                    <option value="comum">Comum</option>
                                    <option value="controlada">Controlada</option>
                                    <option value="antimicrobiano">Antimicrobiano</option>
                                </select>
                                {errors.type && (
                                    <p className="mt-1 text-xs text-red-600">{errors.type}</p>
                                )}
                            </div>
                        </div>

                        <div className="border-t border-gray-200 pt-4">
                            <div className="flex items-center justify-between mb-3">
                                <h2 className="text-sm font-semibold text-gray-800">Medicamentos</h2>
                                <button
                                    type="button"
                                    onClick={addMedication}
                                    className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-medium border border-gray-200 hover:border-blue-300 hover:text-blue-700"
                                >
                                    Adicionar medicamento
                                </button>
                            </div>

                            {errors.medications && (
                                <p className="mb-2 text-xs text-red-600">{errors.medications as any}</p>
                            )}

                            <div className="space-y-4">
                                {medications.map((med, index) => (
                                    <div
                                        key={index}
                                        className="border border-gray-200 rounded-lg p-3 bg-gray-50 space-y-2"
                                    >
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="flex-1">
                                                <label className="block text-xs font-medium text-gray-700 mb-1">Nome do medicamento</label>
                                                <input
                                                    type="text"
                                                    value={med.name}
                                                    onChange={(e) =>
                                                        updateMedicationField(index, 'name', e.target.value)
                                                    }
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                    required
                                                />
                                            </div>
                                            {medications.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => removeMedication(index)}
                                                    className="mt-5 inline-flex items-center px-2 py-1 rounded-lg text-[11px] font-medium border border-gray-200 hover:border-red-300 hover:text-red-700"
                                                >
                                                    Remover
                                                </button>
                                            )}
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                                            <div>
                                                <label className="block text-xs font-medium text-gray-700 mb-1">Posologia</label>
                                                <input
                                                    type="text"
                                                    value={med.dosage}
                                                    onChange={(e) =>
                                                        updateMedicationField(index, 'dosage', e.target.value)
                                                    }
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-medium text-gray-700 mb-1">Frequência</label>
                                                <input
                                                    type="text"
                                                    value={med.frequency}
                                                    onChange={(e) =>
                                                        updateMedicationField(index, 'frequency', e.target.value)
                                                    }
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-medium text-gray-700 mb-1">Duração</label>
                                                <input
                                                    type="text"
                                                    value={med.duration}
                                                    onChange={(e) =>
                                                        updateMedicationField(index, 'duration', e.target.value)
                                                    }
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-medium text-gray-700 mb-1">Instruções</label>
                                                <input
                                                    type="text"
                                                    value={med.instructions}
                                                    onChange={(e) =>
                                                        updateMedicationField(index, 'instructions', e.target.value)
                                                    }
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="border-t border-gray-200 pt-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Observações gerais</label>
                            <textarea
                                value={data.notes}
                                onChange={(e) => setData('notes', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                rows={3}
                                placeholder="Recomendações adicionais ao paciente"
                            />
                            {errors.notes && (
                                <p className="mt-1 text-xs text-red-600">{errors.notes}</p>
                            )}
                        </div>

                        <div className="border-t border-gray-200 pt-4 flex items-center justify-between">
                            <p className="text-xs text-gray-500">
                                A receita será vinculada à consulta selecionada.
                            </p>
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex items-center px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {processing ? 'Emitindo...' : 'Emitir receita'}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Lista de receitas emitidas */}
                <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
                    <h2 className="text-sm font-semibold text-gray-800 mb-4">Receitas emitidas</h2>

                    {prescriptions.length === 0 && (
                        <p className="text-sm text-gray-500">Nenhuma receita emitida para esta consulta.</p>
                    )}

                    <div className="space-y-4">
                        {prescriptions.map((prescription) => (
                            <div
                                key={prescription.id}
                                className="border border-gray-200 rounded-lg p-4 text-sm bg-gray-50"
                            >
                                <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-3 gap-2">
                                    <div>
                                        <p className="text-xs uppercase text-gray-500 font-semibold mb-1">
                                            Data de emissão
                                        </p>
                                        <p className="text-sm text-gray-900 font-medium">
                                            {new Date(prescription.issue_date).toLocaleDateString('pt-BR')}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs uppercase text-gray-500 font-semibold mb-1">
                                            Tipo
                                        </p>
                                        <p className="text-sm text-gray-900 font-medium">
                                            {prescription.type}
                                        </p>
                                    </div>
                                </div>

                                <div className="border-t border-gray-200 pt-3">
                                    <p className="text-xs font-semibold text-gray-700 mb-2">Medicamentos</p>
                                    <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                                        {prescription.medications.map((med, index) => (
                                            <li key={index}>
                                                <span className="font-medium">{med.name}</span>
                                                {med.dosage && ` - ${med.dosage}`}
                                                {med.frequency && `, ${med.frequency}`}
                                                {med.duration && `, ${med.duration}`}
                                                {med.instructions && ` (${med.instructions})`}
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                {prescription.notes && (
                                    <div className="border-t border-gray-200 pt-3 mt-3">
                                        <p className="text-xs font-semibold text-gray-700 mb-1">Observações</p>
                                        <p className="text-sm text-gray-700">{prescription.notes}</p>
                                    </div>
                                )}

                                {/* Futuro: botão para visualizar/imprimir receita */}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
