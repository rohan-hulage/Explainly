export const learningPrompt = `Create a beginner-friendly learning guide about "{{topic}}".
Return JSON only with: title, category, description, readingTime, visualization,
explanation, intermediate, advanced, analogy, 4-6 steps, 3 practical examples,
4-6 takeaways, 2-3 quiz questions with explained answers, 3 related topics, and
animation.
Choose one of these visualization values only: http, tcpip, neural, binary, solar,
tokenization, pcf, spfx, generic.
The animation object must contain: kind, title, nodes, and phases. The kind must be
one of process, network, comparison, timeline, hierarchy, cycle, parts, or cards.
Nodes must contain label and optional detail; phases must be short, concept-specific
sentences in chronological or logical order. Never describe a generic dot traveling
through identical circles. Design a visual specific to how this topic actually works.
Tailor the explanation and examples to the exact topic, avoid boilerplate phrasing,
and keep every fact accurate and beginner-friendly.
Generate this topic once; the application will validate and cache the result by slug.`
