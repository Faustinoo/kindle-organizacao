# Kindle Library Organization

## Set the route before promising automation

- Check for a connector or an export route first with `muse.connector_search`, and reuse any inventory or classification the user already has instead of rebuilding it.

- State the access limit up front when the work depends on the user's account on a site that may refuse agents. Do not announce that you are already inside the library before access is verified.

- Stop at an explicit refusal of AI agents and do not work around it with another route, another storefront or a disguised session. Offer the split that keeps the work moving, where you prepare the classification and the script and the user runs it in their own browser and confirms each change.

- Keep the user's stated limits in every script and instruction, such as never deleting or removing books and never touching purchases, subscriptions or account settings.

- Run a small test batch first, around 20 books, and get the user's approval of the classification before any bulk work. Get a separate approval for the full classification before scanning category by category.

## Inventory and classify the whole library

- Inventory the entire paginated library, not only the first page or the items already loaded, and record title and author for each item so progress can resume without reprocessing.

- Check which collections already exist before creating any, and create only the collections the approved classification needs. Reusing an existing collection avoids near duplicate names.

- Classify from title, author and description or bibliographic data when the title alone could mislead, and keep an explicit list of uncertain items for the user instead of guessing. Put a book in every category it genuinely belongs to when the user allows multiple collections, rather than forcing one.

- Label every count with the set it belongs to, such as the test batch, the full library, one category, the expected total for that category or the number the site currently shows as selected. Similar counts side by side confuse the check the user has to make.

- Work the smallest categories first so a script fault costs a short rescan, and leave removing books from any old grouping, such as letter collections, until the new categories are verified.

## Build the userscript defensively

- Match only visible elements. Library pages can carry hidden duplicate structures for items that are not selected, so scope every lookup to the visible row or the open dialog and verify the checked state, for example with `aria-checked`, before treating a click as done.

- Abort and report when a lookup finds zero matches or more than one plausible match. Never click by position or by best guess in a bulk run.

- Normalize titles before matching by putting stored and displayed titles into the same Unicode normalization form, folding curly apostrophes and quotes to their straight forms, collapsing repeated spaces and other whitespace and ignoring case, while keeping the original title for display. An accent stored in a different composed form, a curly apostrophe or a double space must not make a book unfindable.

- Run a preflight check over every remaining title before the next category starts, looking for the character forms above and any other title the matcher would miss. Prepare the corrected script version ahead of time, tell the user to swap versions only between collections and never in the middle of a scan, and have them verify the version marker in the script header after saving.

- Report unmatched titles by name at the end of the category scan instead of silently skipping them, and keep fuzzy matching out of the clicking path.

- Advance pagination by clicking the exact next page number, then wait for the displayed item range to change and verify it moved by exactly one page. Pause with a clear message if a page is skipped or the range does not change, and never continue past a skip, since skipped pages leave books behind.

- Persist progress per category in the browser, including whether a scan is active, the current page, pages processed, expected accumulated count and the count the site shows as selected. An active scan must continue on its own after each page change or reload, without the user clicking once per page, and after an interruption it offers resume from that state and checks the site selected count before clearing anything.

- Keep the control panel usable while the site dialog is open, with a position and stacking order that the dialog does not cover, and make it collapsible. Sequence the steps so the user never has to type into the panel while a modal dialog blocks it.

- Cap the on-page log to the most recent lines, log one summary line per page rather than one per book, and add a clear log control. An ever-growing log slows the browser down over a long scan.

- Have the script select only. It must never click the final confirm, add, remove or delete control, and never uncheck a collection that was already checked. The user makes the final confirmation after comparing the expected count with the selected count shown by the site.

- Version each script revision clearly and tell the user to replace the old version and keep only one copy enabled, so two versions never run on the same page.

- Ignore or disable the start control while a page is still loading or a scan is already transitioning between pages, so an extra click cannot trip a safety pause. If a safety pause does trigger, resume in place without clearing progress or deselecting anything when the selected count matches the expected accumulated count for that page.

## Guide the run and recover from faults

- Give short numbered steps in the user's language, one stage at a time, naming the exact number or signal to check before continuing, such as pages processed, expected accumulated and selected on the site.

- Warn before the scan that selected is not added. The collection keeps showing its old count, often empty, until the user makes the final confirmation, so checking the collections view mid-scan proves nothing. Name the view the scan runs in and tell the user not to start, resume or clear progress from the collections view.

- When the user fears a category is being repeated, prove the state from their own list or screenshot instead of only reassuring them. Point to the empty or test batch only counts for the categories still to do, and explain what already excludes duplicates, such as the script subtracting the test batch and the site holding one membership per book in a collection.

- Ask for at most one screenshot or the recent log lines when something stalls. Diagnose from that instead of asking the user to investigate.

- When pagination skips, pause the scan and separate the causes with one manual click on the next page number. If the manual click also skips, change the navigation strategy, and if it does not, fix the script click.

- When the panel disappears or the browser is restarted, reload and first check whether the site still shows the selected count from before. Resume without clearing when it matches, and restart only that one category when the selection was lost.

- When the browser gets heavy, record the category, page, expected count and selected count before any restart, then resume or restart that category alone rather than the whole project.

- Verify each finished category against the site confirmation and the reloaded collection, and record expected, selected, confirmed and not found counts. Never report a category or the library as organized without that verification, and say exactly where the work stopped when it cannot be verified.

- Treat the site confirmation message with the expected count as the proof a category landed. The collections list can keep showing a stale copy after confirmation, so hard reload it before checking the collection count, remembering a list sorted by modification date moves the finished collection to the top. Do not rerun a category only because that list lags, and investigate only if it still disagrees after a reload and a short wait.

- Before the largest categories, suggest restarting the browser so it starts light. After the user clicks the final confirm on a very large selection, tell them to wait for the confirmation message before refreshing or clicking anything else, since the site can take a while to process it.

## Available connectors

- Use `muse.connector_search` to find other connectors and `muse.skill_search` to find related skills.

- If nothing here fits, look on the web for a maintained API or MCP server and set it up with [Custom Connectors and MCPs](/opt/muse/skills/custom-connector-setup/SKILL.md), or build a custom connector.

## Websites

- Use the user's regional Amazon content management page, which the user opens in their own browser for the userscript route. Do not carry the account work into `browser.browse` to get around a refusal of agent access, and verify the selected count and the collection contents on that page after each category.

## Alternatives for better results

- Handle a very small category by hand when preparing and checking a script run would take longer than the manual selection.

- Split a large category into smaller approved batches when the site selection or the browser becomes unstable over a long scan.
