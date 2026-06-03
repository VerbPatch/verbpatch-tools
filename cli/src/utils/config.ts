import fs from "fs-extra";
import path from "path";
import { VerbpatchConfig, verbpatchConfigSchema } from "./schema";

const CONFIG_FILE_NAME = "verbpatch.json";

export async function getConfig(cwd: string = process.cwd()): Promise<VerbpatchConfig | null> {
  const configPath = path.resolve(cwd, CONFIG_FILE_NAME);
  try {
    if (!(await fs.pathExists(configPath))) {
      return null;
    }
    const rawConfig = await fs.readJson(configPath);
    const parsedConfig = verbpatchConfigSchema.parse(rawConfig);
    return parsedConfig;
  } catch (error) {
    throw new Error(`Failed to read or parse ${CONFIG_FILE_NAME}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

export async function setConfig(config: VerbpatchConfig, cwd: string = process.cwd()): Promise<void> {
  const configPath = path.resolve(cwd, CONFIG_FILE_NAME);
  try {
    // Validate before saving
    verbpatchConfigSchema.parse(config);
    await fs.writeJson(configPath, config, { spaces: 2 });
  } catch (error) {
    throw new Error(`Failed to write ${CONFIG_FILE_NAME}: ${error instanceof Error ? error.message : String(error)}`);
  }
}
