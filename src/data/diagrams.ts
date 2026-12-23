import { searchDiagram, type Diagram } from '../lib/diagrams.ts'
import type { Difficulty } from '../types/learning.ts'

/**
 * Hand-made diagrams for the built-in lessons, with a different main one for each level. `examples` lines up with the
 * lesson's own examples, which are shown at Beginner. See levelExamples.ts for the other levels.
 */
export const builtInDiagrams: Record<string, { main: Record<Difficulty, Diagram>; examples: Diagram[] }> = {
  'how-the-internet-works': {
    main: {
    Beginner: {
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
    Intermediate: {
      type: 'timeline',
      events: [{ when: 'DNS', label: 'Name becomes an IP address' }, { when: 'TCP', label: 'Connection opens' }, { when: 'TLS', label: 'Encryption is agreed' }, { when: 'HTTP', label: 'Page is requested and sent' }, { when: 'Render', label: 'Browser draws the page' }],
      beats: [
        { text: 'DNS turns the domain name into an IP address.', focus: [0] },
        { text: 'TCP opens a connection, and TLS secures it.', focus: [1, 2] },
        { text: 'Only then does the HTTP request go out.', focus: [3] },
        { text: 'The browser renders the response.', focus: [4] },
      ],
    },
    Advanced: {
      type: 'compare',
      left: 'HTTP/2 over TCP',
      right: 'HTTP/3 over QUIC',
      rows: [{ aspect: 'Secure setup', left: '2 round trips', right: '1 round trip' }, { aspect: 'One lost packet', left: 'Stalls every stream', right: 'Stalls only its own stream' }, { aspect: 'Changing networks', left: 'Connection breaks', right: 'Connection can move' }],
      beats: [
        { text: 'QUIC combines the transport and TLS 1.3 handshakes.', focus: [0] },
        { text: 'TCP delivers bytes in order, so one loss holds up everything.', focus: [1] },
        { text: 'QUIC identifies connections by ID, not by IP address.', focus: [2] },
      ],
    },
    },
    examples: [
      { type: 'transform', stages: [{ label: 'On the server', parts: ['One long video'] }, { label: 'Sent as chunks', parts: ['1', '2', '3', '4', '5', '6'] }, { label: 'Already playing', parts: ['▶ 1', '2', '3'] }], beats: [{ text: 'The video starts as one big file.', focus: [0] }, { text: 'It is sent in small chunks.', focus: [1] }, { text: 'Playback starts before the rest arrives.', focus: [2] }] },
      { type: 'timeline', events: [{ when: 'First', label: 'You tap send' }, { when: 'Then', label: 'A server receives it' }, { when: 'Last', label: 'Your friend’s phone buzzes' }], beats: [{ text: 'Your app sends the text to a server.', focus: [0, 1] }, { text: 'The server passes it on to your friend.', focus: [2] }] },
      { type: 'tree', nodes: [{ label: 'Shop page', parent: -1 }, { label: 'Text', parent: 0 }, { label: 'Photos', parent: 0 }, { label: 'Styles', parent: 0 }], beats: [{ text: 'You ask for one page.', focus: [0] }, { text: 'The browser fetches each piece separately.', focus: [1, 2, 3] }] },
      { type: 'sort', buckets: ['Already on phone', 'Download now'], items: [{ label: 'Home street', bucket: 0 }, { label: 'City centre', bucket: 0 }, { label: 'New town', bucket: 1 }], beats: [{ text: 'Areas you have visited are already saved.', focus: [0, 1] }, { text: 'Only the new area has to be downloaded.', focus: [2] }] },
      { type: 'cycle', items: ['You move', 'Server updates', 'Others see it', 'They react'], beats: [{ text: 'Your move goes to the game server.', focus: [0, 1] }, { text: 'The server tells every other player.', focus: [2] }, { text: 'Their moves come back, many times a second.', focus: [3, 0] }] },
      { type: 'reaction', inputs: ['Server A', 'Server B', 'Server C'], process: 'Your browser', outputs: ['One file'], beats: [{ text: 'Different servers can each send a part.', focus: [0, 1, 2] }, { text: 'The parts are put back in order.', focus: [3] }, { text: 'You see one finished file.', focus: [4] }] },
      { type: 'compare', left: 'On the speaker', right: 'In the cloud', rows: [{ aspect: 'First', left: 'Hears your question', right: 'Works out the words' }, { aspect: 'Then', left: 'Plays the sound', right: 'Finds the answer' }], beats: [{ text: 'The speaker records you and sends it away.', focus: [0] }, { text: 'The answer comes back and is played aloud.', focus: [1] }] },
    ],
  },
  'machine-learning': {
    main: {
    Beginner: {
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
    Intermediate: {
      type: 'cycle',
      items: ['Predict', 'Measure the loss', 'Find the gradient', 'Adjust the weights'],
      beats: [
        { text: 'The model predicts an answer for a training example.', focus: [0] },
        { text: 'A loss function scores how wrong it was.', focus: [1] },
        { text: 'The gradient shows which way to change each weight.', focus: [2] },
        { text: 'Weights shift slightly, and the loop repeats.', focus: [3, 0] },
      ],
    },
    Advanced: {
      type: 'compare',
      left: 'Underfitting',
      right: 'Overfitting',
      rows: [{ aspect: 'Training error', left: 'High', right: 'Very low' }, { aspect: 'Error on new data', left: 'High', right: 'High' }, { aspect: 'What helps', left: 'More capacity, better features', right: 'More data, regularization' }],
      beats: [
        { text: 'Training error alone makes overfitting look like success.', focus: [0] },
        { text: 'Held-out data shows that neither model generalizes.', focus: [1] },
        { text: 'The cures are opposite, so diagnose first.', focus: [2] },
      ],
    },
    },
    examples: [
      { type: 'map', points: [{ label: 'Song you love', x: 22, y: 72, group: 'yours' }, { label: 'Suggested', x: 34, y: 56, group: 'yours' }, { label: 'Also played', x: 14, y: 50, group: 'yours' }, { label: 'Never played', x: 80, y: 20, group: 'other' }], beats: [{ text: 'Songs you play sit close together.', focus: [0, 2] }, { text: 'A new song nearby is a good suggestion.', focus: [0, 1] }, { text: 'A song far away probably isn’t.', focus: [0, 3] }] },
      { type: 'sort', buckets: ['Inbox', 'Spam'], items: [{ label: 'Lunch today?', bucket: 0 }, { label: 'YOU WON!!!', bucket: 1 }, { label: 'Your receipt', bucket: 0 }, { label: 'Free money', bucket: 1 }], beats: [{ text: 'New emails arrive unlabelled.', focus: [0] }, { text: 'Familiar spam patterns get filtered out.', focus: [1, 3] }, { text: 'The rest reach you.', focus: [2] }] },
      { type: 'layers', layers: [{ label: 'Pixels', note: 'Dots of colour' }, { label: 'Edges', note: 'Lines and curves' }, { label: 'Features', note: 'Eyes, nose, mouth' }, { label: 'Face', note: 'A match' }], beats: [{ text: 'The camera only sees pixels.', focus: [0] }, { text: 'Pixels combine into edges, then features.', focus: [1, 2] }, { text: 'Together, the features make a face.', focus: [3] }] },
      { type: 'cycle', items: ['Observe today', 'Predict tomorrow', 'See what happens', 'Adjust the model'], beats: [{ text: 'The model turns today’s readings into a forecast.', focus: [0, 1] }, { text: 'The real weather shows how close it was.', focus: [2] }, { text: 'It adjusts, so later forecasts improve.', focus: [3, 0] }] },
      { type: 'compare', left: 'Your usual', right: 'This payment', rows: [{ aspect: 'Place', left: 'Your city', right: 'Another country' }, { aspect: 'Time', left: 'Daytime', right: '3 a.m.' }, { aspect: 'Amount', left: 'Small', right: 'Very large' }], beats: [{ text: 'The bank knows what your spending looks like.', focus: [0] }, { text: 'This payment differs in several ways at once.', focus: [1, 2] }] },
      { type: 'transform', stages: [{ label: 'Photo', parts: ['Sky', 'Hair', 'Face', 'Tree'] }, { label: 'Each part labelled', parts: ['Background', 'Person', 'Person', 'Background'] }, { label: 'Cut-out', parts: ['Hair', 'Face'] }], beats: [{ text: 'The tool looks at every part of the photo.', focus: [0] }, { text: 'It decides: person or background?', focus: [1] }, { text: 'Only the person is kept.', focus: [2] }] },
      { type: 'reaction', inputs: ['Traffic', 'Past routes', 'Package'], process: 'Trained model', outputs: ['Arrival time'], beats: [{ text: 'Several clues go in.', focus: [0, 1, 2] }, { text: 'The model has learned how each affects the trip.', focus: [3] }, { text: 'Out comes one estimate.', focus: [4] }] },
    ],
  },
  'binary-search': {
    main: {
    Beginner: searchDiagram([4, 9, 13, 18, 24, 31, 37, 42, 56], 37),
    Intermediate: {
      type: 'bars',
      unit: 'checks',
      exact: true,
      bars: [{ label: '1,000 items', value: 10 }, { label: '1 million items', value: 20 }, { label: '1 billion items', value: 30 }],
      beats: [
        { text: 'A thousand items need at most 10 checks.', focus: [0] },
        { text: 'A thousand times more data adds only 10 checks.', focus: [1] },
        { text: 'That is logarithmic growth: doubling the list adds one.', focus: [2] },
      ],
    },
    Advanced: {
      type: 'transform',
      stages: [{ label: 'Is each value ≥ 20?', parts: ['F', 'F', 'F', 'T', 'T', 'T', 'T'] }, { label: 'Middle is T', parts: ['F', 'F', 'F', 'T'] }, { label: 'Middle is F', parts: ['F', 'T'] }, { label: 'Middle is F', parts: ['T'] }],
      beats: [
        { text: 'Any test that flips once, from false to true, can be searched.', focus: [0] },
        { text: 'A true middle may be the answer, so keep it.', focus: [1] },
        { text: 'A false middle can’t be, so drop it too.', focus: [2] },
        { text: 'The first true always stays in range. That is the invariant.', focus: [3] },
      ],
    },
    },
    examples: [
      { type: 'transform', stages: [{ label: 'All contacts', parts: ['A–F', 'G–L', 'M–R', 'S–Z'] }, { label: 'After 1 check', parts: ['M–R', 'S–Z'] }, { label: 'After 2 checks', parts: ['M–R'] }], beats: [{ text: 'You want “Priya”. Open the middle.', focus: [0] }, { text: 'P comes later, so the first half is gone.', focus: [1] }, { text: 'One more check halves it again.', focus: [2] }] },
      { type: 'tree', nodes: [{ label: 'Find “river”', parent: -1 }, { label: 'A–L', parent: 0 }, { label: 'M–Z', parent: 0 }, { label: 'M–R', parent: 2 }, { label: 'S–Z', parent: 2 }], beats: [{ text: 'Open the dictionary in the middle.', focus: [0, 1, 2] }, { text: '“River” comes after L, so ignore the first half.', focus: [2] }, { text: 'Split again: it must be in M–R.', focus: [3] }] },
      { type: 'timeline', events: [{ when: 'v1', label: 'Works' }, { when: 'v4', label: 'Works' }, { when: 'v5', label: 'First broken version' }, { when: 'v6', label: 'Broken' }, { when: 'v8', label: 'Broken' }], beats: [{ text: 'v1 works and v8 is broken.', focus: [0, 4] }, { text: 'Test the middle: v4 works.', focus: [1] }, { text: 'v6 is broken, so look earlier.', focus: [3] }, { text: 'v5 is where the bug began.', focus: [2] }] },
      { type: 'compare', left: 'Entry by entry', right: 'Start in the middle', rows: [{ aspect: 'One look removes', left: 'One entry', right: 'Half of what is left' }, { aspect: 'Long index', left: 'Very slow', right: 'Still quick' }], beats: [{ text: 'Reading in order rules out one entry at a time.', focus: [0] }, { text: 'Alphabetical order lets you skip half at once.', focus: [0, 1] }] },
      { type: 'sort', buckets: ['Below 60', '60 or more'], items: [{ label: '42', bucket: 0 }, { label: '55', bucket: 0 }, { label: '63', bucket: 1 }, { label: '78', bucket: 1 }, { label: '91', bucket: 1 }], beats: [{ text: 'In a sorted list, all the low scores come first.', focus: [0, 1] }, { text: 'Everyone after them passes.', focus: [2, 3, 4] }, { text: 'So we only need to find where it changes: 63.', focus: [2] }] },
      { type: 'graph', xLabel: 'Checks made', yLabel: 'Log left to search', points: [{ x: 0, y: 96, label: 'Whole log' }, { x: 33, y: 48, label: 'Half' }, { x: 66, y: 24, label: 'A quarter' }, { x: 100, y: 12, label: '' }], beats: [{ text: 'The error could be anywhere in the log.', focus: [0] }, { text: 'Was it already failing at the middle? Half is ruled out.', focus: [1] }, { text: 'A few checks leave only a small part to read.', focus: [2, 3] }] },
      { type: 'bars', unit: '', exact: true, bars: [{ label: '1st value', value: 8 }, { label: '2nd value', value: 15 }, { label: '3rd value', value: 23 }, { label: '4th value', value: 42 }], beats: [{ text: 'We want the smallest value that is at least 20.', focus: [0, 1, 2, 3] }, { text: '15 is too small, so look further right.', focus: [1] }, { text: '23 and 42 both work. 23 comes first, so it wins.', focus: [2] }] },
    ],
  },
  'solar-system': {
    main: {
    Beginner: {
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
    Intermediate: {
      type: 'bars',
      unit: 'km/s',
      exact: true,
      bars: [{ label: 'Mercury (closest)', value: 47 }, { label: 'Earth', value: 30 }, { label: 'Mars', value: 24 }, { label: 'Neptune (farthest)', value: 5 }],
      beats: [
        { text: 'Mercury feels the strongest pull, so it must move fastest.', focus: [0] },
        { text: 'Farther out, gravity is weaker and slower speeds are enough.', focus: [1, 2] },
        { text: 'Neptune crawls along a far longer path.', focus: [3] },
      ],
    },
    Advanced: {
      type: 'graph',
      xLabel: 'One trip around the orbit',
      yLabel: 'Speed',
      points: [{ x: 0, y: 92, label: 'Perihelion' }, { x: 50, y: 12, label: 'Aphelion' }, { x: 100, y: 92, label: 'Back again' }],
      beats: [
        { text: 'On an elliptical orbit, a body is fastest at its closest point.', focus: [0] },
        { text: 'Climbing away trades kinetic energy for potential energy.', focus: [1] },
        { text: 'Falling back returns it. Angular momentum stays constant throughout.', focus: [2] },
      ],
    },
    },
    examples: [
      { type: 'cycle', items: ['March', 'June', 'September', 'December'], beats: [{ text: 'Earth sets off around the Sun.', focus: [0] }, { text: 'Half a year later, it is on the far side.', focus: [1, 2] }, { text: 'After a year, it is back where it began.', focus: [3, 0] }] },
      { type: 'tree', nodes: [{ label: 'Sun', parent: -1 }, { label: 'Earth', parent: 0 }, { label: 'Moon', parent: 1 }], beats: [{ text: 'Earth circles the Sun.', focus: [0, 1] }, { text: 'The Moon circles Earth.', focus: [2] }] },
      { type: 'graph', xLabel: 'One trip', yLabel: 'Distance from Sun', points: [{ x: 0, y: 92, label: 'Far and frozen' }, { x: 50, y: 10, label: 'Close: tail glows' }, { x: 100, y: 92, label: '' }], beats: [{ text: 'A comet spends most of its time far away.', focus: [0] }, { text: 'Near the Sun it warms up and grows a tail.', focus: [1] }, { text: 'Then it swings back out into the cold.', focus: [2] }] },
      { type: 'bars', unit: 'days', exact: true, bars: [{ label: 'Mercury', value: 88 }, { label: 'Earth', value: 365 }, { label: 'Mars', value: 687 }], beats: [{ text: 'Close to the Sun, a year is short.', focus: [0] }, { text: 'Earth takes 365 days.', focus: [1] }, { text: 'Mars takes nearly twice as long.', focus: [2] }] },
      { type: 'compare', left: 'Low satellite', right: 'The Moon', rows: [{ aspect: 'Distance from us', left: 'About 400 km', right: 'About 384,000 km' }, { aspect: 'One trip around', left: 'About 90 minutes', right: 'About 27 days' }], beats: [{ text: 'A low satellite is very close, so gravity is strong.', focus: [0] }, { text: 'It must move fast, and its path is much shorter.', focus: [1] }] },
      { type: 'sort', buckets: ['Nearer', 'In belt', 'Farther'], items: [{ label: 'Mars', bucket: 0 }, { label: 'Ceres', bucket: 1 }, { label: 'Vesta', bucket: 1 }, { label: 'Jupiter', bucket: 2 }], beats: [{ text: 'Mars orbits nearer to the Sun than the belt.', focus: [0] }, { text: 'Most asteroids, like Vesta, orbit inside it.', focus: [1, 2] }, { text: 'Jupiter orbits farther out.', focus: [3] }] },
      { type: 'timeline', events: [{ when: 'Before', label: 'The star shines steadily' }, { when: 'Crossing', label: 'A planet blocks a little light' }, { when: 'After', label: 'Full brightness returns' }, { when: 'Next orbit', label: 'It dims again' }], beats: [{ text: 'We watch a distant star.', focus: [0] }, { text: 'It dims slightly when a planet passes in front.', focus: [1, 2] }, { text: 'If it repeats on schedule, a planet is probably orbiting.', focus: [3] }] },
    ],
  },
  'tcp-ip-model': {
    main: {
    Beginner: {
      type: 'layers',
      layers: [{ label: 'Application', note: 'Writes the message (HTTP)' }, { label: 'Transport', note: 'Numbers the pieces (TCP)' }, { label: 'Internet', note: 'Adds addresses (IP)' }, { label: 'Network access', note: 'Sends it over Wi-Fi or cable' }],
      beats: [
        { text: 'Your app creates the message.', focus: [0] },
        { text: 'TCP splits it into numbered pieces.', focus: [1] },
        { text: 'IP adds where it’s from and where it’s going.', focus: [2] },
        { text: 'The bottom layer puts it on the wire. The receiver unwraps it in reverse.', focus: [3] },
      ],
    },
    Intermediate: {
      type: 'transform',
      stages: [{ label: 'Application', parts: ['HTTP data'] }, { label: 'Transport', parts: ['TCP', 'HTTP data'] }, { label: 'Internet', parts: ['IP', 'TCP', 'HTTP data'] }, { label: 'Network access', parts: ['Frame', 'IP', 'TCP', 'HTTP data'] }],
      beats: [
        { text: 'The application hands down raw data.', focus: [0] },
        { text: 'TCP adds a header with ports and a sequence number.', focus: [1] },
        { text: 'IP adds a header with source and destination addresses.', focus: [2] },
        { text: 'The link wraps it all in a frame. This nesting is encapsulation.', focus: [3] },
      ],
    },
    Advanced: {
      type: 'compare',
      left: 'Changes every hop',
      right: 'Stays end to end',
      rows: [{ aspect: 'Addresses', left: 'MAC addresses', right: 'IP addresses (without NAT)' }, { aspect: 'Counters', left: 'TTL drops by one', right: 'TCP sequence numbers' }, { aspect: 'Error handling', left: 'Bad frames are dropped', right: 'TCP sends lost data again' }],
      beats: [
        { text: 'Each router builds a new frame but keeps the IP destination.', focus: [0] },
        { text: 'TTL stops packets from looping forever.', focus: [1] },
        { text: 'Links may drop data. Only the endpoints guarantee delivery.', focus: [2] },
      ],
    },
    },
    examples: [
      { type: 'network', nodes: ['Browser', 'Wi-Fi', 'Routers', 'Website'], edges: [[0, 1], [1, 2], [2, 3]], beats: [{ text: 'Your request travels link by link.', focus: [0, 1, 2, 3] }, { text: 'The reply makes the trip back.', focus: [3, 2, 1, 0] }] },
      { type: 'compare', left: 'TCP', right: 'UDP', rows: [{ aspect: 'If data is lost', left: 'Sends it again', right: 'Keeps going' }, { aspect: 'Good for', left: 'Files and web pages', right: 'Live calls' }], beats: [{ text: 'A call can’t wait for lost sound.', focus: [0] }, { text: 'So live calls often use UDP.', focus: [1] }] },
      { type: 'transform', stages: [{ label: 'Arrived', parts: ['1', '2', '?', '4'] }, { label: 'Sent again', parts: ['3'] }, { label: 'Complete file', parts: ['1', '2', '3', '4'] }], beats: [{ text: 'Piece 3 is missing.', focus: [0] }, { text: 'It gets sent again.', focus: [1] }, { text: 'The numbers show how to rebuild the file.', focus: [2] }] },
    ],
  },
  'what-is-pcf-in-power-platform': {
    main: {
    Beginner: {
      type: 'transform',
      stages: [{ label: 'Value in the app', parts: ['4'] }, { label: 'Your control', parts: ['★', '★', '★', '★', '☆'] }, { label: 'User taps', parts: ['★', '★', '★', '★', '★'] }, { label: 'Saved value', parts: ['5'] }],
      beats: [
        { text: 'The app holds a plain number.', focus: [0] },
        { text: 'A PCF control shows it as stars.', focus: [1] },
        { text: 'Someone taps the fifth star.', focus: [2] },
        { text: 'The control sends 5 back to the app.', focus: [3] },
      ],
    },
    Intermediate: {
      type: 'reaction',
      inputs: ['Bound value', 'Manifest properties', 'App context'],
      process: 'PCF control',
      outputs: ['Custom interface', 'Updated value'],
      beats: [
        { text: 'The manifest declares which properties the control accepts.', focus: [1] },
        { text: 'The host app passes in the value and its context.', focus: [0, 2] },
        { text: 'The control draws its own interface.', focus: [3, 4] },
        { text: 'User changes go back to the bound field.', focus: [5] },
      ],
    },
    Advanced: {
      type: 'cycle',
      items: ['updateView', 'User edits', 'notifyOutputChanged', 'getOutputs'],
      beats: [
        { text: 'After init, the host calls updateView with the current data.', focus: [0] },
        { text: 'The user changes something in the control.', focus: [1] },
        { text: 'The control tells the host that its output changed.', focus: [2] },
        { text: 'The host calls getOutputs to collect the new value.', focus: [3] },
        { text: 'updateView runs again, so keep it cheap.', focus: [0] },
      ],
    },
    },
    examples: [
      { type: 'sort', buckets: ['Healthy', 'Watch', 'At risk'], items: [{ label: 'Score 91', bucket: 0 }, { label: 'Score 58', bucket: 1 }, { label: 'Score 24', bucket: 2 }], beats: [{ text: 'A plain number makes you stop and think.', focus: [0, 1, 2] }, { text: 'The gauge puts each score in a clear zone.', focus: [0, 1, 2] }, { text: 'Now you can spot who needs help at a glance.', focus: [2] }] },
      { type: 'compare', left: 'Dropdown', right: 'PCF cards', rows: [{ aspect: 'You see', left: 'Names only', right: 'Photo, name and price' }, { aspect: 'You find it by', left: 'Scrolling', right: 'Searching' }], beats: [{ text: 'Same data, richer view.', focus: [0] }, { text: 'And quicker to search.', focus: [1] }] },
      { type: 'reaction', inputs: ['Finger drawing'], process: 'Signature pad', outputs: ['Image in a field'], beats: [{ text: 'You sign on the screen.', focus: [0] }, { text: 'The control turns it into a saved image.', focus: [1, 2] }] },
    ],
  },
  'what-is-spfx': {
    main: {
    Beginner: {
      type: 'reaction',
      inputs: ['SharePoint data', 'User’s permissions', 'Your code'],
      process: 'SPFx web part',
      outputs: ['Feature on the page'],
      beats: [
        { text: 'You write the feature in TypeScript.', focus: [2] },
        { text: 'SharePoint supplies the data and the user’s permissions.', focus: [0, 1] },
        { text: 'The web part combines them.', focus: [3] },
        { text: 'People see it inside a normal SharePoint page.', focus: [4] },
      ],
    },
    Intermediate: {
      type: 'timeline',
      events: [{ when: 'Build', label: 'Bundle code and manifest' }, { when: 'Package', label: 'Create the .sppkg file' }, { when: 'Deploy', label: 'Upload to the App Catalog' }, { when: 'Add', label: 'Place it on a page' }, { when: 'Run', label: 'SharePoint loads it' }],
      beats: [
        { text: 'Your TypeScript is bundled and described by a manifest.', focus: [0, 1] },
        { text: 'An admin deploys the package to the App Catalog.', focus: [2] },
        { text: 'A site editor adds the web part to a page.', focus: [3] },
        { text: 'SharePoint loads it with the current user’s context.', focus: [4] },
      ],
    },
    Advanced: {
      type: 'network',
      nodes: ['Web part', 'SPFx Graph client', 'Entra ID', 'Microsoft Graph'],
      edges: [[0, 1], [1, 2], [1, 3]],
      beats: [
        { text: 'The web part asks SPFx for a Graph client.', focus: [0, 1] },
        { text: 'SPFx gets a token for the signed-in user.', focus: [1, 2] },
        { text: 'The token works only for permissions an admin approved.', focus: [2, 1] },
        { text: 'Graph checks it, then returns the data.', focus: [3, 1, 0] },
      ],
    },
    },
    examples: [
      { type: 'sort', buckets: ['To do', 'Doing', 'Done'], items: [{ label: 'Budget', bucket: 0 }, { label: 'Design', bucket: 1 }, { label: 'Kickoff', bucket: 2 }, { label: 'Testing', bucket: 0 }, { label: 'Research', bucket: 2 }], beats: [{ text: 'The web part reads tasks from a list.', focus: [0, 1] }, { text: 'It groups them so the team sees progress.', focus: [2, 3, 4] }] },
      { type: 'tree', nodes: [{ label: 'Notice banner', parent: -1 }, { label: 'Home', parent: 0 }, { label: 'News', parent: 0 }, { label: 'Team page', parent: 0 }], beats: [{ text: 'You write the banner once.', focus: [0] }, { text: 'It appears on every page.', focus: [1, 2, 3] }] },
      { type: 'transform', stages: [{ label: 'Stored value', parts: ['80'] }, { label: 'What people see', parts: ['●', '●', '●', '●', '○'] }], beats: [{ text: 'The list stores a plain value.', focus: [0] }, { text: 'Only its appearance changes.', focus: [1] }] },
      { type: 'timeline', events: [{ when: 'Edit', label: 'Open the web part’s settings' }, { when: 'Change', label: 'Pick a new title or list' }, { when: 'Publish', label: 'Everyone sees the update' }], beats: [{ text: 'An editor opens the property pane.', focus: [0] }, { text: 'They change settings with ordinary form fields.', focus: [1] }, { text: 'They publish the page. No code was touched.', focus: [2] }] },
    ],
  },
  'what-is-tokenization-in-llm': {
    main: {
    Beginner: {
      type: 'transform',
      stages: [{ label: 'Your text', parts: ['The cat is learning!'] }, { label: 'Tokens', parts: ['The', 'cat', 'is', 'learn', 'ing', '!'] }, { label: 'Example IDs', parts: ['419', '2421', '318', '4065', '278', '0'] }],
      beats: [
        { text: 'You write a sentence.', focus: [0] },
        { text: 'It is cut into tokens: words, or parts of words.', focus: [1] },
        { text: 'Each token becomes a number the model can use.', focus: [2] },
      ],
    },
    Intermediate: {
      type: 'tree',
      nodes: [{ label: 'lower', parent: -1 }, { label: 'low', parent: 0 }, { label: 'er', parent: 0 }, { label: 'lo', parent: 1 }, { label: 'w', parent: 1 }, { label: 'e', parent: 2 }, { label: 'r', parent: 2 }],
      beats: [
        { text: 'Byte-pair encoding starts from single characters or bytes.', focus: [4, 5, 6] },
        { text: 'It merges pairs that often appear together.', focus: [3, 2] },
        { text: 'Merged pieces merge again into longer ones.', focus: [1] },
        { text: 'A common word can end up as one token.', focus: [0] },
      ],
    },
    Advanced: {
      type: 'compare',
      left: 'Small vocabulary',
      right: 'Large vocabulary',
      rows: [{ aspect: 'Tokens per text', left: 'More', right: 'Fewer' }, { aspect: 'Embedding table', left: 'Smaller', right: 'Larger' }, { aspect: 'Training per token', left: 'Each is seen often', right: 'Many are seen rarely' }],
      beats: [
        { text: 'Fewer tokens per text means more fits in the context window.', focus: [0] },
        { text: 'But every added token needs its own embedding.', focus: [1] },
        { text: 'Rarely seen tokens can end up poorly learned.', focus: [2] },
      ],
    },
    },
    examples: [
      { type: 'compare', left: 'One tokenizer', right: 'Another tokenizer', rows: [{ aspect: 'It sees', left: 'learning', right: 'learn + ing' }, { aspect: 'Tokens', left: '1', right: '2' }], beats: [{ text: 'A common word may be kept whole.', focus: [0] }, { text: 'Another tokenizer may split it in two.', focus: [0, 1] }] },
      { type: 'tree', nodes: [{ label: 'tokenization', parent: -1 }, { label: 'token', parent: 0 }, { label: 'ization', parent: 0 }], beats: [{ text: 'A longer word…', focus: [0] }, { text: '…can split into familiar chunks.', focus: [1, 2] }] },
      { type: 'sort', buckets: ['Words', 'Punctuation'], items: [{ label: 'Hello', bucket: 0 }, { label: '!', bucket: 1 }, { label: 'world', bucket: 0 }], beats: [{ text: 'Words become tokens.', focus: [0, 2] }, { text: 'So does the exclamation mark.', focus: [1] }] },
    ],
  },
}
