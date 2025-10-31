/**
 * Cleans and formats work order descriptions for display
 * Removes HTML tags, work order numbers, and formats for readability
 */
export function cleanDescription(description: string, category?: string): string {
  if (!description) return category ? `${category} Work Order` : 'Work Order';
  
  // Remove HTML tags
  let cleaned = description.replace(/<[^>]*>/g, '');
  
  // Remove work order numbers/IDs at the start (e.g., "WO12345:", "184-22-000003", etc.)
  cleaned = cleaned.replace(/^[\d\s\-WO:\/]+/i, '');
  
  // If description contains colons or dashes, extract text after them
  const colonMatch = cleaned.match(/[:–-]\s*(.+)/);
  if (colonMatch) {
    cleaned = colonMatch[1];
  }
  
  // Remove any remaining leading numbers or codes
  cleaned = cleaned.replace(/^[\d\s\-]+/, '');
  
  // Handle multiple locations separated by commas - take only the first one
  // Split by comma and check if each part looks like a location (contains "in Ward" or similar)
  const parts = cleaned.split(',').map(p => p.trim());
  if (parts.length > 1) {
    // Check if parts repeat similar patterns (indicating multiple locations)
    const firstPart = parts[0];
    const isRepeatingPattern = parts.slice(1).some(part => {
      // Check if the part contains location indicators
      const hasLocation = /in (Ward|ward|area|location)/i.test(part);
      return hasLocation && part.length < 100; // Likely a location repetition
    });
    
    if (isRepeatingPattern) {
      // Extract just the main work description (before the first location)
      // Look for "in [Location] in Ward" pattern
      const mainMatch = firstPart.match(/^(.+?)(?:\s+in\s+[^,]+(?:,\s*in\s+Ward|$))/i);
      if (mainMatch) {
        cleaned = mainMatch[1].trim();
      } else {
        // Fallback: take first part if it's substantial
        cleaned = firstPart;
      }
    }
  }
  
  // Trim whitespace
  cleaned = cleaned.trim();
  
  // If after cleaning we have nothing meaningful, use category or fallback
  if (!cleaned || cleaned.length < 3) {
    return category ? `${category} Work Order` : 'Work Order';
  }
  
  // Capitalize first letter
  if (cleaned.length > 0) {
    cleaned = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }
  
  // Limit length for headlines (more generous than carousel)
  if (cleaned.length > 150) {
    cleaned = cleaned.substring(0, 150).trim() + '...';
  }
  
  return cleaned;
}

