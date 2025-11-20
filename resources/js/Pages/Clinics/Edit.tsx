import { FormEventHandler } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';

interface Clinic {
    id: number;
    name: string;
    cnpj: string;
    email?: string;
    phone?: string;
    address_street?: string;
    address_number?: string;
    address_complement?: string;
    address_district?: string;
    address_city?: string;
    address_state?: string;
    address_zipcode?: string;
    active: boolean;
}

interface EditClinicPageProps {
    clinic: Clinic;
}

const onlyDigits = (value: string): string => value.replace(/\D/g, '');

const formatCNPJ = (value: string): string => {
    const digits = onlyDigits(value).slice(0, 14);
    if (digits.length <= 2) return digits;
    if (digits.length <= 5) return `${digits.slice(0, 2)}.${digits.slice(2)}`;
    if (digits.length <= 8) return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5)}`;
    if (digits.length <= 12) {
        return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8)}`;
    }
    return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8, 12)}-${digits.slice(
        12,
        14,
    )}`;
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

export default function ClinicsEdit() {
    const { clinic } = usePage().props as unknown as EditClinicPageProps;

    const { data, setData, put, processing, errors } = useForm({
        name: clinic.name || '',
        cnpj: clinic.cnpj || '',
        email: clinic.email || '',
        phone: clinic.phone || '',
        address_street: clinic.address_street || '',
        address_number: clinic.address_number || '',
        address_complement: clinic.address_complement || '',
        address_district: clinic.address_district || '',
        address_city: clinic.address_city || '',
        address_state: clinic.address_state || '',
        address_zipcode: clinic.address_zipcode || '',
        active: clinic.active,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        put(route('clinics.update', clinic.id));
    };

    return (
        <AppLayout
            title="Editar clínica"
            subtitle="Atualize as informações da clínica."
            rightSlot={
                <Link
                    href={route('clinics.index')}
                    className="text-sm font-medium text-gray-600 hover:text-gray-900"
                >
                    Voltar para lista
                </Link>
            }
        >
            <Head title="Editar Clínica" />

            <div className="max-w-3xl">
                <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
                    <form onSubmit={submit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Nome da clínica
                                    </label>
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
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        CNPJ
                                    </label>
                                    <input
                                        type="text"
                                        value={formatCNPJ(data.cnpj)}
                                        onChange={(e) =>
                                            setData('cnpj', e.target.value.replace(/\D/g, '').slice(0, 14))
                                        }
                                        className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                            errors.cnpj ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                        }`}
                                        placeholder="Somente números"
                                        required
                                    />
                                    {errors.cnpj && (
                                        <p className="mt-1 text-xs text-red-600">{errors.cnpj}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        E-mail
                                    </label>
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

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Telefone
                                    </label>
                                    <input
                                        type="text"
                                        value={formatPhone(data.phone)}
                                        onChange={(e) =>
                                            setData('phone', e.target.value.replace(/\D/g, '').slice(0, 11))
                                        }
                                        className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                            errors.phone ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                        }`}
                                    />
                                    {errors.phone && (
                                        <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
                                    )}
                                </div>
                            </div>

                            <div className="border-t border-gray-200 pt-4">
                                <h2 className="text-sm font-semibold text-gray-800 mb-3">Endereço</h2>
                                <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                                    <div className="md:col-span-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Logradouro
                                        </label>
                                        <input
                                            type="text"
                                            value={data.address_street}
                                            onChange={(e) => setData('address_street', e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        />
                                    </div>

                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Número
                                        </label>
                                        <input
                                            type="text"
                                            value={data.address_number}
                                            onChange={(e) => setData('address_number', e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        />
                                    </div>

                                    <div className="md:col-span-3">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Complemento
                                        </label>
                                        <input
                                            type="text"
                                            value={data.address_complement}
                                            onChange={(e) => setData('address_complement', e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        />
                                    </div>

                                    <div className="md:col-span-3">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Bairro
                                        </label>
                                        <input
                                            type="text"
                                            value={data.address_district}
                                            onChange={(e) => setData('address_district', e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        />
                                    </div>

                                    <div className="md:col-span-3">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Cidade
                                        </label>
                                        <input
                                            type="text"
                                            value={data.address_city}
                                            onChange={(e) => setData('address_city', e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            UF
                                        </label>
                                        <input
                                            type="text"
                                            value={data.address_state}
                                            onChange={(e) => setData('address_state', e.target.value.toUpperCase().slice(0, 2))}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            maxLength={2}
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            CEP
                                        </label>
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
                                        Clínica ativa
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
