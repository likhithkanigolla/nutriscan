import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, renderHook } from '@testing-library/react';
import UploadZone from '../../src/components/UploadZone';
import ResultCard from '../../src/components/ResultCard';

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

            const { container, unmount } = render(<ResultCard result={mockResult} />);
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

// 2. Vitest: test UploadZone rejects files >4MB
describe('UploadZone Component', () => {
    it('displays an error if the uploaded file is larger than 4MB', () => {
        const onUpload = vi.fn();
        render(<UploadZone isLoading={false} onUpload={onUpload} />);

        // Create a mock large file
        const largeFile = new File(['x'.repeat(4.1 * 1024 * 1024)], 'large.png', { type: 'image/png' });

        // Find the input
        const input = document.querySelector('input[type="file"]') as HTMLInputElement;
        fireEvent.change(input, { target: { files: [largeFile] } });

        // Expect an error text to show up
        expect(screen.getByText('Image must be under 4MB.')).toBeInTheDocument();
    });
});
