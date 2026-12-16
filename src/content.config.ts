import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const localized = z.object({
  title: z.string(),
  summary: z.string(),
  body: z.array(z.string()).min(1),
  points: z.array(z.string()).optional(),
});

/**
 * One JSON file per project, both languages inside it.
 * Never set `repo` for a private repository. Link `live` only.
 * C'est déjà l'enfer is the case to copy for that: live URL, no repo.
 */
const projects = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "./src/content/projects" }),
  schema: z.object({
    kind: z.enum(["product", "opensource"]),
    order: z.number().int(),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
    license: z.string().optional(),
    repo: z.url().optional(),
    live: z.url().optional(),
    /** Label for the live button. Defaults to "Visit site". Use this for a demo. */
    liveLabel: z.object({ en: z.string(), fr: z.string() }).optional(),
    /** One short line for the catalogue card. The longer summary stays on the project page. */
    tagline: z.object({ en: z.string(), fr: z.string() }).optional(),
    /** Where it actually runs. Omit a platform you cannot confirm. */
    platforms: z.array(z.enum(["desktop", "phone", "watch", "pdf"])).optional(),
    socials: z
      .array(
        z.object({
          network: z.enum(["instagram", "facebook"]),
          href: z.url(),
        }),
      )
      .optional(),
    /**
     * Optional project mark. A path on this site, such as /projects/example.svg.
     * Never point this at the Shelsea's Lab flask. Leave it out and the card
     * uses a monogram of the project's initials.
     */
    image: z.string().optional(),
    imageAlt: z.object({ en: z.string(), fr: z.string() }).optional(),
    /** Open-source projects that share a theme.id are listed together. */
    theme: z
      .object({
        id: z.string(),
        order: z.number().int(),
        en: z.object({ title: z.string(), summary: z.string() }),
        fr: z.object({ title: z.string(), summary: z.string() }),
      })
      .optional(),
    tags: z.object({
      en: z.array(z.string()),
      fr: z.array(z.string()),
    }),
    /** Short feature lines, both languages. Omit rather than invent. */
    features: z
      .object({
        en: z.array(z.string()).min(1),
        fr: z.array(z.string()).min(1),
      })
      .optional(),
    /** When a project has distinct parts, features are grouped under titles. */
    featureGroups: z
      .array(
        z.object({
          title: z.object({ en: z.string(), fr: z.string() }),
          items: z.object({
            en: z.array(z.string()).min(1),
            fr: z.array(z.string()).min(1),
          }),
        }),
      )
      .optional(),
    /** Services you need before the project runs. Only published requirements. */
    requirements: z
      .object({
        en: z.array(z.string()).min(1),
        fr: z.array(z.string()).min(1),
      })
      .optional(),
    /** Named technologies, both languages. Omit when the project does not publish them. */
    stack: z
      .object({
        en: z.array(z.string()).min(1),
        fr: z.array(z.string()).min(1),
      })
      .optional(),
    /** Lead paragraph under the tagline. Omit to reuse the first body paragraph. */
    longDescription: z.object({ en: z.string(), fr: z.string() }).optional(),
    /**
     * Optional walkthrough video. Paths on this site, one per Lab language
     * (for example /projects/example-demo-en.mp4 and …-fr.mp4). Prefer this
     * over a long screenshots list when a recorded pass of the product exists.
     */
    demo: z
      .object({
        src: z.object({ en: z.string(), fr: z.string() }),
        poster: z.object({ en: z.string(), fr: z.string() }).optional(),
        alt: z.object({ en: z.string(), fr: z.string() }),
        caption: z.object({ en: z.string(), fr: z.string() }).optional(),
      })
      .optional(),
    screenshots: z
      .array(
        z.object({
          src: z.string(),
          /** Optional capture of the French interface, shown on the French page instead of `src`. */
          srcFr: z.string().optional(),
          alt: z.object({ en: z.string(), fr: z.string() }),
          caption: z.object({ en: z.string(), fr: z.string() }).optional(),
          /** Phone captures render in a smaller row. */
          frame: z.enum(["desktop", "phone"]).default("desktop"),
        }),
      )
      .optional(),
    metrics: z
      .array(
        z.object({
          value: z.object({ en: z.string(), fr: z.string() }),
          label: z.object({ en: z.string(), fr: z.string() }),
        }),
      )
      .min(1)
      .max(4),
    en: localized,
    fr: localized,
  }).superRefine((project, ctx) => {
    if (project.image && !project.imageAlt) {
      ctx.addIssue({
        code: "custom",
        path: ["imageAlt"],
        message: "imageAlt is required in both languages when image is set.",
      });
    }
    if (project.image?.includes("/assets/brand/")) {
      ctx.addIssue({
        code: "custom",
        path: ["image"],
        message: "Project images cannot use the Shelsea's Lab logo.",
      });
    }
    if (
      project.demo?.src.en.includes("/assets/brand/") ||
      project.demo?.src.fr.includes("/assets/brand/") ||
      project.demo?.poster?.en.includes("/assets/brand/") ||
      project.demo?.poster?.fr.includes("/assets/brand/")
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["demo"],
        message: "Project demos cannot use the Shelsea's Lab logo.",
      });
    }
    project.screenshots?.forEach((shot, index) => {
      if (shot.src.includes("/assets/brand/") || shot.srcFr?.includes("/assets/brand/")) {
        ctx.addIssue({
          code: "custom",
          path: ["screenshots", index, "src"],
          message: "Project screenshots cannot use the Shelsea's Lab logo.",
        });
      }
    });
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/blog" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    lang: z.enum(["en", "fr"]),
    translationKey: z.string(),
  }),
});

export const collections = { projects, blog };
