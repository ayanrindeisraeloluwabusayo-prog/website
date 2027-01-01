# Gym equipment catalog

## Platform
web (phone first; installs to the home screen)

## Users
- Sales representative at a gym equipment store: shows goods and prices to customers, often with poor internet.
- Customer: receives a link and sees the same pictures, prices and specifications on their own phone.
- Store owner's child: sets it up; new to web design, so files and words must be plain.

## Purpose
Find any of 100 to 200 goods in seconds, show normal and discounted price, show full specifications, send chosen goods on WhatsApp.

## Constraints
- Must open and work with no internet after the first visit.
- Free hosting (Cloudflare Pages), no build step, launched by uploading the `site` folder.
- Store name, WhatsApp number, logo, real goods and final discount rule are not supplied yet; current goods are samples.
- Not connected to Sage Fitness Store or its hosting account.

## Design decision
List, search and filters before a tap (design F); one machine filling the screen after a tap (design A).

## Stack
Plain HTML, CSS and JavaScript (delegated to Claude).
