import { docsLoader } from "@astrojs/starlight/loaders";
import { docsSchema } from "@astrojs/starlight/schema";
import { defineCollection } from "astro:content";

// The loader reads `src/content/docs/` only: it is a link to the repository's `docs/`
export const collections = { docs: defineCollection({ loader: docsLoader(), schema: docsSchema() }) };
