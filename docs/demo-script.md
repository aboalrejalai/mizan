# Mizan demo script: "the Live Outage" (4 minutes)

One outage, three customers, lived on the judges' phones. All data is simulated for a demo operator.

## Before you go on stage

1. Open the big screen on the projector: `https://<live-link>/screen?room=DEMO&key=<PRESENTER_KEY>`.
   The key disappears from the address bar after the page loads.
2. Open the operator dashboard on the laptop in a second tab: `https://<live-link>/operator?room=DEMO&key=<PRESENTER_KEY>`.
3. Press `0` on the big screen to reset the room.
4. Phones that already joined keep their persona. If fewer than three judges join, press `M` to show three phones on the big screen.
5. If the hall internet is bad, use local mode: `/screen?room=DEMO&local=1` and `/operator?room=DEMO&local=1` (no certificates in this mode).

Keys on the big screen: `C` cut · `U` update · `R` restore · `0` reset · `P` hide panel · `M` show phones.

## The run

| Time | On stage | What the judges see |
| --- | --- | --- |
| 0:00–0:30 | "A customer's right during an outage is written in the CST rules, but nothing happens unless they complain." Point at the QR. | Judges scan and tap «انضم». Each gets a persona: postpaid, prepaid, remote worker. |
| 0:30–0:45 | "9:00 in the morning. A contractor is digging." Press **C**. | The digger cuts cable C2. The area turns amber and 45 lines go dark one by one. |
| 0:45–1:15 | "Two minutes later, Mizan knows who is affected and tells them." | Phones flash: cause, repair window, next update. The prepaid counter freezes. The scale tilts toward "what customers lost". |
| 1:15–1:45 | Drag the timeline to 11:00. "Today, people call and complain. With Mizan, the update arrives on time." Press **U**. | The two columns: "today" (silence, calls, complaints) vs "with Mizan" (notice, freeze, update). Call numbers say «مثال توضيحي». |
| 1:45–2:30 | "13:00. Service is back." Press **R**. | Phones: "لم نحتسب عليك 4 ساعات". The prepaid counter adds +4 hours. The postpaid bill gets its line. The scale counts up and settles green: «اعتدل الميزان». |
| 2:30–3:15 | "The remote worker needs proof for their employer." Ask that judge to open the certificate, and another judge to scan its QR. | The second phone opens the verify page: «موثقة». Changing one character makes it «غير صالحة». |
| 3:15–4:00 | Switch to the operator tab. "The rules give no formula. The operator decides, Mizan applies." Let a judge tick "third-party cable cut". | Entitlements drop to 0 on every screen, the change is logged, and the export gives a report ready for the regulator. |

## Say these before they are asked

- The data is simulated. Real network data only comes through the operator.
- The 4% vs 33% call numbers come from one vendor case with 99 subscribers. They are an illustration, not a Saudi measurement.
- Linking an outage to affected lines already exists at operators. Mizan reuses it. The new parts are the entitlement, the freeze, the certificate and the audit log.
- A mobile line with no service gets no SMS, so prepaid customers are told through the app over Wi-Fi, or when service returns.
