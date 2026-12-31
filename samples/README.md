# Sample CSV pack and upload contracts

All CSV files here are synthetic demonstration data for the **CWS Analytics Team** console. They are not live CWS platform exports. The app serves the same files from `code/samples/` for download.

## Valid sample files

| Dataset | File | Rows | Current contract (required headers) |
| --- | --- | ---: | --- |
| Website sessions — GA4 | `website-sessions-2026-11-SYNTHETIC.csv` | 30 daily | `reporting_date,sessions,source,generated_at,data_label` |
| Search visibility — Google Search Console | `search-console-2026-11-SIMULATED.csv` | 45 dated query | `reporting_date,query,impressions,clicks,ctr_pct,avg_position,data_label` |
| Social media — Instagram + LinkedIn | `social-media-2026-11-SIMULATED.csv` | 8 channel-week | `week,channel,impressions,reach,engagements,followers_gained,data_label` |
| YouTube analytics | `youtube-analytics-2026-11-SIMULATED.csv` | 6 video | `video_title,published_date,views,watch_hours,avg_view_duration_sec,subscribers_gained,data_label` |
| Email open rate — Flodesk | `flodesk-email-open-rate-2026-11-SIMULATED.csv` | 5 campaign | `campaign_id,campaign_name,send_date,reporting_month,emails_delivered,unique_opens,reported_open_rate_pct,data_label` |
| Fundraising — Razorpay | `razorpay-fundraising-2026-11-SIMULATED.csv` | 12 channel-week | `week,channel,transactions,amount_inr,avg_gift_inr,data_label` |
| Campaign performance | `campaign-performance-2026-11-SIMULATED.csv` | 6 campaign | `campaign_name,primary_channel,start_date,end_date,website_sessions,email_open_rate_pct,video_views,aggregate_donations_inr,audience_reached,engagements,conversions,status,data_label` |

The seven bundled files contain **112 data rows in total**.

### Legacy export contracts also accepted

For three datasets the upload validator still accepts the shorter earlier contract as well as the current contract:

- **Search visibility (legacy):** `query,impressions,clicks,ctr_pct,avg_position,data_label`
- **Social media (legacy):** `week,channel,impressions,engagements,followers_gained,data_label`
- **Campaign performance (legacy):** `campaign_name,primary_channel,audience_reached,engagements,conversions,status,data_label`

Legacy rows without dated search, social reach or extended campaign metrics show explicit empty or unavailable states for the missing fields; no values are invented.

## Rejected fixtures

| File | Expected result | Reason |
| --- | --- | --- |
| `altered-invalid-open-rate.csv` | Rejected | A reported open rate is inconsistent with the delivered and unique-open counts in the email schema (1,680 / 4,200 is 40.0%, not the reported 55.0%) |
| `altered-personal-column.csv` | Rejected | Extra `donor_email` header violates the personal-data header guard; the fixture uses the literal placeholder `redacted`, not real donor information |

A rejected upload shows a clear validation message and leaves every active dataset unchanged. The rejection message can be dismissed without clearing upload history.

## Upload rules enforced

- Only `.csv` files are accepted.
- Maximum size: **100 KB**.
- Maximum data rows: **5,000** (excluding the header row).
- Every required header must be present, with no duplicate and no unexpected header. **Header order is flexible**; the validator matches the full header set for the selected dataset.
- Extra personal or donor-data columns (for example donor name, email, phone or payment identifier fields) are rejected. Field names containing personal-data indicators are only permitted when they belong to the selected dataset's allowed schema.
- Blank required values, malformed dates, non-numeric counts, out-of-range rates, invalid date order where dates define a window, and inconsistent email open-rate values reject the file.
- Files are rejected as a whole rather than partially imported. Accepted uploads replace only the selected dataset; the other six datasets stay intact.

## Data labels

Each file carries a `data_label` column and each bundled source has a default label:

- Website sample default: `SYNTHETIC DATASET.`
- Search, social, YouTube, fundraising and campaign samples default to `SIMULATED SAMPLE`
- Email sample defaults to `SIMULATED`

While any synthetic sample is active, the console displays **SYNTHETIC DATA – NOT CONNECTED TO CWS PLATFORMS**. Imported datasets are identified as CSV imported/uploaded and the banner switches to the imported-data notice. Synthetic and imported rows are never presented as live CWS platform data.

## Privacy note

Fundraising data is aggregate only (`week, channel, transactions, amount_inr, avg_gift_inr`). Do not include donor names, email addresses, phone numbers, payment identifiers or other personal data in any upload. Do not put credentials or secrets in CSV files or shared evidence.
