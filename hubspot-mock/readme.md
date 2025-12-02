# HubSpot Mock API

This is a mock implementation of the HubSpot API for testing purposes.

The client authenticate with a ACCESS_TOKEN in the Authorization Header as Bearer.

## Endpoints

### Exhibitions

### READ ALL exhibitions

Endpoint : `GET /marketing/v3/marketing-events`
old `GET /exhibitions`: Retrieve a list of exhibitions

It will return something like that :

```json
{
  "eventName": "Test Marketing Event",
  "eventType": "test-type",
  "startDateTime": "2024-05-22T12:29:50.734Z",
  "endDateTime": "2024-05-25T12:29:50.734Z",
  "eventOrganizer": "testEventOrganizer",
  "eventDescription": "testDescription",
  "eventUrl": "testURL",
  "eventCancelled": true,
  "eventCompleted": false,
  "customProperties": [
    {
      "name": "test_custom_prop",
      "value": "1"
    },
    {
      "name": "test_prop",
      "value": "2"
    }
  ],
  "objectId": "58237132332",
  "externalEventId": null,
  "eventStatus": "CANCELLED",
  "appInfo": {
    "id": "111",
    "name": "Zoom"
  },
  "registrants": 1,
  "attendees": 1,
  "cancellations": 2,
  "noShows": 0,
  "createdAt": "2024-08-07T12:58:40.635Z",
  "updatedAt": "2024-10-15T13:35:03.353Z"
}
```

### Prospects

### CREATE ONE (INSERT)

[Source](https://developers.hubspot.fr/docs/api-reference/crm-contacts-v3/guide#cr%C3%A9er-des-contacts)

Endpoint : `POST /crm/v3/objects/contacts`
old : `POST /exhibitions/:id/prospects`: Create a new prospect for an exhibition

Create a simple prospect. It must be linked to the exhibition later.

```json
{
  "properties": {
    "firstname": "Jane",
    "lastname": "Doe",
    "email": "jane.doe@example.com",
    "mobilephone": "+33123456789",
    "date_naissance": "01-01-2000",
    "zip": 75001,
    "campus": "Laval|Paris|Agen",
    "formation_souhaitee": "ingenieur|experts|cybersecurite",
    "niveau_formation_souhaitee": "1e",
    "pays": "france",
    "nationalite": "france",
    "civilite": "monsieur|madame",
    "type_formation": "initiale|apprentissage",
    "type_formation_proposee": "initiale|apprentissage"
  }
}
```

### CREATE MANY (UPSERT)

[Source](https://developers.hubspot.fr/docs/api-reference/crm-contacts-v3/guide#ins%C3%A9rer-des-contacts)

Endpoint : `POST /crm/v3/objects/contacts/batch/upsert`

Upsert many prospects. Each prospect the JSON must have a `idProperty` with `email|id` and the value in `id`. Max 100 prospect per query.

```json
{
  "inputs": [
    {
      "properties": {
        "phone": "+18884827768"
      },
      "id": "test@test.com",
      "idProperty": "email"
    },
    {
      "properties": {
        "phone": "+18888888888"
      },
      "id": "example@hubspot.com",
      "idProperty": "email"
    }
  ]
}
```

### ASSOCIATE MANY Prospects WITH Exhibition

[Source](https://developers.hubspot.fr/docs/api-reference/marketing-marketing-events-v3/guide#mettre-%C3%A0-jour-la-participation-%C3%A0-l%E2%80%99aide-de-la-propri%C3%A9t%C3%A9-objectid-de-l%E2%80%99%C3%A9v%C3%A9nement)

`POST /marketing/v3/marketing-events/{objectId}/attendance/{subscribeState}/email-create`

- `objectId` : l'objectId from exhibition.
- `subscriberState` : REGISTERED ou ATTENDED ou CANCELLED (in our case it will ATTENDED)

JoinedAt and leftAt must be ISO8601 Instant format and seems optionnals. interactionDateTime seems a basic unix timestamp

``` json
{
  "inputs": [
    {
      "properties": {
        "joinedAt": "2024-05-22T13:38:16.500Z",
        "leftAt": "2024-05-22T15:40:16.500Z"
      },
      "email": "john@example.com",
      "interactionDateTime": 1716382579000
    }
  ]
}
```


## Usage

1. Clone the repository
2. Install dependencies
3. Start the mock server
4. Make requests to the API endpoints

## Running the Server

```bash
pnpm install
pnpm start
```

The server will start on `http://localhost:4000`.

### Chaos mode

To simulate network latency and errors, you can run the server in chaos mode:

```bash
pnpm start:chaos # light chaos mode
pnpm start:chaos:heavy # heavy chaos mode
```
