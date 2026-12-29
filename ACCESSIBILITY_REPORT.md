# PoiSave website accessibility audit

**Project** PoiSave web landing and linked web pages  
**Organisation** Yuga Web  
**Assessment date** 29 December 2026  
**Target standard** WCAG 2.2 Level AA, including all Level A criteria  
**Evidence status** Engineering audit and remediation record for the local build

## 1. Scope

The assessment covered the PoiSave website, its five locales, the shared page shell and the independent shared-place and error entry points. It included navigation, individual controls, content presented over imagery, cookie preferences, responsive layout and feedback from interactive flows. The audit reviewed the checked-out project and tested production-mode builds from before and after remediation. The baseline preserved the pre-existing working-tree changes. The public website was consulted for context. The repeatable test results below concern the local builds.

The native PoiSave app, external app stores, external maps and the provider-operated reCAPTCHA experience sit outside the tested web pages. The shop links and reCAPTCHA integration points on the site were included. The Coming Soon fallback is disabled in this configuration. Its source was reviewed, including language changes and motion. It was outside the browser test matrix.

The local working tree was based on revision `7ae36bc01771`. The baseline entry assets were `main-Bj1mFbgg.js` and `styles-BbEmQJyJ.css`. The updated entry assets were `main-Dx-0t_ZF.js` and `styles-B-iqRYpu.css`. These identifiers distinguish the two snapshots used for the evidence below.

## 2. Pages and states

| Page or flow | Routes and languages | Tested states |
|---|---|---|
| Landing | `/`, `/fr/`, `/it/`, `/de/`, `/es/` | Default, cookie banner, expanded preferences, language disclosure and mobile navigation |
| Legal and account information | `#/privacy-policy`, `#/terms-of-use`, `#/cookie-policy`, `#/delete-account` under each of the five locale bases | Initial content and landmarks, localized links and text spacing |
| Contact form | Home page in all five translations | Labels and initial view in the route scans. Blank and invalid email submissions, transport failure, retry and success in the English browser regression |
| Shared place | `/p/AbCdEf123456` and an invalid token | Ready, request failure, retry, expired and resolved. Resolver responses were simulated |
| Not found | `/404.html` | Dedicated Italian fallback |

The home page includes the hero, Before/After comparison, screenshot carousel, pricing, contact, FAQ and shared navigation. Short-share and 404 are Italian entry points with an Italian document language. The legal pages and home pages set their language from their locale. The language selector identifies destination languages and preserves the legal route when changing language.

## 3. Methodology and tools

