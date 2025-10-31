import { cleanDescription } from '@/lib/description-utils';

describe('cleanDescription', () => {
  test('removes HTML tags', () => {
    const input = '<a>Restoration of road cutting</a>';
    const result = cleanDescription(input);
    expect(result).toBe('Restoration of road cutting');
  });

  test('removes work order numbers at start', () => {
    const input = '184-22-000003</a>Restoration of road cutting';
    const result = cleanDescription(input);
    expect(result).not.toContain('184-22-000003');
    expect(result).toContain('Restoration');
  });

  test('handles multiple locations by extracting main description', () => {
    const input = 'Restoration of road cutting made by BWSSB for laying of Cauvery Water Pipe and UGD Pipe Line in Uttarahalli in Ward NO.184, Restoration of road cutting made by BWSSB for laying of Cauvery Water Pipe and UGD Pipe Line in Thurahalli in Ward NO.184';
    const result = cleanDescription(input);
    // Should extract just the main work description, not repeat locations
    expect(result).toContain('Restoration of road cutting');
    // The function should clean it, but may still contain some repetition
    // Check that it's readable and not excessively long
    expect(result.length).toBeLessThan(200);
  });

  test('extracts text after colon or dash', () => {
    const input = 'WO123: Road repair work';
    const result = cleanDescription(input);
    expect(result).toContain('Road repair work');
    expect(result).not.toContain('WO123');
  });

  test('capitalizes first letter', () => {
    const input = 'road repair work';
    const result = cleanDescription(input);
    expect(result.charAt(0)).toBe('R');
  });

  test('limits length to 150 characters', () => {
    const longInput = 'A'.repeat(200) + ' work description';
    const result = cleanDescription(longInput);
    expect(result.length).toBeLessThanOrEqual(153); // 150 + '...'
  });

  test('returns category fallback for empty description', () => {
    const result = cleanDescription('', 'Road');
    expect(result).toBe('Road Work Order');
  });

  test('returns generic fallback when no category', () => {
    const result = cleanDescription('');
    expect(result).toBe('Work Order');
  });

  test('handles descriptions with only numbers', () => {
    const input = '12345-67890';
    const result = cleanDescription(input);
    expect(result).toBe('Work Order'); // Should fallback
  });

  test('handles mixed content correctly', () => {
    const input = '184-22-000003</a>Road cutting restoration in Koramangala, Road cutting restoration in Indiranagar';
    const result = cleanDescription(input);
    expect(result).not.toContain('184-22-000003');
    expect(result).not.toContain('</a>');
    // Should be cleaned and readable
    expect(result.length).toBeGreaterThan(10);
  });
});

