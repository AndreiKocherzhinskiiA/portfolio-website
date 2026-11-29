export const site = {
  name: 'Andrei Kocherzhinskii',
  role: 'Software engineer & co-founder',
  location: 'Barcelona, Spain',
  email: 'andrei.kocherzhinskii@gmail.com',
  github: 'https://github.com/AndreiKocherzhinskiiA',
  linkedin: 'https://es.linkedin.com/in/andrei-kocherzhinskii',
  studio: 'https://www.a-a-devs.com/',
  resume: '/andrei-kocherzhinskii-cv.pdf',
  description: 'Andrei Kocherzhinskii is a software engineer and co-founder in Barcelona building local AI tools, native iOS apps and full-stack systems.',
};

type Project = {
  slug: string;
  title: string;
  category: string;
  contribution: string;
  period: string;
  summary: string;
  tools: string[];
  context: string;
  decisions: {title: string; text: string}[];
  outcome: string;
  metric: [string, string];
  link: {href: string; label: string};
  mediaLabel: string;
};

const repo = (slug: string) => `${site.github}/${slug}`;

export const projects: Project[] = [
  {
    slug: 'sensai',
    title: 'Sensai',
    category: 'Local AI workspace',
    contribution: 'Execution pipeline and model evaluation',
    period: 'Sep to Nov 2026',
    summary: 'A local workspace for AI-assisted research, documents and tool use, built around Ollama.',
    tools: ['Python', 'FastAPI', 'Ollama', 'SQLite', 'RAG', 'MCP'],
    context: 'The goal was to keep software research and document work in a local workspace. I built a shared execution pipeline so the CLI and web interface could use the same streaming, retrieval and tool-calling logic.',
    decisions: [
      {title: 'Put approvals in the execution path', text: 'The assistant can call Model Context Protocol tools through the shared pipeline. Human approval gates sensitive actions before they run.'},
      {title: 'Treat generated documents as editable artifacts', text: 'Versioned SQLite storage lets the assistant update a section atomically. Optimistic concurrency protects edits, and version history allows rollback.'},
      {title: 'Measure the model as well as the app', text: 'I tracked latency and token usage and built an evaluation harness that scores relevance, coherence, faithfulness and safety.'},
    ],
    outcome: 'The project published its code and evaluation materials on GitHub. The résumé records 21 benchmarks and more than 540 automated tests.',
    metric: ['21', 'evaluation benchmarks'],
    link: {href: repo('sensai'), label: 'View source on GitHub'},
    mediaLabel: 'Screenshot of the Sensai chat workspace with saved conversations and model selection.',
  },
  {
    slug: 'sonora',
    title: 'Sonora for iPhone',
    category: 'Native iOS',
    contribution: 'iPhone adaptation and offline playback',
    period: 'Oct 2026 to Present',
    summary: 'A SwiftUI adaptation of Sonora with offline listening, synced lyrics and system playback controls.',
    tools: ['Swift 6', 'SwiftUI', 'AVFoundation', 'MediaPlayer'],
    context: 'I adapted Sonora for iPhone as an independent native project. The player needed to behave like an iOS app during everyday use: in the background, on the lock screen and with no connection.',
    decisions: [
      {title: 'Build around the system audio stack', text: 'AVFoundation handles the playback path. MediaPlayer integration exposes Now Playing and lock-screen controls, and the app displays synchronized lyrics from LRCLIB.'},
      {title: 'Publish complete files atomically', text: 'The download engine uses bounded range requests and supports pausing and resuming. It publishes completed .m4a files atomically so partial files stay out of the playable library.'},
      {title: 'Build from a Windows workstation', text: 'I used WSL2 and xtool to establish a build and deployment workflow without macOS. The app is written in Swift and is published under GPL-3.0-or-later.'},
    ],
    outcome: 'I tested zero-network playback in Airplane Mode on a physical iPhone. The public repository documents the upstream Sonora project and the adaptation.',
    metric: ['Offline', 'playback verified on a physical iPhone'],
    link: {href: repo('sonora-ios'), label: 'View source on GitHub'},
    mediaLabel: 'Sonora for iPhone screenshots showing Home, Now Playing and the local music library.',
  },
  {
    slug: 'mesaflow',
    title: 'MesaFlow',
    category: 'Restaurant SaaS',
    contribution: 'Full-stack development and deployment',
    period: 'Apr 2025 to Present',
    summary: 'A multi-tenant platform for restaurant ordering, table management and live operations.',
    tools: ['Next.js', 'TypeScript', 'PostgreSQL', 'Drizzle', 'Redis', 'Socket.IO'],
    context: 'MesaFlow brings ordering and table operations into one system. I worked across frontend experiences, backend services and infrastructure, with restaurant data scoped to each tenant.',
    decisions: [
      {title: 'Keep restaurant data scoped', text: 'I built restaurant-scoped authorization and session handling with Better Auth. Socket.IO and Redis Pub/Sub carry live events across connections.'},
      {title: 'Verify guest sessions with physical cards', text: 'I implemented an NFC guest-session flow with NTAG424 DNA cards, server-side message authentication and replay checks. The flow was validated on physical cards.'},
      {title: 'Make releases repeatable', text: 'I put database migrations and automated tests into the deployment workflow using GitHub Actions, Docker and Vercel.'},
    ],
    outcome: 'Two pilot restaurants were onboarded for live testing. The résumé records 179 REST endpoints across 55 PostgreSQL tables and a deployment cycle reduced from 30 to 12 minutes.',
    metric: ['2', 'pilot restaurants onboarded'],
    link: {href: 'https://www.mesaflow.tech/', label: 'Visit MesaFlow'},
    mediaLabel: 'Illustration of connected tables on a restaurant floor plan.',
  },
  {
    slug: 'zappy',
    title: 'Zappy',
    category: 'Multi-agent systems',
    contribution: 'Autonomous agents and team coordination',
    period: 'May to Jun 2026',
    summary: 'Autonomous teams coordinate survival and progression in a networked C++ game.',
    tools: ['C++17', 'POSIX sockets', 'TCP', 'SFML'],
    context: 'Zappy is a networked multiplayer world with a game server, a live SFML viewer and autonomous players. My work focused on how individual agents survive and how a team coordinates through the game protocol.',
    decisions: [
      {title: 'Give each agent a local plan', text: 'A hierarchical state machine and heuristic pathfinding let individual agents forage, manage survival thresholds and prioritize their current team objective.'},
      {title: 'Coordinate through directional messages', text: 'The agents use directional broadcasts, leader election and process spawning. Non-blocking TCP sockets with POSIX poll let clients handle incoming messages while decisions are in progress.'},
    ],
    outcome: 'The implementation supports eight cooperative level objectives. The repository includes server, protocol and network-load tests.',
    metric: ['8', 'cooperative level objectives'],
    link: {href: repo('zappy'), label: 'View source on GitHub'},
    mediaLabel: 'Illustration of autonomous agents converging on an isometric game grid.',
  },
  {
    slug: 'ultimate-success',
    title: 'Ultimate Success',
    category: 'iOS game development',
    contribution: 'Gameplay systems and App Store release',
    period: 'Jul 2024 to Mar 2026',
    summary: 'A story-driven life simulation developed in Unity and released for iOS through A&A Devs.',
    tools: ['Unity', 'C#', 'iOS'],
    context: 'Ultimate Success is a life simulation and business strategy game. I worked on the systems beneath the story, including card-game decisions, market prices and probability-driven events.',
    decisions: [
      {title: 'Give the Durak opponent a strategy', text: 'I built a turn-based Durak minigame with heuristic decision-making, giving the opponent rules for selecting moves as the hand changes.'},
      {title: 'Simulate an in-game market', text: 'I used geometric Brownian motion for stock prices and cumulative probability distributions to drive events and progression.'},
    ],
    outcome: 'I handled App Store submission and review for the original iOS release. The studio maintains the game page for current availability.',
    metric: ['iOS', 'original release platform'],
    link: {href: 'https://www.a-a-devs.com/games', label: 'Visit the studio game page'},
    mediaLabel: 'Artwork from Ultimate Success, courtesy of A&A Devs.',
  },
];

