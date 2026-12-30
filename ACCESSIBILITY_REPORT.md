# PoiSave website accessibility audit

**Project** PoiSave web landing and linked web pages  
**Organisation** Yuga Web  
**Assessment dates** 29–30 December 2026

**Target standard** WCAG 2.2 Level AA, including all Level A criteria  
**Evidence status** Engineering audit, remediation and production verification. Assistive technology sign-off is pending.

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

## 8. Production verification and remaining evidence

On 30 December 2026, the production check loaded [poisave.com](https://poisave.com/) directly. GitHub Pages deployed revision `6a132aa`, and the public page served the audited `main-Dx-0t_ZF.js` and `styles-B-iqRYpu.css` assets. The production scripts blocked unrelated third-party requests. The contact success and failure tests used intercepted responses and sent no message. The share resolver states used synthetic responses, so the component behaviour was exercised on the published frontend while the production backend remains subject to a check with an authorized test pin. [Deployment run](https://github.com/KaiLega/landing-poisave/actions/runs/52584766656)

The public deep link served an HTTP 404 with the GitHub Pages fallback document. The application initialized the shared-place view from that document and Playwright and axe examined the rendered page. Lighthouse requires a successful HTTP status and could not score the deep link. The dedicated `/404.html` document is a separate entry point and can be scored.

The axe-core scan covered all 25 localized home and legal routes, plus expanded disclosures, the 404 and the shared-place states at 1440 and 320 CSS px. It returned zero confirmed violations across 97 states and reproduced the 5,381 contrast review occurrences. These occurrences are a queue for assessment under 1.4.3. The same selector can refer to different text in different templates, so selectors alone do not define paint equivalence.

Lighthouse returned 100/100 for all 20 scored production runs across the five home pages, four legal templates and dedicated 404 page in desktop and mobile modes. The two deep-link runs returned the HTTP status limitation above. All 20 scored runs had zero failed accessibility audits.

Production tests also verified keyboard navigation in both directions on the landing, the keyboard route sequence for all localized legal pages, and focus geometry against the fixed header and floating controls. Contact validation, the cookie dialog, language selection, the range control and carousel pause were exercised using scripted browser interactions.

| Production check | Result and coverage |
|---|---|
| Playwright regression scenarios | 28 distinct project checks passed across the complete run and targeted retry. Two checks, desktop and mobile forced-colors marker visibility, reproduced the same failure. The mobile project skips two desktop-only zoom checks. |
| Native browser zoom | 200% and 400% passed on the German privacy page with responsive navigation. The 400% retry reported about 320 CSS px of usable viewport width. One navigation timeout occurred at each zoom setting in separate runs. Each check passed in another run. |
| Reflow and text spacing | Passed at 320 and 640 CSS px across all 25 localized routes. Checks covered the landmarks, primary heading, legal text and main controls. |
| Orientation and target size | Landscape at 667 × 320 CSS px passed for the French header, nested locale options, and expanded cookie dialog. Measured visible buttons and other primary controls against the 24 CSS px minimum on both axes. |
| Reduced motion | The carousel started paused and stayed paused after focus moved away. Normal slideshow controls remained available. |
| Keyboard and focus geometry | Forward and reverse on the landing, plus forward order on all localized legal routes, 404 and the shared-link entry points at both test widths. Verified a visible indication and sampled unobscured points for focused controls. |
| Forced-colors remediation | After the local CSS change, marker distinction, comparison focus, keyboard actions and checkbox toggling passed on desktop and at 320 CSS px. Deployment confirmation is still pending. |

### Contrast review and confirmed production findings

The production run contained 5,381 raw occurrences and 402 distinct axe selector strings. The review grouped rendered text by component, WCAG threshold, foreground colour, opacity and background layers. It retained 81 text-paint groups and sampled 1,158 distinct representative text layouts instead of measuring duplicate occurrences. A selector may identify several text leaves, or refer to different content across templates. The group count and sample count therefore describe different things.

| Component families | Paint groups | Representative layouts |
|---|---:|---:|
| Hero, discovery, instructions, banner, comparison and collectors content, screenshots, and map showcase | 27 | 88 |
| Features, pricing, contact, and FAQ | 23 | 126 |
| Header and locale navigation, footer, and cookie dialog | 12 | 492 |
| Legal headings, body copy, lists and links | 8 | 400 |
| Shared-link and 404 views | 11 | 52 |
| **Total** | **81** | **1,158** |

The separate contact-placeholder group covers three input selectors that contribute 75 repeated axe referrals and have no DOM text node. They share the same placeholder foreground and form-control background treatment. Field-specific samples of the rendered `::placeholder` colour measured at least 7.50:1 across the two widths. Six text-paint groups were flagged by the full-page screenshot pass. Focused viewport sampling was then used to check low values that could be affected by font layout, compositing or overlays. The Terms of Use paragraph flagged by the full-page pass measured 9.36:1 on desktop and 8.68:1 on mobile. An early capture of the French hero included text paint. After waiting for the background-only frame it measured 8.67:1 on desktop and 11.03:1 on mobile.

| Criterion | Confirmed on production | Follow-up change in the local build |
|---|---|---|
| 1.4.3 | Map showcase text over the Rome photo. The sampled mobile label and description were 1.78:1 and 1.90:1, and the desktop large title group also fell below 3:1. | Strengthened the dark gradient where the text sits. The label, title and description measured 5.51:1, 8.65:1 and 8.48:1 on desktop and 6.05:1, 12.12:1 and 8.38:1 at 320 CSS px. |
| 1.4.3 | Header language dropdown option measured 3.93:1 over the translucent panel on desktop. | Gave the resting header dropdown an opaque lavender gradient. The retest measured 8.88:1. Colour switches immediately when the sticky header changes theme. |
| 1.4.3 | Shared-link privacy notice measured 4.41:1 at 320 CSS px. | Darkened the notice to the site's existing slate text colour. The retest measured 7.02:1 at 320 CSS px and 7.27:1 at 1440 CSS px. |
| 1.4.11 | Carousel position indicators had white fills and no contrasting outline in Chromium forced-colors mode. | Used a system-colour outline for inactive markers and filled the active marker. Retained a two-tone comparison divider and a double border on the pressed endpoint. |
| 1.4.11 | The author-defined focus outlines on the header language selector and pricing store links were approximately 1.57:1 and 1.62:1 against white. | Used the existing solid purple focus colour, which measures 7.85:1 against white, with a white inner separator. |

These follow-up fixes are local and require a new deployment for production confirmation. The follow-up build entry assets were `main-B4GU4TbS.js` and `styles-DdERPTat.css`. With the published version still affected by the findings above, the report makes no WCAG 2.2 AA conformance claim.

The local Playwright run had 31 passes, two expected skips for the desktop-only zoom tests, and one navigation timeout before the desktop Before/After check. The desktop check passed on retry, covering all 32 applicable scenarios across those runs. The final targeted runs also passed the six sticky-header, focus-outline and forced-colors checks across both viewports after retrying a desktop navigation timeout. The unit suite passed all 44 tests and the build completed. The final follow-up axe scan returned zero confirmed violations across 97 states.

To reproduce the public scans, set `AUDIT_ORIGIN=https://poisave.com` in the environment and run the commands in Section 7. Set `AUDIT_CONTRAST_REVIEW` to a JSON output path before running `npm run audit:axe` for the deduplicated paint inventory. For targeted screenshots, `AUDIT_CONTRAST_SCOPE` supports `language`, `share`, `french-hero`, `legal` and `map` in addition to the default home measurements.

### Remaining evidence and limitations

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

### Assistive technology test protocol

Use the deployed URL, start with a clean consent state, and record the deployment revision, device, operating system, browser, assistive technology version, locale, actual announcement, and pass or fail result. Repeat the common flows below on each platform. Exercise all five locales at least once across the runs, including changing language on a legal page.

| Environment | Navigation and input | Expected observations |
|---|---|---|
| NVDA with Chrome and Firefox on Windows | Run once in browse mode and once using keyboard and focus mode for interactive controls. Use the elements list to review headings, landmarks and links. Repeat with a Windows contrast theme. | Main and navigation landmarks are distinct, the skip link places focus in main, links have meaningful names, and slider changes are spoken without trapping the user. Check sticky and floating controls in both tab directions. |
| VoiceOver with Safari on macOS and iOS | Use the rotor for headings, links, landmarks and form controls. On iOS, swipe through the page, double tap buttons, and adjust the slider when focused. Repeat in portrait and landscape with larger text. | The controls remain in a logical reading order. Both comparison endpoints work, the current carousel selection is conveyed, and the cookie modal prevents reading background controls until dismissed. |
| TalkBack with Chrome on Android | Use linear swipe navigation and the heading and control reading options. Double tap to activate actions, then adjust the slider and toggle the checkbox with accessibility gestures. Repeat in landscape and with larger text. | Short labels remain distinguishable, selected and expanded states are announced, and activating the language selector or returning from the dialog places focus predictably. |

- [ ] Visit the home page and each legal template. Confirm headings, text alternatives, useful link names, language switching, and focus placement after route changes.
- [ ] Operate the comparison and carousel. Confirm the range name and value, Before/After button states, pause state, current slide, and that hidden slides are skipped.
- [ ] Open and close the cookie dialog, expand options, change preferences, and open the policy. Verify initial focus, background isolation, escape or dismissal, and focus restoration to the opener.
- [ ] Toggle FAQ items. Confirm the question is a heading, the trigger exposes its state, and the answer follows in reading order.
- [ ] Test the contact flow with an authorized production submission. Confirm missing and invalid field messages, pending status, failure recovery and success are perceived without relying on colour. Check the real anti-abuse integration and badge.
- [ ] Ask the site owner for a public test pin created for this purpose. Open it, retry under interrupted connectivity, and use an expired test pin. Verify feedback, result headings, controls, and the generic error page. Record each result independently of the mocked browser tests.

## 10. Standard and High Contrast presentations

The local style-switcher implementation restores the pre-audit colour treatment from revision `7ae36bc` as the standard presentation. The alternate presentation applies the contrast remediation through CSS custom properties. It uses the same documents, text, images, links, forms, routing and controls. Switching styles updates an attribute on the document root without reloading the application or discarding in-progress input. Earlier keyboard, semantic, consent and motion improvements apply in both modes.

The implementation follows two W3C techniques. G174 calls for a readily accessible switch that itself meets the target contrast requirement, equivalent information and functionality, and an alternate presentation that meets every applicable success criterion at the level being claimed. C29 applies the alternate presentation with CSS and scripting on the same content. These techniques contribute evidence for contrast and do not make a conformance claim on their own. [W3C G174](https://www.w3.org/WAI/WCAG22/Techniques/general/G174), [W3C C29](https://www.w3.org/WAI/WCAG22/Techniques/css/C29).

A native toggle button has a stable name in English, French, Italian, German and Spanish. It exposes the current state via `aria-pressed`, a distinct visual treatment, and a visible focus ring. The desktop control is adjacent to the language selector. The mobile header keeps the compact contrast control visible with the menu closed. The modal cookie prompt offers the same switch inside its focus boundary, reachable by Tab from the initial heading, and the Italian shared-link and 404 headers also provide it.

The first visit follows `prefers-contrast: more` and active forced colours. A chosen mode is stored under `poisave_contrast` in local storage and takes precedence over subsequent media preference changes. The browser continues to apply the system forced-colours palette. The switch works for the current page if browser settings prevent storage.

The switch uses opaque white and `#241438` with a **17.04:1** foreground-to-background ratio in each author-defined state. Browser regressions check the rendered colours, a minimum 44 × 44 CSS px target, keyboard focus retention, keyboard activation, and equivalence of the main text, link destinations and draft form value after switching.

Run the local audit commands from Section 7 with the default environment for the standard presentation. Set `AUDIT_THEME=high` for the alternate presentation in axe-core, Lighthouse, Playwright and the contrast sampling script. The production observations in Sections 7 and 8 concern the earlier builds.

| Follow-up check on the local build | Standard | High Contrast |
|---|---:|---:|
| Axe-core confirmed A or AA violations across 97 states per presentation | 0 | 0 |
| Axe-core contrast referrals including repeated occurrences | 5,591 | 5,381 |
| Screenshot text contrast samples meeting the applicable threshold across 1440 and 320 CSS px | 9 of 34 | 34 of 34 |
| Playwright applicable checks passed across the complete and targeted runs | 40 of 40 | 40 of 40 |

The scan states cover all 25 home and legal routes in five languages, cookie and navigation disclosures, 404, and shared-link views with simulated resolver outcomes. The sampled High Contrast ratios were at least 5.51:1. The restored standard styling includes reproducible shortfalls on the hero, promotional gradients and map showcase even though axe-core reported zero confirmed violations. The measurements cover representative text and the switch. Human review of remaining axe referrals, interactions on assistive technologies, and the published revision is still required.

Playwright checked keyboard and focus sequence, the slider and carousel, localized navigation, form feedback, cookie preferences, reflow, text spacing, landscape, forced colours and native browser zoom at 200% and 400%. Two desktop-only cases are skipped in the mobile project. Cases affected by browser navigation timeouts or a delayed media event passed in targeted reruns. The switch suite isolates third-party requests. The existing 44 unit tests and TypeScript checks passed, and the production-mode build completed.

Lighthouse reported 100/100 in all 22 runs per presentation, covering five home pages, four legal templates, the dedicated 404 and the shared-link entry on desktop and mobile in local preview. The standard-mode contrast samples still show the shortfalls recorded above.

### Cookie dialog header layout

The shared contrast switch sits at the upper right, in the same row as the dialog title, from 640 CSS px. The Cookie Policy link starts below the title. On narrower screens the heading, switch and link stack in keyboard order. Initial focus lands on the heading, followed by the switch and policy link. Both copies of the switch use the same persistent preference.

The local Playwright retest covered 16 applicable scenarios per presentation, including a targeted rerun of the geometry check. It verified all five translations at 1440 and 320 CSS px with text-spacing overrides, plus landscape, focus visibility and containment, keyboard activation, policy navigation and state synchronization in both directions. The geometric assertions use a single layout snapshot after fonts are ready. Axe-core scanned 97 states per presentation and reported zero confirmed violations. The production-mode build, TypeScript check and all 44 unit tests passed.

### Remaining manual evidence for G174 and C29

- [ ] With each assistive technology in Section 9, locate the control before navigating the page or accepting cookies. Confirm its label, pressed state and focus visibility in both presentations.
- [ ] Verify keyboard, touch and visible identification of the switch on mobile, including a 320 CSS px layout and a short landscape viewport. Check both system contrast themes and forced colours on physical platforms.
- [ ] Verify identical content, reading order, interactions, and error recovery in both presentations across every tested template and the live contact and shared-link flows.
- [ ] Repeat applicable WCAG 2.2 A and AA checks after deployment. The restored standard palette has known contrast shortfalls. A conformance claim based on the alternate presentation depends on completing the remaining checks.
