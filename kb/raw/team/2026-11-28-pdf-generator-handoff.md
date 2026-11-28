# Interactive map → PDF download integration

Repository: [arrels-pdf-generator-api](https://github.com/guykahalani/arrels-pdf-generator-api)

This handoff describes schema 1.0 for the map's **Generate PDF** button. The API
accepts canonical JSON and returns a complete PDF attachment. No Excel upload,
background job or polling is required.

## 1. Endpoint and request structure

```http
POST /v1/guides/pdf
Content-Type: application/json
Accept: application/pdf
```

Example request construction in JavaScript (`resourceSnapshot` is an array of
actual canonical resource records, described below):

```javascript
const requestBody = {
  dataset: {
    schemaVersion: "1.0",
    language: "es",
    resources: resourceSnapshot
  },
  filters: {
    serviceTypes: ["shower", "luggage"],
    districts: ["ciutat_vella", "sant_marti"]
  },
  options: {
    language: "es",
    pageSize: "A4",
    colorMode: "monochrome"
  }
};
```

The request carries resource and service records. The PDF service has no source
database and cannot resolve marker IDs into records. Two approaches work:

- **Complete dataset plus filters:** the PDF service selects matching services.
- **Already selected dataset:** send the chosen resources/services plus the
  complete mandatory Social Services set. Omit filters or use `{}` to avoid
  applying additional restrictions.

Map bounds, zoom, selected-marker IDs and recipient information are not supported
request fields. If selection depends on the visible map area or individually
selected pins, the caller must construct the corresponding resource snapshot.

`dataset` is required. `filters` and `options` may be omitted to use defaults;
explicit `null` is rejected for these objects.

## 2. Dataset and resource schema

Use **camelCase** keys exactly as documented. Unknown fields are rejected at
every modeled object level. Types are strict: coordinates must be JSON numbers,
booleans must be JSON booleans and IDs must be strings. Required and supplied
optional text must be nonblank.

### Dataset

| Field | Required | Meaning |
| --- | --- | --- |
| `schemaVersion` | Yes | Exactly `"1.0"`. |
| `language` | Yes | `"ca"` or `"es"`; language of supplied content. |
| `sourceUpdatedAt` | No | Timestamp with seconds and timezone, such as `2026-11-28T10:00:00+01:00`, or `null`. |
| `resources` | Yes | Array of canonical resources. An empty array cannot satisfy the mandatory policy. |

### Resource

| Field | Required | Meaning |
| --- | --- | --- |
| `id` | Yes | Nonblank, case-sensitive string, unique across the dataset. |
| `name` | Yes | Public resource name. |
| `location` | Yes | Location object described below. |
| `active` | Yes | Boolean. |
| `publicationStatus` | Yes | `"draft"`, `"pending_review"`, or `"published"`. |
| `services` | Yes | Nonempty array of services. |
| `organizationId` | No | String or `null`. |
| `publicContact` | No | Object with optional `phone`, `email`, and `website`, or `null`. |

### Location

| Field | Required | Meaning |
| --- | --- | --- |
| `address` | Yes | Nonblank public address. |
| `district` | Yes | District identifier from section 6. |
| `latitude` | Yes | Finite numeric WGS84 latitude; schema range −90 to 90. |
| `longitude` | Yes | Finite numeric WGS84 longitude; schema range −180 to 180. |
| `directions` | No | Public directions text or `null`. |
| `googleMapsUrl` | No | Absolute HTTP(S) URL or `null`. |

Selected locations must additionally fall within supported Barcelona geography
and agree with their district. Globally valid coordinate ranges alone do not
establish that a location is supported.

**Coordinate conversion matters:** GeoJSON commonly stores `[longitude,
latitude]`; this API uses separate named fields.

Public URLs must be absolute HTTP(S) URLs without credentials or whitespace.
Emails must have valid syntax. Send approved public contact details only.
Optional text/contact objects may be omitted or set to `null`.

## 3. Service schema and eligibility

| Field | Required | Meaning |
| --- | --- | --- |
| `id` | Yes | Nonblank string, unique within its resource. It may repeat under another resource. |
| `category` | Yes | Category identifier from section 6. |
| `types` | Yes | Array of types belonging to the category; may be empty. Repeated types are rejected. |
| `schedule` | Yes | Nonblank schedule text. |
| `directAccess` | Yes | `true`, `false`, or `null` for unknown. |
| `active` | Yes | Boolean. |
| `publicationStatus` | Yes | `"draft"`, `"pending_review"`, or `"published"`. |
| `name` | No | Service name or `null`. |
| `accessConditions` | No* | Public access instructions or `null`. |
| `observations` | No | Public notes or `null`. |
| `appointment` | No | Object: required `required` (boolean or null), optional `instructions` (string or null). |
| `women` | No | Object: required `dedicatedService` (boolean or null), optional `details` and `schedule` (strings or null). |
| `pets` | No | Object: required `allowed` (boolean or null), optional `details` and `schedule` (strings or null). |

\*The current mandatory Social Services policy requires nonblank
`accessConditions`.

Optional objects may be omitted or `null`. If an `appointment`, `women` or `pets`
object is supplied, its boolean-or-null field must be explicitly present.

A service appears in the PDF only when:

- Its resource is active and published.
- The service is active and published.
- Its `directAccess` is exactly `true`.

These flags must come from approved upstream data. Clicking Generate does not
approve or publish records. Structurally valid ordinary records that fail
eligibility are excluded; invalid mandatory records cause an error.

## 4. Map filter semantics

| Filter | Behavior |
| --- | --- |
| `categories` | Match any selected category. |
| `serviceTypes` | Match any selected service type. |
| `districts` | Match any selected district. |

Categories and types are **alternatives**, combined with OR. The resulting
service criterion is combined with the district criterion using AND.

```json
{
  "serviceTypes": ["shower", "luggage"],
  "districts": ["ciutat_vella", "sant_marti"]
}
```

This means **shower OR luggage storage, located in Ciutat Vella OR Sant Martí,
plus eligible Social Services**.

- Omitted or empty filter dimensions mean **unrestricted**.
- `filters: {}` generates a full guide from the supplied snapshot.
- Empty arrays do **not** mean "select nothing".
- A category includes its matching services broadly. For only showers, send
  `serviceTypes: ["shower"]` without also selecting the entire `hygiene` category.
- Filtering happens at service level. Unrelated services at the same resource
  are removed.
- Eligible Social Services remain included regardless of filters. Unrelated
  services at the same resource do not inherit this exemption.
- Zero ordinary matches still produces a PDF with Social Services and a
  no-matches notice.
- Duplicate filter selections are rejected.

## 5. Mandatory Social Services

Every request must include the complete server-configured mandatory set, even
when these locations are outside the selected districts or map viewport.

For the current **fictional `demo-v1` policy**, these identities are required:

| Resource ID | Service ID | Category | Demo type |
| --- | --- | --- | --- |
| `demo-sis` | `social-sis` | `social_services` | `sis` |
| `demo-saier` | `social-saier` | `social_services` | `saier` |
| `demo-cuesb` | `social-cuesb` | `social_services` | `cuesb` |

These records must satisfy eligibility, public-detail and geographical checks.
The policy requires resource name/address/district/coordinates and service
schedule/access conditions. Missing or invalid mandatory records return
`422 MISSING_SOCIAL_SERVICES`; invalid mandatory geography can return
`422 INVALID_GEOGRAPHY`. The API does not fetch absent records automatically.

Policy and branding are server configuration and cannot be overridden in request
JSON. Demo identities are fictional testing configuration, not confirmation of
a production Arrels mandatory set.

## 6. Accepted identifiers and options

### Categories and service types

| Category | Service types |
| --- | --- |
| `social_services` | `sis`, `saier`, `cuesb` |
| `sleep` | `shelter` |
| `day_rest` | `day_center` |
| `food` | `breakfast`, `lunch`, `snack`, `dinner` |
| `hygiene` | `shower`, `laundry`, `clothing`, `haircut` |
| `employment` | `training`, `job_search`, `cv_preparation`, `employment_guidance`, `computer_internet_access` |
| `storage` | `luggage`, `correspondence` |
| `advice` | `legal_advice`, `administrative_advice`, `social_advice`, `healthcare_guidance`, `aggression_discrimination_support`, `gender_violence_support` |
| `addiction_support` | `addiction_support`, `addiction_treatment` |
| `healthcare` | `medical_assistance`, `healthcare_access` |
| `other` | `other_assistance` |

### Districts

```text
ciutat_vella
eixample
sants_montjuic
les_corts
sarria_sant_gervasi
gracia
horta_guinardo
nou_barris
sant_andreu
sant_marti
```

### Options

| Option | Accepted values | Default |
| --- | --- | --- |
| `language` | `"es"` | `"es"` |
| `pageSize` | `"A4"` | `"A4"` |
| `colorMode` | `"color"`, `"monochrome"` | `"color"` |

Template labels are Spanish. Supplied resource/service text is preserved without
automatic translation, including Catalan wording and schedule exceptions.

## 7. Browser download implementation

Pass the API endpoint or your application's proxy route as `endpoint`.

```javascript
async function downloadGuide(endpoint, requestBody) {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/pdf"
    },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null);

    throw Object.assign(
      new Error(
        body?.error?.message ?? `PDF generation failed (${response.status})`
      ),
      {
        status: response.status,
        code: body?.error?.code,
        issues: body?.error?.issues ?? []
      }
    );
  }

  if (!response.headers.get("content-type")?.includes("application/pdf")) {
    throw new Error("Expected a PDF response.");
  }

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "arrels-guide.pdf";
  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
```

Disable Generate while awaiting the request, show a generating state and restore
the button in `finally`. Display returned error messages and field issues.
Network failures reject `fetch` and should also be handled by the button's caller.

The API currently has **no CORS configuration**. A same-origin route/proxy through
the map application's backend is the simplest integration. Direct browser calls
to another origin require agreed CORS configuration. A trusted backend can also
assemble the approved dataset and mandatory set before forwarding the request.

## 8. Responses, errors and limits

### Success

```http
HTTP/1.1 200 OK
Content-Type: application/pdf
Content-Disposition: attachment; filename="arrels-guide.pdf"
Content-Length: <PDF byte count>
Cache-Control: no-store
```

The body is binary PDF, not JSON or base64. The filename is fixed server text.
Generation and cleanup finish before success is sent; no partial PDF is streamed.
The operation does not retain the dataset or PDF by default, and temporary
rendering files are cleaned before it returns.

### Error envelope

```json
{
  "error": {
    "code": "INVALID_REQUEST",
    "message": "Correct the identified request fields.",
    "issues": [
      {
        "field": "/dataset/resources/0/services/0/schedule",
        "code": "REQUIRED_FIELD",
        "message": "Supply this required field.",
        "severity": "error",
        "sourceRow": null,
        "sourceColumn": null
      }
    ]
  }
}
```

`issues` may be empty. `field` is a JSON pointer using original request indexes;
an empty pointer refers to the root. Generation diagnostics do not populate
workbook provenance. Application-handled errors use JSON and
`Cache-Control: no-store`, without a PDF attachment header.

| Status | Frontend interpretation / representative codes |
| --- | --- |
| `400` | Malformed JSON/request: `MALFORMED_JSON`, `MALFORMED_REQUEST`. |
| `413` | Input/document limits: `REQUEST_TOO_LARGE`, `GUIDE_INPUT_TOO_LARGE`, `PDF_INPUT_TOO_LARGE`, `PDF_OUTPUT_TOO_LARGE`. |
| `415` | `UNSUPPORTED_MEDIA_TYPE`; send uncompressed UTF-8 `application/json`. |
| `422` | `INVALID_REQUEST`, `MISSING_SOCIAL_SERVICES`, `INVALID_GEOGRAPHY`; inspect field issues. |
| `500` | Rendering/layout/output failure, such as `PDF_RENDER_FAILED`, `PDF_OUTPUT_INVALID`, `DOCUMENT_LAYOUT_FAILED`; unexpected adapter faults use `INTERNAL_ERROR`. |
| `503` | Server configuration/dependency, capacity or timeout: `MANDATORY_POLICY_UNAVAILABLE`, `PDF_BRANDING_UNAVAILABLE`, `PDF_DEPENDENCY_UNAVAILABLE`, `PDF_CAPACITY_EXCEEDED`, `PDF_TIMEOUT`. |

### Current default bounds

| Limit | Default |
| --- | --- |
| JSON request body | 2,000,000 bytes |
| Resources per request | 200 |
| Services across the input snapshot | 1,000 |
| Concurrent PDF operations per application instance | 2 |
| Isolated rendering deadline | 30 seconds |
| Renderer cleanup budget | 5 seconds |
| PDF output size | 20,000,000 bytes |

The server owner can change these limits. Parsing and domain/map prerequisites
precede the rendering deadline, so 30 seconds is not a guaranteed end-to-end HTTP
deadline. Requests beyond PDF capacity return 503 rather than waiting for a
render slot. Each serving process has its own capacity.

### Optional preflight validation

`POST /v1/guides/validate` accepts the same body and returns selection counts
without rendering. It is optional; success does not reserve capacity or guarantee
later renderer availability.

```json
{
  "valid": true,
  "policyId": "demo-v1",
  "selectedResourceCount": 4,
  "selectedServiceCount": 4,
  "noOrdinaryMatches": false
}
```

Counts include retained Social Services.

## 9. Authoritative schemas and fictional testing

- [Repository](https://github.com/guykahalani/arrels-pdf-generator-api)
- [Request JSON Schema](https://github.com/guykahalani/arrels-pdf-generator-api/blob/main/schemas/v1/generate-guide-request.schema.json)
- [Dataset JSON Schema](https://github.com/guykahalani/arrels-pdf-generator-api/blob/main/schemas/v1/dataset.schema.json)
- [Category/type/district registry](https://github.com/guykahalani/arrels-pdf-generator-api/blob/main/schemas/v1/taxonomy.json)
- [Error JSON Schema](https://github.com/guykahalani/arrels-pdf-generator-api/blob/main/schemas/v1/error-response.schema.json)
- [PDF endpoint documentation](https://github.com/guykahalani/arrels-pdf-generator-api/blob/main/docs/contracts/pdf-http.md)
- Running server: `/docs` for interactive testing; `/openapi.json` for OpenAPI.

JSON Schema describes the structural contract. Runtime checks additionally enforce
cross-field rules, including category/type membership and unique IDs, nonblank
text, mandatory policy, eligibility and geographical prerequisites.

### Start the fictional development API

After installing the repository's Python dependencies, install Chromium if
needed and explicitly select demo policy and branding:

```sh
source .venv/bin/activate
export ARRELS_MANDATORY_POLICY=demo-v1
export ARRELS_GUIDE_BRANDING=demo-v1
export PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright
python -m playwright install chromium
python -m uvicorn app.main:create_app --factory --host 127.0.0.1 --port 8000
```

Browser installation runs on the PDF API host. Teammates using a shared API need
only its endpoint URL, not a local Chromium installation. Agree on a shared
deployment URL separately; the commands above start a local fictional service.

### Generate complete test requests

In another terminal, from the repository root with the environment activated:

```sh
python -m scripts.demo_fixtures personalized --output outputs/personalized.json
python -m scripts.demo_fixtures full --output outputs/full.json
```

Other useful scenarios are `no-matches`, `mixed-eligibility` and `long-content`.
Run `python -m scripts.demo_fixtures --list` to list all scenarios, including
intentional failure cases.

Open `http://127.0.0.1:8000/docs`, expand **POST /v1/guides/pdf**, click **Try it
out**, paste a generated request and click **Execute** to download the PDF.
The Swagger-generated placeholder body is only a structural illustration, not
a successful generation fixture.

Alternatively, download from the terminal:

```sh
curl --fail-with-body --request POST http://127.0.0.1:8000/v1/guides/pdf \
  --header 'Content-Type: application/json' \
  --data-binary @outputs/personalized.json \
  --output outputs/personalized.pdf
```

Check status and content type on failure: `--fail-with-body` exits nonzero and
writes the JSON error body to the requested output path.
