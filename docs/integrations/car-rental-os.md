# Car-Rental-OS integration

Car-Rental-OS keeps its own business logic (bookings, vehicles, customers) and calls Tarjuman only for language capabilities through `@tarjuman/sdk-js`.

```ts
import { TarjumanClient } from "@tarjuman/sdk-js";

const tarjuman = new TarjumanClient({
  baseUrl: process.env.TARJUMAN_API_URL!,
  apiKey: process.env.TARJUMAN_API_KEY!,
});
```

## Translate a customer message

```ts
const { text } = await tarjuman.translate({
  text: "The car is available from Monday.",
  source_language: "en",
  target_language: "ar",
});
await sendToCustomer(customer.id, text);
```

## Transcribe a conversation

```ts
const recording = await fetch(fileUrl).then((r) => r.blob());
const transcript = await tarjuman.transcribe(recording, { language: "auto" });
console.log(transcript.text);
```

## Translate a conversation with a foreign customer

```ts
const meeting = await tarjuman.createMeeting({
  title: `Pickup ${booking.id}`,
  source_language: "en",
  target_language: "fr",
});
await tarjuman.transcribe(recording, { meeting_id: meeting.id });
for (const line of await tarjuman.getTranscript(meeting.id)) {
  if (!line.dst) {
    const translated = await tarjuman.translate({
      text: line.src,
      source_language: "en",
      target_language: "fr",
      meeting_id: meeting.id,
    });
    console.log(translated.text);
  }
}
```

## Produce meeting notes

```ts
await tarjuman.summarize({ meeting_id: meeting.id });
const notes = await tarjuman.getNotes(meeting.id);
await saveInspectionNotes(booking.id, notes);
```

For long audio, queue a job and poll it:

```ts
const job = await tarjuman.enqueueJob({
  kind: "transcribe",
  meeting_id: meeting.id,
  input: { audio_path: "/data/uploads/pickup.m4a", language: "en" },
  idempotency_key: `pickup-${booking.id}`,
});
let status = await tarjuman.getJob(job.id);
while (status.status === "queued" || status.status === "processing") {
  await new Promise((r) => setTimeout(r, 2000));
  status = await tarjuman.getJob(job.id);
}
```

## Voice-based vehicle inspection report

```ts
const meeting = await tarjuman.createMeeting({
  title: `Inspection ${vehicle.plate}`,
  source_language: "en",
  target_language: "ar",
});
await tarjuman.transcribe(inspectionAudio, { meeting_id: meeting.id });
await tarjuman.summarize({ meeting_id: meeting.id });
const [report] = await tarjuman.getNotes(meeting.id);
await attachToVehicleRecord(vehicle.id, report.summary);
```

## Errors and timeouts

The client throws `Error` with the API message for non-2xx responses. Wrap calls and fall back to the original text:

```ts
try {
  return await tarjuman.translate(request);
} catch (error) {
  log(error);
  return { text: request.text };
}
```

Car-Rental-OS owns customer data handling, consent and retention; Tarjuman only processes the text and audio it receives.
