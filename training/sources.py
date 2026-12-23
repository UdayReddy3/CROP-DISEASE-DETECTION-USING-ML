# Archive key, Kaggle reference, folder names and their display labels.
village = ("p", "arjuntejaswi/plant-village")
sources = {
    "cotton": (
        "cotton",
        "nguynphancminh/cotton-leaf-diseases-dataset",
        {
            "Alternaria Leaf Spot": "Alternaria leaf spot",
            "Bacterial Blight": "Bacterial blight",
            "Fusarium Wilt": "Fusarium wilt",
            "Healthy Leaf": "Healthy",
            "Verticillium Wilt": "Verticillium wilt",
        },
    ),
    "sugarcane": (
        "cane",
        "nirmalsankalana/sugarcane-leaf-disease-dataset",
        {
            "Healthy": "Healthy",
            "Mosaic": "Mosaic",
            "RedRot": "Red rot",
            "Rust": "Rust",
            "Yellow": "Yellow leaf",
        },
    ),
    "maize": (
        "corn",
        "smaranjitghose/corn-or-maize-leaf-disease-dataset",
        {
            "Blight": "Leaf blight",
            "Common_Rust": "Common rust",
            "Gray_Leaf_Spot": "Gray leaf spot",
            "Healthy": "Healthy",
        },
    ),
    "potato": (
        *village,
        {
            "Potato___Early_blight": "Early blight",
            "Potato___Late_blight": "Late blight",
            "Potato___healthy": "Healthy",
        },
    ),
    "pepper": (
        *village,
        {
            "Pepper__bell___Bacterial_spot": "Bacterial spot",
            "Pepper__bell___healthy": "Healthy",
        },
    ),
    "tomato": (
        *village,
        {
            "Tomato_Bacterial_spot": "Bacterial spot",
            "Tomato_Early_blight": "Early blight",
            "Tomato_Late_blight": "Late blight",
            "Tomato_Leaf_Mold": "Leaf mold",
            "Tomato_Septoria_leaf_spot": "Septoria leaf spot",
            "Tomato_Spider_mites_Two_spotted_spider_mite": "Two-spotted spider mite",
            "Tomato__Target_Spot": "Target spot",
            "Tomato__Tomato_YellowLeaf__Curl_Virus": "Yellow leaf curl virus",
            "Tomato__Tomato_mosaic_virus": "Mosaic virus",
            "Tomato_healthy": "Healthy",
        },
    ),
}
sources["chilli"] = (
    "chili",
    "abdulrosyidkun/chili-leaf-disease-ponorogo-east-java",
    {
        "health": "Healthy",
        "curly": "Leaf curl",
        "leaf_spot": "Leaf spot",
        "yellow_light": "Yellowing",
    },
)
sources["rice"] = (
    "paddy",
    "yusufmurtaza01/rice-leaf-diseases",
    {
        "0": "Bacterial leaf blight",
        "1": "Brown spot",
        "2": "Healthy",
        "3": "Hispa damage",
        "4": "Leaf blast",
        "5": "Leaf scald",
        "7": "Narrow brown leaf spot",
    },
)
