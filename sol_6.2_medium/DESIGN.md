# Andrei Kocherzhinskii · Portfolio design

English-language portfolio for recruiters and collaborators. The résumé supplies roles, results and chronology, with public profiles and repository documentation supplying links, imagery and technical context. Metrics are self-reported where attributed to the résumé. The site highlights five substantial projects and indexes representative public experiments. Personal follower counts are excluded.

| Concept | Anchor, signature and frame | Originality / fit / feasibility / portability |
| --- | --- | --- |
| Signal routing | Zappy's TCP messages and Sensai's tool routing. A live trace travels across a custom circuit from source to endpoint. Warm and precise. Screenshot a copper junction beside the full name. | 4 / 5 / 5 / 2 |
| Barcelona transfer map | Barcelona, Epitech and work spanning several disciplines. Lines converge on a station and split as you navigate. Energetic. Screenshot a hand-drawn interchange. | 3 / 3 / 4 / 3 |
| Verification bench | The CV describes airplane-mode playback testing and a local model evaluation harness. Visitors align overlays to reveal the evidence behind a project. Curious. Screenshot an assembled test plate. | 4 / 4 / 3 / 3 |

## Concept card

- **Idea** — The portfolio follows signals through the software Andrei builds, from local AI tool calls to audio and multiplayer coordination.
- **Metaphor** — An exploded assembly drawing with project panes that open into engineering notes.
- **Signature** — A modeled processor separates into four physical assemblies as the visitor scrolls or chooses Explode. AI, iOS and Systems each point the board toward a different signal trace and link to its project.
- **Emotion** — Focused and hands-on.
- **Motion verb** — Lift and rotate the assembly, then route the pulse through angled traces.
- **Screenshot** — The copper die and green boards suspended above each other as a cyan signal crosses the top plate.

Astro serves the HTML and a pre-rendered hero poster. A deferred Three.js WebGL scene constructs the processor geometry, lights and copper traces in the browser. GSAP coordinates the title entrance, SVG tracer, pointer tilt, route changes, exploded view and project image wipes. Lenis uses the same ticker for wheel scrolling. Native cross-document view transitions connect project art to its case study when supported. The model stops updating off screen and has a pause control. Reduced-motion and WebGL-free browsers use a matching poster for each selected route. With JavaScript disabled, the first route and the case-study links remain available.

## Art direction

- Graphite ground #11191a, chalk ink #f0f0e8, sage secondary #adbbb7, teal rules #324746, copper accent #ff9468, soft gray archive #e7e9e1.
- Space Grotesk for display and text. IBM Plex Mono for indexing, tags, and board annotations. Both families are self-hosted. Display leading .91 to 1 with negative tracking. Body leading 1.55.
- Twelve-column outer grid with four columns on mobile. Align text, rules, visual frames and labels to the outer gutter. Square corners. Short linear trace runs and a .3 s ease-out for navigation.
- The hero display borrows from a bench drawing with registration marks and an engraved copper die. The geometry and color changes tie the selector to three actual projects.

```text
Header     [AK + name]                         [work / about / contact]
Hero       [identity / role]                   [processor · explode / pause]
           [work CTA]                          [lit 3D scene / route selector]
Work       [heading]                           [short context]
           [Sensai / wide feature             ][Sonora / portrait]
           [MesaFlow                           ][Zappy]
           [Ultimate Success                   ][GitHub index link]
About      [large type]                          [bio, toolkit, education]
Contact    [large contact invitation                          ][email]
Case       [title + deck                      ][date/stack] [art]
           [context]          [decisions, outcome]          [next]
404        [404 / route incomplete]            [return]
```

Set SITE_URL to the final public origin before building for deployment. No production domain was supplied.
