import { z } from "zod";

export const verbpatchConfigSchema = z.object({
  framework: z.enum(["react", "vue", "svelte", "angular", "qwik", "solid", "lit", "preact", "vanilla"]),
  style: z.enum(["tailwind", "bootstrap", "css-modules", "scss", "styled-components", "plain"]),
  componentsDir: z.string(),
  registryUrl: z.string().default("https://registry.verbpatch.com"),
});

export type VerbpatchConfig = z.infer<typeof verbpatchConfigSchema>;

export const registryPayloadSchema = z.object({
  name: z.string(),
  dependencies: z.array(z.string()).default([]),
  files: z.array(
    z.object({
      name: z.string(),
      content: z.string(),
    })
  ),
});

export type RegistryPayload = z.infer<typeof registryPayloadSchema>;
