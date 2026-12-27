---
title: "Technical"
---

## The app in one picture

```mermaid
flowchart LR
  subgraph phone["The user's browser"]
    app["The app<br/>HTML, JavaScript, CSS"]
  end
  host["Static host<br/>app.&lt;domain&gt;"] -- the files, once --> app
  app -- "JSON, at each action" --> api["MuseFlow API<br/>api.&lt;domain&gt;"]
```

The host only gives files. Everything that has a state lives in the browser or behind the API
([ADR 0006](../adr/0006-hosting-and-domains.md)).

## Where to look

| Question | Page |
|---|---|
| Which tools, and why? | [ADR 0016, the stack](../adr/0016-stack.md) |
| What builds these pages? | [ADR 0019, the documentation site](../adr/0019-documentation-site-starlight.md) |
| Which folder does this code go in? | [ADR 0017, the layers](../adr/0017-code-layering.md) |
| How does the app follow the API? | [ADR 0004, the pinned contract](../adr/0004-api-contract-pinned-openapi.md) |
| What does a feature look like, from the screen to the API? | [The canonical feature](canonical-feature.md) |
| What stops a mistake? | [Quality and tests](quality.md) |
| Why was it decided that way? | [All the decisions](../adr/README.md) |
