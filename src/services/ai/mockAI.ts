import { topics } from '../../data/topics'
import type { LearningTopic } from '../../types/learning'
import { learningPrompt } from './prompts'

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms))
const TOPIC_CACHE_PREFIX = 'explainly-topic-v1:'

function topicCacheKey(slug: string) {
  return `${TOPIC_CACHE_PREFIX}${slug}`
}

function readCachedTopic(slug: string): LearningTopic | null {
  if (typeof window === 'undefined') return null
  try {
    const cached = window.localStorage.getItem(topicCacheKey(slug))
    return cached ? JSON.parse(cached) as LearningTopic : null
  } catch {
    return null
  }
}

function cacheTopic(topic: LearningTopic) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(topicCacheKey(topic.slug), JSON.stringify(topic))
  } catch {
    // Storage can be unavailable or full. The topic remains usable for this session.
  }
}

export async function getLearningTopic(input: string): Promise<LearningTopic> {
  await wait(550)
  const normalized = input.trim().toLowerCase()
  const normalizedSlug = normalized
    .replaceAll(' ', '-')
    .replace(/[^a-z0-9-]+/g, '')
    .replace(/(^-|-$)/g, '')
  const known = topics.find((topic) =>
    topic.title.toLowerCase() === normalized
    || topic.slug === normalized.replaceAll(' ', '-')
    || (topic.visualization === 'http' && /internet|website|http|dns/.test(normalized))
    || (topic.visualization === 'neural' && /machine learning|neural network|artificial intelligence/.test(normalized))
    || (topic.visualization === 'binary' && /binary search/.test(normalized))
    || (topic.visualization === 'solar' && /solar system|planets/.test(normalized)),
  )
  if (known) {
    cacheTopic(known)
    return known
  }

  if (/tcp.?ip|tcp ip|tcp\/ip|internet protocol suite|network layers/.test(normalized)) {
    const topic: LearningTopic = {
      slug: 'tcp-ip-model',
      title: 'TCP/IP model',
      category: 'Computer Networks',
      description: 'Follow a web request as it moves through the four layers of the TCP/IP protocol stack.',
      readingTime: 8,
      color: 'mint',
      icon: 'network',
      visualization: 'tcpip',
      explanation: 'The TCP/IP model is a four-layer framework that explains how data travels across a network. Each layer has a focused job: applications create the message, transport manages end-to-end delivery, internet routing moves packets between networks, and network access sends the bits on the local link. The sending device wraps data in new information at every layer; the receiving device removes that information one layer at a time.',
      intermediate: 'TCP/IP separates network communication into four responsibilities: application protocols format exchanges, the transport layer manages logical end-to-end communication, the internet layer addresses and routes datagrams, and the network access layer handles link delivery. Encapsulation adds a header at each layer, while a router forwards packets using the network destination rather than a process-level address.',
      advanced: 'The TCP/IP suite uses a practical, protocol-oriented stack rather than a strict seven-layer implementation. TCP provides ordered, retransmitted byte-stream semantics at the transport layer, UDP provides datagram service, IP provides best-effort addressing and forwarding, and link protocols carry frames across physical or virtual networks. At each hop, IP packets are re-encapsulated in link frames while end-to-end segment content and addresses remain logically distinct.',
      analogy: 'Think of sending a package through a postal system. The application writes the letter, TCP adds the delivery contract and tracking, IP adds destination and source addresses for routing, and the network access layer puts the package on the next truck or road. The destination reverses the process and opens each wrapper.',
      steps: [
        'The application creates data, such as an HTTP request asking for a web page.',
        'TCP adds source and destination ports and divides the data into reliable segments.',
        'IP adds source and destination IP addresses and turns segments into routable packets.',
        'The network access layer adds local link information and sends frames to the next device.',
        'Routers move packets across networks; the destination removes each layer’s wrapper.',
      ],
      examples: [
        'Opening a website: HTTP creates a request, TCP splits it into segments, IP routes packets, and Wi-Fi carries each frame.',
        'A live call: UDP may carry media datagrams quickly, while IP and the local network deliver them across the internet.',
        'Downloading a file: TCP numbers segments and asks for missing pieces so the receiver can rebuild the complete file.',
      ],
      takeaways: [
        'TCP/IP is a practical four-layer model for network communication.',
        'Each layer solves a different problem and communicates with the layer above or below it.',
        'Sending devices add headers in a process called encapsulation.',
        'Receiving devices remove those headers in the reverse order.',
        'TCP favors reliable delivery; UDP favors low-overhead, real-time delivery.',
      ],
      quiz: [
        {
          id: 'tcpip-1',
          prompt: 'Which TCP/IP layer is responsible for routing packets between networks?',
          options: ['Internet layer', 'Transport layer', 'Application layer'],
          answer: 0,
          explanation: 'The internet layer uses IP addresses and routing to move packets toward their destination.',
          kind: 'multiple-choice',
        },
        {
          id: 'tcpip-2',
          prompt: 'What does encapsulation do while sending data?',
          options: ['Adds a protocol header at each layer', 'Deletes the original application data', 'Converts every packet into a physical cable'],
          answer: 0,
          explanation: 'Each layer adds control information that the matching layer at the destination can read and remove.',
          kind: 'multiple-choice',
        },
        {
          id: 'tcpip-3',
          prompt: 'A TCP segment reaches the internet layer. What does IP add before routing?',
          options: ['Source and destination IP addresses', 'A human-readable website name', 'A Wi-Fi password'],
          answer: 0,
          explanation: 'IP adds addressing needed for routers to determine the next hop toward the destination network.',
          kind: 'scenario',
        },
      ],
      related: ['TCP vs. UDP', 'How do routers work?', 'OSI model vs. TCP/IP model'],
    }
    cacheTopic(topic)
    return topic
  }

  if (/power apps|powerplatform|power platform|pcf|component framework|custom control/.test(normalized)) {
    const topic: LearningTopic = {
      slug: 'what-is-pcf-in-power-platform',
      title: 'PCF in the Power Platform',
      category: 'Power Platform',
      description: 'Learn how Power Apps Component Framework lets developers build reusable custom controls.',
      readingTime: 7,
      color: 'lavender',
      icon: 'sparkles',
      visualization: 'pcf',
      explanation: 'PCF stands for Power Apps Component Framework. It lets developers create custom controls that can be used inside Microsoft Power Apps and Dynamics 365. A PCF control combines an interface, such as a slider or rating chart, with the app data it needs. Microsoft provides the control framework, while the developer decides how the control looks and behaves.',
      intermediate: 'PCF components are reusable code controls built with TypeScript and web technologies. They run inside model-driven apps and selected canvas-app surfaces, declare their inputs in a manifest, receive data and context from the host app, and raise updates so bound values remain synchronized.',
      advanced: 'The Power Apps Component Framework is a host-managed lifecycle and data-binding contract for custom controls. A control implements init, updateView, getOutputs, and destroy; the manifest describes properties and resource bundles; the platform supplies Context, DataSet, and device capabilities, while developer code remains responsible for DOM isolation, accessible rendering, and efficient updates.',
      analogy: 'A PCF control is like a custom dashboard instrument. Power Apps provides the dashboard and the data behind it, while the PCF component decides how that data looks and how users interact with it. A normal numeric field might show “4”; a custom PCF rating control could show four active stars.',
      steps: [
        'A maker connects a field or data source in a model-driven or canvas app.',
        'The developer defines properties, such as a value, label, and color, in the control manifest.',
        'The host app creates the PCF control and passes it the current value and user context.',
        'When the user changes the control, it sends the new value back to the app.',
        'The app saves or uses that value like it would for a standard control.',
      ],
      examples: [
        'A “customer health” control shows a score as a colored gauge instead of a plain number.',
        'A product selector presents searchable cards rather than a basic dropdown.',
        'A canvas app can use a custom signature pad and store the resulting image in a field.',
      ],
      takeaways: [
        'PCF means Power Apps Component Framework.',
        'It is used to create custom code components for Power Apps and Dynamics 365.',
        'The control communicates with the app through declared properties and host context.',
        'PCF replaces only the presentation and interaction layer when a standard control is not suitable.',
        'It requires development knowledge; a no-code maker does not need to build the component.',
      ],
      quiz: [
        {
          id: 'pcf-1',
          prompt: 'What is PCF primarily used for?',
          options: ['Building custom controls for Power Apps', 'Creating Microsoft 365 email rules', 'Replacing Dataverse databases'],
          answer: 0,
          explanation: 'PCF lets developers build reusable code controls for supported Power Apps experiences.',
          kind: 'multiple-choice',
        },
        {
          id: 'pcf-2',
          prompt: 'A PCF control can send a user’s new value back to the host app.',
          options: ['True', 'False'],
          answer: 0,
          explanation: 'A control implements output properties or notifications so the host app can update the bound value.',
          kind: 'true-false',
        },
        {
          id: 'pcf-3',
          prompt: 'A custom star-rating control receives a score of 4. What should it display?',
          options: ['Four highlighted stars', 'A complete rewrite of the database', 'A new Dataverse table'],
          answer: 0,
          explanation: 'The control renders the bound value in its own interface while keeping the underlying score as data.',
          kind: 'scenario',
        },
      ],
      related: ['What is Dataverse?', 'Canvas apps vs. model-driven apps', 'How do Power Apps controls communicate with data?'],
    }
    cacheTopic(topic)
    return topic
  }

  if (/^spfx$|sharepoint framework|spfx|sharepoint extension|sharepoint web part/.test(normalized)) {
    const topic: LearningTopic = {
      slug: 'what-is-spfx',
      title: 'What is SPFx?',
      category: 'SharePoint',
      description: 'Learn how SharePoint Framework lets developers build modern, reusable experiences for SharePoint and Microsoft 365.',
      readingTime: 8,
      color: 'lavender',
      icon: 'sparkles',
      visualization: 'spfx',
      explanation: 'SPFx means SharePoint Framework. It is Microsoft’s development model for building client-side customizations that run inside SharePoint and supported Microsoft 365 experiences. Developers use SPFx to create web parts, application customizers, field customizers, and other extensions using familiar web technologies such as TypeScript and React.',
      intermediate: 'SPFx provides the supported web and lifecycle model for SharePoint customization. A solution declares its components in a manifest, the SharePoint host loads the component from the Microsoft 365 CDN or an approved location, and the component receives context, properties, and services from the host. It runs in the page alongside SharePoint UI rather than replacing SharePoint itself.',
      advanced: 'SharePoint Framework is a local client-side development and packaging model for Microsoft 365. It uses TypeScript-based packages and manifests, supports framework-agnostic or React-based UI, exposes SharePoint-aware context and Microsoft Graph or REST integrations, and is deployed as an add-in-like package through the App Catalog. Components run in modern SharePoint pages and execute under the current user context with permission and tenancy boundaries enforced by Microsoft 365.',
      analogy: 'Think of SharePoint as a house and SPFx components as purpose-built rooms or fixtures. SharePoint supplies the building, navigation, permissions, and data. An SPFx web part adds a custom feature inside a page, while an extension changes shared page areas such as the header or command surface.',
      steps: [
        'A developer creates an SPFx solution and chooses a component type, such as a web part or extension.',
        'The component is built with TypeScript and web technologies, often using React.',
        'The solution manifest declares the component’s properties, placement, and required resources.',
        'The developer builds and deploys the package to the SharePoint App Catalog.',
        'SharePoint loads the component in an approved page or site area and gives it context and host services.',
      ],
      examples: [
        'A project dashboard web part reads Microsoft Planner or SharePoint list data and displays it on a team page.',
        'An application customizer adds a shared notice banner across all pages in a site.',
        'A field customizer replaces the visual presentation of a SharePoint list field while preserving the underlying value.',
        'A property pane lets site editors configure a web part without editing code.',
      ],
      takeaways: [
        'SPFx means SharePoint Framework.',
        'It is Microsoft’s supported model for modern SharePoint customizations.',
        'Common components include web parts, application customizers, and field customizers.',
        'SPFx components use web technologies and run in the user’s SharePoint context.',
        'Deployment normally uses an SPFx package and the SharePoint App Catalog.',
      ],
      quiz: [
        {
          id: 'spfx-1',
          prompt: 'What is SharePoint Framework primarily used for?',
          options: ['Building client-side customizations for SharePoint', 'Replacing Microsoft Entra user accounts', 'Creating SharePoint database servers'],
          answer: 0,
          explanation: 'SPFx is the supported framework for custom web parts and extensions in modern SharePoint.',
          kind: 'multiple-choice',
        },
        {
          id: 'spfx-2',
          prompt: 'Which component is commonly used to show custom content inside a SharePoint page?',
          options: ['An SPFx web part', 'A DNS record', 'A TCP segment'],
          answer: 0,
          explanation: 'SPFx web parts are designed to provide custom UI and functionality within SharePoint pages.',
          kind: 'multiple-choice',
        },
        {
          id: 'spfx-3',
          prompt: 'An SPFx web part needs to access SharePoint list data. What should it use?',
          options: ['The SharePoint context and supported SharePoint APIs', 'A direct modification of SharePoint server code', 'A browser cookie from every tenant'],
          answer: 0,
          explanation: 'SPFx components use supported SharePoint context, APIs, and Microsoft 365 services rather than server customization.',
          kind: 'scenario',
        },
      ],
      related: ['SPFx web part vs. SharePoint extension', 'How do SharePoint web parts work?', 'Deploying an SPFx solution'],
    }
    cacheTopic(topic)
    return topic
  }

  if (/token|tokenization|bpe|subword/.test(normalized)) {
    const topic: LearningTopic = {
      slug: 'what-is-tokenization-in-llm',
      title: 'Tokenization in an LLM',
      category: 'Technology',
      description: 'See how an AI turns a sentence into small pieces it can read and predict.',
      readingTime: 6,
      color: 'lavender',
      icon: 'sparkles',
      visualization: 'tokenization',
      explanation: 'Tokenization is the step that prepares text for a language model. A sentence is split into smaller pieces called tokens. A token might be a whole word, part of a word, punctuation, or a space. The model works with these pieces instead of the original letters and words.',
      intermediate: 'A tokenizer applies learned split rules to raw text, producing token IDs from a finite vocabulary. Common words may use one token, while rare or unfamiliar words can be divided into several subwords.',
      advanced: 'Tokenization is a learned or rule-based mapping from Unicode text to a bounded vocabulary. Byte-pair encoding and SentencePiece-style models merge frequent character sequences, trading compression for an approximate, reversible representation.',
      analogy: 'Imagine cutting a sentence into LEGO-sized blocks. Whole words are big blocks, but unfamiliar words may need smaller blocks. The model combines what it learned from those blocks to predict what comes next.',
      steps: [
        'The model receives a sentence, such as “The curious cat is learning.”',
        'The tokenizer splits it into useful pieces, including “curious” and shorter parts of unfamiliar words.',
        'Each token is looked up as a number that represents a position in the model’s vocabulary.',
        'The model reads the token sequence and predicts the next most likely token.',
      ],
      examples: [
        'A common word like “learning” may become one token or a few familiar subword parts.',
        'In “tokenization”, the tokenizer may split the word into chunks it has seen often in training.',
        'Punctuation is often separate: “Hello!” becomes a word token and an exclamation mark token.',
      ],
      takeaways: [
        'LLMs receive tokens, not a sentence in the same way people read it.',
        'A token can be a word, part of a word, punctuation, or a space.',
        'Rare words usually create more tokens than common words.',
        'Token boundaries affect context limits, cost, and sometimes spelling behavior.',
      ],
      quiz: [
        {
          id: 'token-1',
          prompt: 'What happens during tokenization?',
          options: ['Text is split into smaller pieces for the model', 'Every word is translated into another language', 'The model is trained from scratch'],
          answer: 0,
          explanation: 'Tokenization converts text into pieces that the model can map to vocabulary entries.',
          kind: 'multiple-choice',
        },
        {
          id: 'token-2',
          prompt: 'Uncommon words may be split into several subword tokens.',
          options: ['True', 'False'],
          answer: 0,
          explanation: 'Subword tokenizers break unfamiliar words into smaller pieces that appear in the vocabulary.',
          kind: 'true-false',
        },
      ],
      related: ['How do large language models predict text?', 'What is an embedding?', 'Why do context windows have limits?'],
    }
    cacheTopic(topic)
    return topic
  }

  const cached = readCachedTopic(normalizedSlug)
  if (cached) return cached

  try {
    const aiResponse = await fetch('/api/topic', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic: input.trim(), slug: normalizedSlug }),
    })

    if (!aiResponse.ok) {
      const result = await aiResponse.json().catch(() => null) as { error?: string } | null
      throw new Error(result?.error || `AI topic generation failed (${aiResponse.status})`)
    }

    const topic = await aiResponse.json() as LearningTopic
    if (
      !topic.title
      || !topic.explanation
      || !Array.isArray(topic.steps)
      || !Array.isArray(topic.examples)
      || !Array.isArray(topic.takeaways)
      || !Array.isArray(topic.quiz)
      || !Array.isArray(topic.related)
    ) {
      throw new Error('The AI returned an incomplete topic structure')
    }

    topic.slug = normalizedSlug
    topic.visualization = topic.visualization || 'generic'
    cacheTopic(topic)
    return topic
  } catch (reason) {
    if (reason instanceof Error && /not configured|failed|incomplete|fetch/i.test(reason.message)) {
      // The curated fallback below keeps the demo usable when the server key is unavailable.
    }
  }

  const title = input.trim().replace(/\s+/g, ' ').replace(/^./, (letter) => letter.toUpperCase())
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
  if (!slug) throw new Error('Enter a topic to start learning.')
  void learningPrompt.replace('{{topic}}', title)
  const topic: LearningTopic = {
    slug,
    title,
    category: 'Explore',
    description: `A clear, beginner-friendly introduction to ${title}.`,
    readingTime: 5,
    color: 'mint',
    icon: 'sparkles',
    visualization: 'generic',
    explanation: `${title} can feel complicated at first, but the basic idea is simpler than it sounds. Think of it as a set of connected ideas that help explain how something works or why it matters. Start with the big picture, then connect each smaller piece to what you already know.`,
    intermediate: `${title} is easier to understand as a system of connected ideas. Identify its main parts, look at how they influence one another, and use an example to see where the concept applies.`,
    advanced: `${title} can be analyzed by defining its key components, the relationships between them, and the conditions under which the system behaves differently. Build a model, test it against examples, and refine the explanation where it falls short.`,
    analogy: `Imagine explaining ${title} to a curious friend using something familiar from everyday life. The details may differ, but the same simple pattern helps make the new idea easier to picture.`,
    steps: [`Start with the main question that ${title} helps answer.`, 'Notice the important parts and what each one does.', 'Follow how those parts affect one another.', 'Use a real example to check that the idea makes sense.'],
    examples: [`Look for ${title} in something you use or experience every day.`, `Compare two familiar situations and notice where ${title} appears.`, `Try explaining ${title} in one sentence, then add one useful detail.`],
    takeaways: [`${title} is easier to understand when broken into smaller ideas.`, 'Connect a new idea to something familiar.', 'Examples help turn an abstract explanation into something concrete.', 'Keep asking what each part does and why it matters.'],
    quiz: [
      { id: `${slug}-q1`, prompt: `What is a helpful first step when learning about ${title}?`, options: ['Understand the big picture', 'Memorize every detail immediately', 'Skip examples'], answer: 0, explanation: 'A clear big-picture model gives new details somewhere to fit.', kind: 'multiple-choice' },
      { id: `${slug}-q2`, prompt: 'Connecting a new concept to a familiar example can make it easier to understand.', options: ['True', 'False'], answer: 0, explanation: 'Analogies and practical examples connect unfamiliar ideas to existing knowledge.', kind: 'true-false' },
    ],
    related: [`A beginner's guide to ${title}`, `Real-world examples of ${title}`, `Common questions about ${title}`],
  }
  cacheTopic(topic)
  return topic
}
