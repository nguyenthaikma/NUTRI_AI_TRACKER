# Claude Code Skills

This directory contains the definitions for deterministic tools (skills) that Agents can use.

## 🛠 What are Skills?

Skills are executable functions or scripts that provide specific capabilities to an Agent.
Unlike Agents (which are personas), Skills are _tools_.

- **Examples**: `deep-research`, `calculator`, `git-commit`.

## 🚀 How to Create a New Skill

1. **Create a Directory**: Create a new folder for your skill (e.g., `skills/my-skill/`).
2. **Create SKILL.md**: This is the instruction file the Agent reads.
3. **Add Scripts (Optional)**: If your skill needs to run code, place scripts in a `scripts/` subfolder.

## 📝 Skill Template (`SKILL.md`)

Create `skills/my-skill/SKILL.md` with the following structure:

```markdown
---
name: my-skill
description: A brief description of what this skill does.
---

# skill-name

## 1. Overview

Describe what this skill does in detail.

## 2. Usage

Provide examples of how an Agent should use this skill.

## 3. Tools

List the specific tools or commands this skill uses.

- \`run_command\`: \`./scripts/do_something.sh\`
```

## 📂 Directory Structure

```text
skills/
├── README.md           ← (This file)
└── my-cool-skill/      ← Your Skill Folder
    ├── SKILL.md        ← The Brain
    └── scripts/        ← The Muscle (Optional)
        └── specific_logic.py
```
