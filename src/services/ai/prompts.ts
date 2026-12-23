export const learningPrompt = `Create a beginner-friendly learning guide about "{{topic}}".
Adapt the guide to the requested learning level and intent.
Return JSON only with: title, category, description, readingTime, visualization,
explanation, intermediate, advanced, story, 4-6 steps, 5-8 varied practical examples,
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
Write the story as 5-8 short chronological or visual beats so it can
flow naturally from beginning to end rather than appearing as a fixed three-node animation.
Include storyScenes. Each beat needs the exact caption and a visual direction
for character, setting, prop, action, and camera. When the story mentions a person, the scene
must visibly place that person; when it mentions an object or location, show it too.
Include a literal visual description, exact visible objects, and a scene-specific three-color
palette. Never substitute generic people or brain imagery for a specific object mentioned in
the script.
Include every necessary subject and prop in objects. Do not artificially limit a frame to
2-3 objects. Compose all relevant people, equipment, documents, locations, and systems together
when the text describes them.
Include explanationScenes. Explanation scenes must follow the exact explanation from start
to end. Do not create separate animated examples or analogy sections.
Use direct examples, avoid invented or uncertain claims, and keep the explanation
literal and technically accurate.
Generate this topic once; the application will validate and cache the result by slug.`
