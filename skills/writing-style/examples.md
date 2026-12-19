# Examples

Whole passages that the user approved or wrote show the rules of this skill together, one section per kind of text.
A passage enters this page with a recorded verdict of the user or as the user's own text and stays as written.
Each `<example>` holds the passage alone, with what it gets right and its source below it.

## Code comments

<example>

```go
func handleMsg(packet *pkt.Packet, socket sock.Socket, inSequencing *sequencing.IncomingPktNumHandler) {
	logger.Tracef("MSG RECEIVED %v %d", packet.Header.SourceAddr, packet.Header.PktNum)

	destAddr := netip.AddrFrom4(packet.Header.DestAddr)

	if destAddr != socket.MustGetLocalAddress().Addr() {
		// The message is for another peer

		connection.ForwardRouted(packet)
		return
	}

	// The message is for us

	duplicate, dupErr := inSequencing.IsDuplicatePacket(packet)
	if dupErr != nil {
		logger.Warnf(dupErr.Error())
		return
	} else if duplicate {
		_ = connection.SendRoutedAcknowledgment(netip.AddrFrom4(packet.Header.SourceAddr), packet.Header.PktNum)
		return
	}

	srcAddr := netip.AddrFrom4(packet.Header.SourceAddr)

	_ = connection.SendRoutedAcknowledgment(srcAddr, packet.Header.PktNum)

	reconstruction.GetOrCreateMsgReconstructor(srcAddr).HandleIncomingMsgPacket(packet)
}
```

</example>

Gets right: two comments that name the branch that the code stands in ("The message is for another peer", "The message is for us"), at the one `if` whose condition leaves it unsaid.
Source: ChatProtoGol, `handler/msg.go` (commit 585897e, 2025-07-07).
The user pasted this function on 2026-10-24 as a sample of comments that make code easier to read, "use sparingly and when the if's isnt self explanatory".

<example>

```go
// Header represents the protocol packet header structure.
// Format:
//
//	+--------+--------+--------+--------+--------+--------+--------+--------+
//	|                                                                       |
//	|                   Destination IPv4 Address (32 bits)                  |
//	|                                                                       |
//	+--------+--------+--------+--------+--------+--------+--------+--------+
//	|                                                                       |
//	|                    Source IPv4 Address (32 bits)                      |
//	|                                                                       |
//	+--------+--------+--------+--------+--------+--------+--------+--------+
//	|  Msg   |  Team  |                 |                                   |
//	|  Type  |   ID   |   TTL (8 bits)  |        Checksum (16 bits)         |
//	|(4 bits)|(4 bits)|                 |                                   |
//	+--------+--------+--------+--------+--------+--------+--------+--------+
//	|                                                                       |
//	|                   Packet Number (32 bits)                             |
//	|                                                                       |
//	+--------+--------+--------+--------+--------+--------+--------+--------+
//
// Total size: 16 bytes (128 bits)
type Header struct {
	DestAddr   [4]byte // Destination IP address (32 bits)
	SourceAddr [4]byte // Source IP address (32 bits)
	Control    byte    // Control byte containing: Message Type (4 bits) and Team ID (4 bits)
	TTL        byte    // Time to live (8 bits)
	Checksum   [2]byte // Checksum (16 bits)
	PktNum     [4]byte // Packet number (32 bits)
}
```

</example>

Gets right: a diagram of the wire format with the width of each field and the total size, plus the width again beside each field.
Source: ChatProtoGol, `pkt/packet.go` (commit eaa9d3c, 2025-07-01).
The user called "data structure documentation" good on 2026-10-24 beside a pasted sample of 30 lines.
The paste itself is lost: this struct matches its length (a guess).

<example>

