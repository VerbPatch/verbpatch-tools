import * as p from "@clack/prompts";
import { setConfig, getConfig } from "../utils/config";
import { VerbpatchConfig } from "../utils/schema";

export async function initCommand() {
  p.intro("Initializing verbpatch-cli");

  try {
    const existingConfig = await getConfig();
    if (existingConfig) {
      const overwrite = await p.confirm({
        message: "A verbpatch.json already exists in this directory. Overwrite?",
        initialValue: false,
      });

      if (p.isCancel(overwrite)) {
        p.cancel("Operation cancelled");
        process.exit(0);
      }

      if (!overwrite) {
        p.outro("Initialization cancelled.");
        process.exit(0);
      }
    }

    const framework = await p.select({
      message: "Which framework are you using?",
      options: [
        { value: "react", label: "React" },
        { value: "vue", label: "Vue" },
        { value: "svelte", label: "Svelte" },
        { value: "angular", label: "Angular" },
        { value: "qwik", label: "Qwik" },
        { value: "solid", label: "Solid" },
        { value: "lit", label: "Lit" },
        { value: "preact", label: "Preact" },
        { value: "vanilla", label: "Vanilla JS" },
      ],
    });

    if (p.isCancel(framework)) {
      p.cancel("Operation cancelled.");
      process.exit(0);
    }

    const style = await p.select({
      message: "Which styling solution do you prefer?",
      options: [
        { value: "tailwind", label: "Tailwind CSS" },
        { value: "bootstrap", label: "Bootstrap" },
        { value: "css-modules", label: "CSS Modules" },
        { value: "scss", label: "SCSS / Sass" },
        { value: "styled-components", label: "Styled Components / Emotion" },
        { value: "plain", label: "Plain/Scoped CSS" },
      ],
    });

    if (p.isCancel(style)) {
      p.cancel("Operation cancelled.");
      process.exit(0);
    }

    const componentsDir = await p.text({
      message: "Where would you like to store the components?",
      initialValue: "./src/components/ui",
      validate: (value) => {
        if (value.trim().length === 0) return "Path is required";
      },
    });

    if (p.isCancel(componentsDir)) {
      p.cancel("Operation cancelled.");
      process.exit(0);
    }

    const registryUrl = await p.text({
      message: "What is the base registry URL?",
      initialValue: "https://registry.verbpatch.com",
      validate: (value) => {
        if (!value.startsWith("http")) return "Must be a valid URL starting with http/https";
      },
    });

    if (p.isCancel(registryUrl)) {
      p.cancel("Operation cancelled.");
      process.exit(0);
    }

    const configToSave: VerbpatchConfig = {
      framework: framework as any,
      style: style as any,
      componentsDir: componentsDir as string,
      registryUrl: registryUrl as string,
    };

    const s = p.spinner();
    s.start("Writing verbpatch.json");

    await setConfig(configToSave);

    s.stop("Saved verbpatch.json successfully!");

    p.outro("Verbpatch CLI is ready to use! Run `verbpatch-ui add` to add a component.");
  } catch (error) {
    p.log.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}
