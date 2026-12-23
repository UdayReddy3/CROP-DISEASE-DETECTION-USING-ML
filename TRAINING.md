# Reproduce the experiment

Download each required archive into a local data folder. Rename the ZIP exactly as shown and leave it compressed. The classifier names in the last column are command arguments.

| Archive | Kaggle dataset | Models |
|---|---|---|
| cotton.zip | [nguynphancminh/cotton-leaf-diseases-dataset](https://www.kaggle.com/datasets/nguynphancminh/cotton-leaf-diseases-dataset) | cotton |
| cane.zip | [nirmalsankalana/sugarcane-leaf-disease-dataset](https://www.kaggle.com/datasets/nirmalsankalana/sugarcane-leaf-disease-dataset) | sugarcane |
| corn.zip | [smaranjitghose/corn-or-maize-leaf-disease-dataset](https://www.kaggle.com/datasets/smaranjitghose/corn-or-maize-leaf-disease-dataset) | maize |
| p.zip | [arjuntejaswi/plant-village](https://www.kaggle.com/datasets/arjuntejaswi/plant-village) | potato, pepper, tomato |
| chili.zip | [abdulrosyidkun/chili-leaf-disease-ponorogo-east-java](https://www.kaggle.com/datasets/abdulrosyidkun/chili-leaf-disease-ponorogo-east-java) | chilli |
| paddy.zip | [yusufmurtaza01/rice-leaf-diseases](https://www.kaggle.com/datasets/yusufmurtaza01/rice-leaf-diseases) | rice |

## Rebuild the classifiers

Use a copy of the project with a Python 3.12 environment. Run from the project root. All commands below use the interpreter in that environment. These commands overwrite classifier weights and current reports. The original test manifests are kept in training/baseline.

    python -m pip install -r requirements-training.txt
    python -m training.prepare data
    python -m training.augment data
    python -m training.train
    python -m unittest -v
    python -m training.verify data --count 5

The preparation step caches image features. The augmentation step only applies to rice. The final command checks five saved predictions per crop through the same Flask endpoint used by the web application. Pass --count 0 for all held-out images. Use python -m training.samples data to restore the optional demo photos. Stop and restart Flask after retraining.

To retrain only paddy, pass rice after data in the prepare command, run the augmentation command and then run python -m training.train rice. The commands expect the exact archive versions and filenames used in the original experiment. If a source archive changes, investigate missing IDs instead of silently replacing test examples.

## Method

1. Read each prior test manifest and reserve those exact filenames. Exclude matching file contents using SHA-256 and remove further byte-identical training duplicates. Sample up to 700 training images per label with seed 42, using all eligible training images for maize. The number available varies by class.
2. Correct the image orientation, resize to 224 by 224 and normalize with ImageNet statistics. The frozen MobileNetV2 network supplies a 1,280-value descriptor. Additional pooled layers provide local texture features for crops other than rice. Quantized DINOv2-S supplies a class token and patch token means and standard deviations for rice, maize, sugarcane, cotton and mirchi. No neural backbone was fine-tuned.
3. Reserve a stratified 22% validation subset from the training pool using seed 2026. For mirchi, the smallest dataset, use five stratified folds instead. Each image contributes one out-of-fold prediction to model selection. Fit centering and scaling on the remainder. Normalize each descriptor block separately. Compare different weights for those blocks, linear ridge classifiers and Gaussian kernel ridge classifiers. For rice, compare a single image against averaging its features with a horizontally mirrored copy. Both views of each image remain in the same split.
4. Select by highest validation accuracy, breaking ties with lowest validation log loss. Fit a score multiplier on validation data. Refit the chosen classifier on the complete training pool. Nonlinear models store half-precision training embeddings as kernel references. The browser shows softmax rankings. Scores may be overconfident and cannot diagnose an unseen condition.
5. Compare the new and old predictions on the same test images. Each JSON report includes validation trials, selected parameters, per-class metrics, predictions and a confusion matrix. Rows are true classes and columns are predicted classes, in the order listed in labels. The test set has been reused during development. Independent field evaluation is still needed.

## Reproduction notes

The ONNX files in models are the actual frozen feature extractors. Differences between ONNX Runtime builds, CPU instructions and floating-point libraries can affect close decisions. Deployment only needs requirements.txt. The model files include training-derived features and may be subject to dataset usage conditions.

## Data choices and limitations

- Cotton uses the original image folders. The augmented folders are skipped.
- Mirchi labels describe visible symptoms. Yellowing does not by itself identify a virus or nutrient problem.
- For paddy, only single-class RLS images from the rice archive are used. R6K filenames suggesting blast conflicted with the class index for smut. That subset and neck blast were excluded. The application classifies the whole image without locating lesions.
- The original benchmark pooled eligible source files and used a stratified image split with seed 42. This includes source train and validation folders for rice. These numbers are not official dataset benchmarks. Exact duplicate filtering misses transformed copies and photos of the same plant.
- To test generalization, collect your own images with permission. Record the crop, plant ID, lighting, verified condition and predicted score. Keep all photos from each plant together and separate from training. Examine mistakes before changing the model.
