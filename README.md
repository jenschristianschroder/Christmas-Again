# Ghost Shift
### Christmas Eve, 11:59 PM

Midnight broke. Every Christmas chore happens twice.

This is a two-pass party game. One run records a challenge. The second run plays it back as a different game. Both runs count toward the final score.

| Haunt | First shift | Ghost shift |
| --- | --- | --- |
| Dead Letter Office | Pick a parcel each wave. A star is worth double. | Catch the selected parcels, avoiding the coal in the unchosen lane. |
| Thin Ice | Collect stars across the lake. | Skirt the recorded wake as you chase fresh stars. |
| Sleigh Bell Riot | Choose one of four bells per beat. Compose freely or follow the bonus notes. | Play the resulting melody as the falling notes hit the stripe. |
| Biscuit Witness | Sweep the light around the table to catch a thief. | Hold biscuits outside the moving light. Each eaten biscuit needs time to return. |
| Merry Forgery | Trace a seasonal outline. | Copy the actual drawing as it disappears. Save the two sketches as a postcard after a solo game. |

Empty beats or parcels default to a starred choice. Sketches with too few samples default to the stencil. Drawing points measure how closely both paths cover each other.

## Modes

- **Solo.** Your own first shift returns as the second. Share your ghost after a run. Anyone who can access that same game URL can challenge the second score without signing in to the game. The URL fragment includes your recorded movements, seed and target score. Share recordings only with people you choose. Some messaging apps shorten long links. The most recent solo ghost, local best scores and sound preference are saved in this browser.
- **Two on one phone.** Place the phone flat in portrait, sit at opposite ends and both tap Ready. You play simultaneously and trade recordings at halftime.
- **Wi-Fi party.** All devices open the same game on a trusted network. One player hosts, each guest scans a fresh invitation inside the game and the host scans their reply. Pairing text works too. Keep pairing codes private because they can include local addresses and temporary credentials. The host chooses the game. Everyone readies up for each half. Ghosts pass around the group in joining order and the last guest haunts the host. Keep every screen awake. If a connection drops during play, form a new party.

Pairing uses WebRTC without signaling servers, STUN or TURN. Scores are self-reported. Guest network isolation, VPNs and browser privacy restrictions may block connections. Use recent browsers supporting WebRTC, CompressionStream and HTTPS. All fonts, sound synthesis, art and QR code libraries run locally. No account or game server is required.

## Installation and publishing

In Safari use Share → Add to Home Screen. In Android Chrome use Install app or Add to Home screen. Launch once online before playing offline. Storage is per browser and can be evicted.

The GitHub Actions workflow checks scripts and uploads site/ to GitHub Pages on pushes to main. Use Settings → Pages → GitHub Actions. Relative URLs work under a project subpath. For local testing run `python3 -m http.server 3000 --directory site` and open http://localhost:3000/. Bump the cache version in site/sw.js whenever updating cached files.

The cover and setting illustrations were generated for this game. Gameplay art is drawn in Canvas. Fonts and QR library licenses are in site/licenses.txt.
