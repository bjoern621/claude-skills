# Interface text

Every string that a user reads on screen, wherever the code defines it: labels, buttons, help text, option descriptions, tooltips, dialogs, notifications, error and refusal messages, disabled-control explanations, empty states, CLI output and store listings.
The sentence rules in [SKILL.md](SKILL.md) apply to it as well.
On conflict, this page wins over the rest of SKILL.md for a string on screen.
A convention of the platform wins over both, as SKILL.md sets out.
A string that an agent reads (a tool description, a prompt) follows `writing-for-agents`.

## Voice

Copy reads like a competent colleague talking and passes unnoticed.
A sentence that the reader stops to admire or decode gets rewritten.
- Full short sentences in everyday words.
  A fragment fits on a surface made for one: a chip, a table cell, a list note, a labelled line of a disclosure.
- The person reading gets "you" where a string tells them what they own, owe or may do.
  Elsewhere they go unnamed.
  Leave out "the user", "the customer", "we", "I" and "this app".
- The part that acts gets named: "the sync service", "the installer".
  A text is true for every count that the system allows, of files, devices or people: "two pending files" reads as well as one.
  "The other phone" claims one phone, where the system allows any number.
  A device names the fixed part that it reached, such as the server.
  Leave out what other devices do next, since this one cannot see them.
  "The other phone gets the playlist once it connects." becomes "The playlist is in your cloud library."
  A thing that the product keeps the same on every device of the reader belongs to the reader, and a string about it names no device.
  With playlists in a cloud library, "This phone has no playlists." becomes "Your library has no playlists."
- Actions take the imperative: "Pick a different backup schedule."
- Facts and trades, with the decision left to the reader.
  A sentence contains no opinion, joke, aside or verdict on a choice.
  Keep the marker that the platform sets beside an option, as "Option description" below sets out.
  A store listing pitches the product, as its own section sets out.
- Positive contractions ("it's"), negatives spelled out ("cannot").

## Shape

- About 15 words per sentence, 25 at most, one idea each.
- The fact that the reader decides by comes first.
  Leave out a detail that sways no decision, however exact, where the screen shows it once the reader acts.
- A string about an action names what the action changes, on every surface: a dialog, a picker, a footer, a tooltip.
  Keep a line on a part that the action leaves alone only where the screen shows that part inside the thing that the action removes or ends.
  Under "Delete playlist?", keep "The songs stay in your library.", since the playlist showed the songs.
  A line on a part outside that thing goes, whether it says that the part stays or that it does not come along.
  The place where the action starts, the people that it leaves behind and a parent group fall outside.
  The line on what changes already names where the result goes.
  "Copies the board to Team. The original stays in your space." becomes "Copies the board to Team."
  A line on what the system records behind the screen (a log entry) or on the rule behind the effect (access inherited from a parent folder) goes as well.
- Periods, commas, parentheses around an identifier and a colon before a list or an example.
  No `;`, `!` or dashes, outside a store listing.
- Case and closing punctuation follow the platform's convention for the surface, read in its guidelines and in its own strings on that surface.
  One platform can set two cases: macOS writes a menu item in Title Case and the label of a checkbox in sentence case.
  Where the platform sets none, a string takes sentence case.
  A fragment standing alone (a label, a chip, a cell) ends without a period.
  A sentence or a fragment in running text ends with one.

## Per surface

- Label or heading (a row, a field, a tab, a group of rows): what the thing is to the reader at the step of the flow that shows it.
  Leave out the store, the table or the module that supplies the rows: the reader chose a step and never saw a table.
  A heading that repeats the step in which the reader stands goes, such as the name of the open filter over its own values.
  Sibling headings answer one question about the rows.
  A person, a file or a tag appears under one of them alone.
  Headings that would show one thing twice go, such as "Names" over "Numbers" for the same people.
  In a music app, under the filter "Artist is", "Library" over some artists and "Artist" over the others becomes "Following" and "Other artists", or no heading.
  A hint beside the list names its rows by the words of those labels: "Pick a library entry or a name" becomes "Pick an artist".
- Status (a pill, a badge, a banner, a notification, a status bar): what the state means for the reader.
  It names the state that is in effect afterwards.
  A verb for the step that led there, such as "sent", "received", "recorded" or "ended", gives way to that state.
  Steps that end in one state share one status.
  A text beside it, such as a notification's body, names the step.
  "Upload finished" beside "Download finished" becomes "Playlist up to date" on both.
  It says whether anything is left for the reader to do and by when.
  A step that waits for the reader leads the status, as an instruction: "Backup paused" becomes "Enter your password to go on with the backup".
  "Vote recorded" becomes "You're done until the next poll."
  A countdown names what the time is left for: "2 days left" becomes "2 days left to vote".
  It shows while that deadline applies to the reader.
  A degraded state names its cause, a likely one marked as likely: "Degraded" alone tells the reader nothing.
