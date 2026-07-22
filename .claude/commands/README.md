# Claude Code Commands

This directory contains the definitions for custom slash commands (e.g., `/mycommand`).

## 🚀 What are Commands?

Commands are shortcuts that trigger specific actions or workflows.

- They are defined in Markdown files.
- They are registered in `.claude-plugin/plugin.json`.

## 📝 Command Template

Create a Markdown file (e.g., `commands/my-command.md`):

```markdown
# My Command Name

This command does X, Y, and Z.

## Steps

1.  Step 1: Ask the user for input.
2.  Step 2: Run a tool.
3.  Step 3: Show the result.
```

## 🔗 How to Register a Command

To make your command available as `/mycommand`, edit `.claude-plugin/plugin.json`:

```json
{
  "commands": {
    "mycommand": "commands/my-command.md"
  }
}
```