export const experiments = [
  {name: 'LunarLander', description: 'PPO training and reproducible evaluation against baseline policies.', stack: 'Python / Gymnasium', href: repo('star-trek-lunarlander')},
  {name: 'Raytracer', description: 'Extensible renderer with configurable scenes and primitive plugins.', stack: 'C++17', href: repo('raytracer')},
  {name: 'Persona', description: 'A local-model workflow for a personalized tech newsletter.', stack: 'n8n / Ollama', href: repo('persona')},
  {name: 'My Radar', description: 'A real-time air-traffic simulation with collision detection and control zones.', stack: 'C / SFML', href: repo('my_radar')},
  {name: 'Top', description: 'A terminal process monitor for CPU and memory activity.', stack: 'C / ncurses', href: repo('top')},
  {name: 'HashLink', description: 'A separate-chaining hash table with insertion, retrieval and deletion.', stack: 'C', href: repo('C-HashTable')},
  {name: 'Cipher', description: 'An exercise in matrix-based encoding, decoding and inversion.', stack: 'C', href: repo('Cipher')},
];

export const routes = [
  {label: 'AI', project: projects[0], color: '#ff9468'},
  {label: 'iOS', project: projects[1], color: '#77d8d4'},
  {label: 'Systems', project: projects[3], color: '#ddb879'},
];

export const toolkit = [
  {label: 'AI & data', items: 'Python, Ollama, RAG, MCP, PyTorch, SQLite'},
  {label: 'Mobile', items: 'Swift, SwiftUI, AVFoundation, Unity, C#'},
  {label: 'Web & backend', items: 'TypeScript, React, Next.js, FastAPI, PostgreSQL, Redis'},
  {label: 'Systems & delivery', items: 'C, C++, POSIX sockets, Docker, GitHub Actions, Vercel'},
];
