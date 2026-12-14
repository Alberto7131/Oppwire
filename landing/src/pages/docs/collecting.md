---
layout: ../../layouts/Docs.astro
title: Collecting posts
description: How the browser extension collects posts.
---

# Collecting posts

## Supported sources

Instagram, LinkedIn, X and YouTube. Turn each one on or off under **Sites** in the extension popup.

The extension reads posts on pages you open. While you browse normally it never clicks or navigates.

## When the app is closed

Posts wait in a queue inside the browser and are sent when the app is back. The queue holds up to 10,000 posts, after which the oldest are dropped. **Flush now** sends it immediately.

## Auto-Scroll

Auto-Scroll is off until you enable it. It opens its own window and scrolls the feeds you pick, until it reaches the number of posts you set for each.

- Choose a speed: slow, normal or fast.
- Run it when the browser starts, or every few hours.
- It pauses when you use that window and stops at a login wall or captcha.

> Automated scrolling may break a platform's terms and could get your account restricted. Check the terms before you turn it on.