- Result of a check (a diagnostic, a lint warning, a validation hint): the one fact that the result tells the reader.
  Leave the conditions that the check tests to the code and its docs.
  "`retry_limit` appears in no handler, no default config and no schema." becomes "The app does not read `retry_limit`."
- Confirmation (a dialog asking before an action runs): what the action changes and for whom, then whether it comes back, one fact per item.
  "Removes the backups and stops the schedule." becomes "Removes the backups." beside "Stops the schedule."
  A line on what the action leaves alone follows "Shape": "Other subscribers keep getting it." under "Unsubscribe?" goes.
- Disclosure (the text at a control that hands the reader's data to someone else: a consent, a permission, a share, a usage report): what the reader gets, in one sentence, then each fact about the data as a label with its value, one per line.
  A label names what happens to the data and where: "Sent to Mapbox: your position and each address that you search for." above "Kept there: up to 7 days."
  The label names the company that the reader agrees to and leaves out the product, the model and the version that it runs.
  A sentence on how the feature computes its result from the data hides that the data leaves: "Plans your route from your position and your destination with the Mapbox Directions API." becomes those two lines under "Plans your route."
- Error or refusal: problem, cause, fix, with exact names and the reader's own values.
  The fix appears where one exists.
  It names the one step that the product offers in the reader's state, and the button beside it starts that step.
  A feature that takes over a step rewrites every string that sent the reader to the old step, in the change that ships the feature.
  Once a sign-in restores a backup, "Copy the backup file from your old phone." becomes "Sign in to restore your backup."
  "The converter is not installed, so the importer cannot read this format. Install it or export as CSV."
- A wait names no exact seconds: "Try again in a moment."
- Disabled control: why and what enables it.
  "Locked while a backup runs. Stop the backup to change it."
- Option description: the effect that sets the option apart from the others, its cost and when to pick it.
  "Copies what changed since the last run. Faster, but it needs the last run to still be there."
  How the result looks goes, since the result shows it: "Backs up every device, each under its own name. Takes longer." becomes "Backs up every device. Takes longer."
  A marker beside the label may flag an option.
  It takes the words, case and place of the platform's own markers on that surface: Windows Settings appends "(Recommended)" to a display resolution.
  It fits the option that most readers should take and one that works at a cost.
  The marker steers a reader who skims the list before reading any description.
  It appears on the options that it concerns alone, even where the other options fill the same spot with other facts.
  The option description names the cost behind it: a scan mode "Every file" with a marker against it reads "Reads every file on each run. Takes hours on a large disk."
  A sentence arguing the choice, such as "Most people should avoid this mode.", goes.
- Tooltip: what the control does, in words that read clearly without its label, then what the label leaves out, 25 words at most.
  A tooltip on Archive reads "Moves the thread out of the inbox. Search still finds it."
  "Search still finds it." alone leans on the label.
  Anything that the reader must act on goes in the interface proper.
- Empty state: what is so, then the next step.
  "No saved configurations. Name the configuration below to keep it."
- A screen's description names what it decides.

## Store listing

A store listing (an app directory entry, a marketplace description, a game's blurb) sells the product to a reader who has never seen it.
That reader decides in a few seconds whether to try it.
The rest of this page applies to it, except where this section says otherwise.
- It opens on what the reader does or wins, in the imperative or with "you": "Build a city with your friends, one street a day."
- It names the group that the reader plays or works with: "your server", "your team", "your friends".
- A mechanic reads as the reader's verbs: "Trade timber, raise towers and flood the rival harbor."
- A game or a product that the reader knows may anchor the genre: "a SimCity-style builder".
- Extras fit in one noun list, the choices that a setting offers included: "Seasons, markets and a map of every continent."
- Leave out rules, limits, who picks a setting and the way to start, since the product teaches its rules and the launcher shows the entry.
  "A street left unbuilt for a day gets claimed by a rival." and "Start a game with the Play button." go.
- An energetic verb, a word of scale and a `!` at the end of a sentence fit, a few per listing: "Flood the rival harbor!"
  Each is true of the product: "endless levels" needs levels that never run out, "storm their walls" needs an attack.
- `style-check.sh --as store` reads a listing with these exceptions.

## Words

- The project's language.
  English copy takes American spelling.
- Terms come from the platform that the product runs in, then from the project's design or style document, before a new one gets coined.
- Ordinary technical verbs: stores, targets, refuses, retries, serves.
- Problem words name what happened: "could not", "unable", "not supported".
  Leave out "error", "failed", "invalid", "illegal" and "fatal": they aim at the reader.
  "Invalid file name." becomes "The file name cannot contain slashes."
- "please" for a request to wait or redo work, "sorry" for serious loss.
- Identifiers ride in parentheses: "Compressed with the slower method (zstd-19)."
- What is so and what to do.

## Completion criteria

- Every string written or touched has been read against Voice, Shape, its surface and Words, a store listing against its own section as well.
- A second pass, one string at a time, named the fact that each word adds and cut the words that add none.
