import React from 'react';
import type { AnalysisResult } from '../types/analysis';
import { ALLOWED_ALLERGENS } from '../types/analysis';

interface ResultCardProps {
    result: AnalysisResult;
}

const ResultCard: React.FC<ResultCardProps> = ({ result }) => {
    const allAllergens = ALLOWED_ALLERGENS;

    const detectedAllergens = result.allergens.map((a) => a.toLowerCase());

    const getNovaColor = (score: number) => {
        switch (score) {
            case 1: return 'bg-green-500';
            case 2: return 'bg-yellow-400';
            case 3: return 'bg-orange-500';
            case 4: return 'bg-red-500';
            default: return 'bg-gray-400';
        }
    };

    const novaScoreLabel = ['Unknown', 'Unprocessed', 'Minimally Processed', 'Processed', 'Ultra-processed'][
        result.nova_score > 0 && result.nova_score <= 4 ? result.nova_score : 0
    ];

    return (
        <div className="w-full bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 space-y-6 text-gray-900 dark:text-gray-100">

            {/* Verdict Callout */}
            <div className="p-4 bg-blue-50 dark:bg-blue-900/30 rounded-xl border border-blue-100 dark:border-blue-800">
                <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-1">Dietitian's Verdict</h3>
                <p className="text-blue-800 dark:text-blue-200 leading-relaxed text-sm">
                    {result.verdict}
                </p>
            </div>

            {/* Allergens */}
            <div>
                <h3 className="font-semibold mb-3 text-lg">Allergens Tracked</h3>
                <div className="flex flex-wrap gap-2">
                    {allAllergens.map((allergen) => {
                        const isDetected = detectedAllergens.includes(allergen);
                        return (
                            <span
                                key={allergen}
                                className={`px-3 py-1 text-sm font-medium rounded-full ${isDetected
                                        ? 'bg-red-100 text-red-800 border border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800'
                                        : 'bg-green-100 text-green-800 border border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800'
                                    }`}
                                aria-label={`${allergen} ${isDetected ? 'detected' : 'clear'}`}
                            >
                                {allergen.charAt(0).toUpperCase() + allergen.slice(1)}: {isDetected ? 'Detected' : 'Clear'}
                            </span>
                        );
                    })}
                </div>
            </div>

            {/* NOVA Score */}
            <div>
                <h3 className="font-semibold mb-3 text-lg">NOVA Processing Score</h3>
                <div className="mb-2">
                    <div className="flex justify-between text-sm mb-1 text-gray-600 dark:text-gray-400 font-medium">
                        <span>Score: {result.nova_score > 0 ? result.nova_score : 'N/A'}</span>
                        <span>{novaScoreLabel}</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3" role="meter" aria-label="NOVA processing score" aria-valuenow={result.nova_score} aria-valuemin={0} aria-valuemax={4}>
                        <div
                            className={`h-3 rounded-full ${getNovaColor(result.nova_score)} transition-all duration-500`}
                            style={{ width: `${Math.max((result.nova_score / 4) * 100, 10)}%` }}
                        ></div>
                    </div>
                </div>
                <p className="text-sm italic text-gray-600 dark:text-gray-400 mt-2">
                    {result.nova_reason}
                </p>
            </div>

            {/* Ingredients Overview */}
            {result.ingredients && (
                <div className="pt-4 border-t border-gray-100 dark:border-gray-700">
                    <h3 className="font-semibold mb-2 text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Detected Ingredients List
                    </h3>
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                        {result.ingredients}
                    </p>
                </div>
            )}
        </div>
    );
};

export default ResultCard;
