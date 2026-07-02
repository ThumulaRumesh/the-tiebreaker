# The Tiebreaker

A decision-support tool that takes a real dilemma (e.g. "should I take Job A or Job B") and generates a structured, comprehensive analysis to help you decide — pros/cons, a SWOT analysis, a weighted comparison table, and a confidence-scored final recommendation with concrete next steps.

## Screenshots

![SWOT Analysis](screenshot_swot.png)

![Recommended Path](screenshot_recommendation.png)

## How It Works

The app sends your dilemma, options, and stated priorities to Gemini (`gemini-3.5-flash`) using a **structured output schema** — a technique that forces the AI's response into an exact, predictable JSON shape (title, options, pros/cons with importance weights, SWOT, scored comparison table, and recommendation) rather than free-form text. This is what makes the AI's response reliably renderable in the UI every time, regardless of how the dilemma is phrased.

Decision history is saved locally in the browser (`localStorage`), so past analyses persist between sessions without needing a backend database.

## Tech Stack

React, TypeScript, Vite, Express, Tailwind CSS, Google Gemini API (`@google/genai`)

## Build Note

This project was built using **Google AI Studio** (Gemini-powered "vibe coding") as part of the [Google AI Essentials specialization on Coursera](https://www.coursera.org/account/accomplishments/specialization/OSI4NWJIFLU1). The application architecture, prompt design, and structured-output schema were directed and reviewed by me; the implementation code was AI-generated and iterated on through AI Studio.

## Live Demo

[the-tiebreaker-1094443948178.asia-southeast1.run.app](https://the-tiebreaker-1094443948178.asia-southeast1.run.app)

## How to Run

1. Install dependencies: `npm install`
2. Set `GEMINI_API_KEY` in a `.env.local` file (see `.env.example`)
3. Run: `npm run dev`