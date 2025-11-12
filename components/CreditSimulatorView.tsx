import React, { useState, useMemo } from 'react';
import { FinanciamentoInput, SistemaAmortizacao, Parcela, FinanciamentoResult } from '../types';

const formatCurrency = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
const formatPercent = (value: number) => `${value.toFixed(2)}%`;

const calculateFinanciamento = (input: FinanciamentoInput): FinanciamentoResult => {
    const parcelas: Parcela[] = [];
    const valorFinanciado = input.valor;
    let saldoDevedor = valorFinanciado;
    const taxaMensal = Math.pow(1 + input.taxaJurosAnual / 100, 1 / 12) - 1;
    let jurosTotais = 0;
    
    // Simulação de carência (juros são capitalizados)
    for (let i = 0; i < input.carenciaMeses; i++) {
        const jurosCarencia = saldoDevedor * taxaMensal;
        saldoDevedor += jurosCarencia;
        jurosTotais += jurosCarencia;
    }

    if (input.sistema === SistemaAmortizacao.PRICE) {
        const pmt = saldoDevedor * (taxaMensal * Math.pow(1 + taxaMensal, input.prazoMeses)) / (Math.pow(1 + taxaMensal, input.prazoMeses) - 1) || 0;
        for (let i = 1; i <= input.prazoMeses; i++) {
            const juros = saldoDevedor * taxaMensal;
            const amortizacao = pmt - juros;
            saldoDevedor -= amortizacao;
            jurosTotais += juros;
            parcelas.push({ numero: i, prestacao: pmt, juros, amortizacao, saldoDevedor: saldoDevedor > 0 ? saldoDevedor : 0 });
        }
    } else { // SAC
        const amortizacaoConstante = saldoDevedor / input.prazoMeses;
        for (let i = 1; i <= input.prazoMeses; i++) {
            const juros = saldoDevedor * taxaMensal;
            const prestacao = amortizacaoConstante + juros;
            saldoDevedor -= amortizacaoConstante;
            jurosTotais += juros;
            parcelas.push({ numero: i, prestacao, juros, amortizacao: amortizacaoConstante, saldoDevedor: saldoDevedor > 0 ? saldoDevedor : 0 });
        }
    }

    const valorTotalPago = (parcelas.reduce((acc, p) => acc + p.prestacao, 0));
    const valorLiberado = input.valor - input.tarifas; // IOF já estaria no valor financiado
    
    // CET (aproximação) - mais complexo na prática, aqui simplificado
    const jurosETaxas = valorTotalPago - valorLiberado;
    const custoEfetivoTotalAnual = ((jurosETaxas / valorLiberado) / input.prazoMeses) * 12 * 100;

    return { parcelas, jurosTotais, custoEfetivoTotalAnual, valorTotalPago };
};

const Input = ({label, name, value, onChange, type='number'}) => (
     <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
        <input type={type} name={name} value={value} onChange={onChange} className="mt-1 block w-full border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 rounded-md shadow-sm focus:ring-primary focus:border-primary" />
    </div>
);

