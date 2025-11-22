Responsive testing checklist

Follow these steps to manually test the portfolio across viewports and ensure accessibility.

1. Quick local server

```pwsh
cd "E:\Study\US ASEAN STIC\IPC\Microsoft Full-Stack Developer\Projects and Codes\IntroWEbDev"
python -m http.server 8000
# Open http://localhost:8000/ in a browser (Chrome, Edge, Firefox)
```

2. Viewport breakpoints to check

- 320px — Small mobile (narrow)
- 375px — Common mobile (iPhone SE / narrow phones)
- 412px — Mobile landscape
- 768px — Tablet portrait (media breakpoint in CSS)
- 1024px — Tablet landscape / small desktop
- 1280px+ — Desktop / large screens

3. Visual layout checks

- Projects:
  - Cards stack full-width on small screens.
  - Project image sits above description on all viewports.
  - Title, description, and repo/demo links appear under image and do not overlap images.
  - Cards have consistent minimum heights on large screens so content doesn't appear cramped.
- Navigation:
  - Mobile hamburger toggles navigation; links close nav when activated.
  - Focus ring is visible when tabbing.
- Contact form:
  - Labels associate with inputs.
  - Real-time validation shows inline errors on input/blur.
  - `#contactStatus` shows submission status.
- Lightbox:
  - Opens on image click.
  - Cloned project details appear at bottom of modal.
  - Focus is trapped inside modal (Tab/Shift+Tab) and restored to opener when closed.
  - Modal content scrolls if taller than viewport on small devices.

4. Keyboard & screen-reader checks

- Tab through interactive elements (nav, filter buttons, project images, links, form fields, modal close).
- Ensure aria-live updates are announced by a screen reader (or use a visible dev tool to read `#projectsStatus` updates).

5. Automated checks (recommended)

- Run Lighthouse (Chrome DevTools -> Lighthouse) and review Accessibility, Best Practices, and Performance scores.
- Install the axe DevTools extension for deeper accessibility scanning.

6. Known manual fixes to try if issues appear

- If descriptions overlap images: ensure `.project` uses `display:flex; flex-direction:column` and that `.project-body{margin-top:auto}` is present so content pushes to bottom.
- If focus escapes modal: ensure focusable elements inside the modal are present and the focus-trap logic runs (open modal and Tab through elements).

7. Reporting issues

- For each issue found, capture:
  - Browser & version, viewport size, and a short description.
  - Steps to reproduce and a screenshot if possible.

If you want, I can run automated Lighthouse/axe checks locally and produce a report, but that requires a headless Chrome or running Lighthouse in your environment. I can provide exact commands to run locally or CI configuration examples.
