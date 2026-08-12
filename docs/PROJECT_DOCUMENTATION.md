# Project documentation

## Overview

GitVerseVisualize is a full-stack visualization application with a `src/` codebase, static assets, Docker configuration, a Vite-oriented build, and feature notes such as `AI_FEATURES.md` and `NEW_FEATURES.md`.

## Development

Install Node.js dependencies with `npm install`, use the development script in `package.json`, and run the type-check/build commands before publishing. The Dockerfile and `docker-compose.yml` describe the containerized workflow.

## Configuration

Start from `.env.example`, keep tokens and external-service credentials out of source control, and document any GitHub API scopes required by visualization features. Apply API rate limits and cache read-only data where appropriate.
