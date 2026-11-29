---
name: python-fastapi-service
description: Use when writing Python services at ShopFlow (FastAPI, pydantic v2, uv, pytest).
---

# Python FastAPI services

- Project managed with `uv`; dependencies in `pyproject.toml`, lockfile committed.
- `app/main.py` creates the FastAPI app; routers per resource in `app/routers/`.
- Pydantic v2 models generated from the OpenAPI contract, never hand-written duplicates.
- Settings via `pydantic-settings`; other services through `<NAME>_API_URL`.
- Tests with `pytest` + `httpx.AsyncClient`; contract tests against `openapi.yaml`.
