import React, { useState, useMemo } from 'react';
import type { Projecao, NCGResult, DREProjetado } from '../types';

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
};

const InputField: React.FC<{ label: string, id: string, type: string, value: number, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, suffix?: string, step?: number, name: string }> = 
({ label, id, type, value, onChange, suffix, step, name }) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
        <div className="mt-1 relative rounded-md shadow-sm">
            <input
                type={type}
                name={name}
                id={id}
                value={value}
                onChange={onChange}
                className="block w-full pr-12 pl-4 py-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 rounded-md focus:ring-primary focus:border-primary"
                step={step || 1}
                aria-label={label}
            />
            {suffix && <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                <span className="text-gray-500 dark:text-gray-400 sm:text-sm">{suffix}</span>
            </div>}
        </div>
    </div>
);

const ResultCard: React.FC<{ title: string, description: string, children: React.ReactNode }> = ({ title, description, children }) => (
     <div className="p-6 bg-green-50 dark:bg-gray-800 border border-green-200 dark:border-gray-700 rounded-lg space-y-4 h-full">
        <h3 className="text-xl font-bold text-green-800 dark:text-green-200">{title}</h3>
        <p className="text-sm text-green-600 dark:text-green-300">{description}</p>
        {children}
    </div>
);

const DRECard: React.FC<{ result: DREProjetado }> = ({result}) => {
    const renderRow = (label: string, value: number, isPositive: boolean, isBold: boolean = false) => (
        <div className={`flex justify-between text-sm ${isBold ? 'font-bold' : ''}`}>
            <span>{label}</span>
            <span className={isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}>{formatCurrency(value)}</span>
        </div>
    );
    return(
        <ResultCard title="DRE Projetado" description="Visão da lucratividade da sua operação.">
             <div className="space-y-2 text-gray-800 dark:text-gray-200">
                {renderRow("Receita Bruta", result.receitaBruta, true)}
                {renderRow("(-) Deduções/Impostos", result.deducoes, false)}
                <hr className="dark:border-gray-600"/>
                {renderRow("(=) Receita Líquida", result.receitaLiquida, true, true)}
                {renderRow("(-) Custo Variável", result.custoVariavel, false)}
                <hr className="dark:border-gray-600"/>
                {renderRow("(=) Margem de Contribuição", result.margemContribuicao, true, true)}
                {renderRow("(-) Custo Fixo", result.custoFixo, false)}
                <hr className="dark:border-gray-600"/>
                {renderRow("(=) EBITDA", result.ebitda, result.ebitda > 0, true)}
            </div>
        </ResultCard>
    );
};

const NCGCard: React.FC<{ result: NCGResult }> = ({ result }) => (
    <ResultCard title="Capital de Giro (NCG)" description="O valor que sua empresa precisa para financiar a operação do dia a dia.">
        <div className="grid grid-cols-2 gap-4 text-center">
            <div className="p-3 bg-white/50 dark:bg-gray-900/50 rounded-md">
                <div className="text-xs text-gray-500">Ciclo Financeiro</div>
                <div className="text-lg font-semibold text-gray-800 dark:text-white">{result.cicloFinanceiro.toFixed(0)} dias</div>
            </div>
            <div className="p-3 bg-green-100/50 dark:bg-green-900/20 rounded-md">
                 <div className="text-xs text-green-700 dark:text-green-300">NCG</div>
                <div className="text-lg font-bold text-green-800 dark:text-green-200">{formatCurrency(result.ncg)}</div>
            </div>
        </div>
         <div className="text-xs pt-4 text-gray-500 dark:text-gray-400 space-y-1">
            <p><span className="font-semibold">(+) Contas a Receber:</span> {formatCurrency(result.cr)}</p>
            <p><span className="font-semibold">(+) Estoques:</span> {formatCurrency(result.est)}</p>
            <p><span className="font-semibold">(-) Contas a Pagar:</span> {formatCurrency(result.cp)}</p>
        </div>
    </ResultCard>
);

export const ProjectionView: React.FC = () => {
    const [projecao, setProjecao] = useState<Projecao>({
        pmr: 30,
        pmp: 15,
        pme: 20,
        receitaMensal: 50000,
        custoVariavelPercentual: 40,
        custoFixoMensal: 10000,
        impostosPercentual: 6,
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setProjecao(prev => ({ ...prev, [name]: parseFloat(value) || 0 }));
    };

    const { ncgResult, dreResult } = useMemo(() => {
        const receitaDiaria = projecao.receitaMensal / 30;
        const custoProdutosVendidosMensal = projecao.receitaMensal * (projecao.custoVariavelPercentual / 100);
        const custoDiario = custoProdutosVendidosMensal / 30;

        const cr = receitaDiaria * projecao.pmr;
        const est = custoDiario * projecao.pme;
        const cp = custoDiario * projecao.pmp;
        const ncg = cr + est - cp;
        const cicloFinanceiro = projecao.pmr + projecao.pme - projecao.pmp;

        const ncgResult: NCGResult = { cr, est, cp, ncg, cicloFinanceiro };
        
        const receitaBruta = projecao.receitaMensal;
        const deducoes = receitaBruta * (projecao.impostosPercentual / 100);
        const receitaLiquida = receitaBruta - deducoes;
        const custoVariavel = custoProdutosVendidosMensal;
        const margemContribuicao = receitaLiquida - custoVariavel;
        const custoFixo = projecao.custoFixoMensal;
        const ebitda = margemContribuicao - custoFixo;
        
        const dreResult: DREProjetado = {
            receitaBruta, deducoes, receitaLiquida, custoVariavel, margemContribuicao, custoFixo, ebitda, lucroLiquido: ebitda,
        };

        return { ncgResult, dreResult };
    }, [projecao]);

    return (
        <div className="space-y-8">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Projeção e Análise de Cenários</h2>
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                <div className="lg:col-span-3 bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md space-y-6">
                    <h3 className="text-xl font-semibold">Assistente de Projeção</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       <InputField label="Receita Bruta Mensal" id="receitaMensal" name="receitaMensal" type="number" value={projecao.receitaMensal} onChange={handleInputChange} suffix="BRL" />
                       <InputField label="Custo Variável (%)" id="custoVariavelPercentual" name="custoVariavelPercentual" type="number" value={projecao.custoVariavelPercentual} onChange={handleInputChange} suffix="%" />
                       <InputField label="Custo Fixo Mensal" id="custoFixoMensal" name="custoFixoMensal" type="number" value={projecao.custoFixoMensal} onChange={handleInputChange} suffix="BRL" />
                       <InputField label="Impostos e Deduções (%)" id="impostosPercentual" name="impostosPercentual" type="number" value={projecao.impostosPercentual} onChange={handleInputChange} suffix="%" />
                       <InputField label="Prazo Médio Recebimento (PMR)" id="pmr" name="pmr" type="number" value={projecao.pmr} onChange={handleInputChange} suffix="dias" />
                       <InputField label="Prazo Médio Pagamento (PMP)" id="pmp" name="pmp" type="number" value={projecao.pmp} onChange={handleInputChange} suffix="dias" />
                       <InputField label="Prazo Médio Estocagem (PME)" id="pme" name="pme" type="number" value={projecao.pme} onChange={handleInputChange} suffix="dias" />
                    </div>
                </div>
                <div className="lg:col-span-2 space-y-8">
                    <NCGCard result={ncgResult} />
                    <DRECard result={dreResult} />
                </div>
            </div>
        </div>
    );
};