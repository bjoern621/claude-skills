kind: ui

Write the on-screen strings for the API keys page in the settings of a web app.

Facts:
- An API key lets a script call `https://api.example.com` on the person's behalf.
- The app shows a new key once, right after it gets created. Afterwards it shows only the last four characters.
- A person can revoke a key. Scripts using it then get HTTP 401 at once. Revoking cannot be undone.

Write these strings: the page title, a one-line description under the title, the button that creates a key, the text shown when no key exists, the notice shown with a new key, the title, body and two buttons of the dialog that confirms revoking a key, and the notice after copying a key.

Reply with one string per line, in the order above, with no labels, numbering or quotes.
