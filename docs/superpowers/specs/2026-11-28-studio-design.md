# Studio

## Intent

Add a public creative sandbox at `/studio/` for v/h ideas. The user delegated the creative direction. Visitors should be able to explore a visual experiment, browse existing public studies, and develop an idea of their own.

## Approach

A static gallery would repeat the journal. A shared submission platform would require accounts, moderation and data collection beyond this request. Use the existing static site with browser-local interactions instead: a light and material workbench, a curated studies collection, and a personal idea notebook. These are implementation choices made under the user's delegated direction.

## Experience

Use the existing Neue Montreal fonts, v/h wordmark, ivory, charcoal and red. Lead with a large Studio heading and an interactive charcoal workbench. Its illustrated lamp responds to brightness, light tone, finish and scene controls. The sketch is a visual exploration, not a demonstration of hardware or promised controls.

Follow with a filterable collection of public form studies, interaction notes and concept films. Link to the original lamp and journal pages. Finish with an idea notebook structured around a recurring need, the current workaround, a familiar control and a useful result. Save notes in the current browser when available. Offer a text download and an explicit clear confirmation. State that notes are not sent to v/h.

## Constraints

- Use plain HTML, CSS and JavaScript with no new dependencies.
- Preserve the established brand and source assets.
- Publish only existing public content and new clearly labelled illustrations.
- Preserve the distinction between a concept and a built product. No physical lamp prototype has been built or tested.
- Do not alter existing private review routes or services.
- Native controls must work with a keyboard. Respect reduced motion and phone layouts.
- A storage failure must not break the page or falsely claim that notes were saved.
- Treat saved notebook data as untrusted. Render user text as text only.
- The existing site must keep building and passing tests.

## Completion

Add Studio to site navigation, generate its clean route and sitemap entry, review desktop and phone views, verify the controls and notebook, and publish through the existing GitHub Pages workflow.
