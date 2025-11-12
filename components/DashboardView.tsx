
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const data = [
  { name: 'Jan', Projetado: 4000, Realizado: 2400 },
  { name: 'Fev', Projetado: 3000, Realizado: 1398 },
  { name: 'Mar', Projetado: 2000, Realizado: 9800 },
  { name: 'Abr', Projetado: 2780, Realizado: 3908 },
  { name: 'Mai', Projetado: 1890, Realizado: 4800 },
  { name: 'Jun', Projetado: 2390, Realizado: 3800 },
];

const MetricCard: React.FC<{ title: string; value: string; change?: string; changeType?: 'positive' | 'negative' }> = ({ title, value, change, changeType }) => {
    const changeColor = changeType === 'positive' ? 'text-green-500' : 'text-red-500';
    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</h3>
            <p className="mt-1 text-3xl font-semibold text-gray-900 dark:text-white">{value}</p>
            {change && (
                <p className={`mt-1 text-sm ${changeColor}`}>
                    {change}
                </p>
            )}
        </div>
    );
};

export const DashboardView: React.FC = () => {
    return (
        <div className="space-y-8">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Painel de Controle</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <MetricCard title="Saldo em Caixa" value="R$ 12.450,00" change="+12% vs. mês anterior" changeType="positive" />
                <MetricCard title="NCG Calculada" value="R$ 8.200,00" change="Meta: R$ 7.500" changeType="negative" />
                <MetricCard title="Receita (Mês)" value="R$ 28.900,00" change="-5% vs. projetado" changeType="negative" />
                <MetricCard title="Despesa (Mês)" value="R$ 16.450,00" change="+2% vs. projetado" changeType='positive' />
            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md h-96">
                <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Fluxo de Caixa: Realizado vs. Projetado</h3>
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(128, 128, 128, 0.2)" />
                        <XAxis dataKey="name" />
                        <YAxis tickFormatter={(value) => `R$${value/1000}k`} />
                        <Tooltip 
                            formatter={(value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)}
                            cursor={{fill: 'rgba(240, 240, 240, 0.2)'}}
                        />
                        <Legend />
                        <Bar dataKey="Projetado" fill="#8884d8" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="Realizado" fill="#82ca9d" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};
