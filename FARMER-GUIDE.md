# PANTA RAKSHA

This local mini project combines an image classifier, a multilingual question matcher and weather checks. The 98.06% result in the README belongs only to the earlier image benchmark. No equivalent accuracy claim has been established for the assistant, the translations or the weather rules.

## Try a complete workflow

1. Create an account or sign in. Use the three dots to switch languages.
2. Upload a leaf, review its photo quality and run a leaf check. Open Farm chat to discuss it.
3. Ask a question directly. The most recent scan or recognized crop and condition provide context for follow-ups. Start a new chat to clear context.
4. Open Weather and search for a nearby town. Select the correct district and country. GPS is optional. In a browser, use localhost or HTTPS for geolocation. On a computer away from the field, search manually.
5. Return to the chat and ask whether to spray. A recent forecast for the selected location can be included. Recheck local field conditions directly.
6. Select History in the three-dot menu to see your account’s last 100 events.

| Language | Example |
|---|---|
| తెలుగు | వరి అగ్గి తెగులు చికిత్స ఏమిటి? |
| हिन्दी | धान में पत्ती झोंका रोग की दवा क्या है? |
| English | What should I do for rice blast? |
| தமிழ் | நெல் இலைக் குலைநோய் சிகிச்சை என்ன? |
| മലയാളം | നെല്ല് ഇല കുലവാട്ടം ചികിത്സ എന്താണ്? |
| ಕನ್ನಡ | ಭತ್ತ ಎಲೆ ಬೆಂಕಿ ರೋಗ ಚಿಕಿತ್ಸೆ ಏನು? |

## How the assistant works

The local classifier uses 281 short training examples across six languages and a few transliterated variants. It learns inverse document frequencies for character sequences of length two to four. It combines cosine similarity, phrase matching and explicit crop and disease matching. The backend returns a structured topic and crop context. The browser renders the corresponding translated answer. It can misunderstand negation, mixed languages, spelling variants, comparisons and multi-part questions. Ask one question at a time. Uncertain questions can trigger a clarification.

To add training phrases, edit panta_raksha/topics.txt. Add translated text in panta_raksha/words.txt, keeping the language order en, te, hi, ta, ml, kn. Run the two commands below and restart Flask.

    python -m panta_raksha.advisor
    python -m unittest -v

The crop guide covers all 40 crop and condition combinations. Some share general guidance. Ten specific crop and disease pairs have ingredient examples with direct Tamil Nadu Agricultural University references in panta_raksha/advisor.py. These are examples for discussion, not proof of current registration. No brand, rate, tank mixture or spray schedule is prescribed. The label for the specific product and local agricultural guidance take precedence. Fertilizer examples describe nutrient sources only. A photo cannot establish a nutrient requirement.

Before farmer deployment, have native speakers and local agricultural specialists review the translations, ingredient references and rules. Check current local registrations, label restrictions, growth stages and harvest intervals. Use an independent set of local field images to evaluate the model.

## Weather logic

Weather data is retrieved live from Open-Meteo. No weather API key is needed for this non-commercial demonstration. The local server sends the typed place search or coordinates rounded to two decimal places. No forecast is fabricated when the provider is unreachable. The interface rejects missing or old current readings. Chat only reuses the most recent matching weather check for up to 15 minutes.

The following cutoffs are illustrative project choices. They are not official thresholds or product-specific instructions. Hourly checks use the next six or 24 hourly records after the current hour boundary. A forecast grid at 10 m cannot measure conditions at the spray nozzle.

- Spray check flags current precipitation, forecast precipitation, at least 40% hourly rain probability, wind below 5 or above 16 km/h, gusts above 20 km/h or temperatures outside 5–30 °C.
- Soil fertilizer check flags current rain, at least 10 mm in the forecast day, at least 5 mm in an hour or at least 70% hourly rain probability. The check does not assess soil saturation, slope, fertilizer type or field drainage.
- A lower-risk result only means the listed flags were absent. It cannot rule out spray drift, temperature inversion, vulnerable neighboring crops, label-specific rainfast periods or other hazards.

## Privacy and storage

This is a local single-server prototype. The server stores scan scores, typed questions, reply identifiers and weather summaries in instance/farm.sqlite3. It does not save uploaded photo files or raw GPS coordinates in that database. Application responses are reconstructed from the current translation catalog. Searches may appear in server access logs and are sent to the location provider. Do not enter personal details. Sign out before sharing your device. Accounts are local to this installation. If enabled, local model responses are also stored.

There is no account system or cross-device sync. For a public deployment, add authentication, access controls, HTTPS, rate limits, scheduled deletion of expired records, restricted logs and user consent. Review dataset, model and weather provider terms. The Flask development server is local only.

## Reference material

- [Open-Meteo forecast](https://open-meteo.com/en/docs) and [geocoding](https://open-meteo.com/en/docs/geocoding-api)
- [India Soil Health Card guidance](https://soilhealth.dac.gov.in/files/FAQ_Final_English.pdf) and [nutrient examples](https://fri.icfre.gov.in/wp-content/uploads/2023/10/Soil-Health-Card-BROCHURE.pdf)
- [University of Minnesota Extension on wind and drift](https://blog-crop-news.extension.umn.edu/2025/06/best-practices-for-postemergence-weed.html)
- [UF/IFAS Extension on fertilizer and rainfall](https://blogs.ifas.ufl.edu/pascoco/2024/03/21/fertilizer-fundamentals-how-to-apply-fertilizer/)
- [TNAU rice blast](https://www.agritech.tnau.ac.in/expert_system/paddy/cpdisblast.html) and [bacterial leaf blight](https://www.agritech.tnau.ac.in/crop_protection/rice_diseases/rice_3.html)
- [Tool sanitation](https://blog-fruit-vegetable-ipm.extension.umn.edu/2018/10/how-to-disinfect-tools-and-equipment.html) and [spider mite identification](https://extension.umn.edu/yard-and-garden-insects/spider-mites)
- Bundled Noto fonts are distributed under the SIL Open Font License. See panta_raksha/static/fonts/LICENSE.txt.
