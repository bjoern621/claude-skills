kind: ui

Write the on-screen strings for the file upload dialog of a web app.

Facts:
- The dialog opens from an "Upload" button in a project's file list.
- A person drops files onto an area or picks them with the system file picker.
- Each file may be at most 25 MB. Larger files get refused one by one, the others still upload.
- An upload that loses the network connection can be retried.
- After every file has arrived, the dialog closes and a short notice confirms how many files arrived.

Write these strings: the dialog title, the text in the drop area, the button that opens the file picker, the button that starts the upload, the cancel button, the message for a file over 25 MB, the message for a lost connection with its retry button, and the notice after success.

Reply with one string per line, in the order above, with no labels, numbering or quotes.
