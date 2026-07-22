# Figma Access

- File key: `titLA0dGqQJXNen2xJ8bDY`
- API: `GET /v1/files/{file_key}/nodes?ids={node_id}&depth=N` with `X-Figma-Token`
- Node IDs: URL uses `-` separator, API uses `:` separator
- Env: `.env` with `file_content:read` scope
