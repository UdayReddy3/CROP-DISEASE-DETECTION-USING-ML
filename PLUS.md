# PANTA RAKSHA | Demo and engineering notes

Start with the Windows or Linux steps in README.md. Existing model files are included. No API key is required to test the core workflow. For the demo use a current Chromium-based browser on the same computer as Flask. The two material setup choices are whether to enable offline storage and whether to attach an optional local language model.

## A five-minute demo

1. Sign in and upload a photo or use Camera. Check lighting, sharpness and resolution. Leave automatic crop identification selected for an end-to-end demo.
2. Select Explain result after a server prediction. Each of the 25 regions is individually masked with the image mean colour. The original top class is scored again without changing the crop. The overlay shows relative decreases in the raw score. It takes several seconds on a CPU. Brightness is relative to this photo. The map cannot locate an infection, quantify disease or prove causation.
3. Select Measure affected area. Tap points around one leaf in order. Close the outline. Within the polygon the browser marks possible yellow/brown pixels using an RGB colour rule. Select Mark or Erase to brush over errors. Save the ratio of marked pixels to outlined pixels in the local history. Shadows, veins and background can mislead this estimate. This is an editable colour estimate, not a validated clinical or agronomic severity grade.
4. Ask a question in your chosen language. For example, ask about recognizing rice blast. Expand Related field notes. The assistant retrieves from a small curated multilingual library and links the underlying reference. The response is limited to supported topics. Speak and Listen use the browser's recognition and speech synthesis capabilities. Recognition can require internet and an external browser speech provider. Review the transcribed text before sending. Device voices and language availability vary. No audio is saved by Flask.
5. Open Weather, search for a town and select the correct result. Expand Disease weather watch. This counts upcoming hourly readings matching warm, humid conditions for paddy blast or cool, humid conditions for potato late blight. The watch is hidden if humidity data is missing. Counts cover the next 24 hourly records. Zero matching hours does not exclude infection. The app does not generate outbreak probabilities, confirm a disease or authorize spraying.
6. In Soil report, enter an existing laboratory recommendation in kg per hectare for N, P₂O₅ and K₂O. Enter area in hectares. The app multiplies those recommended nutrient rates by area. Optional pH and organic carbon values are displayed separately. Acidity is the simple relation to pH 7. Soil measurements are never used as application rates. No product rate, mixture, liming or prescription is inferred. Inputs stay on the page.
7. The Dashboard summarizes available recent scans. Results below 70% are counted separately for review. Entries are scans, so repeated photos of the same plant count multiple times. These are not counts of infected farms. History includes chats, weather, scans and saved measurements.

## Offline mobile web app

Enable offline scans while signed in. Keep this tab open when offline. The browser caches model assets but requires the server for fresh page loads and authentication. Re-enable offline scans after upgrading. Reconnect before using server heatmaps, weather, chat and measurement saving.

Up to 100 pending offline results are kept in local storage. Only scores, crop, time and a random event ID are synced when the page reconnects or history refreshes. The server keeps up to 100 recent events per account. Clear history online for server deletion. Clearing browser storage before reconnecting discards pending offline results. Pending records are separated by account but remain in local storage on this device.

This is an installable web app, not an Android APK. On an Android phone, first serve the project from an HTTPS origin that the phone can access and open it in a compatible browser. Use its Install or Add to Home Screen action after enabling offline scans. A phone's localhost points to the phone. The included Flask launcher only serves the development computer. No public service is deployed. Review the deployment requirements in FARMER-GUIDE.md before hosting.

## Retrieval and optional Ollama

The default system uses character n-grams for intent matching and multilingual passage retrieval. Six-language templates and links are included. To test optional model-assisted extraction, run Ollama locally with a model you have installed. In the same PowerShell window used to launch Flask, set $env:PANTA_RAKSHA_OLLAMA_MODEL to the installed model name. Restart the server. The optional component talks to the loopback /api/generate endpoint on port 11434 with a 12-second timeout. It requests structured passage IDs from retrieved candidates, allowing only those IDs. It cannot invent an ingredient or dosage. Connection or format failure falls back to the local retriever. The app does not include a general-purpose language model or a complete agricultural corpus.

## Evaluation and limits

The benchmark reuses the previous evaluation images. Related views, source-specific backgrounds and augmentation can inflate all scores. None of these metrics establishes performance on new farms or correctness of agronomic guidance.

| Experiment | Correct / total | Rate |
|---|---:|---:|
| Original disease classifier with known crop, before new checks | 2,376 / 2,423 | 98.06% |
| Crop routing alone, before quality checks | 2,410 / 2,423 | 99.46% |
| Correct crop routing after checks | 2,392 / 2,423 | 98.72% |
| Automatic crop and full disease head together | 2,346 / 2,423 | 96.82% |
| Automatic crop and lightweight head, Python estimate | 2,224 / 2,423 | 91.79% |

The router declined 25 images and assigned the wrong crop to six. Both count as misses. Combined counts require the correct crop and correct highest-ranked disease class. They include low-score top matches flagged for review. The full result combines measured routing with previously saved original predictions for correctly routed test IDs. The portable estimate uses cached Python embeddings. Browser resizing and numerical differences may change predictions. Browser tests covered the eight examples. The new heads were trained using the original train/test masks. The router additionally saw 2,000 unrelated CIFAR-10 training examples. It recognized 400 of 400 held-out CIFAR-10 examples as other before quality checks. These low-resolution images cannot establish real-world rejection performance. There is no validated unknown-disease detector.

## Rebuilding the added models

Run the setup and feature preparation from TRAINING.md first. Download the CIFAR-10 binary archive from the University of Toronto and keep the downloaded archive intact. From the project root run the following commands with your training environment.

    python -m training.portable cache data/cifar-10-binary.tar.gz
    python -m training.evaluate_router data cache
    python -m unittest -v

The first command rewrites the browser weights and labels used for routing on both platforms. The second writes routing.json and needs the original crop archives plus the prepared cache. Refresh the browser's offline cache after any model update. See reports_portable.json for per-class counts before the quality checks.

## Sources and licenses

- [CIFAR-10 binary data](https://www.cs.toronto.edu/~kriz/cifar.html), Alex Krizhevsky, Vinod Nair and Geoffrey Hinton
- [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) 1.22.0. License and notices are bundled under panta_raksha/static/lite.
- [Ollama generation API](https://docs.ollama.com/api/generate)
- [TNAU rice weather guide](https://agritech.tnau.ac.in/pdf/ifpri%20merfs/Final%20English%20Manual.pdf#page=45) and [potato late blight](https://agritech.tnau.ac.in/crop_protection/crop_prot_crop%20diseases_veg_potato_1.html). The screening rules use relative humidity over 90% with 20–30 °C for rice or 10–25 °C for potato. They omit other disease factors and need validation with local records.
- [Soil Health Card](https://soilhealth.dac.gov.in/files/FAQ_Final_English.pdf). See FARMER-GUIDE.md for other references and important limitations.
