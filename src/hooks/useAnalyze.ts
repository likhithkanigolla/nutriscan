import { useState } from 'react';
import type { AnalysisResult } from '../types/analysis';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { initializeApp } from 'firebase/app';

// Since we are deploying to Firebase hosting, the app config may be inferred.
// For local testing, ensure emulators are handled or you provide config.
const firebaseConfig = {
    // Config would usually go here, but using default init.
    // Actually, keeping simple auto-init or placeholder. 
    // In real projects, users add their config.
};

// Initialize Firebase only once
let app;
try {
    app = initializeApp(firebaseConfig);
} catch (e) {
    // Ignore initialized errors
}
const functions = getFunctions(app);

// Use emulator if local
if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    import('firebase/functions').then(({ connectFunctionsEmulator }) => {
        // Check if not already connected
        try {
            connectFunctionsEmulator(functions, '127.0.0.1', 5001);
        } catch (e) { }
    });
}

export function useAnalyze() {
    const [data, setData] = useState<AnalysisResult | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const analyze = async (base64Image: string, mimeType: string) => {
        setIsLoading(true);
        setError(null);
        setData(null);

        try {
            const analyzeLabel = httpsCallable<{ image: string, mimeType: string }, AnalysisResult>(functions, 'analyzeLabel');
            const response = await analyzeLabel({ image: base64Image, mimeType });
            setData(response.data);
        } catch (err: any) {
            console.error(err);
            setError(err.message || 'An error occurred during analysis. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return { data, isLoading, error, analyze };
}
