/**
 * Calculates Euclidean Distance between two 128-dimensional embedding vectors.
 */
export const euclideanDistance = (vecA, vecB) => {
  if (!vecA || !vecB || vecA.length !== vecB.length) return 999;
  let sum = 0;
  for (let i = 0; i < vecA.length; i++) {
    const diff = vecA[i] - vecB[i];
    sum += diff * diff;
  }
  return Math.sqrt(sum);
};

/**
 * Computes face match confidence percentage based on distance threshold.
 */
export const calculateConfidence = (distance, maxThreshold = 0.8) => {
  if (distance >= maxThreshold) return 0;
  const score = Math.max(0, (1 - (distance / maxThreshold)) * 100);
  return Number(score.toFixed(1));
};

/**
 * Finds the closest matching registered student from a list of enrolled student vectors.
 */
export const matchFaceAgainstRoster = (liveVector, enrolledStudents, matchThreshold = 0.75) => {
  let bestMatch = null;
  let minDistance = 999;

  enrolledStudents.forEach(student => {
    if (student.faceEmbedding && Array.isArray(student.faceEmbedding)) {
      const dist = euclideanDistance(liveVector, student.faceEmbedding);
      if (dist < minDistance) {
        minDistance = dist;
        bestMatch = student;
      }
    }
  });

  if (minDistance <= matchThreshold && bestMatch) {
    return {
      matched: true,
      student: bestMatch,
      distance: minDistance,
      confidence: calculateConfidence(minDistance)
    };
  }

  return {
    matched: false,
    student: null,
    distance: minDistance,
    confidence: 0
  };
};
