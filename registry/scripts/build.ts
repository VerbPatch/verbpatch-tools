import fs from 'fs-extra';
import path from 'path';
import { glob } from 'glob';

const WORKSPACE_ROOT = path.resolve(process.cwd(), '../..');
const PUBLIC_DIR = path.resolve(process.cwd(), 'public');

// Map example folder names to canonical framework names automatically

async function buildRegistry() {
  await fs.ensureDir(PUBLIC_DIR);

  // Find all headless-* directories
  const headlessDirs = await glob('headless-*', { cwd: WORKSPACE_ROOT });

  for (const dir of headlessDirs) {
    const componentName = dir.replace('headless-', '');
    const examplesDir = path.join(WORKSPACE_ROOT, dir, 'examples');

    if (!(await fs.pathExists(examplesDir))) continue;

    const exampleFolders = await fs.readdir(examplesDir);

    for (const folder of exampleFolders) {
      const folderPath = path.join(examplesDir, folder);
      const stat = await fs.stat(folderPath);
      
      if (!stat.isDirectory()) continue;

      const canonicalFramework = folder.toLowerCase().replace('-simple', '').replace('-all', '').replace('js', '');
      let srcDir = folderPath;
      let actualSrcDir = path.join(srcDir, 'src');
      if (!(await fs.pathExists(actualSrcDir))) {
        // Try to find any subfolder that contains a 'src' directory
        const subDirs = await fs.readdir(srcDir);
        let found = false;
        for (const subDir of subDirs) {
          const subPath = path.join(srcDir, subDir);
          const stat = await fs.stat(subPath);
          if (stat.isDirectory()) {
             const possibleSrc = path.join(subPath, 'src');
             if (await fs.pathExists(possibleSrc)) {
                actualSrcDir = possibleSrc;
                found = true;
                break;
             }
          }
        }
        if (!found) continue;
      }

      // Find component files. We exclude main, App, index, etc.
      const allFiles = await glob('**/*.{ts,tsx,vue,js,jsx,css}', { cwd: actualSrcDir });
      
      const componentFiles = allFiles.filter(f => {
        const lower = f.toLowerCase();
        return !lower.includes('main.') && !lower.includes('index.');
      });

      if (componentFiles.length === 0) continue;

      const files = await Promise.all(componentFiles.map(async (f) => {
        const filePath = path.join(actualSrcDir, f);
        const content = await fs.readFile(filePath, 'utf-8');
        return {
          name: f,
          content
        };
      }));

      const payload = {
        name: componentName,
        dependencies: [`@verbpatch/${canonicalFramework}-${componentName}`],
        files
      };

      // Ensure style is tailwind for now as default
      const style = 'tailwind';
      const targetDir = path.join(PUBLIC_DIR, canonicalFramework, style);
      await fs.ensureDir(targetDir);

      const targetFile = path.join(targetDir, `${componentName}.json`);
      await fs.writeJSON(targetFile, payload, { spaces: 2 });
      console.log(`Built ${canonicalFramework}/${style}/${componentName}.json`);
    }
  }
}

buildRegistry().catch(console.error);
