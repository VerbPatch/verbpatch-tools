#!/usr/bin/env node

import { Command } from "commander";
import { initCommand } from "./commands/init";
import { addCommand } from "./commands/add";

const program = new Command();

program
  .name("verbpatch-cli")
  .description("CLI to add Verbpatch components to your project")
  .version("1.0.0");

program
  .command("init")
  .description("Initialize verbpatch config and choose your preferences")
  .action(initCommand);

program
  .command("add")
  .description("Add a component to your project")
  .argument("[component]", "The component to add")
  .action(addCommand);

program.parse();
