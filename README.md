# Christmas Again!
*A clerical error in five acts*

Lillevik must celebrate twice because Bent the reindeer stamped the calendar twice. Finish all five 20-second acts on a device to unlock the final notice under Choose an act.

## GitHub Pages

[Play Christmas Again!](https://jenschristianschroder.github.io/Christmas-Again/)

GitHub Actions deploys the contents of `site/` to GitHub Pages on pushes to main. You can also run the workflow manually. Keep Settings → Pages set to GitHub Actions.

For development run `python3 -m http.server 3000` from the site directory and visit http://localhost:3000/. Use HTTPS for testing on phones. Increment the version suffix in sw.js when changing cached files. The archive is self-contained and uses no CDN, analytics or player accounts.

## Install on a phone

In Safari use Share → Add to Home Screen. In Chrome on Android use Install app or Add to Home screen. Launch once online and allow the game to finish loading before going offline. Scores, completion and sound preferences use localStorage and can disappear if site data is cleared. Home screen installations may have separate storage.

## Acts

1. Uncomfortable Family Dinner. Hold while Liv looks away. Release as she starts to turn. Each hidden potato earns one point. Getting caught costs one.
2. The Last Clementine. Hold a direction to accelerate into green, countersteer to brake and earn two points per delivery. In solo tilt mode, start flat and tip left or right.
3. Competitive Caroling. Alternate singing and resting. Hold to sing or choose the solo microphone option to sing aloud. Only volume is measured locally. No recordings are stored or sent. Three successful cues send feathers to opponents, or back at you in solo.
4. Don’t Wake Uncle Lars. Drag across the control slowly or tilt in solo. Settle in each green zone for three points. Moving too fast wakes Lars and costs a point. For a cooperative variant play solo with tilt and gently hand the phone to the next cousin after every delivery.
5. Reindeer Union Negotiations. Match Bent’s demand to one of three offers. Correct answers earn two points. Mistakes cost one.

All acts work with touch. Optional motion and microphone input require browser support and permission. Multiplayer uses touch for independent, consistent controls.

## Two on one phone

Lay the phone flat in portrait. Sit at opposite ends and both tap Ready. The upper half faces the second player. Each person controls only their half.

## Wi-Fi party

Open the same game on each phone using a trusted Wi-Fi network. One person hosts. For each guest, tap Invite a guest. The guest selects Join a party and scans the invitation inside the game. The host then scans the reply. Repeat for more people. Alternatively exchange the pairing text privately. Each invitation is unique and contains temporary network credentials. Keep screens awake and the game in front.

The host starts an act. Each screen plays locally from a common seed. Start times may differ by network latency. Scores are self-reported and late responses may miss the cutoff. The host leaving ends the party. Connections use direct WebRTC data channels, with no external signaling, STUN or TURN server. Use modern browsers with CompressionStream support. Allow local network access where requested. Restricted browsers, VPNs and guest Wi-Fi isolation can prevent pairing. Switch to a trusted home network or use the shared phone option.

## Files

book.js handles menus, sound and sensor permissions. rounds.js handles controls, timing and scoring. party.js handles WebRTC and QR pairing. book.css defines the layout. The illustrated assets were generated for this game. Font and bundled QR library licenses are in licenses.txt.
