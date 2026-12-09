# Characters for the What If style

- Source: Quaternius "Ultimate Animated Character Pack" (quaternius.com/packs/ultimatedanimatedcharacter.html), uploaded by
  the owner on 9 Dec 2026 (51 of 52 characters; only Ninja_Sand missing; duplicates skipped automatically). Licence: Quaternius Asset License: free for personal and commercial
  videos, no credit required, but the model files may not be redistributed. So the .gltf files live in
  `assets-private/quaternius/` (git-ignored). A fresh session needs them uploaded again (or re-downloaded from the page).
- Each file holds one rigged character with 16-17 animations: Idle, Walk, Run, Jump, Victory (cheer), SitDown, StandUp,
  PickUp, Walk_Carry, Run_Carry, Punch, RecieveHit, Death, Defeat, Roll, SwordSlash, Shoot_OneHanded.
- The "Skin" material is near-black in the files: set it per character in code (we use warm brown tones by default).
- Load with three.js GLTFLoader + AnimationMixer; measure size after posing (`Box3.setFromObject(m, true)`).
- Look chosen by the owner: option A, Studio Green (`mockups/option-A.jpg`).
