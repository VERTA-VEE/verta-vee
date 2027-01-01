# Verta API cheat sheet

Written 23 December 2026 from the backend code. **The values in these examples are made up.** The field names and types come from the code. They were not copied from the live server.

**Base address:** `https://verta-backend-96yg.onrender.com` (in code: `import.meta.env.VITE_API_URL`). It is on a free plan, so the first request after a quiet spell can be slow. Show a "waking up" message.

## Basics
- **GET** asks for data. **POST** sends data.
- Send POST bodies as JSON with the header `Content-Type: application/json`.
- "Login needed" means send the header `Authorization: Bearer <token>`. The token comes from sign up or log in and lasts 7 days.
- A **status code** says how it went: 200 or 201 success, 400 bad input, 401 not logged in, 403 not allowed, 404 not found, 409 already exists, 500 server error.
- Errors arrive as `{ "message": "..." }` or `{ "error": "..." }`. Read both.

## Sign up: POST /api/auth/signup
Send (all required, level is `JSS` or `SSS`):
```json
{ "full_name": "Ada Obi", "email": "ada@example.com", "password": "test-password", "level": "SSS", "accept_terms": true }
```
Get (201):
```json
{
  "message": "Account created",
  "token": "fake-token",
  "user": { "id": 1, "full_name": "Ada Obi", "email": "ada@example.com", "level": "SSS", "assessment_locked": false }
}
```
Password needs at least 8 characters and `accept_terms` must be `true`. Errors: 400 bad input, 409 email already used.

## Log in: POST /api/auth/login
Send `{ "email": "...", "password": "..." }`. Get (200) the same shape as sign up, with `"message": "Login successful"`. Wrong details give 401. After 10 failed tries in 15 minutes you get 429.

## Who am I: GET /api/auth/me (login needed)
```json
{
  "user": {
    "id": 1, "full_name": "Ada Obi", "email": "ada@example.com", "level": "SSS",
    "department": "Science", "assessment_locked": true,
    "science_score": "75.00", "commercial_score": "40.00", "arts_score": "30.00",
    "recommended_track": "Science"
  }
}
```
**Scores here are text, not numbers.** Use `Number(score)`. Before the assessment, the scores and recommended_track are `null`.

## Change name: PATCH /api/auth/me (login needed)
Send `{ "full_name": "Ada Okafor" }`. Get (200) `{ "user": { "id": 1, "full_name": "Ada Okafor" } }`. 400 if it is empty or over 150 characters.

## Change password: POST /api/auth/password (login needed)
Send `{ "current_password": "...", "new_password": "..." }`. Get (200) `{ "message": "Password changed" }`.
A wrong current password gives 400 with `"code": "WRONG_PASSWORD"`, not 401, because 401 means the login itself ended. After 10 failed tries in 15 minutes you get 429.

## Department: POST /api/aptitude/department (login needed, seniors only)
Send `{ "department": "Arts" }` before asking for the questions. It can be changed until the test is finished.

## Questions: GET /api/aptitude/items (login needed)
The level and department come from the account, so send neither. The answer has a `test` field:
- `groups`: seniors. One section with their department's questions.
- `tracks`: juniors. Three sections, as below.

A senior with no department gets 409 with `"code": "DEPARTMENT_NEEDED"`. A senior whose department is still missing questions gets 409 with `"code": "DEPARTMENT_NOT_READY"`, and their one attempt is not used.
```json
{
  "level": "SSS",
  "count": 3,
  "scale": { "min": 1, "max": 5, "low_label": "Not for me", "high_label": "Love it" },
  "sections": [
    { "track": "Science", "items": [{ "id": 1, "item_text": "Sample activity" }] },
    { "track": "Commercial", "items": [{ "id": 2, "item_text": "Sample activity" }] },
    { "track": "Arts", "items": [{ "id": 3, "item_text": "Sample activity" }] }
  ]
}
```
The real lists are longer. Build from what arrives, never a fixed number.

## Submit: POST /api/aptitude/submit-ratings (login needed)
Send every item once. The close call below happens only in the `tracks` test.
```json
{ "ratings": [{ "item_id": 1, "rating": 5 }] }
```
**Close call** (nothing is locked yet):
```json
{
  "tie": true,
  "tied_tracks": ["Science", "Commercial"],
  "scores": { "Science": 75, "Commercial": 75, "Arts": 30 },
  "message": "Your scores for Science and Commercial are very close. Choose the one you like most to finish."
}
```
Send the same body again with `"chosen_track": "Science"` added.

**Final result** (locked):
```json
{
  "tie": false,
  "recommended_track": "Science",
  "scores": { "Science": 75, "Commercial": 40, "Arts": 30 },
  "department": "Science",
  "matches_department": true,
  "top_matches": [{ "id": 1, "name": "Medicine & Surgery", "description": "Sample description" }],
  "message": "Your strongest interest area is Science. This lines up with your department. Here are courses to explore."
}
```
`department` and `matches_department` are `null` for JSS, or if no department was sent. A second submit after locking gives 403.

## Saved result: GET /api/aptitude/result (login needed)
Same as the final result, without `tie`. The `groups` test has a `groups` list instead, already in order. See `docs/ASSESSMENT_API.md` in the backend. Gives 404 if the assessment is not done.

## One course: GET /api/courses/1
```json
{
  "id": 1,
  "name": "Medicine & Surgery",
  "description": "Sample description",
  "jamb_combination": "English, Biology, Chemistry, Physics",
  "salary_range": "Sample Naira range",
  "usd_salary_range": "Sample dollar range",
  "olevel_requirements": "Sample requirements",
  "career_paths": "Medical Doctor, Surgeon",
  "industry_verticals": "Healthcare, Research",
  "primary_track": "Science"
}
```

## Universities for a course: GET /api/courses/1/universities
Optional filter: `?type=Federal`, `State` or `Private`.

```json
{
  "course_id": 1,
  "filter": "all",
  "count": 2,
  "universities": [
    {
      "id": 1, "name": "Sample University A", "state": "Lagos", "type": "Federal",
      "accreditation_status": "Accredited",
      "localized_course_name": "Medicine & Surgery (MBBS)", "duration_years": 6,
      "aggregate_cutoff": 80.5, "cutoff_session": "2026/2027",
      "cutoff_source_url": "https://example.com",
      "cutoff_updated_at": "2026-11-28T07:00:00.000Z", "cutoff_status": "approved"
    },
    {
      "id": 2, "name": "Sample University B", "state": "Osun", "type": "State",
      "accreditation_status": "Accredited",
      "localized_course_name": null, "duration_years": 6,
      "aggregate_cutoff": null, "cutoff_session": null,
      "cutoff_source_url": null, "cutoff_updated_at": null, "cutoff_status": "unverified"
    }
  ]
}
```
Show a cutoff only when `cutoff_status` is `approved` and `aggregate_cutoff` is not `null`. If no university matches, you get 404, so show an empty message.

## All courses: GET /api/courses
Lists every course in alphabetical order. No login needed. Filter by `primary_track` in the frontend.
```json
{
  "count": 1,
  "courses": [
    { "id": 2, "name": "Computer Science", "primary_track": "Science", "description": "Example description" }
  ]
}
```
