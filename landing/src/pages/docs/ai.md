---
layout: ../../layouts/Docs.astro
title: Classifier and AI
description: The in-house classifier and optional AI providers.
---

# Classifier and AI

## In-house classifier

It always runs, on your machine. It combines keyword rules with a multilingual embedding model (multilingual-e5-small, about 120 MB, downloaded on first run).

It learns from you: correct a category and it remembers. After you have kept and dismissed five posts each, it also moves similar posts up or down a step.

## Optional providers

AI providers are off by default. Choose one in **AI Settings**.

| Provider | Needs | Post text leaves your machine |
| --- | --- | --- |
| Off | nothing | No |
| Ollama | a local model server | No, with the default local address |
| Claude subscription | Claude Code CLI, signed in | Yes |
| Anthropic API key | your key | Yes |
| Gemini API key | your key | Yes |
| OpenRouter | your key | Yes, to OpenRouter and the model's host |
| OpenAI-compatible | a base URL, model and key | Yes, unless the server is yours |

OpenRouter starts on `openrouter/auto`, which picks a model for you and bills at that model's price. Set a specific model to control cost.

API keys are stored in your operating system's keychain.

If the provider test reports an invalid model list, the server responded but
Oppwire could not read its list of models. Check that the base URL points to
the API. OpenAI-compatible servers should return a `data` array with an `id`
for each model at `/models`. Ollama should return a `models` array with a
`name` for each model at `/api/tags`. Oppwire skips the test batch in this case.

## Controlling use

Only posts at or above the **priority threshold** are sent. You can also set the batch size and a limit on requests per hour.
