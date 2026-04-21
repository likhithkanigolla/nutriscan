import React, { useRef, useState } from 'react';
import imageCompression from 'browser-image-compression';
import type { AnalyzePayload } from '../types/analysis';

interface UploadZoneProps {
    onSelect: (payload: AnalyzePayload) => void;
    isLoading: boolean;
}

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

const UploadZone: React.FC<UploadZoneProps> = ({ onSelect, isLoading }) => {
    const [error, setError] = useState<string | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFile = async (file: File) => {
        setError(null);
        if (!['image/jpeg', 'image/png'].includes(file.type)) {
            setError('Only JPEG or PNG images are accepted.');
            return;
        }

        if (file.size > MAX_IMAGE_BYTES) {
            setError('Image must be under 4MB.');
            return;
        }

        try {
            const options = {
                maxSizeMB: 4,
                maxWidthOrHeight: 1280,
                useWebWorker: true,
            };

            const compressedFile = await imageCompression(file, options);
            const reader = new FileReader();
            reader.onloadend = () => {
                const fileContent = reader.result;
                if (typeof fileContent !== 'string' || !fileContent.includes(',')) {
                    setError('Failed to read image data. Try another file.');
                    return;
                }
                const base64String = fileContent.split(',')[1];
                setPreviewUrl(fileContent);
                onSelect({ image: base64String, mimeType: compressedFile.type as 'image/jpeg' | 'image/png' });
            };
            reader.readAsDataURL(compressedFile);
        } catch {
            setError('Failed to process image. Try another.');
        }
    };

    const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        if (isLoading) {
            return;
        }
        const files = event.dataTransfer.files;
        if (files.length > 0) {
            void handleFile(files[0]);
        }
    };

    const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
    };

    const handleClick = () => {
        if (!isLoading) {
            fileInputRef.current?.click();
        }
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            handleClick();
        }
    };

    return (
        <div className="w-full">
            <div
                role="button"
                tabIndex={0}
                aria-label="Upload a food label image"
                className={`w-full rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${isLoading
                    ? 'cursor-not-allowed border-slate-300 bg-slate-100 opacity-60 dark:border-slate-600 dark:bg-slate-800'
                    : 'cursor-pointer border-emerald-500/50 bg-white/80 hover:border-emerald-500 hover:bg-emerald-50 focus:ring-2 focus:ring-emerald-500 focus:outline-none dark:border-emerald-400/50 dark:bg-slate-900/70 dark:hover:bg-slate-900'
                }`}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onClick={handleClick}
                onKeyDown={handleKeyDown}
            >
                <svg
                    className="mx-auto mb-4 h-12 w-12 text-emerald-600 dark:text-emerald-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                    />
                </svg>
                <p className="font-semibold text-slate-800 dark:text-slate-100">
                    {isLoading ? 'Processing your image...' : 'Drop a food label here or click to browse'}
                </p>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">JPEG or PNG, max 4MB</p>
            </div>

            <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png"
                className="hidden"
                onChange={(event) => {
                    const selectedFile = event.target.files?.[0];
                    if (selectedFile) {
                        void handleFile(selectedFile);
                    }
                }}
                aria-hidden="true"
            />

            {previewUrl && (
                <img
                    src={previewUrl}
                    alt="Selected food label preview"
                    className="mt-4 max-h-64 w-full rounded-xl border border-slate-200 object-contain dark:border-slate-700"
                />
            )}

            {error && (
                <p role="alert" className="mt-2 text-sm text-red-700 dark:text-red-300">
                    {error}
                </p>
            )}
        </div>
    );
};

export default UploadZone;
