# Move-Out Jam v2

## 1. Product Vision

`Move-Out Jam` is a mobile-friendly `2D HTML5 puzzle game` built around quick, satisfying gridlock-solving sessions.

The fantasy is simple:
- the board is jammed
- every van only moves in one direction
- the player must find the correct move order
- each solved board creates a clean, satisfying release moment

The game should feel:
- easy to understand in 3 seconds
- playable in 15 to 60 second sessions
- visually clean and bright
- smart without feeling punishing
- suitable for `IAA-first` monetization

## 2. Core Design Goal

The core goal is to build a puzzle loop that is:
- readable
- scalable to many levels
- easy to advertise
- cheap to content-produce
- expandable with light meta and rewarded ad hooks

This project should first prove:
1. players understand the mechanic quickly
2. levels feel fair and satisfying
3. enough content can be produced efficiently
4. rewarded ad placements solve real player pain points

## 3. Core Rules

### 3.1 Board Structure

- Standard board starts at `7x7`
- Some later boards may use `8x8` or shaped layouts
- Obstacles and exits are placed on board edges or tiles

### 3.2 Van Rules

Each van has:
- a color
- a direction
- a start position

Each van:
- moves only in its assigned direction
- slides until blocked by another van, a rock, or the board edge
- exits only through a matching-color exit aligned with its path

### 3.3 Win Condition

- All required vans must exit successfully

### 3.4 Failure / Friction

- The player can create unwinnable states through move order
- The player must retry, undo, or use a hint

Important rule:
- `Do not` add mechanics that contradict “all required vans must exit” unless the game clearly labels some units as expendable special pieces

## 4. Core Loop

1. Player sees a jammed board
2. Player taps a van
3. Van slides in its fixed direction
4. Board state changes and new lanes open or close
5. Player solves the sequence and clears the board
6. Player receives progress reward
7. Next level begins

The emotional target:
- quick comprehension
- tension while choosing order
- release when multiple lanes open
- satisfaction when the board fully clears

## 5. Viable Feature Scope

## 5.1 Must-Have for First Real Version

- core directional movement
- fixed rocks
- color-matched exits
- clear onboarding levels
- retry
- undo
- hint
- level-complete popup
- level progression map or simple stage flow
- 20 to 50 handcrafted solvable levels

## 5.2 Nice-To-Have After Core Validation

- move counter
- star rating
- streak feedback
- path preview
- blocked feedback
- simple chapter map
- daily challenge shell

## 5.3 Delay Until Later

- deep idle systems
- full city builder meta
- long upgrade trees
- complex economy balance
- heavy narrative wrapper

## 6. Recommended Mechanics Roadmap

The game should not add too many mechanics too early. Each new mechanic must:
- be readable at a glance
- produce interesting puzzle states
- not explode level-authoring complexity

### Tier 1: Launch Mechanics

These are recommended for the first meaningful content build:

1. `Rocks`
   - Immovable blockers
   - Very readable
   - Essential for shaping lanes

2. `Traffic Lights`
   - Gates that open or close on a move count cycle
   - Adds planning depth without changing core movement
   - Introduce only after base levels are stable

3. `Color-Shift Tunnels`
   - A van changes color after passing through a tunnel
   - Strong puzzle twist if introduced carefully
   - Requires very clear visual communication

### Tier 2: Consider After Retention Check

4. `Heavy Vans`
   - Require two taps before moving, or one “charge” action before movement
   - Should remain simple and clearly telegraphed

5. `Ice / Oil Tiles`
   - Extend slide distance or alter stop behavior
   - Useful only if the board remains readable

### Not Recommended for v1

6. `Sacrifice Barriers`
   - Avoid in current version
   - They conflict with the clean win condition unless redesigned as optional helper pieces

## 7. Level Structure

### 7.1 Early Game: Levels 1-20

Goal:
- teach the game fast
- deliver quick wins
- build confidence

Contents:
- basic directional vans
- obvious exits
- rocks
- very limited board clutter

### 7.2 Mid Game: Levels 21-50

Goal:
- deepen strategy
- increase move-order planning

Contents:
- denser blocker placement
- longer solve chains
- first special mechanics like traffic lights

### 7.3 Late Game: Levels 51+

Goal:
- retain skilled players
- support monetization hooks without unfairness

Contents:
- multi-step sequencing
- advanced mechanic mixing
- challenge boards
- optional limited-event content

## 8. Monetization Strategy

The game should use `IAA-first` monetization with rewarded placements solving real pain points.

### 8.1 Rewarded Ads

Best candidates:

1. `Undo`
   - Undo last 3 moves
   - Strong fit because it directly repairs player mistakes

2. `Hint`
   - Highlights the best next move
   - Very natural for puzzle frustration

3. `Level Skip`
   - Use sparingly
   - Good fallback for hard blockers

