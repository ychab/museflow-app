import { unified } from "@astrojs/markdown-remark";
import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";
import mermaid from "astro-mermaid";
import relativeLinks from "astro-rehype-relative-markdown-links";
import linksValidator from "starlight-links-validator";

const repository = "https://github.com/ychab/museflow-app";
const base = "/museflow-app";

export default defineConfig({
  site: "https://ychab.github.io",
  base,
  // The pages link to each other's `.md` file, which GitHub follows: the site needs their URL instead. Astro's default
  // Markdown processor runs no rehype plugin, hence `unified`.
  markdown: { processor: unified({ rehypePlugins: [[relativeLinks, { base, collectionBase: false }]] }) },
  integrations: [
    mermaid(),
    starlight({
      title: "MuseFlow App",
      description:
        "The web client of MuseFlow, built from scratch by autonomous agents, explained to a backend developer.",
      social: [{ icon: "github", label: "GitHub", href: repository }],
      editLink: { baseUrl: `${repository}/edit/main/` },
      routeMiddleware: "./src/editUrl.ts",
      plugins: [linksValidator()],
      sidebar: [
        { label: "Home", slug: "index" },
        {
          label: "Product",
          items: [
            { label: "Overview", slug: "product" },
            { label: "Try the app", slug: "product/try-it" },
            { label: "Your data", slug: "product/your-data" },
            { label: "Import the history", slug: "product/import" },
            { label: "Build the profile", slug: "product/profile" },
            { label: "Ask for a playlist", slug: "product/playlist" },
          ],
        },
        {
          label: "Technical",
          items: [
            { label: "Overview", slug: "technical" },
            { label: "The canonical feature", slug: "technical/canonical-feature" },
            { label: "Quality and tests", slug: "technical/quality" },
            { label: "Decisions (ADR)", slug: "adr" },
          ],
        },
        {
          label: "Concepts",
          items: [
            { label: "Overview", slug: "concepts" },
            { label: "A single-page app", slug: "concepts/single-page-app" },
            { label: "A screen is a function", slug: "concepts/screens" },
            { label: "A session in the browser", slug: "concepts/browser-session" },
            { label: "Sending a file", slug: "concepts/sending-a-file" },
            { label: "Following a job", slug: "concepts/following-a-job" },
            { label: "Accessibility and screen readers", slug: "concepts/accessibility" },
            { label: "The box of the loop", slug: "concepts/loop-box" },
            { label: "The loop", slug: "concepts/loop" },
          ],
        },
        { label: "Method", items: [{ label: "Overview", slug: "method" }] },
      ],
    }),
  ],
});
