---
layout: ../../layouts/Docs.astro
title: Ranking and rules
description: Categories, priority and boost rules.
---

# Ranking and rules

## Categories

Opportunity, event, concept, news and noise. Promotions, giveaways, blocked words and near-empty posts are noise.

## Priority

Every post gets a priority from 1 (low) to 5 (urgent). The built-in rules start from the category, then raise it for deadline language and for words that match your interests.

## Preferences

Keywords, topics, locations and role types guide classification of new posts. The first 20 combined are used. Blocked authors and keywords hide posts.

## Boost rules

Boost rules add or subtract up to 3 from a post's priority and apply right away.

| Condition | Matches |
| --- | --- |
| `rust` | posts containing the word or phrase |
| `author is jane doe` | that author |
| `category is event` | that category |
| `source is linkedin` | that source |
| `deadline < 7 days` | a deadline within the next 7 days |

Join conditions with `and`, for example `category is opportunity and remote`.
