# PANTA RAKSHA | Multilingual crop assistant

[Start here for the ten feature upgrades, demo, offline mode, and evaluation](PLUS.md)

[Farmer demo, chatbot training, source notes and weather limitations](FARMER-GUIDE.md)

The app includes six interface languages, a local question matcher, a crop guide, GPS or town-based weather checks and SQLite history. PANTA RAKSHA retains the eight server disease classifiers and adds automatic crop routing and portable classifiers.

PANTA RAKSHA compares a leaf photo with known conditions for a selected crop. It runs locally on a CPU. The eight crop models cover 40 labels, including healthy leaves, symptoms and pest damage.

The crop picker is part of the model design. For example, leaf curl on mirchi and bacterial spot on bell pepper come from separate datasets. Selecting a crop limits the possible results, but choosing the wrong crop can produce a convincing error.

## Account and interface update

For an existing installation, stop Flask, back up your project and merge the contents of the small update ZIP into the folder containing app.py. Keep your .venv, models and instance directory. Restart Flask and refresh with Ctrl+F5. No library changes or retraining are required.

Choose Create account once, then use Sign in. Accounts live on this Flask installation. Passwords are hashed, sessions expire after seven days and signing out revokes the current session. There is no email recovery. Use a unique demo password. Old anonymous logs stay unassigned. Keep instance/ private. This local demo needs HTTPS, login throttling and recovery controls before public deployment.

The three dots open account controls, language, soil report, dashboard and history. Photo check estimates brightness, local contrast and resolution on your device. The hints do not determine whether a plant is sick.

Open Farm chat and type a question directly, such as “What is rice blast?”. Use New chat to clear the current context. Earlier messages remain under History. The default local assistant matches known farming topics. It can miss unfamiliar questions.

### Optional conversational model

If Ollama is already running locally with a downloaded multilingual chat model, set the environment variable below in the same PowerShell window before starting Flask. Substitute the actual installed model name.

    $env:PANTA_CHAT_MODEL = "your-installed-model-name"
    .\.venv\Scripts\python.exe app.py

This sends the last five exchanges in the current thread to the local Ollama process. Treatment, chemical dosage, nutrient and spray timing topics retain the existing predefined responses when recognized. Generated text can be inaccurate and stays in its original language in history. Verify advice with a local expert. If the local model is unavailable, the app uses its built-in answers.

## Run in VS Code

Extract the ZIP first. Open the folder containing app.py through **File → Open Folder**. Install 64-bit Python 3.12 and the Microsoft Python and Python Debugger extensions. Open **Terminal → New Terminal**.

Windows PowerShell

    py -3.12 -m venv .venv
    .\.venv\Scripts\python.exe -m pip install -r requirements.txt
    .\.venv\Scripts\python.exe app.py

macOS or Linux

    python3.12 -m venv .venv
    source .venv/bin/activate
    python -m pip install -r requirements.txt
    python app.py

Visit http://127.0.0.1:5000 and create a local username and password, then upload a JPG, PNG or WebP image. The download includes the models. Internet is needed for initial setup, live weather, place search and external links. Leaf checks, the question matcher and history run locally. Stop the server with Ctrl+C.

For future runs, use **Ctrl+Shift+P → Python: Select Interpreter**, choose the project .venv, then press **F5**. If the browser stays closed, use the link shown in the terminal. The development server is intended for local use.

## Earlier known-crop classifier evaluation

The new automatic workflow achieved 96.82% on the same test images, counting rejected and misrouted inputs as errors. See PLUS.md for the breakdown.

The previous and current classifiers use the same 2,423 test images. Accuracy is the fraction classified correctly. The total weights each image equally. Macro F1 weights each label equally within its crop. Click a crop to inspect the report and every held-out prediction.

| Crop | Train | Correct / tested | Previous | Updated | Macro F1 |
|---|---:|---:|---:|---:|---:|
| [Paddy](reports/rice.json) | 2447 | 458/473 | 83.51% | 96.83% | 0.968 |
| [Tomato](reports/tomato.json) | 6603 | 697/700 | 94.00% | 99.57% | 0.996 |
| [Potato](reports/potato.json) | 1521 | 170/171 | 98.83% | 99.42% | 0.992 |
| [Maize](reports/maize.json) | 3906 | 268/280 | 90.36% | 95.71% | 0.957 |
| [Sugarcane](reports/sugarcane.json) | 1961 | 343/350 | 90.57% | 98.00% | 0.980 |
| [Mirchi](reports/chilli.json) | 313 | 75/79 | 94.94% | 94.94% | 0.951 |
| [Cotton](reports/cotton.json) | 919 | 225/230 | 96.09% | 97.83% | 0.979 |
| [Bell pepper](reports/pepper.json) | 1400 | 140/140 | 98.57% | 100.00% | 1.000 |
| **Total** | 19070 | 2376/2423 | 91.87% | 98.06% | — |

These benchmarks have limits. Related or augmented images can cross the split, particularly for rice. The test set does not measure accuracy on new farms. An unrelated object will still receive a label. Scores rank the available classes and are uncalibrated. Ask a local agricultural expert to confirm a suspected disease before acting.

## Code map

| Location | Responsibility |
|---|---|
| app.py | Start Flask locally |
| panta_raksha/web.py | Validate uploads, load crop classifiers and serve predictions |
| panta_raksha/advisor.py | Multilingual topic matching and crop guidance |
| panta_raksha/services.py | Assistant, weather and history routes |
| panta_raksha/weather.py | Forecast checks and weather rules |
| panta_raksha/store.py | SQLite history by account |
| panta_raksha/model.py | Apply shared image preprocessing, extract features and rank predictions |
| panta_raksha/templates/ | Render the crop picker, examples and evaluation guide |
| panta_raksha/static/ | Browser interactions, image previews and styling |
| models/ | MobileNetV2 feature extractor and eight trained classifiers |
| training/ | Dataset mappings, split, training, evaluation and sample selection |
| reports/ | Per-class precision, recall, F1, confusion matrices and test filenames |
| tests/ | Automated prediction and input validation checks |
| .vscode/ | Local debugger settings and suggested extensions |

Run tests with `python -m unittest -v` using the project interpreter. See [training notes](TRAINING.md) for the data sources, retraining commands and experiment design.

## Credits

The feature extractor comes from [ONNX Model Zoo MobileNetV2-7](https://github.com/onnx/models/tree/main/validated/vision/classification/mobilenet). The graph omits the ImageNet classifier and exposes four additional pooled feature layers. The second frozen encoder is [DINOv2-S](https://huggingface.co/facebook/dinov2-small) from Meta AI, using the [Xenova quantized ONNX conversion](https://huggingface.co/Xenova/dinov2-small). See [Apache 2.0 license](models/LICENSE-MobileNet.txt). The tomato, potato and bell pepper images come from [PlantVillage](https://github.com/spMohanty/PlantVillage-Dataset) via the archive listed in the training notes. Sample photos are drawn from the respective datasets. Check source terms before redistributing data or deploying publicly.
