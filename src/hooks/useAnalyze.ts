import { useState } from 'react';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { connectFunctionsEmulator, getFunctions, httpsCallable } from 'firebase/functions';
import type { AnalysisResult, AnalyzePayload } from '../types/analysis';

const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY ?? 'placeholder',
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? 'placeholder.firebaseapp.com',
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID ?? 'demo-nutriscan',
    appId: import.meta.env.VITE_FIREBASE_APP_ID ?? 'placeholder',
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const functions = getFunctions(app);

if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    try {
        connectFunctionsEmulator(functions, '127.0.0.1', 5001);
    } catch {
        // Emulator can only be connected once.
    }
}

export function useAnalyze() {
    const [data, setData] = useState<AnalysisResult | null>(null);
    const [selectedImage, setSelectedImage] = useState<AnalyzePayload | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const analyze = async (payload: AnalyzePayload) => {
        setIsLoading(true);
        setError(null);
        setData(null);

        try {
            const analyzeLabel = httpsCallable<AnalyzePayload, AnalysisResult>(functions, 'analyzeLabel');
            const response = await analyzeLabel(payload);
            setData(response.data);
        } catch (errorValue) {
            const message = errorValue instanceof Error
                ? errorValue.message
                : 'An error occurred during analysis. Please try again.';
            setError(message);
        } finally {
            setIsLoading(false);
        }
    };

    return {
        data,
        selectedImage,
        setSelectedImage,
        isLoading,
        error,
        analyze,
    };
}