4. `Retry Booster`
   - Start with one van already cleared or one lane opened
   - Can work later if level friction is high

### 8.2 Interstitials

Only if pacing feels fair:
- after every 2 to 4 completed levels
- not after failure spam
- not during tutorial onboarding

### 8.3 Monetization Principle

Ads must feel like:
- relief
- speed-up
- convenience

Not:
- punishment
- confusion
- interruption during learning

## 9. Meta Layer Recommendation

Use a `light meta layer`, not a full builder sim, for the first scalable version.

Recommended meta:
- chapter progression
- stars from level clears
- simple renovation map or postcard-style district unlocks
- cosmetic city restoration scenes between chapters

Why:
- gives players a sense of progress
- is much cheaper to produce than a full idle economy
- supports long-term motivation without burying the puzzle core

### Meta To Avoid Initially

- hourly resource timers
- idle income balancing
- economy inflation problems
- multi-currency systems

## 10. UX Requirements

The game must be understandable without long text.

Required UX improvements:
- clear arrow direction on each van
- strong color coding for exits
- visible immovable rock language
- good tap feedback
- obvious level completion
- clear blocked feedback
- hint-ready UI space

Recommended:
- path preview on tap-hold or first tap
- move counter
- first-time tutorials using visual callouts instead of paragraphs

## 11. Content Production Requirements

To be viable as a puzzle game, the team needs a reliable way to make content.

Minimum needs:
- level definition format
- level review checklist
- solvability testing workflow
- difficulty labeling
- reusable visual pieces

Recommended workflow:
1. design level
2. verify solvability manually
3. classify difficulty
4. test for confusion points
5. tag monetization friction points

## 12. Art Direction

## 12.1 Visual Style

The game should feel:
- bright
- clean
- cheerful
- toy-like
- readable on mobile

Recommended art direction:
- flat 2D or slightly layered 2.5D
- high color contrast
- soft rounded corners
- bold silhouette separation
- low clutter backgrounds

Avoid:
- realistic traffic simulation look
- dark UI
- busy city backgrounds behind the board
- overly detailed pieces that reduce readability

## 12.2 Theme Recommendation

Strong fit:
- colorful city courier / delivery vibe

This supports:
- vans as main pieces
- exits as loading bays / district gates
- chapter map as city restoration

## 13. Artist Requirements

If an artist is involved, these are the practical asset needs.

### 13.1 Core Gameplay Assets

- `4-6 van color variants`
  - same silhouette
  - color-coded clearly
  - directional arrow area built into design

- `rock / blocker set`
  - 1 to 3 variants
  - must read instantly as immovable

- `exit gate variants`
  - color-matched
  - edge-friendly designs
  - readable at small size

- `board tile set`
  - normal tile
  - highlighted tile
  - special mechanic tile variants later

### 13.2 UI Assets

- buttons
- popup panel art
- chapter map nodes
- stars / coins / reward icons
- hint icon
- undo icon
- retry icon

### 13.3 Feedback Assets

- selection glow
- blocked effect
- success burst
- exit streak effect

### 13.4 Meta Assets

If chapter progression is added:
- simple map background per chapter
- 3 to 5 restoration states per district
- unlock badge / chapter complete art

### 13.5 Art Constraints

The artist should prioritize:
- mobile readability first
- modular reusable assets
- consistent scale
- export-ready sprite sheets or PNGs with transparent backgrounds

Preferred deliverables:
- layered source files
- exported PNG assets
- simple naming convention
- small file sizes for H5 delivery

## 14. Technical Requirements For Art Integration

The implementation side benefits from:
- consistent canvas-safe dimensions
- color palette documentation
- anchor points defined for vans and effects
- predictable naming like `van_red`, `exit_blue`, `rock_01`

If animation is added later:
- short, looping, low-frame-count animations are enough
- prioritize juice over complexity

## 15. Success Metrics

At prototype stage, the project should measure:
- first-session comprehension
- level completion rate
- retry rate
- hint demand
- average levels completed per session

Before deeper monetization or meta expansion, confirm:
- players understand the rules fast
- levels feel solvable and fair
- the board clear moment is satisfying enough to repeat

## 16. Production Recommendation

Best production order:

1. Lock the base rule set
2. Improve UX clarity
3. Create 20+ solvable levels
4. Add hint / undo / retry loop
5. Add 1 new mechanic only
6. Add light chapter progression
7. Add monetization hooks
8. Expand content after retention signals are positive

## 17. Final Recommendation

`Move-Out Jam` is viable as a casual puzzle game if it stays focused.

The best v2 strategy is:
- strong core puzzle readability
- low production complexity
- light progression
- rewarded ads that reduce frustration
- a restrained feature roadmap

Do not build the empire sim first.
Build the puzzle game that deserves expansion first.
