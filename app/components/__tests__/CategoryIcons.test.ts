import { getCategoryIcon } from '@/app/components/CategoryIcons';

describe('getCategoryIcon', () => {
  test('returns correct icon for Road category', () => {
    const config = getCategoryIcon('Road');
    expect(config.bgColor).toBe('bg-blue-100');
    expect(config.color).toBe('text-blue-600');
  });

  test('handles case-insensitive matching', () => {
    const config1 = getCategoryIcon('road');
    const config2 = getCategoryIcon('ROAD');
    const config3 = getCategoryIcon('Road');
    
    expect(config1.bgColor).toBe(config2.bgColor);
    expect(config2.bgColor).toBe(config3.bgColor);
  });

  test('handles partial matches', () => {
    const config = getCategoryIcon('Road Work');
    expect(config.bgColor).toBe('bg-blue-100');
  });

  test('returns default icon for unknown category', () => {
    const config = getCategoryIcon('UnknownCategory123');
    expect(config.bgColor).toBe('bg-gray-100');
    expect(config.color).toBe('text-gray-600');
  });

  test('handles Drainage category', () => {
    const config = getCategoryIcon('Drainage');
    expect(config.bgColor).toBe('bg-cyan-100');
    expect(config.color).toBe('text-cyan-600');
  });

  test('handles Street Lighting category', () => {
    const config = getCategoryIcon('Street Lighting');
    expect(config.bgColor).toBe('bg-yellow-100');
    expect(config.color).toBe('text-yellow-600');
  });
});

