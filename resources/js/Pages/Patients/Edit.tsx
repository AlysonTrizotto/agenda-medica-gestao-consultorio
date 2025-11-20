import { FormEventHandler } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';

const onlyDigits = (value: string): string => value.replace(/\D/g, '');

const formatCPF = (value: string): string => {
    const digits = onlyDigits(value).slice(0, 11);
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
    if (digits.length <= 9) {
        return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
    }
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9, 11)}`;
};

const formatPhone = (value: string): string => {
    const digits = onlyDigits(value).slice(0, 11);
    if (digits.length === 0) return '';
    if (digits.length <= 2) return `(${digits}`;
    if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    if (digits.length <= 10) {
        return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    }
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
};

const formatCEP = (value: string): string => {
    const digits = onlyDigits(value).slice(0, 8);
    if (digits.length <= 5) return digits;
    return `${digits.slice(0, 5)}-${digits.slice(5)}`;
};

interface Patient {
    id: number;
    name: string;
    cpf: string;
    birth_date: string;
    gender: string | null;
    phone: string;
    email?: string | null;
    address_street?: string | null;
    address_number?: string | null;
    address_complement?: string | null;
    address_district?: string | null;
    address_city?: string | null;
    address_state?: string | null;
    address_zipcode?: string | null;
    sus_card?: string | null;
    emergency_contact_name?: string | null;
    emergency_contact_phone?: string | null;
    allergies?: string | null;
    chronic_conditions?: string | null;
    active: boolean;
}

interface EditPatientPageProps {
    patient: Patient;
}

export default function PatientsEdit() {
    const { patient } = usePage().props as unknown as EditPatientPageProps;

    const { data, setData, put, processing, errors } = useForm({
        name: patient.name || '',
        cpf: patient.cpf || '',
        birth_date: patient.birth_date || '',
        gender: patient.gender || '',
        phone: patient.phone || '',
        email: patient.email || '',
        address_street: patient.address_street || '',
        address_number: patient.address_number || '',
        address_complement: patient.address_complement || '',
        address_district: patient.address_district || '',
        address_city: patient.address_city || '',
        address_state: patient.address_state || '',
        address_zipcode: patient.address_zipcode || '',
        sus_card: patient.sus_card || '',
        emergency_contact_name: patient.emergency_contact_name || '',
        emergency_contact_phone: patient.emergency_contact_phone || '',
        allergies: patient.allergies || '',
        chronic_conditions: patient.chronic_conditions || '',
        active: patient.active,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        put(route('patients.update', patient.id));
    };

    return (
        <AppLayout
            title="Editar paciente"
            subtitle="Atualização dos dados cadastrais do paciente."
            rightSlot={
                <Link
                    href={route('patients.index')}
                    className="text-sm font-medium text-gray-600 hover:text-gray-900"
                >
                    Voltar para lista
                </Link>
            }
        >
            <Head title="Editar paciente" />

            <div className="max-w-3xl">
                <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
                    <form onSubmit={submit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Nome completo</label>
                                <input
                                    type="text"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                        errors.name ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                    }`}
                                    required
                                />
                                {errors.name && (
                                    <p className="mt-1 text-xs text-red-600">{errors.name}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">CPF</label>
                                <input
                                    type="text"
                                    value={formatCPF(data.cpf)}
                                    onChange={(e) =>
                                        setData('cpf', e.target.value.replace(/\D/g, '').slice(0, 11))
                                    }
                                    className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                        errors.cpf ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                    }`}
                                    placeholder="Somente números"
                                    required
                                />
                                {errors.cpf && (
                                    <p className="mt-1 text-xs text-red-600">{errors.cpf}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Data de nascimento</label>
                                <input
                                    type="date"
                                    value={data.birth_date}
                                    onChange={(e) => setData('birth_date', e.target.value)}
                                    className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                        errors.birth_date ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                    }`}
                                    required
                                />
                                {errors.birth_date && (
                                    <p className="mt-1 text-xs text-red-600">{errors.birth_date}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Gênero</label>
                                <select
                                    value={data.gender}
                                    onChange={(e) => setData('gender', e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                                >
                                    <option value="">Selecione</option>
                                    <option value="M">Masculino</option>
                                    <option value="F">Feminino</option>
                                    <option value="Outro">Outro</option>
                                </select>
                                {errors.gender && (
                                    <p className="mt-1 text-xs text-red-600">{errors.gender}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Telefone</label>
                                <input
                                    type="text"
                                    value={formatPhone(data.phone)}
                                    onChange={(e) =>
                                        setData('phone', e.target.value.replace(/\D/g, '').slice(0, 11))
                                    }
                                    className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                        errors.phone ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                    }`}
                                    placeholder="Somente números"
                                    required
                                />
                                {errors.phone && (
                                    <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">E-mail</label>
                                <input
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                        errors.email ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                    }`}
                                />
                                {errors.email && (
                                    <p className="mt-1 text-xs text-red-600">{errors.email}</p>
                                )}
                            </div>
                        </div>

                        <div className="border-t border-gray-200 pt-4">
                            <h2 className="text-sm font-semibold text-gray-800 mb-3">Endereço</h2>
                            <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                                <div className="md:col-span-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Logradouro</label>
                                    <input
                                        type="text"
                                        value={data.address_street}
                                        onChange={(e) => setData('address_street', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    />
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Número</label>
                                    <input
                                        type="text"
                                        value={data.address_number}
                                        onChange={(e) => setData('address_number', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    />
                                </div>

                                <div className="md:col-span-3">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Complemento</label>
                                    <input
                                        type="text"
                                        value={data.address_complement}
                                        onChange={(e) => setData('address_complement', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    />
                                </div>

                                <div className="md:col-span-3">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Bairro</label>
                                    <input
                                        type="text"
                                        value={data.address_district}
                                        onChange={(e) => setData('address_district', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    />
                                </div>

                                <div className="md:col-span-3">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Cidade</label>
                                    <input
                                        type="text"
                                        value={data.address_city}
                                        onChange={(e) => setData('address_city', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">UF</label>
                                    <input
                                        type="text"
                                        value={data.address_state}
                                        onChange={(e) =>
                                            setData('address_state', e.target.value.toUpperCase().slice(0, 2))
                                        }
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        maxLength={2}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">CEP</label>
                                    <input
                                        type="text"
                                        value={formatCEP(data.address_zipcode)}
                                        onChange={(e) =>
                                            setData(
                                                'address_zipcode',
                                                e.target.value.replace(/\D/g, '').slice(0, 8),
                                            )
                                        }
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="border-t border-gray-200 pt-4">
                            <h2 className="text-sm font-semibold text-gray-800 mb-3">Informações adicionais</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Cartão SUS</label>
                                    <input
                                        type="text"
                                        value={data.sus_card}
                                        onChange={(e) =>
                                            setData('sus_card', e.target.value.replace(/\D/g, '').slice(0, 15))
                                        }
                                        className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                            errors.sus_card ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                        }`}
                                        placeholder="Somente números"
                                    />
                                    {errors.sus_card && (
                                        <p className="mt-1 text-xs text-red-600">{errors.sus_card}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Contato de emergência</label>
                                    <input
                                        type="text"
                                        value={data.emergency_contact_name}
                                        onChange={(e) => setData('emergency_contact_name', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        placeholder="Nome do contato"
                                    />
                                    <input
                                        type="text"
                                        value={formatPhone(data.emergency_contact_phone)}
                                        onChange={(e) =>
                                            setData(
                                                'emergency_contact_phone',
                                                e.target.value.replace(/\D/g, '').slice(0, 11),
                                            )
                                        }
                                        className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        placeholder="Telefone do contato"
                                    />
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Alergias</label>
                                    <textarea
                                        value={data.allergies}
                                        onChange={(e) => setData('allergies', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        rows={3}
                                        placeholder="Descreva alergias conhecidas"
                                    />
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Condições crônicas</label>
                                    <textarea
                                        value={data.chronic_conditions}
                                        onChange={(e) => setData('chronic_conditions', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        rows={3}
                                        placeholder="Descreva doenças ou condições crônicas"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="border-t border-gray-200 pt-4 flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                                <input
                                    id="active"
                                    type="checkbox"
                                    checked={data.active}
                                    onChange={(e) => setData('active', e.target.checked)}
                                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                />
                                <label htmlFor="active" className="text-sm text-gray-700">
                                    Paciente ativo
                                </label>
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex items-center px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {processing ? 'Salvando...' : 'Salvar alterações'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
