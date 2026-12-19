---
date: 2026-12-19
verdict: bad
source: an AskUserQuestion option in a chat reply of a Collab session, on how files go up once browsers speak gRPC-Web
---

## Verdict
The user picked neither option and answered: "use normal http rest? and natiave browser file select and upload (blobs for example)? maybe here one thing can have multiple apis? meaning uplaoding can be done via a rest api and via grpc api alike?"

The user did not recognise that option 1 already meant a plain HTTP PUT of the browser's Blob, `fetch(link, {method: "PUT", body: blob})` from an `<input type="file">`.
The user asked for a second API beside gRPC instead.
The next reply walked the flow: the app asks the server over gRPC for a link, the browser PUTs the Blob straight to S3 with fetch, the app confirms over gRPC.

## Text
Question: "Browser support changes one part of the API. The server can serve browsers itself through tonic-web, on the same proto services with no proxy, so I'll add that. But a browser cannot send a stream to the server over gRPC-Web, and UploadFile and UploadImage send files to the server in such a stream. How should files go up, for the desktop app and the browser alike?"

Option 1, "Signed S3 links (Recommended)": "The app asks the server for a short-lived signed link and sends the encrypted file straight to S3; downloads work the same way. S3's own way, used by Slack and Discord-style uploads; files of up to 1 GB no longer pass through the server. S3 must be reachable by the apps and allow browser origins (CORS). ADR-0005 gets rewritten."

Option 2, "Chunks over normal calls": "The app opens an upload, then sends the file in pieces, one call per piece, and closes it. [...]"

## Patterns
- An option named by the component that it uses, in place of the request that the reader's own code sends: "Signed S3 links", "sends the encrypted file straight to S3", "S3's own way". Rule: responding "The reader", names and terms from the reader's field, the writer's working material with a gloss. Cause: Narrow (all three readers labelled the option "Straight to the bucket" and wrote that the app sends the parts straight to the bucket or to S3. One glossed "a URL the server signs", one kept "S3 presigned URLs" as a word of the user's field. One wrote "PUT part 1..N" in its preview. None called the upload a plain HTTP request or named `fetch` or the browser's file. The rule covered sample data and a tool's internals and left a vendor's mechanism open, since its name reads as a term of the field).
- A flow between the app, the server and the bucket told in one sentence of the description, with no steps: "The app asks the server for a short-lived signed link and sends the encrypted file straight to S3". Rule: responding "Options and controls as pictures", for a layout choice. Cause: Narrow (two readers given a `preview` slot drew the flow there. The third, given none, told the flow in prose and wrote "Not applied: Options and controls as pictures (no layout or control choice)").

After the first edit, one of two readers wrote "sends the encrypted file to S3 with plain HTTP PUTs" and "`fetch` in the browser, `reqwest` on the desktop" in numbered steps.
The other labelled the option "Presigned URLs" and wrote "one `PUT` per part to the bucket".
The same edit had merged the line on working material with its gloss into one sentence.
One reader then glossed the mockup group of the case 2026-12-06-picker-from-working-data in place of cutting it.
The second edit put the two lines back apart and named the label in the rule on mechanisms.
After it, both readers labelled the option by the request: "App PUTs the encrypted file straight into the bucket" and "Client PUTs to the bucket".
One wrote "one HTTP PUT per encrypted part. The browser and the desktop app run the same code."
Both drew numbered steps in each `preview` and kept the mockup groups out of the picker case.

## Rewrite
Question: "A browser cannot send a gRPC stream, and UploadFile and UploadImage send each file as one. How should files go up, from the desktop app and the browser alike?"

Option 1, "Plain HTTP PUT to a signed link (Recommended)": "The file goes up as one plain HTTP request, with no second API on the server."
Preview:
```
1. App -> server (gRPC)   StartUpload: "file of 40 MB"
                          <- a signed S3 link, valid a few minutes
2. App -> S3 (HTTP)       fetch(link, { method: "PUT", body: blob })
                          blob: the encrypted file from <input type="file">
3. App -> server (gRPC)   CompleteUpload
```
The bucket must allow the browser's origin (CORS).
The bytes skip the server.

Option 2, "Pieces over gRPC calls": "The app sends the file in pieces through the server, one gRPC call per piece."
Preview:
```
1. App -> server   StartUpload
2. App -> server   UploadChunk  (one call per piece, n times)
3. App -> server   CompleteUpload
```
Every byte passes through the server on its way to S3.