export const CreditSimulatorView: React.FC = () => {
    const [input, setInput] = useState<FinanciamentoInput>({
        valor: 10000,
        taxaJurosAnual: 24,
        prazoMeses: 24,
        carenciaMeses: 0,
        sistema: SistemaAmortizacao.PRICE,
        iof: 150,
        tarifas: 0,
    });

    const resultado = useMemo(() => calculateFinanciamento(input), [input]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setInput(prev => ({ ...prev, [name]: parseFloat(value) || 0 }));
    };

    const handleSistemaChange = (sistema: SistemaAmortizacao) => {
        setInput(prev => ({ ...prev, sistema }));
    };

    return (
        <div className="space-y-8">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Simulador de Crédito e Financiamento</h2>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md space-y-4">
                    <h3 className="text-xl font-semibold">Parâmetros</h3>
                    <Input label="Valor do Financiamento (R$)" name="valor" value={input.valor} onChange={handleInputChange} />
                    <Input label="Taxa de Juros (a.a. %)" name="taxaJurosAnual" value={input.taxaJurosAnual} onChange={handleInputChange} />
                    <Input label="Prazo (meses)" name="prazoMeses" value={input.prazoMeses} onChange={handleInputChange} />
                    <Input label="Carência (meses)" name="carenciaMeses" value={input.carenciaMeses} onChange={handleInputChange} />
                    <Input label="IOF (R$)" name="iof" value={input.iof} onChange={handleInputChange} />
                    <Input label="Outras Tarifas (R$)" name="tarifas" value={input.tarifas} onChange={handleInputChange} />
                    <div>
                        <label className="block text-sm font-medium">Sistema de Amortização</label>
                        <div className="mt-2 flex rounded-md shadow-sm">
                            <button onClick={() => handleSistemaChange(SistemaAmortizacao.PRICE)} className={`px-4 py-2 text-sm font-medium w-1/2 rounded-l-md transition-colors ${input.sistema === 'PRICE' ? 'bg-primary text-white' : 'bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500'}`}>PRICE</button>
                            <button onClick={() => handleSistemaChange(SistemaAmortizacao.SAC)} className={`px-4 py-2 text-sm font-medium w-1/2 rounded-r-md transition-colors ${input.sistema === 'SAC' ? 'bg-primary text-white' : 'bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500'}`}>SAC</button>
                        </div>
                    </div>
                </div>
                <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                     <h3 className="text-xl font-semibold mb-4">Resultados da Simulação</h3>
                     <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 text-center">
                        <div className="p-3 bg-gray-100 dark:bg-gray-700 rounded-md"><div className="text-xs text-gray-500">1ª Parcela</div><div className="text-lg font-bold">{formatCurrency(resultado.parcelas[0]?.prestacao || 0)}</div></div>
                        <div className="p-3 bg-gray-100 dark:bg-gray-700 rounded-md"><div className="text-xs text-gray-500">Última Parcela</div><div className="text-lg font-bold">{formatCurrency(resultado.parcelas[resultado.parcelas.length - 1]?.prestacao || 0)}</div></div>
                        <div className="p-3 bg-red-100 dark:bg-red-900/50 rounded-md"><div className="text-xs text-red-700 dark:text-red-300">Total de Juros</div><div className="text-lg font-bold text-red-800 dark:text-red-200">{formatCurrency(resultado.jurosTotais)}</div></div>
                        <div className="p-3 bg-orange-100 dark:bg-orange-900/50 rounded-md"><div className="text-xs text-orange-700 dark:text-orange-300">CET (a.a.)</div><div className="text-lg font-bold text-orange-800 dark:text-orange-200">{formatPercent(resultado.custoEfetivoTotalAnual)}</div></div>
                    </div>

                    <div className="overflow-y-auto h-80 border dark:border-gray-700 rounded-md">
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                            <thead className="bg-gray-50 dark:bg-gray-700 sticky top-0">
                                <tr>
                                    <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wider">Nº</th>
                                    <th className="px-4 py-2 text-right text-xs font-medium uppercase tracking-wider">Prestação</th>
                                    <th className="px-4 py-2 text-right text-xs font-medium uppercase tracking-wider">Juros</th>
                                    <th className="px-4 py-2 text-right text-xs font-medium uppercase tracking-wider">Amortização</th>
                                    <th className="px-4 py-2 text-right text-xs font-medium uppercase tracking-wider">Saldo Devedor</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                {resultado.parcelas.map(p => (
                                    <tr key={p.numero}>
                                        <td className="px-4 py-2 text-sm">{p.numero}</td>
                                        <td className="px-4 py-2 text-sm text-right font-semibold">{formatCurrency(p.prestacao)}</td>
                                        <td className="px-4 py-2 text-sm text-right text-red-500">{formatCurrency(p.juros)}</td>
                                        <td className="px-4 py-2 text-sm text-right text-green-500">{formatCurrency(p.amortizacao)}</td>
                                        <td className="px-4 py-2 text-sm text-right">{formatCurrency(p.saldoDevedor)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};