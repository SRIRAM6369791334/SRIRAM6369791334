# Build and maintenance

Install Node 24 and run these commands from the repository root.

```sh
npm ci --ignore-scripts
npm run build
npm test
npm run validate
npm run preview
```

Open http://127.0.0.1:4173/ or open preview/index.html from the extracted directory. The dev command builds once before serving. Rebuild after edits. The optimize command regenerates compact XML and checks output. Run `npm run generate:analytics` to update the snapshot, README, preview and assets. Offline builds read config/public.json. Treat it as generated data. An unsuccessful network refresh exits before replacing files. Retry after GitHub's rate limit resets.

Edit config/profile.json for approved details. The baseline content comes from the brief and components/glass. The language panel counts primary repository languages. The training card lists internships and tools. The AI orchestration link identifies a public fork. Dates may be added to experience entries using the optional date field. Recheck spacing when editing copy or changing row counts. The generator owns README.md, including the text alternative and real links. Edit src/layout.mjs for navigation and section order.

## Design system and components

config/theme.json defines material stops, color, font stacks, spacing, radii and motion. src/svg.mjs handles XML, definitions, text and motion. src/glass.mjs creates the layered material, specular edges, avatar, ribbon and faceted crystal. src/components.mjs holds line icons, badges, skill chips, timeline nodes, metrics and bars. src/profile.mjs composes these into panels. src/analytics.mjs maps the calendar to a 24-week heatmap, square-root tower heights and a heatmap with a moving trail. src/layout.mjs passes each renderer a material and a box with x, y, w and h. It emits wide and compact files using a 700px picture breakpoint. Each asset embeds its own definitions. The animations loop continuously. Reduced motion disables the CSS animations.

## Release

Review the branch before merging into main. The workflow runs at minutes 07 and 37 of every UTC hour, when someone stars the profile repository, on eligible main changes and by manual dispatch on main. It uses the repository token for the contribution query and Git publishing. Public repository enumeration uses the same token in Actions and anonymous access locally by default. The local fallback reads GitHub calendar cells and tooltips. A change in GitHub HTML can break this fallback. Check Actions logs, rerun after recovery, then verify the profile on GitHub at desktop and phone widths. Inspect source selection, links, the text disclosure and the SVG animations. Revert the release commit through a reviewed Git change if needed.

For visual regression checks install Python Playwright and Microsoft Edge, then run `python tests/visual.py screenshots`. The script captures five viewport widths, checks text geometry and verifies motion preferences.

## Portrait and portfolio

Add a square, metadata-free JPEG under 180 KB at assets/avatar.jpg. The build embeds the photo in the profile ring and adds it to the portfolio header. Remove the file and rebuild to restore the visor illustration. Publish only an approved personal photograph. The separate pose reference is a fictional studio model.

Run npm run site after the profile build, then serve dist with python -m http.server 4174 --bind 127.0.0.1 --directory dist. The Pages deployment packages only dist. The portfolio attempts a public repository refresh on load and every ten minutes while visible. Scheduled snapshots provide fallback data. GitHub may delay scheduled jobs. The displayed timestamp records the last changed snapshot. Commit contributions and followers require the Actions GraphQL refresh. Streaks count calendar days with visible contributions, including today for the current streak. The prior comparison uses the preceding 365 days.
