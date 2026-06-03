import { RegistryPayload, registryPayloadSchema } from "./schema";

export async function fetchRegistryComponent(
  registryUrl: string,
  framework: string,
  style: string,
  component: string
): Promise<RegistryPayload> {
  const url = `${registryUrl.replace(/\/$/, "")}/${framework}/${style}/${component}.json`;
  
  const response = await fetch(url);
  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(`Component "${component}" not found in the registry for framework "${framework}" and style "${style}".`);
    }
    throw new Error(`Failed to fetch component "${component}": ${response.statusText}`);
  }

  const json = await response.json();
  const parsed = registryPayloadSchema.parse(json);
  
  return parsed;
}
