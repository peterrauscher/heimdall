---
version: alpha
name: Heimdall
description: A dark landing page for GitHub pull request review. A watercolor of Heather Lake frames a working code example. Two sections explain adaptive context and team preferences, and a third pairs review rules with a copyable configuration file.

colors:
  night: "#171721"
  raised: "#1e1e2a"
  primary: "#5266eb"
  on-primary: "#ffffff"
  periwinkle: "#9cb4e8"
  text: "#ededf3"
  fog: "#c3c3cc"
  slate: "#70707d"
  metadata: "#9898a9"
  deletion: "#eab3b3"
  addition: "#b5dcc2"

typography:
  display:
    fontFamily: InterVariable
    fontSize: "clamp(40px, 5.55vw, 80px)"
    fontWeight: 460
    lineHeight: 1.05
    letterSpacing: -0.02em
  heading-2:
    fontFamily: InterVariable
    fontSize: "clamp(2.25rem, 1.2rem + 3.2vw, 3.5rem)"
    fontWeight: 340
    lineHeight: 1.08
    letterSpacing: -0.022em
  heading-3:
    fontFamily: InterVariable
    fontSize: 1rem
    fontWeight: 520
    lineHeight: 1.5
    letterSpacing: -0.005em
  lead:
    fontFamily: InterVariable
    fontSize: "clamp(16px, 1.25vw, 18px)"
    fontWeight: 360
    lineHeight: 1.5
  body:
    fontFamily: InterVariable
    fontSize: 0.94rem
    fontWeight: 360
    lineHeight: 1.6
  ui:
    fontFamily: InterVariable
    fontSize: 14px
    fontWeight: 430
    lineHeight: 1
    letterSpacing: 0.01em
  code:
    fontFamily: ui-monospace
    fontSize: 0.8rem
    fontWeight: 400
    lineHeight: 1.7

rounded:
  inline-code: 4px
  review: 14px
  configuration: 16px
  pill: 999px

spacing:
  icon-gap: 8px
  action-gap: 12px
  hero-gap: "clamp(16px, 2.8svh, 28px)"
  column-gap: 40px
  gutter: 80px
  section: "clamp(3rem, 8svh, 6rem)"

components:
  navigation:
    height: 72px
    backgroundColor: transparent
    textColor: "{colors.text}"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.ui}"
    rounded: "{rounded.pill}"
    padding: "0 18px"
    height: 40px
  button-secondary:
    backgroundColor: "rgba(23, 23, 33, 0.55)"
    borderColor: "rgba(156, 180, 232, 0.36)"
    textColor: "{colors.text}"
    typography: "{typography.ui}"
    rounded: "{rounded.pill}"
    padding: "0 18px"
    height: 40px
  review-window:
    backgroundColor: "{colors.raised}"
    borderColor: "rgba(195, 195, 204, 0.22)"
    rounded: "{rounded.review}"
  configuration-panel:
    backgroundColor: "{colors.raised}"
    borderColor: "rgba(156, 180, 232, 0.16)"
    rounded: "{rounded.configuration}"
    typography: "{typography.code}"
  copy-config:
    backgroundColor: "rgba(23, 23, 33, 0.55)"
    borderColor: "rgba(156, 180, 232, 0.28)"
    rounded: "{rounded.pill}"
    height: 2.25rem
---

# Heimdall

The [Astro landing page](../landing/src/pages/index.astro) served at `/` shows small teams what a review looks like before asking them to configure one. The landscape fills the first screen. The code and controls are live HTML, separate from the painting. Set `PUBLIC_SITE_URL` at build time to enable canonical and absolute Open Graph and Twitter URLs; when it is unset, those URL tags are omitted.

## Color and type

Use one dark canvas throughout. Night is the page background; raised is the opaque surface behind code. Use pale text for headings, fog for supporting copy and periwinkle for the second line of the headline, configuration keys and keyboard focus. Reserve solid indigo for **See a review**. Inside a diff, pair red and green with explicit minus and plus signs.

