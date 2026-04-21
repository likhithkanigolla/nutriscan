import React, { useRef, useState } from 'react';
import imageCompression from 'browser-image-compression';

interface UploadZoneProps {
    onUpload: (base64Image: string, mimeType: string) => void;
    isLoading: boolean;
}

const UploadZone: React.FC<UploadZoneProps> = ({ onUpload, isLoading }) => {
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFile = async (file: File) => {
        setError(null);
        if (!['image/jpeg', 'image/png'].includes(file.type)) {
            setError('Only JPEG or PNG images are accepted.');
            return;
        }
        if (file.size > 4 * 1024 * 1024) {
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
                const base64String = (reader.result as string).split(',')[1];
                onUpload(base64String, compressedFile.type);
            };
            reader.readAsDataURL(compressedFile);
        } catch (err) {
            setError('Failed to process image. Try another.');
        }
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        if (isLoading) return;
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleFile(files[0]);
        }
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
    };

    const handleClick = () => {
        if (!isLoading) {
            fileInputRef.current?.click();
        }
    };

    // Keyboard accessibility
    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleClick();
        }
    };

    return (
        <div className="w-full">
            <div
                role="button"
                tabIndex={0}
                aria-label="Upload a food label image"
                className={`w-full p-8 rounded-2xl border-2 border-dashed transition-colors flex flex-col items-center justify-center cursor-pointer ${isLoading
                        ? 'opacity-50 cursor-not-allowed border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800'
                        : 'border-blue-300 hover:border-blue-500 hover:bg-blue-50 dark:border-blue-700 dark:hover:border-blue-500 dark:focus:ring-2 focus:ring-blue-500 outline-none'
                    }`}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onClick={handleClick}
                onKeyDown={handleKeyDown}
            >
                <svg
                    className="w-12 h-12 text-blue-500 mb-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                    ></path>
                </svg>
                <p className="text-gray-700 dark:text-gray-300 font-medium">
                    {isLoading ? 'Processing...' : 'Click or drop image here'}
                </p>
                <p className="text-sm text-gray-500 mt-2">JPEG or PNG, max 4MB</p>
            </div>

            <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg, image/png"
                className="hidden"
                onChange={(e) => {
                    if (e.target.files && e.target.files.length > 0) {
                        handleFile(e.target.files[0]);
                    }
                }}
                aria-hidden="true"
            />
            {error && (
                <p role="alert" className="mt-2 text-red-600 dark:text-red-400 text-sm">
                    {error}
                </p>
            )}
        </div>
    );
};

export default UploadZone;
