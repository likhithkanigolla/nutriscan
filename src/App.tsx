import React, { Suspense } from 'react';
import UploadZone from './components/UploadZone';
import EmptyState from './components/EmptyState';
import { useAnalyze } from './hooks/useAnalyze';

const ResultCard = React.lazy(() => import('./components/ResultCard'));

const App: React.FC = () => {
    const { data, isLoading, error, analyze } = useAnalyze();

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors">
            <main id="main-content" className="max-w-3xl mx-auto p-4 sm:p-6 lg:p-8">
                <header className="mb-8 text-center pt-8">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">NutriScan</h1>
                    <p className="text-gray-600 dark:text-gray-400">AI-powered food label analyzer</p>
                </header>

                <section className="mb-8" aria-label="Upload Section">
                    <UploadZone onUpload={analyze} isLoading={isLoading} />
                </section>

                <section aria-label="Analysis Results">
                    {error && (
                        <div role="alert" className="mb-8 p-4 bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 rounded-xl border border-red-200 dark:border-red-800">
                            {error}
                        </div>
                    )}

                    {isLoading ? (
                        <div className="w-full bg-white dark:bg-gray-800 rounded-2xl shadow p-6 space-y-6 animate-pulse">
                            <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-4"></div>
                            <div className="h-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
                            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                        </div>
                    ) : data ? (
                        <Suspense fallback={<div>Loading result...</div>}>
                            <ResultCard result={data} />
                        </Suspense>
                    ) : (
                        !error && <EmptyState />
                    )}
                </section>
            </main>
        </div>
    );
};

export default App;
