import { FormEventHandler, useEffect } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import GuestLayout from '@/Layouts/GuestLayout';

export default function Register() {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        cpf: '',
        phone: '',
        password: '',
        password_confirmation: '',
    });

    useEffect(() => {
        return () => {
            reset('password', 'password_confirmation');
        };
    }, []);

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('register'));
    };

    // Máscara para CPF
    const formatCPF = (value: string) => {
        const numbers = value.replace(/\D/g, '');
        return numbers.slice(0, 11);
    };

    // Máscara para telefone
    const formatPhone = (value: string) => {
        const numbers = value.replace(/\D/g, '');
        if (numbers.length <= 10) {
            return numbers.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3');
        }
        return numbers.replace(/(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3');
    };

    return (
        <GuestLayout>
            <Head title="Cadastro" />

            <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    Criar conta
                </h2>
                <p className="text-gray-600 mb-8">
                    Preencha os dados para se cadastrar
                </p>

                <form onSubmit={submit} className="space-y-5">
                    {/* Nome */}
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                            Nome completo
                        </label>
                        <input
                            id="name"
                            type="text"
                            name="name"
                            value={data.name}
                            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition ${
                                errors.name ? 'border-red-300 bg-red-50' : 'border-gray-300'
                            }`}
                            autoComplete="name"
                            placeholder="João Silva"
                            onChange={(e) => setData('name', e.target.value)}
                            required
                        />
                        {errors.name && (
                            <p className="mt-2 text-sm text-red-600">{errors.name}</p>
                        )}
                    </div>

                    {/* Email */}
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                            E-mail
                        </label>
                        <input
                            id="email"
                            type="email"
                            name="email"
                            value={data.email}
                            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition ${
                                errors.email ? 'border-red-300 bg-red-50' : 'border-gray-300'
                            }`}
                            autoComplete="username"
                            placeholder="joao@exemplo.com"
                            onChange={(e) => setData('email', e.target.value)}
                            required
                        />
                        {errors.email && (
                            <p className="mt-2 text-sm text-red-600">{errors.email}</p>
                        )}
                    </div>

                    {/* CPF e Telefone na mesma linha */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {/* CPF */}
                        <div>
                            <label htmlFor="cpf" className="block text-sm font-medium text-gray-700 mb-2">
                                CPF
                            </label>
                            <input
                                id="cpf"
                                type="text"
                                name="cpf"
                                value={data.cpf}
                                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition ${
                                    errors.cpf ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                }`}
                                placeholder="000.000.000-00"
                                maxLength={11}
                                onChange={(e) => setData('cpf', formatCPF(e.target.value))}
                                required
                            />
                            {errors.cpf && (
                                <p className="mt-2 text-sm text-red-600">{errors.cpf}</p>
                            )}
                        </div>

                        {/* Telefone */}
                        <div>
                            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                                Telefone
                            </label>
                            <input
                                id="phone"
                                type="text"
                                name="phone"
                                value={data.phone}
                                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition ${
                                    errors.phone ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                }`}
                                placeholder="(41) 99999-9999"
                                onChange={(e) => setData('phone', formatPhone(e.target.value))}
                            />
                            {errors.phone && (
                                <p className="mt-2 text-sm text-red-600">{errors.phone}</p>
                            )}
                        </div>
                    </div>

                    {/* Senha e Confirmação */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {/* Senha */}
                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                                Senha
                            </label>
                            <input
                                id="password"
                                type="password"
                                name="password"
                                value={data.password}
                                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition ${
                                    errors.password ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                }`}
                                autoComplete="new-password"
                                placeholder="••••••••"
                                onChange={(e) => setData('password', e.target.value)}
                                required
                            />
                            {errors.password && (
                                <p className="mt-2 text-sm text-red-600">{errors.password}</p>
                            )}
                        </div>

                        {/* Confirmar Senha */}
                        <div>
                            <label htmlFor="password_confirmation" className="block text-sm font-medium text-gray-700 mb-2">
                                Confirmar senha
                            </label>
                            <input
                                id="password_confirmation"
                                type="password"
                                name="password_confirmation"
                                value={data.password_confirmation}
                                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition ${
                                    errors.password_confirmation ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                }`}
                                autoComplete="new-password"
                                placeholder="••••••••"
                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                required
                            />
                            {errors.password_confirmation && (
                                <p className="mt-2 text-sm text-red-600">{errors.password_confirmation}</p>
                            )}
                        </div>
                    </div>

                    {/* Termos */}
                    <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                        <p className="text-xs text-gray-600">
                            Ao criar uma conta, você concorda com nossos{' '}
                            <a href="#" className="text-blue-600 hover:text-blue-700">
                                Termos de Uso
                            </a>{' '}
                            e{' '}
                            <a href="#" className="text-blue-600 hover:text-blue-700">
                                Política de Privacidade
                            </a>
                            , incluindo a LGPD.
                        </p>
                    </div>

                    {/* Botão Submit */}
                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                    >
                        {processing ? 'Criando conta...' : 'Criar conta'}
                    </button>
                </form>

                {/* Link para Login */}
                <div className="mt-8 text-center">
                    <p className="text-sm text-gray-600">
                        Já tem uma conta?{' '}
                        <Link
                            href={route('login')}
                            className="font-medium text-blue-600 hover:text-blue-700 transition"
                        >
                            Faça login
                        </Link>
                    </p>
                </div>
            </div>
        </GuestLayout>
    );
}
