interface AIPriorityInput {
  severity: string;
  upvoteCount: number;
  category: string;
  latitude: number;
  longitude: number;
}

interface AIPriorityResult {
  priority: string;
  score: number;
  reasoning: string;
}

export const calculateAIPriority = (input: AIPriorityInput): AIPriorityResult => {
  let score = 0;
  const reasons: string[] = [];

  const severityScores: Record<string, number> = {
    CRITICAL: 40, HIGH: 30, MEDIUM: 20, LOW: 10,
  };
  score += severityScores[input.severity] || 20;
  reasons.push(`Severity: ${input.severity}`);

  if (input.upvoteCount > 50) { score += 20; reasons.push('High community impact (50+ upvotes)'); }
  else if (input.upvoteCount > 20) { score += 15; reasons.push('Moderate community impact'); }
  else if (input.upvoteCount > 5) { score += 10; }
  else score += 5;

  const criticalCategories = ['ROAD_CLOSURE', 'WATERLOGGING', 'DAMAGED_ROAD'];
  const highCategories = ['POTHOLE', 'BROKEN_DRAINAGE', 'CONSTRUCTION_BLOCKAGE'];

  if (criticalCategories.includes(input.category)) {
    score += 25; reasons.push('Critical infrastructure category');
  } else if (highCategories.includes(input.category)) {
    score += 15; reasons.push('High priority category');
  } else {
    score += 10;
  }

  // Proximity to key Bhopal locations
  const keyLocations = [
    { lat: 23.2687, lng: 77.4012, name: 'Civil Hospital', bonus: 10 },
    { lat: 23.2365, lng: 77.3987, name: 'Hamidia Hospital', bonus: 10 },
    { lat: 23.2318, lng: 77.4373, name: 'DB City (High Traffic)', bonus: 8 },
  ];

  for (const loc of keyLocations) {
    const dist = Math.sqrt(
      Math.pow(input.latitude - loc.lat, 2) + Math.pow(input.longitude - loc.lng, 2)
    );
    if (dist < 0.02) { score += loc.bonus; reasons.push(`Near ${loc.name}`); break; }
  }

  let priority: string;
  if (score >= 80) priority = 'EMERGENCY';
  else if (score >= 60) priority = 'HIGH';
  else if (score >= 40) priority = 'MEDIUM';
  else priority = 'LOW';

  return {
    priority,
    score: Math.min(score, 100) / 100,
    reasoning: reasons.join('; '),
  };
};

export const detectCategoryFromDescription = (description: string, title: string): string => {
  const text = `${title} ${description}`.toLowerCase();
  if (text.includes('pothole') || text.includes('गड्ढा')) return 'POTHOLE';
  if (text.includes('water') || text.includes('flood') || text.includes('जलभराव')) return 'WATERLOGGING';
  if (text.includes('drain') || text.includes('sewer') || text.includes('नाला')) return 'BROKEN_DRAINAGE';
  if (text.includes('construct') || text.includes('block') || text.includes('निर्माण')) return 'CONSTRUCTION_BLOCKAGE';
  if (text.includes('close') || text.includes('closure') || text.includes('बंद')) return 'ROAD_CLOSURE';
  if (text.includes('pollution') || text.includes('dust') || text.includes('धुआं')) return 'POLLUTION';
  if (text.includes('damage') || text.includes('broken road')) return 'DAMAGED_ROAD';
  return 'OTHER';
};
