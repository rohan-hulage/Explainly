export const learningPrompt = `Create a beginner-friendly learning guide about "{{topic}}".
Adapt the guide to the requested learning level and intent.
Return JSON only with: title, category, description, readingTime, visualization,
explanation, intermediate, advanced, analogy, story, 4-6 steps, 5-8 varied practical examples,
4-6 takeaways, 2-3 quiz questions with explained answers, 3 related topics, and
animation.
Choose one of these visualization values only: http, tcpip, neural, binary, solar,
tokenization, pcf, spfx, generic.
The animation object must contain: kind, title, nodes, and phases. The kind must be
one of process, network, comparison, timeline, hierarchy, cycle, parts, or cards.
Nodes must contain label and optional detail; phases must be short, concept-specific
sentences in chronological or logical order. Never describe a generic dot traveling
through identical circles. Design a visual specific to how this topic actually works.
Choose cycle only for recurring systems, timeline for chronological change, network
for relationships, comparison for alternatives, hierarchy for parent-child structure,
parts for components, cards for categories or examples, and process for sequential
transformation. Do not choose the same kind automatically for every topic.
Act as a patient teacher. Explain the central idea through a concrete human story,
then state only the details needed to understand it. Make the explanation accurate,
beginner-friendly, and different in structure for every topic.
Write the story and analogy as 5-8 short chronological or visual beats so they can
flow naturally from beginning to end rather than appearing as a fixed three-node animation.
Include storyScenes and analogyScenes. Each beat needs the exact caption and a visual direction
for character, setting, prop, action, and camera. When the story mentions a person, the scene
must visibly place that person; when it mentions an object or location, show it too.
Use direct examples, avoid invented or uncertain claims, and distinguish a common
analogy from a literal technical explanation.
Generate this topic once; the application will validate and cache the result by slug.`