- Reviewed route definitions, localized copy, HTML templates, generated entry pages, React components and CSS against the [WCAG 2.2 Recommendation](https://www.w3.org/TR/WCAG22/).
- Used **axe-core 4.14.1** through Playwright to scan WCAG 2.0, 2.1 and 2.2 A and AA rules at **1440 and 320 CSS px**. The matrix includes expanded interfaces and application states as well as page entry points.
- Used **Lighthouse 12.8.2** at 1440 CSS px in desktop mode and 390 CSS px in mobile mode for eight representative routes. Recorded the accessibility category score and failed audits.
- Used **Playwright 1.66.1** and **Chrome 158.0.8127.108** for keyboard operation, focus geometry, responsive checks and validation. Synthetic submissions and shared-place responses were isolated from third-party services. The text-spacing overrides used 1.5 times line height, 2 times font size after paragraphs, 0.12 em letter spacing and 0.16 em word spacing.
- Used Chromium screenshots to sample effective background pixels beneath selected text, including imagery and gradients. The sampler temporarily hid text paint, read the remaining pixels and applied the WCAG relative luminance formula. It sampled text rectangles at two viewports. Results are minimum sampled ratios at those locations.
- Ran the existing Vitest suite, TypeScript checking, lint and the production frontend build. Package scripts reproduce the browser regressions and scans against a built site.

## 4. WCAG criteria reviewed

The table accounts for all 55 WCAG 2.2 A and AA criteria. “Manual follow-up” identifies coverage that requires human review or broader environments.

| Criteria | Coverage and disposition |
|---|---|
| 1.1.1 Non-text Content | Reviewed image names, store-badge links, illustrative screenshots and decorative flags, icons and SVG waves. Axe checked missing alternatives. Manual follow-up covers the adequacy of the alternative text. |
| 1.2.1–1.2.5 Time-based Media | No prerecorded or live audio or video in the assessed flows. Motion in interface demonstrations was reviewed under 2.2.2 and 2.3.1. |
| 1.3.1–1.3.3 Structure, Meaningful Sequence, Sensory Characteristics | Reviewed heading order, landmarks, labels, disclosure state, DOM order and instructions. Covered these in route and interaction tests. Screen-reader reading order remains a manual check. |
| 1.3.4 Orientation | Layout uses fluid sizing and responsive breakpoints. Confirm real-device rotation and short landscape viewports manually. |
| 1.3.5 Identify Input Purpose | Verified the name and email autocomplete tokens. The message field is free-form text. |
| 1.4.1 Use of Color | Reviewed selection, error and link states. The corrected states also use textual feedback, borders, a marker or a shape. Confirm forced-colors operation manually. |
| 1.4.2 Audio Control | No automatic audio in the assessed flows. |
| 1.4.3 Contrast (Minimum) | Sampled text over the hero photo, gradients, cards and the form. Reviewed unresolved axe contrast targets as a remaining evidence category. |
| 1.4.4 Resize Text | Checked a 640 CSS px layout alongside dedicated browser zoom verification and documented the remaining cross-browser zoom checks. |
| 1.4.5 Images of Text | Reviewed brand imagery, official store badges and app screenshots. Store links have text alternatives and the sections provide explanatory HTML text. |
| 1.4.10 Reflow | Checked the five locales and five routes at 320 CSS px, including important interactive elements and legal copy under spacing overrides. |
| 1.4.11 Non-text Contrast | Reviewed control boundaries, checkbox appearance, carousel indicators, focus outlines and icons. The form borders, carousel controls and focus treatments were strengthened. Platform-native UI and forced colors need manual review. |
| 1.4.12 Text Spacing | Checked the WCAG spacing overrides across the site route matrix. |
| 1.4.13 Content on Hover or Focus | Reviewed header, language and carousel interactions. Disclosures are explicitly activated and can be dismissed. |
| 2.1.1–2.1.2 Keyboard and No Keyboard Trap | Tested the skip link, controls, FAQ, form and mobile navigation. The cookie modal contains focus and closes with Escape. |
| 2.1.4 Character Key Shortcuts | Reviewed event handlers. No site-wide single-character shortcuts were identified. |
| 2.2.1 Timing Adjustable | No timed website completion flow was identified. A shared link has a 30-day service lifetime. |
| 2.2.2 Pause, Stop, Hide | Added a persistent carousel rotation control and stopped relevant automatic decorative motion. Reduced-motion starts the carousel paused. |
| 2.3.1 Three Flashes or Below Threshold | Reviewed animation rates and sources. Repeating caret and gradient effects were removed. Video flash analysis was outside the applicable media scope. |
| 2.4.1–2.4.4 Bypass Blocks, Page Titled, Focus Order, Link Purpose | Verified route-safe bypass, titles, link text, and tab order. Improved focus after changes of view. |
| 2.4.5 Multiple Ways | Each locale home links to all four information pages. The shared footer provides the same page index throughout, and the legal documents link back to the home page. The contact form, cookie preferences and privacy text also provide contextual links. The shared link result and error states originate from specific requests. See [W3C guidance for small sites](https://www.w3.org/WAI/WCAG22/Understanding/multiple-ways.html). |
| 2.4.6 Headings and Labels | Reviewed headings and labels in all locales. FAQ questions are now headings containing their toggle buttons. |
| 2.4.7 Focus Visible and 2.4.11 Focus Not Obscured (Minimum) | Checked the tab sequence, visible focus, fixed-header offsets, the dialog, mobile menu and hidden carousel thumbnails. Assistive technology, live third-party overlays and extreme short viewports remain manual checks. |
| 2.5.1–2.5.2 Pointer Gestures and Pointer Cancellation | Reviewed native controls, click activation, the carousel swipe alternative and touch paths. Physical-device gesture testing remains manual. |
| 2.5.3 Label in Name | Compared visible labels with accessible names, including logo links, selectors, contact address and action buttons. |
| 2.5.4 Motion Actuation | No device-motion or motion-actuated command in the assessed flows. |
| 2.5.7 Dragging Movements | The comparison can be operated with a single pointer using its track and endpoint buttons. The carousel has click controls in addition to swipe. |
| 2.5.8 Target Size (Minimum) | Reviewed the 24 by 24 CSS px minimum or qualifying spacing. Checked carousel dots, options, dialog controls and navigation. Inline legal links were reviewed under the inline exception, and native controls under the applicable user-agent provision. Physical-device touch checks remain manual. |
| 3.1.1–3.1.2 Language of Page and Parts | Checked document language in the five locales and Italian independent routes. Reviewed language switches in the selector and dormant fallback. |
| 3.2.1–3.2.4 Predictability and 3.2.6 Consistent Help | Reviewed focus and input behaviour, repeated navigation and labelling, and contact access from the shared shell. |
| 3.3.1–3.3.3 Error Identification, Labels or Instructions, Error Suggestion | Required fields and invalid email have localized text feedback associated with fields. Tested failure and success paths. |
| 3.3.4 Error Prevention (Legal, Financial, Data) | The website provides instructions and an explanatory contact form. The account deletion and payment actions take place in the native app, by an off-site support request or with an external store. |
| 3.3.7 Redundant Entry | No multi-step web flow requiring repeated entry was identified. The form retains entered data after a failed submission. |
| 3.3.8 Accessible Authentication (Minimum) | No sign-in flow on the audited website. The external anti-abuse service in the contact submission path remains a separate manual check with the real provider. |
| 4.1.2 Name, Role, Value and 4.1.3 Status Messages | Checked interactive semantics and state. Added persistent status and error containers, linked feedback and focus restoration. Live announcements require screen-reader confirmation. |

## 5. Findings and 6. Remediation

| Finding in the baseline | Related criteria | Change |
|---|---|---|
| Activating the bypass link on a localized legal page replaced the hash route and returned the visitor to the home page. | 2.4.1, 2.4.3 | The skip link now focuses and scrolls the main landmark while preserving the current route. |
| A visually hidden back-to-top button remained tabbable. The sticky header could overlap a newly focused section. | 2.4.3, 2.4.7, 2.4.11 | Hid the control from navigation when it is off-screen, moved focus to the header when activated, and allowed room for the header when scrolling to sections. |
| The transparent comparison input concealed its own outline. The original interaction depended on precise manipulation for an intentional endpoint selection. | 2.1.1, 2.4.7, 2.5.7 | Added a visible comparison-frame ring, preserved native range keyboard commands, and added two named click and touch endpoints. Removed the automatic motion that could overwrite user input. |
| The carousel rotated without a user-controlled pause. Invisible mobile thumbnails could still be focused. | 2.2.2, 2.4.3, 2.4.7, 4.1.2 | Added play/pause, exposed the current state and manual change announcements, skipped hidden thumbnails, and kept focus on stable preview elements. Swipe has button equivalents. |
| Focus could reach the page behind the cookie overlay. Opening the Cookie Policy could reopen the modal on the destination page. | 2.1.2, 2.4.3, 2.4.11, 4.1.2 | Used native modal semantics, explicit wrap at the first and last controls, Escape, and focus restoration. Kept the cookie component mounted across routes so the policy can be read before consent. |
| Escape closed the language list while the enclosing mobile menu stayed open and could cover later focus. | 2.1.1, 2.4.11, 4.1.2 | Scoped Escape to the active disclosure, returned focus to its trigger, and closed the mobile menu on focus exit or an outside pointer action. |
| Several text samples on photos, gradients and translucent surfaces fell below the applicable ratio. Weak borders and markers made controls harder to distinguish. | 1.4.3, 1.4.11 | Darkened the existing brand gradient where white text is used and gave critical controls and photo labels stable surfaces and stronger indicators. Preserved the imagery and brand colours. |
| Long legal text or headings could extend past the content width with user spacing overrides. | 1.4.4, 1.4.10, 1.4.12 | Allowed long text and legal links to wrap, removed line clamping from carousel headings, and made mobile header controls adapt to available space. |
| FAQ controls were buttons without heading semantics. Contact validation relied on browser bubbles and submit feedback mounted after the event. | 1.3.1, 2.4.6, 3.3.1–3.3.3, 4.1.3 | Added FAQ headings, explicit form descriptions and messages tied to fields, and persistent status announcements. Invalid submissions focus the first field requiring correction. |
| Focus could be lost entering a shared-place result or retrying after a resolution error. The generic error document used an indistinct title. | 2.4.2, 2.4.3, 4.1.3 | Preserved the action across loading states and directed focus to the retry control or result heading. Gave the error and shared-place views descriptive titles. |

## 7. Before and after evidence

| Check | Baseline | Updated build |
|---|---:|---:|
| Axe-core confirmed A or AA violations in 97 scanned states | 0 | 0 |
| Lighthouse accessibility score across 16 runs | 100 in each run | 100 in each run |
| Contrast below threshold across 24 screenshot samples | 22 | 0 |
| Playwright regression checks | 3 passed, 20 failed, 1 skipped | 23 passed, 0 failed, 1 skipped |

The baseline already scored 100 in Lighthouse and did not produce confirmed axe violations in the selected rule set. Those results coexisted with reproducible keyboard, layout and contrast failures. Axe flagged 7,892 contrast targets for review on the baseline and 5,381 on the updated build, counting repeats across states and widths. The 45 baseline ARIA review targets did not recur. Review items are tool referrals for human assessment.

The same browser regression scenarios were run against both builds. The desktop run used a temporary Chromium profile with 200% browser zoom and asserted the effective zoom in the browser. The mobile project skips this desktop-specific test. The regression matrix includes 320 CSS px reflow and spacing overrides across all 25 localized routes. The existing suite also passed all 44 tests, and TypeScript and the production build passed. ESLint reported no errors and one existing Fast Refresh warning in the localization provider.

A separate measurement on the French landing verified actual pointer target boxes at both tested widths. Carousel position buttons and cookie checkboxes measured 24 × 24 CSS px, the rotation control 44 × 44 CSS px, and the previous and next controls at least 48 × 48 CSS px. Visible language selectors were at least 40 CSS px high, and the mobile menu control measured 41 × 41 CSS px.

| Example text contrast sample | Desktop before | Desktop after | Mobile before | Mobile after |
|---|---:|---:|---:|---:|
| Header action | 2.45 | 14.73 | 2.98 | 14.73 |
| Hero title | 2.07 | 9.76 | 2.85 | 11.02 |
| Hero copy | 1.64 | 8.67 | 2.93 | 11.03 |
| Hero label over imagery | 1.07 | 8.01 | 1.00 | 8.01 |
| Banner label | 3.91 | 13.93 | 2.97 | 13.93 |
| Premium price label | 2.93 | 11.51 | 2.81 | 12.96 |
| FAQ answer | 3.39 | 5.76 | 3.67 | 6.25 |
| Contact placeholder | 2.54 | 7.51 | 2.51 | 7.55 |

### Reproduction

Build the site using its documented production configuration, then run:

```text
npm ci
npx playwright install chromium
npm run build
npm test
npm run test:accessibility
npm run audit:axe
npm run audit:contrast
npm run audit:lighthouse
```

Set `AUDIT_CHROME_PATH` to an installed Chrome or Chromium executable for Lighthouse. It can also be used for the Playwright runs. Set `AUDIT_BUILD_DIR` to an archived build for baseline comparisons. The scan scripts accept `AUDIT_RESULTS` as an output file path for raw results. Set `AUDIT_BASELINE=1` when collecting axe results against a baseline with known violations.

## 8. Remaining evidence and limitations

- The remediation was evaluated in a desktop Chromium environment with mobile viewport and touch emulation. Verification on physical touch devices and other browser engines remains open.
- Screenshot sampling addresses selected high-risk text locations. Review the remaining axe contrast items and interactive states by hand, particularly faint borders, overlays, focus, mobile menu and real reCAPTCHA rendering.
- Contact and share integration tests use mock responses. Confirm announcements, failure recovery and keyboard interaction with production third-party services and assistive technologies.
- The external app stores, native app, and actions that complete there need separate review if included in a broader conformance scope.
- This record describes fixes and evidence for the audited build. A full WCAG 2.2 AA conformance claim requires completing the manual checklist and validating the deployed revision.

## 9. Manual verification checklist

- [ ] With keyboard only, start at each template, activate the skip link, use Tab and Shift+Tab through every action, and confirm focus order and visibility in both directions. Check the sticky header, floating settings and back-to-top controls.
- [ ] At the Before/After comparison, Tab to the range, verify the frame indicator, use arrows, Home and End, then operate the track and both endpoint buttons with click and tap. Verify the alternative text communicates the visual comparison.
- [ ] Open the mobile navigation and language list at narrow width and short landscape height. Use keyboard activation, Tab, Shift+Tab and Escape, then use touch. Confirm the selected and destination languages are announced and the focused item remains visible.
- [ ] Use the carousel with keyboard and touch. Confirm the active preview, next and previous controls, pause after leaving focus, and reduced-motion behaviour. Verify hidden previews are skipped.
- [ ] Toggle FAQ items with Enter and Space. With a screen reader, confirm each question is a heading and each button exposes the expanded state and answer.
- [ ] Open cookie preferences on first visit and from the badge. Confirm focus stays inside, both ends of the tab sequence wrap, Escape and choices close it, focus returns to the opener, and the Cookie Policy remains readable.
- [ ] Complete the contact flow with a screen reader. Test empty fields, invalid email, retry after a network error, success and actual reCAPTCHA. Confirm feedback is spoken at the right moment and typed data survives failure.
- [ ] Open a valid and expired shared place, then test request failure and retry. Confirm focus, status, titles and available actions with screen reading and with keyboard only.
- [ ] Repeat at 200% browser zoom, a width of 320 CSS px and 400% zoom on a 1280 CSS px desktop window. Apply the WCAG text-spacing overrides, enlarge platform text, and check portrait and landscape for clipping, overlap and horizontal scrolling.
- [ ] Measure text and essential control contrast on photographic and gradient surfaces across states. Repeat with forced colors and reduced motion.
- [ ] Cover NVDA with Chrome or Firefox, VoiceOver with Safari on macOS and iOS, and TalkBack with Chrome on Android. Record the browser and assistive technology versions, routes, steps, and observed outcomes.
