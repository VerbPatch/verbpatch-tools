import * as p from "@clack/prompts";
import { getConfig } from "../utils/config";
import { fetchRegistryComponent } from "../utils/registry";
import fs from "fs-extra";
import path from "path";
import { execSync } from "child_process";

export async function addCommand(componentArg?: string) {
  p.intro("Adding component");

  try {
    const config = await getConfig();
    if (!config) {
      p.log.error("No verbpatch.json found. Please run `verbpatch-ui init` first.");
      process.exit(1);
    }

    let component = componentArg;

    if (!component) {
      const selected = await p.text({
        message: "Which component would you like to add?",
        placeholder: "e.g., table, calendar, uploader",
        validate: (value) => {
          if (value.trim().length === 0) return "Component name is required";
        },
      });

      if (p.isCancel(selected)) {
        p.cancel("Operation cancelled.");
        process.exit(0);
      }

      component = selected as string;
    }

    const s = p.spinner();
    s.start(`Fetching ${component} from registry...`);

    const payload = await fetchRegistryComponent(
      config.registryUrl,
      config.framework,
      config.style,
      component
    );

    s.message(`Writing files for ${component}...`);

    const targetDir = path.resolve(process.cwd(), config.componentsDir, component);
    await fs.ensureDir(targetDir);

    for (const file of payload.files) {
      const filePath = path.join(targetDir, file.name);
      await fs.writeFile(filePath, file.content, "utf-8");
    }

    if (payload.dependencies && payload.dependencies.length > 0) {
      s.message(`Installing headless dependencies for ${component}...`);
      const deps = payload.dependencies.join(" ");
      try {
        // Using pnpm as requested
        execSync(`pnpm install ${deps}`, { stdio: "ignore" });
      } catch (err) {
        s.stop(`Failed to install dependencies: ${deps}`);
        p.log.error(err instanceof Error ? err.message : String(err));
        process.exit(1);
      }
    }

    s.stop(`Component ${component} installed successfully!`);
    p.outro(`Check out the files in ${path.join(config.componentsDir, component)}`);
  } catch (error) {
    p.log.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}
