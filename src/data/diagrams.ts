import { searchDiagram, type Diagram } from '../lib/diagrams'

/** Hand-made diagrams for the built-in lessons. `examples` lines up with the lesson's examples. */
export const builtInDiagrams: Record<string, { main: Diagram; examples: (Diagram | null)[] }> = {
  'how-the-internet-works': {
    main: {
      type: 'network',
      nodes: ['Your device', 'Your router', 'DNS lookup', 'Internet routers', 'Web server'],
      edges: [[0, 1], [1, 2], [1, 3], [3, 4]],
      beats: [
        { text: 'You type a website address.', focus: [0] },
        { text: 'DNS finds the server’s numeric address.', focus: [0, 1, 2] },
        { text: 'Your request hops from router to router.', focus: [0, 1, 3, 4] },
        { text: 'The page comes back as small packets.', focus: [4, 3, 1, 0] },
      ],
    },
    examples: [
      { type: 'transform', stages: [{ label: 'On the server', parts: ['One long video'] }, { label: 'Sent as chunks', parts: ['1', '2', '3', '4', '5', '6'] }, { label: 'Already playing', parts: ['▶ 1', '2', '3'] }], beats: [{ text: 'The video starts as one big file.', focus: [0] }, { text: 'It is sent in small chunks.', focus: [1] }, { text: 'Playback starts before the rest arrives.', focus: [2] }] },
      { type: 'timeline', events: [{ when: 'First', label: 'You tap send' }, { when: 'Then', label: 'A server receives it' }, { when: 'Last', label: 'Your friend’s phone buzzes' }], beats: [{ text: 'Your app sends the text to a server.', focus: [0, 1] }, { text: 'The server passes it on to your friend.', focus: [2] }] },
      { type: 'tree', nodes: [{ label: 'Shop page', parent: -1 }, { label: 'Text', parent: 0 }, { label: 'Photos', parent: 0 }, { label: 'Styles', parent: 0 }], beats: [{ text: 'You ask for one page.', focus: [0] }, { text: 'The browser fetches each piece separately.', focus: [1, 2, 3] }] },
    ],
  },
  'machine-learning': {
    main: {
      type: 'graph',
      xLabel: 'More training',
      yLabel: 'Mistakes',
      points: [{ x: 0, y: 95, label: 'Random guesses' }, { x: 25, y: 52, label: '' }, { x: 55, y: 24, label: 'Spots patterns' }, { x: 100, y: 10, label: 'Useful guesses' }],
      beats: [
        { text: 'At first, the model just guesses.', focus: [0] },
        { text: 'Each mistake nudges it in a better direction.', focus: [1, 2] },
        { text: 'Mistakes shrink, but rarely reach zero.', focus: [3] },
      ],
    },
    examples: [
      { type: 'map', points: [{ label: 'Song you love', x: 22, y: 72, group: 'yours' }, { label: 'Suggested', x: 34, y: 56, group: 'yours' }, { label: 'Also played', x: 14, y: 50, group: 'yours' }, { label: 'Never played', x: 80, y: 20, group: 'other' }], beats: [{ text: 'Songs you play sit close together.', focus: [0, 2] }, { text: 'A new song nearby is a good suggestion.', focus: [0, 1] }, { text: 'A song far away probably isn’t.', focus: [0, 3] }] },
      { type: 'sort', buckets: ['Inbox', 'Spam'], items: [{ label: 'Lunch today?', bucket: 0 }, { label: 'YOU WON!!!', bucket: 1 }, { label: 'Your receipt', bucket: 0 }, { label: 'Free money', bucket: 1 }], beats: [{ text: 'New emails arrive unlabelled.', focus: [0] }, { text: 'Familiar spam patterns get filtered out.', focus: [1, 3] }, { text: 'The rest reach you.', focus: [2] }] },
      { type: 'layers', layers: [{ label: 'Pixels', note: 'Dots of colour' }, { label: 'Edges', note: 'Lines and curves' }, { label: 'Features', note: 'Eyes, nose, mouth' }, { label: 'Face', note: 'A match' }], beats: [{ text: 'The camera only sees pixels.', focus: [0] }, { text: 'Pixels combine into edges, then features.', focus: [1, 2] }, { text: 'Together, the features make a face.', focus: [3] }] },
    ],
  },
  'binary-search': {
    main: searchDiagram([4, 9, 13, 18, 24, 31, 37, 42, 56], 37),
    examples: [
      { type: 'transform', stages: [{ label: 'All contacts', parts: ['A–F', 'G–L', 'M–R', 'S–Z'] }, { label: 'After 1 check', parts: ['M–R', 'S–Z'] }, { label: 'After 2 checks', parts: ['M–R'] }], beats: [{ text: 'You want “Priya”. Open the middle.', focus: [0] }, { text: 'P comes later, so the first half is gone.', focus: [1] }, { text: 'One more check halves it again.', focus: [2] }] },
      null,
      { type: 'timeline', events: [{ when: 'v1', label: 'Works' }, { when: 'v4', label: 'Works' }, { when: 'v5', label: 'First broken version' }, { when: 'v6', label: 'Broken' }, { when: 'v8', label: 'Broken' }], beats: [{ text: 'v1 works and v8 is broken.', focus: [0, 4] }, { text: 'Test the middle: v4 works.', focus: [1] }, { text: 'v6 is broken, so look earlier.', focus: [3] }, { text: 'v5 is where the bug began.', focus: [2] }] },
    ],
  },
  'solar-system': {
    main: {
      type: 'orbit',
      center: 'Sun',
      bodies: ['Earth', 'Mars'],
      motion: 'Forward motion',
      pull: 'Sun’s gravity',
      beats: [
        { text: 'Earth is always moving forward.', focus: [0, 2] },
        { text: 'The Sun’s gravity keeps pulling it inward.', focus: [0, 3] },
        { text: 'Together, they bend the path into an orbit.', focus: [0, 1, 2, 3] },
      ],
    },
    examples: [
      { type: 'cycle', items: ['March', 'June', 'September', 'December'], beats: [{ text: 'Earth sets off around the Sun.', focus: [0] }, { text: 'Half a year later, it is on the far side.', focus: [1, 2] }, { text: 'After a year, it is back where it began.', focus: [3, 0] }] },
      { type: 'tree', nodes: [{ label: 'Sun', parent: -1 }, { label: 'Earth', parent: 0 }, { label: 'Moon', parent: 1 }], beats: [{ text: 'Earth circles the Sun.', focus: [0, 1] }, { text: 'The Moon circles Earth.', focus: [2] }] },
      null,
      { type: 'bars', unit: 'days', exact: true, bars: [{ label: 'Mercury', value: 88 }, { label: 'Earth', value: 365 }, { label: 'Mars', value: 687 }], beats: [{ text: 'Close to the Sun, a year is short.', focus: [0] }, { text: 'Earth takes 365 days.', focus: [1] }, { text: 'Mars takes nearly twice as long.', focus: [2] }] },
    ],
  },
  'tcp-ip-model': {
    main: {
      type: 'layers',
      layers: [{ label: 'Application', note: 'Writes the message (HTTP)' }, { label: 'Transport', note: 'Numbers the pieces (TCP)' }, { label: 'Internet', note: 'Adds addresses (IP)' }, { label: 'Network access', note: 'Sends it over Wi-Fi or cable' }],
      beats: [
        { text: 'Your app creates the message.', focus: [0] },
        { text: 'TCP splits it into numbered pieces.', focus: [1] },
        { text: 'IP adds where it’s from and where it’s going.', focus: [2] },
        { text: 'The bottom layer puts it on the wire. The receiver unwraps it in reverse.', focus: [3] },
      ],
    },
    examples: [
      { type: 'network', nodes: ['Browser', 'Wi-Fi', 'Routers', 'Website'], edges: [[0, 1], [1, 2], [2, 3]], beats: [{ text: 'Your request travels link by link.', focus: [0, 1, 2, 3] }, { text: 'The reply makes the trip back.', focus: [3, 2, 1, 0] }] },
      { type: 'compare', left: 'TCP', right: 'UDP', rows: [{ aspect: 'If data is lost', left: 'Sends it again', right: 'Keeps going' }, { aspect: 'Good for', left: 'Files and web pages', right: 'Live calls' }], beats: [{ text: 'A call can’t wait for lost sound.', focus: [0] }, { text: 'So live calls often use UDP.', focus: [1] }] },
      { type: 'transform', stages: [{ label: 'Arrived', parts: ['1', '2', '?', '4'] }, { label: 'Sent again', parts: ['3'] }, { label: 'Complete file', parts: ['1', '2', '3', '4'] }], beats: [{ text: 'Piece 3 is missing.', focus: [0] }, { text: 'It gets sent again.', focus: [1] }, { text: 'The numbers show how to rebuild the file.', focus: [2] }] },
    ],
  },
  'what-is-pcf-in-power-platform': {
    main: {
      type: 'transform',
      stages: [{ label: 'Value in the app', parts: ['4'] }, { label: 'Your control', parts: ['★', '★', '★', '★', '☆'] }, { label: 'User taps', parts: ['★', '★', '★', '★', '★'] }, { label: 'Saved value', parts: ['5'] }],
      beats: [
        { text: 'The app holds a plain number.', focus: [0] },
        { text: 'A PCF control shows it as stars.', focus: [1] },
        { text: 'Someone taps the fifth star.', focus: [2] },
        { text: 'The control sends 5 back to the app.', focus: [3] },
      ],
    },
    examples: [
      null,
      { type: 'compare', left: 'Dropdown', right: 'PCF cards', rows: [{ aspect: 'You see', left: 'Names only', right: 'Photo, name and price' }, { aspect: 'You find it by', left: 'Scrolling', right: 'Searching' }], beats: [{ text: 'Same data, richer view.', focus: [0] }, { text: 'And quicker to search.', focus: [1] }] },
      { type: 'reaction', inputs: ['Finger drawing'], process: 'Signature pad', outputs: ['Image in a field'], beats: [{ text: 'You sign on the screen.', focus: [0] }, { text: 'The control turns it into a saved image.', focus: [1, 2] }] },
    ],
  },
  'what-is-spfx': {
    main: {
      type: 'reaction',
      inputs: ['SharePoint data', 'User’s permissions', 'Your code'],
      process: 'SPFx web part',
      outputs: ['Custom feature on the page'],
      beats: [
        { text: 'You write the feature in TypeScript.', focus: [2] },
        { text: 'SharePoint supplies the data and the user’s permissions.', focus: [0, 1] },
        { text: 'The web part combines them.', focus: [3] },
        { text: 'People see it inside a normal SharePoint page.', focus: [4] },
      ],
    },
    examples: [
      { type: 'sort', buckets: ['To do', 'Doing', 'Done'], items: [{ label: 'Budget', bucket: 0 }, { label: 'Design', bucket: 1 }, { label: 'Kickoff', bucket: 2 }, { label: 'Testing', bucket: 0 }, { label: 'Research', bucket: 2 }], beats: [{ text: 'The web part reads tasks from a list.', focus: [0, 1] }, { text: 'It groups them so the team sees progress.', focus: [2, 3, 4] }] },
      { type: 'tree', nodes: [{ label: 'Notice banner', parent: -1 }, { label: 'Home', parent: 0 }, { label: 'News', parent: 0 }, { label: 'Team page', parent: 0 }], beats: [{ text: 'You write the banner once.', focus: [0] }, { text: 'It appears on every page.', focus: [1, 2, 3] }] },
      { type: 'transform', stages: [{ label: 'Stored value', parts: ['80'] }, { label: 'What people see', parts: ['●', '●', '●', '●', '○'] }], beats: [{ text: 'The list stores a plain value.', focus: [0] }, { text: 'Only its appearance changes.', focus: [1] }] },
    ],
  },
  'what-is-tokenization-in-llm': {
    main: {
      type: 'transform',
      stages: [{ label: 'Your text', parts: ['The cat is learning!'] }, { label: 'Tokens', parts: ['The', 'cat', 'is', 'learn', 'ing', '!'] }, { label: 'Example IDs', parts: ['419', '2421', '318', '4065', '278', '0'] }],
      beats: [
        { text: 'You write a sentence.', focus: [0] },
        { text: 'It is cut into tokens: words, or parts of words.', focus: [1] },
        { text: 'Each token becomes a number the model can use.', focus: [2] },
      ],
    },
    examples: [
      null,
      { type: 'tree', nodes: [{ label: 'tokenization', parent: -1 }, { label: 'token', parent: 0 }, { label: 'ization', parent: 0 }], beats: [{ text: 'A longer word…', focus: [0] }, { text: '…can split into familiar chunks.', focus: [1, 2] }] },
      { type: 'sort', buckets: ['Words', 'Punctuation'], items: [{ label: 'Hello', bucket: 0 }, { label: '!', bucket: 1 }, { label: 'world', bucket: 0 }], beats: [{ text: 'Words become tokens.', focus: [0, 2] }, { text: 'So does the exclamation mark.', focus: [1] }] },
    ],
  },
}
