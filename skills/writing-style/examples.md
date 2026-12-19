# Examples

Whole passages that the user approved or wrote show the rules of this skill together, one section per kind of text.
A passage enters this page with a recorded verdict of the user or as the user's own text and stays as written.
Each `<example>` holds the passage alone, with what it gets right and its source below it.

## PR or MR description

<example>

```
Title: Let thread and order headers be copied, and translate screen reader labels whole

This MR fixes two bugs that the sweep after !889 to !892 found. The fixes waited until those MRs merged.

You can select and copy more of a thread's and an order's header. Under a thread's subject, the line such as "3 people, 5 messages" selects. At the top of an order, the merchant and the order number select. A triple click selects the whole line, as it does in a mail.

Screen reader labels can now be translated as whole sentences. The code used to glue some labels together from catalog parts, such as "Open" + ", " + "agenda.pdf, Jonas, 5 Oct 2026". A translation could not reorder those parts. Each label now comes from one catalog entry with placeholders, such as `thread.attachment.openItem` ("Open, {item}"). That covers a `Button` with `appliesTo` and the labels of a message, an attachment, the file stack and the drawer's Open and Fold. A Playwright run printed the same English labels before and after. `thread.attachment.item` takes over `thread.attachment.place` as a plural.
```

</example>

Gets right: an opening on what the MR does as a whole, each change from what the person notices, the problem ahead of its fix and a quoted line of the screen ("3 people, 5 messages").
Source: pidgemail/client !913 (merge commit d4ad8ac2), which the user called "WAAAAAAAAAY BETTER" on 2026-11-23, in [the case](../writing-feedback/cases/2026-11-23-mr-description-orientation.md).

## Strings on screen

<example>

```
label:       All releases
description: not recommended
detail:      Shows one inlay hint per release on each line. Lines get long.
```

</example>

Gets right: a detail that opens on what the option does and names the one cost that sways the pick, beside a marker in the platform's own words and letter case.
Source: an item of the release picker in helm-values-lens, a VS Code quick pick (commit 5b242f4), in [the marker case](../writing-feedback/cases/2026-12-11-option-marker-stays.md) and [the detail case](../writing-feedback/cases/2026-12-11-option-detail-names-label.md).
The user's verdicts cover the description ("not recommend stays") and the detail, which lost "with the release name" on the user's request.

<example>

```
web-staging: the chart web does not read imgae.tag
```

</example>

Gets right: the one fact that the reader acts on, with the release, the chart and the misspelled key `imgae.tag` named and the conditions of the check left in the code.
Source: the user's own wording for the unknown-key marker of helm-values-lens (commit 0f0c488), in [the case](../writing-feedback/cases/2026-11-23-chart-neither-defaults.md).

<example>

```
Show Final Values
Render Release
Reload Releases
Select Release for Inlay Hints
Add Release from a Chart and Values Files
```

</example>

Gets right: Title Case, as every command title of VS Code takes it, since a convention of the medium wins over sentence case.
Source: five of the command titles of helm-values-lens in `package.json` as of commit 63cf001, in [the case](../writing-feedback/cases/2026-12-11-convention-over-rules.md).
The user's verdict "conventions over regeln" on 2026-12-11 judged their Title Case alone.
