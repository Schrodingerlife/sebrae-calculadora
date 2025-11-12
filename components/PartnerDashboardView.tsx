import React from 'react';

const mockClients = [
    { id: 1, name: 'Padaria Doce Sonho', health: 'positive', ncg: -5200, alerts: 0, adherence: 95 },
    { id: 2, name: 'Oficina Mecânica Veloz', health: 'warning', ncg: 12500, alerts: 2, adherence: 78 },
    { id: 3, name: 'Loja de Roupas Estilo', health: 'positive', ncg: 8900, alerts: 0, adherence: 99 },
    { id: 4, name: 'Restaurante Sabor Caseiro', health: 'negative', ncg: 25000, alerts: 5, adherence: 60 },
];

const HealthIndicator: React.FC<{ health: 'positive' | 'warning' | 'negative' }> = ({ health }) => {
    const baseClasses = "h-3 w-3 rounded-full";
    if (health === 'positive') return <div className={`${baseClasses} bg-green-500`} title="Saudável"></div>;
    if (health === 'warning') return <div className={`${baseClasses} bg-yellow-500`} title="Atenção"></div>;
    return <div className={`${baseClasses} bg-red-500`} title="Crítico"></div>;
};


export const PartnerDashboardView: React.FC = () => {
    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Painel do Parceiro</h2>
            <p className="text-gray-600 dark:text-gray-400">Monitore a saúde financeira dos seus clientes em um só lugar.</p>
            
            <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Cliente</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Saúde do Caixa</th>
                                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">NCG Atual</th>
                                <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Aderência ao Plano</th>
                                <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Alertas</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {mockClients.map((client) => (
                                <tr key={client.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{client.name}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <HealthIndicator health={client.health as any}/>
                                    </td>
                                    <td className={`px-6 py-4 whitespace-nowrap text-sm text-right font-medium ${client.ncg > 0 ? 'text-red-500' : 'text-green-500'}`}>
                                        {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(client.ncg)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-center text-gray-500 dark:text-gray-300">{client.adherence}%</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
                                       {client.alerts > 0 ? (
                                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-200">
                                            {client.alerts}
                                        </span>
                                       ) : (
                                        <span className="text-gray-400">-</span>
                                       )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};