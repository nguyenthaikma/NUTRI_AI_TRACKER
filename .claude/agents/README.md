# Claude Code Agents

This directory contains the definitions for autonomous agents in this workspace.

## 🤖 What are Agents?

Agents are specialized personas that you can "summon" to perform complex, multi-step tasks.

- They have a specific role (e.g., "Senior QA Engineer").
- They have access to specific tools (Skills).
- They follow specific workflows.

## 🚀 How to Create a New Agent

The recommended way to create a new agent is using the native Claude Code CLI:

```bash
claude agent create
```

Follow the interactive prompts to define your agent's name, description, and instructions.

## 📝 Agent Template

If you prefer to create an agent manually or want to follow the AntiGravity standard, create a Markdown file (e.g., `my-agent.md`) with the following structure:

```markdown
---
name: my-agent
description: A brief description of what this agent does.
model: claude-3-7-sonnet-20250219 # Optional: Lock to a specific model
tools:
  - skills/some-skill/SKILL.md # Optional: Bind specific skills
---

# Identity

You are **[Agent Name]**, a [Role Description].
Your goal is to [Primary Goal].

# Style & Tone

- precise
- professional
- exhaustive

# Capabilities

You utilize the following specialized skills:

1.  **[Skill Name]**: [Description of how to use it]

# Workflow

1.  **Analyze**: [Step 1 description]
2.  **Execute**: [Step 2 description]
3.  **Verify**: [Step 3 description]
```

## 📂 Directory Structure

- **Simple Agents**: Just place the `.md` file directly in this folder (e.g., `agents/researcher.md`).
- **Complex Agents**: If an agent needs side-car resources (custom rules, templates, scripts), create a sub-folder (e.g., `agents/advanced-engineer/AGENT.md`).