Load the local [Inter variable font](../assets/inter-latin.woff2) for prose and controls. Use the system monospace stack for filenames, code and the Diff/Fix switch. The headline is exactly “Code reviews for agent-first teams” with no trailing period, set on two centered lines: “Code reviews for” above “agent-first teams” in periwinkle. Keep “agent-first” unbroken, including on phones. Limit its supporting sentence to 480px. The configuration heading is lighter than the hero. Keep code, review comments and instructions left-aligned.

## Heather Lake

The shared [1536 × 1024 WebP](../assets/heather-lake.webp) is the hero and the social preview. Artwork, font and license files live in repository-root `assets/` and are imported by the landing build. The painting must work without text or a dark overlay. Keep the twin peaks to the left, the low saddle near the center and the dark shoreline reflected in the lake. Leave the upper center quiet and dark enough for the headline. Let the brightest mist sit to either side.

Paint the granite in broad, overlapping indigo washes. Let edges disappear into fog. Reserve the sharpest marks for a few shore pines and broken horizontal reflections. Leave out individual rocks and needles. Keep lettering, logos and interface elements out of the artwork.

## Page structure

Use the [shared page styles](../landing/src/styles/heimdall.css) for the page sections. Each occupies at least one small viewport height and grows with its contents. Center the page in a 1200px maximum width with 80px gutters at 1024px and above. Below that, use `clamp(20px, 6vw, 24px)` gutters.

- **Header.** Place the transparent navigation over the sky. Pair the 24px [mountain and eye mark](../assets/mark.svg) with a 16px wordmark at weight 480. Center four concise section links (Review example, Context, Preferences, Configuration) and keep a pill link to the [GitHub repository](https://github.com/peterrauscher/heimdall) on the right.
- **Hero.** Cover the viewport with the painting, centered, and fade the bottom into night. Group the headline, supporting sentence and two pill links. Leave open landscape between the links and the review window. The second headline line stays periwinkle, and “agent-first” never breaks at the hyphen.
- **[Review example](../landing/src/components/heimdall/ReviewExample.astro).** Center the window at a maximum width of 640px. Keep the filename and switch above the SQL, then show the comment below it. Both panes share the same space so the window stays still when switching.
- **[Review intelligence](../landing/src/components/heimdall/ReviewIntelligence.astro).** Render between the hero and Configuration as one full-height feature area holding two distinct feature rows: `#context` covers adaptive context from code, docs, agent rules and an evolving knowledge graph, and `#preferences` covers learning team rules from review replies. Link each row individually from the header. Alternate copy and visual between the rows, keep two equal columns with a 40px gap, and top-align both columns.
- **[Configuration](../landing/src/components/heimdall/Configuration.astro).** Center “Your review rules” above two equal columns with a 40px gap. Separate the three instructions with fine rules. Put `.heimdall.yaml` and **Copy config** in the panel header. Keep the YAML selectable and preserve its indentation when copying. The sample is [example.heimdall.yaml](example.heimdall.yaml), including its `model` line, and its long value stays readable on phones.
- **Footer.** Close the configuration section with the smaller wordmark on the left and a GitHub repository link on the right.

## Small screens and interaction

- At 940px and below, stack each feature row with the copy first, and stack the instructions above the YAML. At 900px and below, tighten the center navigation links and let the Configuration heading and links fit without overflow. At 720px and below, hide the middle navigation links, make the hero and header pills 44px tall and move the painting to `6% 50%` so the left peaks stay in frame. Darken the area behind the text and let the buttons wrap.
- At 600px and below, use `clamp(26px, 8.6vw, 40px)` for the headline so “Code reviews for / agent-first teams” stays centered on two lines, `0.9rem` for the guide and `0.74rem` for YAML.
- The skip link appears on first Tab. Show a 2px periwinkle focus ring. The native radio switch works with arrow keys and without JavaScript. Announce copy success or explain how to copy manually if clipboard access fails.
- The hero text rises 10px and fades in over 460ms. The configuration heading assembles on scroll on larger screens. With reduced motion, show the finished text immediately and use instant anchor navigation.
