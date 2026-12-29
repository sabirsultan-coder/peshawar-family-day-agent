# Peshawar Family Day Agent
GDG Peshawar BuildSprint 2026 - Category 4: AI Agents for Local Experiences
Participant: Sabir Sultan

## Problem
Families visiting Peshawar struggle to plan a day that fits budget, children, grandparent mobility, opening hours, travel time and offers - and replanning when weather or closures change.

## Agent
The agent parses family constraints, queries Places Catalog and Offers Ledger as two data sources, validates hours/travel, records rejections with reasons, compares two complete timed plans, shows cost calculations, recommends one and asks human approval. Midday rain/closure triggers replanning preserving completed stops.

## Test scenario results
Family of 5, Rs 8,000, 2 children, grandparent low walking, start 10:00.
Plan A Saddar & Old City Heritage: Rs 4,425 final (Rs 5,250 raw - Rs 825 offers), Rs 3,575 left, 4 stops.
Plan B University Road Comfort: Rs 5,450 final, Rs 2,550 left.
Midday change 13:10 rain + early closure: outdoor Islamia College Viewpoint dropped, Chai Spot Saddar extended indoor 13:30-15:00, completed Museum and Namak Mandi preserved, revised cost Rs 4,425, budget remaining Rs 3,575. Passed.
Failure noted: first rain simulation click showed Failed to fetch, second click succeeded.

## Tech
Google AI Studio Build, Gemini, Google Cloud Run, Agent Platform (Vertex AI). Mock data only.

## Live deployment
https://peshawar-family-day-agent-476785084928.asia-south1.run.app

Google Cloud project: gdp-event-ipcxkq, Cloud Run region asia-south1, Gemini via Agent Platform server-side (no API key in frontend/repo).
