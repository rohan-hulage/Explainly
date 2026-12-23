import type { Diagram } from '../lib/diagrams.ts'

export interface LevelExample { text: string; diagram: Diagram }

/**
 * Intermediate and Advanced examples for the built-in lessons. Beginner uses the lesson's own examples.
 * Within a level, every picture is a different type from the others and from the main diagram.
 */
export const levelExamples: Record<string, { Intermediate: LevelExample[]; Advanced: LevelExample[] }> = {
  'how-the-internet-works': {
    Intermediate: [
      {
        text: 'A US company keeps copies of its site on a content delivery network (CDN), so visitors in Tokyo load it from a server nearby.',
        diagram: { type: 'network', nodes: ['Visitor in Tokyo', 'CDN in Japan', 'Main server in US'], edges: [[0, 1], [1, 2]], beats: [{ text: 'The first visit fetches the page from the US.', focus: [0, 1, 2] }, { text: 'The CDN keeps a copy, so later visits stay local.', focus: [1, 0] }] },
      },
      {
        text: 'Your second visit to a news site is faster, because the browser already has most of the files.',
        diagram: { type: 'sort', buckets: ['Already cached', 'Downloaded again'], items: [{ label: 'Logo', bucket: 0 }, { label: 'Fonts', bucket: 0 }, { label: 'Headlines', bucket: 1 }, { label: 'Styles', bucket: 0 }], beats: [{ text: 'Files that rarely change come from the cache.', focus: [0, 1, 3] }, { text: 'Only fresh content crosses the network.', focus: [2] }] },
      },
      {
        text: 'During a big sale, a load balancer spreads shoppers across several servers so none is overwhelmed.',
        diagram: { type: 'tree', nodes: [{ label: 'Load balancer', parent: -1 }, { label: 'Server A', parent: 0 }, { label: 'Server B', parent: 0 }, { label: 'Server C', parent: 0 }], beats: [{ text: 'Every shopper reaches one address.', focus: [0] }, { text: 'Requests are shared between identical servers.', focus: [1, 2, 3] }] },
      },
    ],
    Advanced: [
      {
        text: 'A file copy across an ocean runs far below the link’s speed, because the TCP window is too small for the long round trip.',
        diagram: { type: 'graph', xLabel: 'TCP window size', yLabel: 'Throughput', points: [{ x: 0, y: 5, label: 'Mostly waiting' }, { x: 50, y: 82, label: 'Bandwidth × delay' }, { x: 100, y: 82, label: '' }], beats: [{ text: 'Throughput can’t exceed window size ÷ round-trip time.', focus: [0] }, { text: 'It peaks once the window covers bandwidth × delay.', focus: [1] }, { text: 'Beyond that, a bigger window only fills queues.', focus: [2] }] },
      },
      {
        text: 'A site moves to a new server, but some visitors still reach the old one until their resolver’s DNS record expires.',
        diagram: { type: 'timeline', events: [{ when: '0 min', label: 'Resolver caches the old IP for an hour' }, { when: '10 min', label: 'The DNS record changes' }, { when: '60 min', label: 'The cached record expires' }], beats: [{ text: 'A TTL of one hour lets resolvers reuse the answer.', focus: [0] }, { text: 'The change is live, but cached answers are now stale.', focus: [1] }, { text: 'Lower the TTL well before a planned move.', focus: [2] }] },
      },
      {
        text: 'On a VPN, a site connects and then hangs: small packets fit, but full-size ones are too big and the warning message is blocked.',
        diagram: { type: 'sort', buckets: ['Gets through', 'Silently dropped'], items: [{ label: 'Handshake', bucket: 0 }, { label: 'Page data', bucket: 1 }, { label: 'Short reply', bucket: 0 }, { label: 'Large upload', bucket: 1 }], beats: [{ text: 'Small packets fit through the tunnel.', focus: [0, 2] }, { text: 'Large ones exceed its MTU and are dropped.', focus: [1, 3] }] },
      },
    ],
  },
  'machine-learning': {
    Intermediate: [
      {
        text: 'A clinic checks a diagnosis model on patients it has never seen before trusting its results.',
        diagram: { type: 'sort', buckets: ['Used for training', 'Held back to test'], items: [{ label: 'Patient A', bucket: 0 }, { label: 'Patient B', bucket: 0 }, { label: 'Patient C', bucket: 1 }, { label: 'Patient D', bucket: 0 }, { label: 'Patient E', bucket: 1 }], beats: [{ text: 'Most records teach the model.', focus: [0, 1, 3] }, { text: 'The rest stay hidden, to give an honest score.', focus: [2, 4] }] },
      },
      {
        text: 'A property site estimates a home’s price from features such as its size, location and age.',
        diagram: { type: 'reaction', inputs: ['Size', 'Location', 'Age'], process: 'Trained weights', outputs: ['Estimated price'], beats: [{ text: 'Each feature becomes a number.', focus: [0, 1, 2] }, { text: 'Learned weights decide how much each one matters.', focus: [3] }, { text: 'Together they give an estimate.', focus: [4] }] },
      },
      {
        text: 'A shop finds natural groups of customers from their buying habits, without labelling anyone first.',
        diagram: { type: 'map', points: [{ label: 'Ana', x: 15, y: 80, group: 'Frequent' }, { label: 'Ben', x: 32, y: 66, group: 'Frequent' }, { label: 'Caro', x: 70, y: 30, group: 'Occasional' }, { label: 'Dev', x: 86, y: 16, group: 'Occasional' }], beats: [{ text: 'Customers with similar habits sit close together.', focus: [0, 1] }, { text: 'A second group appears, though no one defined it.', focus: [2, 3] }] },
      },
    ],
    Advanced: [
      {
        text: 'If 1% of payments are fraud, a model that never flags anything is 99% accurate and completely useless.',
        diagram: { type: 'share', exact: true, parts: [{ label: 'Genuine', value: 99 }, { label: 'Fraud', value: 1 }], beats: [{ text: 'Calling everything genuine is right 99% of the time.', focus: [0] }, { text: 'It misses every fraud, so check recall and precision.', focus: [1] }] },
      },
      {
        text: 'A demand forecast slowly gets worse after shopping habits change, a problem known as drift.',
        diagram: { type: 'graph', xLabel: 'Time since training', yLabel: 'Accuracy', points: [{ x: 0, y: 88, label: 'Freshly trained' }, { x: 50, y: 70, label: 'Habits shift' }, { x: 100, y: 34, label: 'Out of date' }], beats: [{ text: 'At first, live data resembles the training data.', focus: [0] }, { text: 'Then the world changes and the model doesn’t.', focus: [1] }, { text: 'Monitoring tells you when to retrain.', focus: [2] }] },
      },
      {
        text: 'A model seems to detect a disease, but it is really recognising the scanner used on the sickest patients.',
        diagram: { type: 'network', nodes: ['Sickest patients', 'Ward scanner', 'Marks on image', 'Model’s answer'], edges: [[0, 1], [1, 2], [2, 3]], beats: [{ text: 'The sickest patients all use one scanner.', focus: [0, 1] }, { text: 'That scanner leaves its own marks on images.', focus: [1, 2] }, { text: 'The model learns the marks and fails at other hospitals.', focus: [2, 3] }] },
      },
    ],
  },
  'binary-search': {
    Intermediate: [
      {
        text: 'Git bisect finds the commit that broke a build by testing the middle of the history again and again.',
        diagram: { type: 'transform', stages: [{ label: 'Suspect commits', parts: ['1', '2', '3', '4', '5', '6', '7', '8'] }, { label: '4 works', parts: ['5', '6', '7', '8'] }, { label: '6 fails', parts: ['5', '6'] }, { label: '5 works', parts: ['6'] }], beats: [{ text: 'Eight commits could contain the bug.', focus: [0] }, { text: 'Commit 4 works, so the bug came later.', focus: [1] }, { text: 'Commit 6 fails, so it is 5 or 6.', focus: [2] }, { text: 'Commit 5 works. Commit 6 broke it.', focus: [3] }] },
      },
      {
        text: 'A database index uses the same idea to find one row without reading the whole table.',
        diagram: { type: 'tree', nodes: [{ label: 'Find ID 62', parent: -1 }, { label: '1–50', parent: 0 }, { label: '51–100', parent: 0 }, { label: '51–75', parent: 2 }, { label: '76–100', parent: 2 }], beats: [{ text: 'The index splits IDs into ranges.', focus: [0, 1, 2] }, { text: '62 is in the upper half, so skip the rest.', focus: [2] }, { text: 'Each level narrows the range again.', focus: [3, 4] }] },
      },
      {
        text: 'Running binary search on an unsorted playlist can miss a song that is really there.',
        diagram: { type: 'compare', left: 'Sorted list', right: 'Unsorted list', rows: [{ aspect: 'Middle is too early', left: 'Song must be later', right: 'Song could be anywhere' }, { aspect: 'Drop half?', left: 'Safe', right: 'May lose the song' }], beats: [{ text: 'Order is what makes the middle informative.', focus: [0] }, { text: 'Without it, dropping half is a guess.', focus: [1] }] },
      },
    ],
    Advanced: [
      {
        text: 'An engineer searches for the highest traffic a service can take while still answering quickly enough.',
        diagram: { type: 'graph', xLabel: 'Requests per second', yLabel: 'Response time', points: [{ x: 0, y: 8, label: 'Fast' }, { x: 62, y: 30, label: 'Highest safe load' }, { x: 100, y: 95, label: 'Too slow' }], beats: [{ text: 'There is no list here, just a range of possible loads.', focus: [0] }, { text: 'If a load is too slow, so is anything higher.', focus: [2] }, { text: 'That order lets you binary search for the limit.', focus: [1] }] },
      },
      {
        text: 'Java’s own binary search had a bug for years: adding low and high could overflow on huge arrays.',
        diagram: { type: 'compare', left: '(low + high) / 2', right: 'low + (high − low) / 2', rows: [{ aspect: 'Largest value', left: 'low + high', right: 'high' }, { aspect: 'Over a billion items', left: 'Can turn negative', right: 'Stays correct' }], beats: [{ text: 'Both formulas give the same middle on paper.', focus: [0] }, { text: 'With 32-bit integers, only one is safe.', focus: [1] }] },
      },
      {
        text: 'Libraries don’t always choose binary search: tiny arrays and linked lists are often better scanned in order.',
        diagram: { type: 'sort', buckets: ['Scan in order', 'Binary search'], items: [{ label: '8 numbers', bucket: 0 }, { label: 'Linked list', bucket: 0 }, { label: '1M sorted IDs', bucket: 1 }], beats: [{ text: 'A short scan is simple and suits the CPU cache.', focus: [0] }, { text: 'A linked list has no quick way to its middle.', focus: [1] }, { text: 'Large sorted arrays are where halving pays off.', focus: [2] }] },
      },
    ],
  },
  'solar-system': {
    Intermediate: [
      {
        text: 'In June it is summer in Spain and winter in Chile, because Earth is tilted, not because it is closer to the Sun.',
        diagram: { type: 'compare', left: 'Spain in June', right: 'Chile in June', rows: [{ aspect: 'Tilt', left: 'Toward the Sun', right: 'Away from the Sun' }, { aspect: 'Sunlight', left: 'High and direct', right: 'Low and spread out' }, { aspect: 'Season', left: 'Summer', right: 'Winter' }], beats: [{ text: 'Earth’s axis always leans the same way.', focus: [0] }, { text: 'One half gets stronger light and longer days.', focus: [1] }, { text: 'Six months later, the halves swap.', focus: [2] }] },
      },
      {
        text: 'The Moon seems to change shape each month, because we see different amounts of its sunlit side.',
        diagram: { type: 'cycle', items: ['New Moon', 'First quarter', 'Full Moon', 'Last quarter'], beats: [{ text: 'At new Moon, the lit side faces away from us.', focus: [0] }, { text: 'As it orbits, we see more of the lit side.', focus: [1, 2] }, { text: 'Then less, until it starts again after about 29.5 days.', focus: [3, 0] }] },
      },
      {
        text: 'Planets near the Sun are small and rocky, while the outer ones grew into giants.',
        diagram: { type: 'sort', buckets: ['Rocky', 'Giant'], items: [{ label: 'Earth', bucket: 0 }, { label: 'Jupiter', bucket: 1 }, { label: 'Mars', bucket: 0 }, { label: 'Saturn', bucket: 1 }, { label: 'Neptune', bucket: 1 }], beats: [{ text: 'Close in, it was too hot for ice, so rock and metal remained.', focus: [0, 2] }, { text: 'Farther out, ice helped planets grow and gather gas.', focus: [1, 3, 4] }] },
      },
    ],
    Advanced: [
      {
        text: 'Voyager 2 used Jupiter’s gravity to speed up toward Saturn with almost no fuel.',
        diagram: { type: 'network', nodes: ['Earth', 'Jupiter', 'Saturn'], edges: [[0, 1], [1, 2]], beats: [{ text: 'The probe falls toward a planet that is itself moving.', focus: [0, 1] }, { text: 'Relative to Jupiter, it leaves as fast as it arrived.', focus: [1] }, { text: 'Relative to the Sun, it has gained some of Jupiter’s motion.', focus: [1, 2] }] },
      },
      {
        text: 'The James Webb telescope circles a point called L2, where it keeps pace with Earth around the Sun.',
        diagram: { type: 'bars', unit: 'million km', exact: true, bars: [{ label: 'Moon', value: 0.38 }, { label: 'Webb, near L2', value: 1.5 }], beats: [{ text: 'The Moon is about 0.38 million km from Earth.', focus: [0] }, { text: 'At L2, Earth’s pull adds to the Sun’s, so a wider orbit still takes one year.', focus: [1] }] },
      },
      {
        text: 'The asteroid belt has a gap where asteroids would orbit exactly three times for each orbit of Jupiter.',
        diagram: { type: 'cycle', items: ['Asteroid orbits 3 times', 'Jupiter orbits once', 'Same line-up again', 'Tugs add up'], beats: [{ text: 'The two orbits keep a 3 to 1 rhythm.', focus: [0, 1] }, { text: 'So Jupiter pulls at the same points every time.', focus: [2] }, { text: 'Small tugs build up until the orbit stretches and the asteroid leaves.', focus: [3] }] },
      },
    ],
  },
  'tcp-ip-model': {
    Intermediate: [
      {
        text: 'At home, your phone, laptop and TV share one public address through the router.',
        diagram: { type: 'reaction', inputs: ['Phone', 'Laptop', 'TV'], process: 'Router (NAT)', outputs: ['One public IP'], beats: [{ text: 'Each device has its own private address.', focus: [0, 1, 2] }, { text: 'The router swaps in its address and remembers the port.', focus: [3] }, { text: 'Replies come back to it and are passed to the right device.', focus: [4] }] },
      },
      {
        text: 'One server can handle web, email and admin traffic, because each arrives on a different port.',
        diagram: { type: 'sort', buckets: ['Web: 443', 'Email: 25', 'SSH: 22'], items: [{ label: 'Open a page', bucket: 0 }, { label: 'New email', bucket: 1 }, { label: 'Admin login', bucket: 2 }, { label: 'Load image', bucket: 0 }], beats: [{ text: 'IP gets every packet to the same machine.', focus: [0] }, { text: 'The port number picks the right program.', focus: [1, 2, 3] }] },
      },
      {
        text: 'Before sending a web page, TCP makes sure that both sides are ready.',
        diagram: { type: 'timeline', events: [{ when: 'SYN', label: 'Can we talk?' }, { when: 'SYN-ACK', label: 'Yes. Can you hear me?' }, { when: 'ACK', label: 'Yes. Let’s start.' }], beats: [{ text: 'Your device asks to connect.', focus: [0] }, { text: 'The server agrees and asks in return.', focus: [1] }, { text: 'One last reply, and data can flow.', focus: [2] }] },
      },
    ],
    Advanced: [
      {
        text: 'A long download speeds up, hits a loss, slows down and climbs again. This is classic TCP congestion control.',
        diagram: { type: 'graph', xLabel: 'Time', yLabel: 'Sending rate', points: [{ x: 0, y: 40, label: '' }, { x: 42, y: 88, label: 'Queue overflows' }, { x: 52, y: 44, label: 'Rate halved' }, { x: 100, y: 90, label: '' }], beats: [{ text: 'TCP Reno raises its rate steadily, probing for capacity.', focus: [0] }, { text: 'A lost packet signals congestion.', focus: [1] }, { text: 'It halves its rate, then starts probing again.', focus: [2, 3] }] },
      },
      {
        text: 'Traceroute reveals the path to a server by sending packets that are designed to expire on the way.',
        diagram: { type: 'network', nodes: ['You', 'Router 1', 'Router 2', 'Server'], edges: [[0, 1], [1, 2], [2, 3]], beats: [{ text: 'With TTL 1, the packet expires at the first router, which reports back.', focus: [0, 1, 0] }, { text: 'With TTL 2, the second router reports back.', focus: [0, 1, 2, 1, 0] }, { text: 'It keeps going until the server itself answers.', focus: [0, 1, 2, 3] }] },
      },
      {
        text: 'An app that sends tiny messages can feel sluggish when Nagle’s algorithm meets delayed ACKs.',
        diagram: { type: 'cycle', items: ['Sender holds small data', 'Receiver delays its ACK', 'ACK timer runs out', 'Data is released'], beats: [{ text: 'Nagle’s algorithm waits for an ACK before sending more small data.', focus: [0] }, { text: 'The receiver waits too, hoping to combine its ACK with a reply.', focus: [1] }, { text: 'Nothing moves until the timer fires.', focus: [2, 3] }, { text: 'Setting TCP_NODELAY turns the first wait off.', focus: [0] }] },
      },
    ],
  },
  'what-is-pcf-in-power-platform': {
    Intermediate: [
      {
        text: 'On a sales form, a slider replaces the discount box, so people can’t type an impossible value.',
        diagram: { type: 'transform', stages: [{ label: 'Field value', parts: ['10'] }, { label: 'Slider control', parts: ['0', '— ● —', '30'] }, { label: 'Saved value', parts: ['20'] }], beats: [{ text: 'The form passes in the current discount.', focus: [0] }, { text: 'The slider allows only 0 to 30.', focus: [1] }, { text: 'Dragging it saves a valid number.', focus: [2] }] },
      },
      {
        text: 'A plain list of deals becomes a board where the team can drag each deal to its next stage.',
        diagram: { type: 'sort', buckets: ['New', 'Talking', 'Won'], items: [{ label: 'Bakery', bucket: 0 }, { label: 'Hotel', bucket: 1 }, { label: 'School', bucket: 2 }, { label: 'Garage', bucket: 1 }], beats: [{ text: 'A dataset control receives all the rows, not one field.', focus: [0, 1] }, { text: 'Each row’s stage decides its column.', focus: [2, 3] }] },
      },
      {
        text: 'A company builds one address-lookup control and reuses it in several apps.',
        diagram: { type: 'tree', nodes: [{ label: 'Address control', parent: -1 }, { label: 'Sales app', parent: 0 }, { label: 'Support app', parent: 0 }, { label: 'Delivery app', parent: 0 }], beats: [{ text: 'The control is packaged once in a solution.', focus: [0] }, { text: 'Any app in that environment can use it.', focus: [1, 2, 3] }] },
      },
    ],
    Advanced: [
      {
        text: 'A custom grid freezes when it draws thousands of rows at once, so it should load them in pages.',
        diagram: { type: 'graph', xLabel: 'Rows drawn at once', yLabel: 'Time to draw', points: [{ x: 5, y: 8, label: 'One page' }, { x: 50, y: 48, label: 'Noticeable lag' }, { x: 100, y: 94, label: 'Page freezes' }], beats: [{ text: 'Drawing one page of rows is quick.', focus: [0] }, { text: 'Every extra row adds work on each updateView.', focus: [1, 2] }, { text: 'Use dataset paging, or draw only the visible rows.', focus: [0] }] },
      },
      {
        text: 'A control gets slower the longer an app stays open, because it never removes its event listeners.',
        diagram: { type: 'compare', left: 'destroy left empty', right: 'destroy cleans up', rows: [{ aspect: 'Old listeners', left: 'Keep running', right: 'Removed' }, { aspect: 'After many visits', left: 'Memory keeps growing', right: 'Memory stays flat' }], beats: [{ text: 'The host calls destroy when the control leaves the page.', focus: [0] }, { text: 'Remove listeners and timers there, and unmount React.', focus: [1] }] },
      },
      {
        text: 'A control that calls an outside service directly is treated as premium, which affects the licences users need.',
        diagram: { type: 'sort', buckets: ['Standard', 'Premium'], items: [{ label: 'Star rating', bucket: 0 }, { label: 'Outside map API', bucket: 1 }, { label: 'Colour gauge', bucket: 0 }], beats: [{ text: 'Controls that only use the app’s data are standard.', focus: [0, 2] }, { text: 'Direct calls to outside services make a control premium.', focus: [1] }] },
      },
    ],
  },
  'what-is-spfx': {
    Intermediate: [
      {
        text: 'A site editor changes a web part’s heading in the property pane, without a developer.',
        diagram: { type: 'transform', stages: [{ label: 'Property pane', parts: ['Heading:', 'Team news'] }, { label: 'Saved with page', parts: ['title = Team news'] }, { label: 'Visitors see', parts: ['Team news'] }], beats: [{ text: 'The editor types a new heading.', focus: [0] }, { text: 'SharePoint stores it with the page.', focus: [1] }, { text: 'The web part reads the setting when it draws.', focus: [2] }] },
      },
      {
        text: 'Two people open the same page and see different items, because a web part uses each person’s own permissions.',
        diagram: { type: 'compare', left: 'HR manager', right: 'Team member', rows: [{ aspect: 'Holiday calendar', left: 'Visible', right: 'Visible' }, { aspect: 'Salary list', left: 'Visible', right: 'Hidden' }], beats: [{ text: 'Both can open the calendar list.', focus: [0] }, { text: 'SharePoint filters the rest. The web part can’t bypass it.', focus: [1] }] },
      },
      {
        text: 'A team builds one web part and shows it in SharePoint, in Teams and in Viva Connections.',
        diagram: { type: 'tree', nodes: [{ label: 'One web part', parent: -1 }, { label: 'SharePoint page', parent: 0 }, { label: 'Teams tab', parent: 0 }, { label: 'Viva Connections', parent: 0 }], beats: [{ text: 'The manifest lists where it may appear.', focus: [0] }, { text: 'The same code then runs in each place.', focus: [1, 2, 3] }] },
      },
    ],
    Advanced: [
      {
        text: 'A header extension slows the whole site, because its code loads on every page.',
        diagram: { type: 'compare', left: 'All loaded at start', right: 'Loaded when needed', rows: [{ aspect: 'First load', left: 'Whole bundle', right: 'Small core only' }, { aspect: 'Menu never opened', left: 'Its code still loads', right: 'Its code never loads' }], beats: [{ text: 'An extension’s bundle affects every page view.', focus: [0] }, { text: 'Dynamic imports delay the parts most visitors never use.', focus: [1] }] },
      },
      {
        text: 'A dashboard that makes a separate call for every list becomes faster when it batches them.',
        diagram: { type: 'transform', stages: [{ label: 'Separate calls', parts: ['Tasks', 'News', 'Events', 'Files'] }, { label: 'One batch', parts: ['All four lists'] }], beats: [{ text: 'Four calls mean four sets of network overhead.', focus: [0] }, { text: 'A batch sends them together in one HTTP request.', focus: [1] }] },
      },
      {
        text: 'A busy web part gets a 429 response, and it recovers only if it waits as long as SharePoint asks.',
        diagram: { type: 'timeline', events: [{ when: 'Burst', label: 'Too many requests' }, { when: '429', label: 'SharePoint throttles' }, { when: 'Wait', label: 'Follow Retry-After' }, { when: 'Retry', label: 'Request succeeds' }], beats: [{ text: 'A burst of calls passes the limit.', focus: [0, 1] }, { text: 'Retrying at once only extends the throttling.', focus: [1] }, { text: 'Wait for the Retry-After time, then try again.', focus: [2, 3] }] },
      },
    ],
  },
  'what-is-tokenization-in-llm': {
    Intermediate: [
      {
        text: 'A model may miscount the letters in “strawberry”, because it sees tokens rather than letters.',
        diagram: { type: 'transform', stages: [{ label: 'You read', parts: ['strawberry'] }, { label: 'A possible split', parts: ['str', 'aw', 'berry'] }, { label: 'Example IDs', parts: ['496', '675', '15717'] }], beats: [{ text: 'You can see every letter.', focus: [0] }, { text: 'The tokenizer cuts the word into chunks.', focus: [1] }, { text: 'The model gets only numbers, with no letters to count.', focus: [2] }] },
      },
      {
        text: 'The same message can use more tokens, and cost more, in a language the tokenizer saw less often.',
        diagram: { type: 'compare', left: 'Common in training', right: 'Rare in training', rows: [{ aspect: 'Pieces per word', left: 'Few, long pieces', right: 'Many, short pieces' }, { aspect: 'Same message', left: 'Fewer tokens', right: 'More tokens' }], beats: [{ text: 'Merges are learned from the most frequent text.', focus: [0] }, { text: 'Services that charge per token then cost more.', focus: [1] }] },
      },
      {
        text: 'In a very long chat, the start of the conversation may no longer fit in the model’s context window.',
        diagram: { type: 'sort', buckets: ['Still fits', 'Left out'], items: [{ label: 'New question', bucket: 0 }, { label: 'Last reply', bucket: 0 }, { label: 'First message', bucket: 1 }], beats: [{ text: 'The window holds a fixed number of tokens.', focus: [0, 1] }, { text: 'Many apps drop or summarise the oldest messages.', focus: [2] }] },
      },
    ],
    Advanced: [
      {
        text: 'Ending a prompt with a space can make completions worse, because it breaks the usual token pattern.',
        diagram: { type: 'transform', stages: [{ label: 'Usual pattern', parts: ['The', '␣cat'] }, { label: 'Trailing space', parts: ['The', '␣', 'cat'] }], beats: [{ text: 'Many tokenizers attach the space to the next word.', focus: [0] }, { text: 'A trailing space forces a split rarely seen in training.', focus: [1] }] },
      },
      {
        text: 'A few “glitch tokens” made early models behave oddly: they were in the vocabulary but almost absent from training.',
        diagram: { type: 'graph', xLabel: 'Times seen in training', yLabel: 'How well it is learned', points: [{ x: 0, y: 6, label: 'Glitch tokens' }, { x: 35, y: 62, label: 'Uncommon words' }, { x: 100, y: 92, label: 'Common words' }], beats: [{ text: 'The tokenizer and the model can be trained on different text.', focus: [0] }, { text: 'Embeddings improve only when their token appears.', focus: [1, 2] }, { text: 'A token that never appears stays close to random.', focus: [0] }] },
      },
      {
        text: 'Long sums are harder when digits are grouped from the left, because the groups don’t line up by place value.',
        diagram: { type: 'tree', nodes: [{ label: '1234567', parent: -1 }, { label: '123', parent: 0 }, { label: '456', parent: 0 }, { label: '7', parent: 0 }], beats: [{ text: 'Some tokenizers group digits in threes from the left.', focus: [0, 1] }, { text: 'People group from the right: 1,234,567.', focus: [2, 3] }] },
      },
    ],
  },
}
