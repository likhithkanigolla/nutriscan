import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import UploadZone from '../../src/components/UploadZone';
import ResultCard from '../../src/components/ResultCard';


vi.mock('browser-image-compression', () => ({
    default: vi.fn(async (file: File) => file),
}));

class MockFileReader {
    public result: string | ArrayBuffer | null = null;

    public onloadend: null | (() => void) = null;

    readAsDataURL(file: Blob): void {
        this.result = `data:${file.type};base64,mockbase64`;
        if (this.onloadend) {
            this.onloadend();
        }
    }
}

beforeEach(() => {
    vi.stubGlobal('FileReader', MockFileReader as unknown as typeof FileReader);
});

// 1. Vitest: test ResultCard renders all 4 NOVA score levels correctly
describe('ResultCard Component', () => {
    it('renders all 4 NOVA score levels correctly with correct color scaling', () => {
        const scores: (1 | 2 | 3 | 4)[] = [1, 2, 3, 4];
        scores.forEach(score => {
            const mockResult = {
                ingredients: 'Sample',
                allergens: [],
                nova_score: score,
                nova_reason: 'Reason for ' + score,
                verdict: 'Good'
            };

            const { unmount } = render(<ResultCard result={mockResult} />);
            const meter = screen.getByRole('meter');
            expect(meter).toHaveAttribute('aria-valuenow', score.toString());

            // Verification of inner styling scaling could go here
            const innerBar = meter.firstChild as HTMLElement;
            expect(innerBar.style.width).toBe(`${Math.max((score / 4) * 100, 10)}%`);

            if (score === 1) expect(innerBar.className).toContain('bg-green-500');
            if (score === 2) expect(innerBar.className).toContain('bg-yellow-400');
            if (score === 3) expect(innerBar.className).toContain('bg-orange-500');
            if (score === 4) expect(innerBar.className).toContain('bg-red-500');

            unmount();
        });
    });
});

describe('UploadZone Component', () => {
    it('renders upload trigger', () => {
        const onSelect = vi.fn();
        render(<UploadZone isLoading={false} onSelect={onSelect} />);

        expect(screen.getByRole('button', { name: 'Upload a food label image' })).toBeInTheDocument();
    });

    it('accepts a valid PNG file and emits payload', async () => {
        const onSelect = vi.fn();
        render(<UploadZone isLoading={false} onSelect={onSelect} />);

        const validFile = new File(['small-file-content'], 'label.png', { type: 'image/png' });
        const input = document.querySelector('input[type="file"]') as HTMLInputElement;
        fireEvent.change(input, { target: { files: [validFile] } });

        await waitFor(() => {
            expect(onSelect).toHaveBeenCalledWith({ image: 'mockbase64', mimeType: 'image/png' });
        });
    });

    it('displays an error if the uploaded file is larger than 4MB', () => {
        const onSelect = vi.fn();
        render(<UploadZone isLoading={false} onSelect={onSelect} />);

        const largeFile = new File([new Uint8Array((4 * 1024 * 1024) + 1)], 'large.png', { type: 'image/png' });

        const input = document.querySelector('input[type="file"]') as HTMLInputElement;
        fireEvent.change(input, { target: { files: [largeFile] } });

        expect(screen.getByText('Image must be under 4MB.')).toBeInTheDocument();
        expect(onSelect).not.toHaveBeenCalled();
    });
});
