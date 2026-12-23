import type { LearningTopic, TopicSummary } from '../types/learning.ts'

/** Built-in lessons featured on the home page. */
export const topics: (LearningTopic & TopicSummary)[] = [
  {
    slug: 'how-the-internet-works',
    title: 'How the internet works',
    category: 'Technology',
    description: 'Follow a message from your screen all the way to a website and back.',
    readingTime: 6,
    color: 'mint',
    icon: 'globe',
    explanation: 'The internet is a huge network of connected computers. When you visit a website, your device asks another computer (a server) for the page. That server sends the page back, and your browser puts it together for you.',
    intermediate: 'The internet is a global network that moves data between devices using shared rules. Your browser looks up a domain name, opens a connection to the server, sends an HTTP request, and renders the response it receives.',
    advanced: 'The internet is a packet-switched network of autonomous systems. DNS resolves names to IP addresses, transport protocols establish reliable or low-latency flows, and application protocols such as HTTP exchange representations over that transport.',
    steps: [
      'You type a website address. Your browser asks a directory (DNS) where that site lives.',
      'Your device sends a small request across connected networks to the right server.',
      'The server finds the page and sends its pieces back in small packets.',
      'Your browser reassembles those pieces and displays the page.',
    ],
    examples: [
      'Streaming a video: the video arrives in tiny chunks so playback can start quickly.',
      'Sending a message: your app routes the text to a server, which delivers it to your friend.',
      'Opening a shop website: your browser requests the page, images, and styles as separate resources.',
      'A navigation app downloads a map tile only when you enter a new area.',
      'A multiplayer game sends frequent position updates to keep everyone seeing the same action.',
      'A downloaded file may arrive from several network locations, even when the browser shows one progress bar.',
      'A smart speaker reaches a remote service, receives a response, and turns that result into sound.',
    ],
    takeaways: ['The internet connects billions of devices.', 'Information travels in small packets.', 'Servers respond to requests from your device.', 'Your browser assembles the response into a page.'],
    quiz: [
      { id: 'net-1', prompt: 'What does a server do when you open a website?', options: ['It sends the requested page or data', 'It gives your screen more pixels', 'It creates a new internet connection for everyone'], answer: 0, explanation: 'A server stores or creates the content your browser asks for, then sends it back.', kind: 'multiple-choice' },
      { id: 'net-2', prompt: 'Website data usually travels across the internet in packets.', options: ['True', 'False'], answer: 0, explanation: 'Packets are small pieces that travel through the network and are reassembled at their destination.', kind: 'true-false' },
    ],
    related: ['What is DNS?', 'How does Wi-Fi work?', 'What happens when you click a link?'],
  },
  {
    slug: 'machine-learning',
    title: 'Machine learning',
    category: 'Technology',
    description: 'See how computers learn patterns from examples instead of fixed rules.',
    readingTime: 7,
    color: 'lavender',
    icon: 'brain',
    explanation: 'Machine learning is a way to teach computers by showing them examples. Instead of writing every rule by hand, we give the computer lots of examples and let it find patterns it can use to make a useful guess.',
    intermediate: 'A machine-learning model finds statistical patterns in training data and uses them to make predictions on new inputs. During training, the model adjusts its internal parameters to reduce the difference between its predictions and known answers.',
    advanced: 'Machine learning optimizes a parameterized function over an empirical objective, typically using gradient-based methods. Generalization depends on data distribution, model capacity, regularization, and the optimization procedure.',
    steps: [
      'Gather examples that show the patterns you want the computer to learn.',
      'Show examples to a model and let it make an initial guess.',
      'Compare its guess with the correct answer and measure the mistake.',
      'Adjust the model, then repeat until its guesses become more useful.',
    ],
    examples: [
      'A music app learns what songs you enjoy and suggests similar tracks.',
      'Email filters learn patterns common in spam messages.',
      'A camera identifies a face by recognizing visual patterns in an image.',
      'A weather service learns relationships between observations and future conditions.',
      'A bank may flag an unusual transaction by comparing it with patterns learned from past activity.',
      'A photo tool learns to separate a person from the background.',
      'A delivery app estimates arrival time from traffic, route history, and package conditions.',
    ],
    takeaways: ['Models learn patterns from examples.', 'Training is a cycle of guessing and correcting.', 'Better examples usually lead to better predictions.', 'A prediction is a useful guess, not a guarantee.'],
    quiz: [
      { id: 'ml-1', prompt: 'What does a machine-learning model learn from?', options: ['Examples and patterns in data', 'A list of every possible answer', 'The computer’s screen brightness'], answer: 0, explanation: 'Training data gives the model examples from which it can learn patterns.', kind: 'multiple-choice' },
      { id: 'ml-2', prompt: 'A trained model can make useful predictions on examples it has never seen.', options: ['True', 'False'], answer: 0, explanation: 'That ability to work on new examples is the goal of learning patterns that generalize.', kind: 'true-false' },
    ],
    related: ['What is a neural network?', 'How do recommendation systems work?', 'What is generative AI?'],
  },
  {
    slug: 'binary-search',
    title: 'Binary search',
    category: 'Programming',
    description: 'Find an item quickly by repeatedly cutting the search area in half.',
    readingTime: 5,
    color: 'peach',
    icon: 'binary',
    explanation: 'Binary search finds something in an ordered list by checking the middle first. If the thing you want is smaller, you ignore the right half. If it is larger, you ignore the left half. Each check cuts the possibilities in half.',
    intermediate: 'Binary search locates a target in a sorted collection by comparing it to the midpoint and discarding the half that cannot contain the answer. Its time grows logarithmically: doubling the list adds only one extra comparison.',
    advanced: 'Binary search maintains a shrinking interval over a monotonic search space. Each iteration halves the interval, giving O(log n) comparisons, provided the ordering invariant is preserved.',
    steps: ['Start with the full sorted list.', 'Check the item in the middle.', 'Keep only the half where the target could still be.', 'Repeat until you find the target or have no items left.'],
    examples: [
      'Finding a name in an alphabetized contact list.',
      'Looking up a word in a printed dictionary.',
      'Finding the first version of an app where a bug appeared.',
      'Opening a page at a known position in an alphabetically sorted book index.',
      'Finding the first student whose test score meets a minimum requirement in a sorted list.',
      'Locating a timestamp in a sorted log file to narrow down when an error began.',
      'Searching a sorted array for the smallest value that is greater than or equal to a target.',
    ],
    takeaways: ['The list must be sorted first.', 'Every comparison removes about half the remaining options.', 'Binary search is much faster than checking one by one on large lists.', 'It takes about 10 checks to search through 1,000 items.'],
    quiz: [
      { id: 'bs-1', prompt: 'What must be true before using binary search?', options: ['The list is sorted', 'The list has exactly 100 items', 'The target is the first item'], answer: 0, explanation: 'Sorted order tells us which half can be safely ignored after each comparison.', kind: 'multiple-choice' },
      { id: 'bs-2', prompt: 'You compare the middle value with your target. The target is smaller. Which half do you keep?', options: ['The left half', 'The right half'], answer: 0, explanation: 'Because the list is sorted, smaller values must be to the left.', kind: 'scenario' },
    ],
    related: ['What is an algorithm?', 'Linear search vs. binary search', 'How do sorting algorithms work?'],
  },
  {
    slug: 'solar-system',
    title: 'Our solar system',
    category: 'Science',
    description: 'Explore how the Sun’s gravity keeps our planetary neighborhood in motion.',
    readingTime: 6,
    color: 'blue',
    icon: 'sun',
    explanation: 'Our solar system is the Sun and everything that travels around it. The Sun is a star, and its gravity keeps planets, moons, and smaller objects moving along paths called orbits.',
    intermediate: 'The Sun holds more than 99% of the solar system’s mass, so its gravity dominates everything around it. Gravity weakens with distance, which means planets closer to the Sun must move faster to stay in orbit, while distant planets travel slowly along much longer paths.',
    advanced: 'Planetary motion is well approximated by two-body Keplerian orbits. Each orbit is an ellipse with the Sun near one focus, the line to the Sun sweeps equal areas in equal times, and the square of the period scales with the cube of the semi-major axis. Mutual perturbations and general relativity add small corrections, such as Mercury’s perihelion precession.',
    steps: ['The Sun formed at the center and holds most of the solar system’s mass.', 'Gravity pulls planets toward the Sun.', 'A planet’s forward motion keeps it from falling straight inward.', 'Together, these motions make a repeating orbit.'],
    examples: [
      'Earth takes about one year to orbit the Sun.',
      'The Moon orbits Earth while Earth orbits the Sun.',
      'Comets travel on long, stretched-out paths around the Sun.',
      'Mars takes nearly two Earth years to complete one orbit.',
      'Satellites in low Earth orbit circle the planet much faster than the Moon.',
      'Asteroids remain in paths around the Sun, mostly in the region between Mars and Jupiter.',
      'An exoplanet may also orbit a star far outside our own solar system.',
    ],
    takeaways: ['The Sun is the center of our solar system.', 'Gravity holds planets in orbit.', 'Planets move forward as gravity pulls them inward.', 'Orbits repeat over predictable periods.'],
    quiz: [
      { id: 'sun-1', prompt: 'What keeps planets in orbit around the Sun?', options: ['The Sun’s gravity and the planets’ forward motion', 'The light from the Moon', 'A physical track around the Sun'], answer: 0, explanation: 'Gravity bends a planet’s forward path into an orbit.', kind: 'multiple-choice' },
      { id: 'sun-2', prompt: 'Earth travels around the Sun once each year.', options: ['True', 'False'], answer: 0, explanation: 'One complete orbit around the Sun takes Earth about 365 days.', kind: 'true-false' },
    ],
    related: ['Why does the Moon have phases?', 'What are black holes?', 'How do seasons work?'],
  },
]

export const categories = ['Science', 'Technology', 'Programming', 'Mathematics', 'Business & Finance', 'History', 'Engineering', 'Psychology']

/** The card for a topic the learner has opened or saved, which may not be a featured one. */
export function topicSummary(slug: string, title: string, description: string): TopicSummary {
  return topics.find((topic) => topic.slug === slug) ?? { slug, title, description, category: 'Explore', readingTime: 5, color: 'mint', icon: 'sparkles' }
}
