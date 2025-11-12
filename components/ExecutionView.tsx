import React, { useState } from 'react';
import type { MovimentoCaixa } from '../types';

const mockMovimentos: MovimentoCaixa[] = [
    { id: '1', data: '2024-07-20', descricao: 'Venda de Produto A', categoria: 'Vendas', valor: 1200, tipo: 'receita', conciliado: true },
    { id: '2', data: '2024-07-20', descricao: 'Aluguel', categoria: 'Custos Fixos', valor: 2500, tipo: 'despesa', conciliado: true },
    { id: '3', data: '2024-07-19', descricao: 'Pagamento Fornecedor X', categoria: 'Fornecedores', valor: 850, tipo: 'despesa', conciliado: false },
    { id: '4', data: '2024-07-18', descricao: 'Recebimento Cliente Y', categoria: 'Vendas', valor: 3500, tipo: 'receita', conciliado: true },
];

const NewTransactionModal: React.FC<{ isOpen: boolean, onClose: () => void, onSave: (movimento: Omit<MovimentoCaixa, 'id'>) => void }> = ({ isOpen, onClose, onSave }) => {
    const [descricao, setDescricao] = useState('');
    const [valor, setValor] = useState(0);
    const [data, setData] = useState(new Date().toISOString().split('T')[0]);
    const [tipo, setTipo] = useState<'receita' | 'despesa'>('despesa');
    const [categoria, setCategoria] = useState('');

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({
            data,
            descricao,
            valor,
            tipo,
            categoria,
            conciliado: false
        });
        onClose();
    };
    
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center" aria-modal="true" role="dialog">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md m-4">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">Novo Lançamento</h3>
                <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                    {/* ... form fields ... */}
                     <button type="submit" className="w-full bg-primary text-white px-4 py-2 rounded-md hover:bg-primary-hover">Salvar</button>
                    <button type="button" onClick={onClose} className="w-full bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 px-4 py-2 rounded-md mt-2">Cancelar</button>
                </form>
            </div>
        </div>
    );
};

export const ExecutionView: React.FC = () => {
    const [movimentos, setMovimentos] = useState<MovimentoCaixa[]>(mockMovimentos);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleSaveTransaction = (newMovimento: Omit<MovimentoCaixa, 'id'>) => {
        setMovimentos(prev => [{ ...newMovimento, id: String(Date.now()) }, ...prev]);
    };

    return (
        <>
        <NewTransactionModal 
            isOpen={isModalOpen} 
            onClose={() => setIsModalOpen(false)}
            onSave={handleSaveTransaction}
        />
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
                <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4 sm:mb-0">Fluxo de Caixa (Realizado)</h2>
                <div className="flex space-x-2">
                     <button className="px-4 py-2 text-sm font-medium text-white bg-gray-600 rounded-lg hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500">
                        Importar OFX/CSV
                    </button>
                    <button onClick={() => setIsModalOpen(true)} className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary">
                        + Novo Lançamento
                    </button>
                </div>
            </div>

            <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Data</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Descrição</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Categoria</th>
                                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Valor</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {movimentos.map((mov) => (
                                <tr key={mov.id} className={!mov.conciliado ? 'bg-yellow-50 dark:bg-yellow-900/20' : ''}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{new Date(mov.data).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{mov.descricao}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-200">
                                          {mov.categoria}
                                        </span>
                                    </td>
                                    <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium text-right ${mov.tipo === 'receita' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                        {mov.tipo === 'despesa' && '-'}{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(mov.valor)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
        </>
    );
};