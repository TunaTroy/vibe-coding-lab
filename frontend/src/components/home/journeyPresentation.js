// Presentation only. The server owns ordering, completion and access.
export function nextJourneyNode(nodes = []) {
  return nodes.find((node) => node.unlocked === true && node.passed === false) ?? null;
}

export const lessonLabels = {
  1: "Multiple Choice", 2: "Fill Blank", 3: "Matching", 4: "Cloze", 5: "TRUE / FALSE / NOT GIVEN",
};
