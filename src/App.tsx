import React, { Suspense } from 'react';
import UploadZone from './components/UploadZone';
import EmptyState from './components/EmptyState';
import { useAnalyze } from './hooks/useAnalyze';
import type { AnalyzePayload } from './types/analysis';

const ResultCard = React.lazy(() => import('./components/ResultCard'));

const App: React.FC = () => {
    const {
        data,
        isLoading,
        error,
        selectedImage,
        setSelectedImage,
        analyze,
    } = useAnalyze();

    const canSubmit = !isLoading && selectedImage !== null;

    const handleSelect = (payload: AnalyzePayload) => {
        setSelectedImage(payload);
    };

    const handleAnalyze = async () => {
        if (!selectedImage) {
            return;
        }
        await analyze(selectedImage);
    };

    return (
        <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#f0fdf4_0%,_#ecfeff_45%,_#f8fafc_100%)] text-slate-900 transition-colors dark:bg-[radial-gradient(circle_at_top,_#0f172a_0%,_#082f49_40%,_#020617_100%)] dark:text-slate-100">
            <main id="main-content" className="mx-auto max-w-3xl p-4 sm:p-6 lg:p-8">
                <header className="mb-8 pt-8 text-center">
                    <h1 className="mb-2 text-4xl font-black tracking-tight">NutriScan</h1>
                    <p className="text-slate-700 dark:text-slate-300">Food label scan with allergen and NOVA clarity.</p>
                </header>

                <section className="mb-4" aria-label="Upload Section">
                    <UploadZone onSelect={handleSelect} isLoading={isLoading} />
                </section>

                <div className="mb-8 flex justify-center">
                    <button
                        type="button"
                        aria-label="Submit image for analysis"
                        disabled={!canSubmit}
                        onClick={() => {
                            void handleAnalyze();
                        }}
                        className="rounded-xl bg-emerald-700 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:bg-slate-400 dark:disabled:bg-slate-600"
                    >
                        {isLoading ? 'Analyzing...' : 'Analyze Label'}
                    </button>
                </div>

                <section aria-label="Analysis Results">
                    {error && (
                        <div role="alert" className="mb-8 rounded-xl border border-red-200 bg-red-50 p-4 text-red-900 dark:border-red-800 dark:bg-red-950/40 dark:text-red-200">
                            {error}
                        </div>
                    )}

                    {isLoading ? (
                        <div className="w-full animate-pulse space-y-6 rounded-2xl bg-white p-6 shadow dark:bg-slate-900/80">
                            <div className="mb-4 h-6 w-1/3 rounded bg-slate-200 dark:bg-slate-700" />
                            <div className="h-20 rounded bg-slate-200 dark:bg-slate-700" />
                            <div className="h-4 w-1/2 rounded bg-slate-200 dark:bg-slate-700" />
                        </div>
                    ) : data ? (
                        <Suspense fallback={<div className="text-center">Loading result...</div>}>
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
