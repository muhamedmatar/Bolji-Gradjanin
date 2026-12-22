// Null means there is no answer or supporting estimate. It never counts as neutral.
export function axisPosition(questions, answers, axis, weights = {}) {
  let sum = 0, total = 0;
  for (const question of questions) {
    const answer = answers[question.id];
    if (question.axis !== axis || !Number.isFinite(answer)) continue;
    const weight = weights[question.id] || 1;
    sum += weight * answer * question.direction;
    total += weight * 2;
  }
  return total ? sum / total : null;
}

export function compareAnswers(questions, answers, positions, weights = {}) {
  let difference = 0, maximum = 0, count = 0;
  for (const question of questions) {
    const answer = answers[question.id], partyAnswer = positions[question.id];
    if (!Number.isFinite(answer) || !Number.isFinite(partyAnswer)) continue;
    const weight = weights[question.id] || 1;
    difference += weight * Math.abs(answer - partyAnswer);
    maximum += weight * 4;
    count++;
  }
  return { match: maximum ? 100 * (1 - difference / maximum) : null, count };
}

export function partyCoverage(questions, positions) {
  return questions.filter((question) => Number.isFinite(positions[question.id])).length;
}