```go
// RemoveOpenAck removes a packet from the open acknowledgments and notifies all observers that an ACK was received.
// If the packet number does not exist, it does nothing.
// Advances the highest acknowledged contiguous packet number if possible.
// Can be called concurrently.
func (h *OutgoingPktNumHandler) RemoveOpenAck(addr netip.Addr, pktNum [4]byte) {
	h.mu.Lock()
	defer h.mu.Unlock()

	_, exists := h.openAcks[addr][binary.BigEndian.Uint32(pktNum[:])]
	if !exists {
		return
	}

	h.removeOpenAck(addr, pktNum, true)
}
```

</example>

Gets right: a doc comment that opens on the name and what the method does, then names the no-op on a missing packet number, the side effect and the safe concurrent call.
Source: ChatProtoGol, `sequencing/out.go` (commit 4ce6f65, 2025-07-07), under the user's verdict on the repository on 2026-10-24: "BOTH code and code comments are EXCELLENT!!!"

<example>

```go
// UpdateLSA adds a new LSA to the router.
// It updates the LSA in the LSDB and builds the routing table.
// Returns a slice of unreachable addresses that are safe to clear state for.
// Can be called concurrently.
func (r *Router) UpdateLSA(srcAddr netip.Addr, seqNum uint32, neighborAddresses []netip.Addr) (unreachableHosts []netip.Addr) {
	r.mu.Lock()
	defer r.mu.Unlock()

	oldLSA := r.lsdb[srcAddr] // oldLSA may be the zero value
	r.updateLSA(srcAddr, seqNum, neighborAddresses)
	notRoutable := r.buildRoutingTable()
	return r.getUnreachableHosts(notRoutable, srcAddr, oldLSA)
}
```

</example>

Gets right: a return value named with what the caller may do with it ("safe to clear state for"), and an inline comment on the one value that may be empty.
Source: ChatProtoGol, `routing/router.go` (commit a6f3e01, 2025-07-07), under the user's verdict on the repository on 2026-10-24: "BOTH code and code comments are EXCELLENT!!!"

## Docs and reports

<example>

```
addVertex: graph × vertex → graph
Fügt eine Ecke dem Graphen hinzu.
Nichts passiert, wenn die Ecke bereits vorhanden ist.

getValE: graph × vertex × vertex × name → value
Gibt den Wert für ein bestimmtes Attribut einer Kante zurück.
Das Attribut ist eindeutig pro Kante, d.h. in einem ungerichteten Graphen ist getValE(graph, vertex1, vertex2, name) = getValE(graph, vertex2, vertex1, name).
Nil, wenn das Attribut nicht gesetzt wurde.

getIncident: graph × vertex → vertexlist
Gibt alle inzidenten (anliegenden) Kanten einer Ecke zurück.
Nil, wenn die Ecke nicht Teil des Graphen ist.
Ist die Ecke mit keiner anderen Ecke verbunden, wird eine leere Liste zurückgegeben.
```

</example>

Gets right: each operation opens on what it does, then names what happens to an element that is missing or already there.
In an undirected graph, `getValE` states the equation that holds for both directions.
Source: the user's operations in the design of an ADT graph for a graph theory course (Gruppe 4, 2024-11-21), handed over as a sample of the user's writing on 2026-10-24.
The lines follow one sentence per line, where the PDF wrapped at the page edge.

<example>

```
In der siebten Projektwoche lag der Fokus auf der Erweiterung der ARC42 Dokumentation.
Insbesondere wurden Risiken, Querschnittskonzepte und Qualitätsanforderungen detailliert ausgearbeitet.
Parallel dazu wurde die REST-API-Dokumentation überarbeitet.
Ein wichtiger Aspekt der Arbeit war die Analyse der Risiken bezüglich der Registry-DNS-Konfiguration.
Anders als in der vorherigen Woche geplant, wurde noch nicht mit der Implementierung begonnen, da eine weitere Zwischenstandspräsentation stattfand.
```

</example>

Gets right: the focus of the week first, then each piece of work in its own sentence, and a plan that changed named with its reason.
Source: the introduction of the weekly report for week 7 of a distributed systems project (2025-12-10), handed over on 2026-10-24 as "completely by me".
The lines follow one sentence per line, where the PDF wrapped at the page edge.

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
