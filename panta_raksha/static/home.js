const homeLabels = Object.fromEntries(
  `
home|Home|హోమ్|होम|முகப்பு|ഹോം|ಮುಖಪುಟ
profile|My profile|నా ప్రొఫైల్|मेरी प्रोफ़ाइल|என் சுயவிவரம்|എന്റെ പ്രൊഫൈൽ|ನನ್ನ ಪ್ರೊಫೈಲ್
hiUser|Hi,|నమస్కారం,|नमस्ते,|வணக்கம்,|നമസ്കാരം,|ನಮಸ್ಕಾರ,
welcomeHome|Welcome to PANTA RAKSHA|పంట రక్షకు స్వాగతం|पंटा रक्षा में आपका स्वागत है|பண்ட ரக்ஷாவிற்கு வரவேற்கிறோம்|പന്റ രക്ഷയിലേക്ക് സ്വാഗതം|ಪಂಟ ರಕ್ಷಾಗೆ ಸ್ವಾಗತ
summaryHome|Check a leaf for possible problems and track your scans in the dashboard.|ఆకులో సమస్యలను గుర్తించండి. డ్యాష్‌బోర్డ్‌లో మీ పరీక్షలను చూడండి.|पत्ते की जाँच करें और अपने स्कैन डैशबोर्ड में देखें।|இலையைச் சோதித்து முடிவுகளைப் பலகையில் பாருங்கள்.|ഇല പരിശോധിച്ച് ഫലങ്ങൾ ഡാഷ്ബോർഡിൽ കാണുക.|ಎಲೆಯನ್ನು ಪರಿಶೀಲಿಸಿ, ಫಲಿತಾಂಶಗಳನ್ನು ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ನಲ್ಲಿ ನೋಡಿ.
how|How it works|ఎలా పని చేస్తుంది|कैसे काम करता है|எப்படி செயல்படுகிறது|എങ്ങനെ പ്രവർത്തിക്കുന്നു|ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ
stepPhoto|Photograph one leaf in daylight.|పగటి వెలుతురులో ఒక ఆకు ఫోటో తీయండి.|दिन की रोशनी में एक पत्ते की फोटो लें।|பகலில் ஒரு இலையைப் படம் எடுக்கவும்.|പകൽ ഒരു ഇലയുടെ ഫോട്ടോ എടുക്കുക.|ಹಗಲಿನಲ್ಲಿ ಒಂದು ಎಲೆಯ ಫೋಟೋ ತೆಗೆಯಿರಿ.
stepScan|Check the photo quality and run the scan.|ఫోటో నాణ్యత చూసి స్కాన్ చేయండి.|फोटो की गुणवत्ता देखकर स्कैन करें।|படத் தரத்தைச் சரிபார்த்து ஸ்கேன் செய்யவும்.|ഫോട്ടോയുടെ ഗുണനിലവാരം നോക്കി സ്കാൻ ചെയ്യുക.|ಚಿತ್ರದ ಗುಣಮಟ್ಟ ಪರಿಶೀಲಿಸಿ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ.
stepCare|Review the matches before deciding on care.|సంరక్షణకు ముందు ఫలితాలు చూడండి.|देखभाल तय करने से पहले नतीजे देखें।|பராமரிப்பை முடிவு செய்யும் முன் முடிவுகளைப் பாருங்கள்.|പരിചരണം തീരുമാനിക്കും മുമ്പ് ഫലം നോക്കുക.|ಆರೈಕೆ ನಿರ್ಧರಿಸುವ ಮೊದಲು ಫಲಿತಾಂಶ ನೋಡಿ.
uploadImage|Upload image|ఫోటో అప్‌లోడ్|फोटो अपलोड करें|படம் பதிவேற்று|ചിത്രം അപ്‌ലോഡ്|ಚಿತ್ರ ಅಪ್‌ಲೋಡ್
snap|Take a photo|ఫోటో తీయండి|फोटो लें|படம் எடு|ഫോട്ടോ എടുക്കുക|ಫೋಟೋ ತೆಗೆಯಿರಿ
everyCrop|All crops|అన్ని పంటలు|सभी फसलें|அனைத்து பயிர்கள்|എല്ലാ വിളകളും|ಎಲ್ಲಾ ಬೆಳೆಗಳು
allDates|All saved scans|అన్ని పరీక్షలు|सभी स्कैन|அனைத்து ஸ்கேன்கள்|എല്ലാ സ്കാനുകളും|ಎಲ್ಲಾ ಸ್ಕ್ಯಾನ್‌ಗಳು
week|Last 7 days|గత 7 రోజులు|पिछले 7 दिन|கடந்த 7 நாட்கள்|കഴിഞ്ഞ 7 ദിവസം|ಕಳೆದ 7 ದಿನಗಳು
month|Last 30 days|గత 30 రోజులు|पिछले 30 दिन|கடந்த 30 நாட்கள்|കഴിഞ്ഞ 30 ദിവസം|ಕಳೆದ 30 ದಿನಗಳು
analysisNote|These charts count scans, including repeat photos. A top score below 70% goes into “Needs review”.|మళ్లీ తీసిన ఫోటోలతో సహా స్కాన్లు లెక్కిస్తాం. గరిష్ఠ స్కోరు 70% కంటే తక్కువైతే సమీక్ష అవసరం.|दोबारा ली गई फोटो भी गिनी जाती हैं। 70% से कम शीर्ष स्कोर की समीक्षा करें।|மீண்டும் எடுத்த படங்களும் கணக்கில் வரும். அதிகபட்ச மதிப்பெண் 70% க்குக் கீழே இருந்தால் மீளாய்வு தேவை.|ആവർത്തിച്ച ചിത്രങ്ങളും എണ്ണുന്നു. പരമാവധി സ്കോർ 70% ൽ താഴെയെങ്കിൽ പരിശോധിക്കണം.|ಪುನರಾವರ್ತಿತ ಚಿತ್ರಗಳನ್ನೂ ಎಣಿಸಲಾಗುತ್ತದೆ. ಗರಿಷ್ಠ ಅಂಕ 70% ಕ್ಕಿಂತ ಕಡಿಮೆ ಇದ್ದರೆ ಪರಿಶೀಲಿಸಿ.
outcomes|Scan results|స్కాన్ ఫలితాలు|स्कैन के नतीजे|ஸ்கேன் முடிவுகள்|സ്കാൻ ഫലങ്ങൾ|ಸ್ಕ್ಯಾನ್ ಫಲಿತಾಂಶಗಳು
flagged|Possible issue|సంభావ్య సమస్య|संभावित समस्या|சாத்தியமான பிரச்சினை|സാധ്യതയുള്ള പ്രശ്നം|ಸಂಭಾವ್ಯ ಸಮಸ್ಯೆ
daily|Scans by day|రోజువారీ స్కాన్లు|दैनिक स्कैन|தினசரி ஸ்கேன்கள்|ദിവസേനയുള്ള സ്കാനുകൾ|ದಿನದ ಸ್ಕ್ಯಾನ್‌ಗಳು
noResults|No scans for this selection.|ఈ ఎంపికకు స్కాన్లు లేవు.|इस चयन के लिए स्कैन नहीं हैं।|இந்தத் தேர்வில் ஸ்கேன்கள் இல்லை.|ഈ തിരഞ്ഞെടുപ്പിൽ സ്കാനുകൾ ഇല്ല.|ಈ ಆಯ್ಕೆಗೆ ಸ್ಕ್ಯಾನ್‌ಗಳಿಲ್ಲ.
noIssues|No possible issues above the review threshold.|సమీక్ష పరిమితి దాటిన సమస్యలు లేవు.|समीक्षा सीमा से ऊपर कोई समस्या नहीं।|வரம்புக்கு மேல் சிக்கல்கள் இல்லை.|പരിധിക്ക് മുകളിൽ പ്രശ്നങ്ങൾ ഇല്ല.|ಮಿತಿಗಿಂತ ಹೆಚ್ಚಿನ ಸಮಸ್ಯೆಗಳಿಲ್ಲ.
`
    .trim()
    .split("\n")
    .map((line) => {
      const [key, ...values] = line.split("|");
      return [key, values];
    }),
);

const drawer = document.getElementById("drawer");
document.getElementById("openDrawer").onclick = () => {
  document.getElementById("menu").open = false;
  drawer.showModal();
};
document.getElementById("closeDrawer").onclick = () => drawer.close();
drawer.onclick = (e) => {
  if (e.target === drawer && e.clientX > drawer.getBoundingClientRect().right)
    drawer.close();
};
document.getElementById("upload").onclick = () =>
  document.getElementById("file").click();
document.getElementById("range").onchange = dashboard;
document.getElementById("cropFilter").onchange = dashboard;

function dashboard() {
  const crop = $("cropFilter").value;
  const days = Number($("range").value);
  const since = new Date();
  since.setHours(0, 0, 0, 0);
  since.setDate(since.getDate() - days + 1);
  const scans = records.filter(
    (r) =>
      r.kind === "scan" &&
      (!crop || crop === r.data.crop) &&
      (!days || r.at * 1000 >= since),
  );
  const total = scans.length;
  if (!total) {
    $("metrics").innerHTML =
      '<article class="blank">' +
      para("noResults") +
      button("scan", 'data-page="scan"') +
      "</article>";
    return;
  }
  const counts = [0, 0, 0],
    crops = new Map(),
    problems = new Map(),
    periods = new Map();
  function increment(map, key) {
    map.set(key, (map.get(key) || 0) + 1);
  }
  const fmt = new Intl.DateTimeFormat(
    lang + "-IN",
    days
      ? { day: "numeric", month: "short" }
      : { month: "short", year: "numeric" },
  );
  for (let i=0; i<days; i++) {
    const date=new Date(since);
    date.setDate(date.getDate()+i);
    periods.set(fmt.format(date),0);
  }
  for (const { at, data } of scans.slice().reverse()) {
    const [label, score] = data.scores[0];
    const group = score < 0.7 ? 2 : label === "Healthy" ? 0 : 1;
    counts[group]++;
    increment(crops, t(data.crop));
    if (group === 1) increment(problems, t(data.crop) + " · " + t(label));
    increment(periods, fmt.format(new Date(at * 1000)));
  }
  const outcomes = ["Healthy", "flagged", "review"];
  const colors = ["#34835d", "#d07b38", "#8170a9"];
  const first = (100 * counts[0]) / total,
    second = (100 * (counts[0] + counts[1])) / total;
  const legend = counts
    .map(
      (count, i) =>
        '<div class="key"><i style="background:' +
        colors[i] +
        '"></i><span>' +
        esc(t(outcomes[i])) +
        "</span><b>" +
        num(count) +
        "</b><small>" +
        pct(count / total) +
        "</small></div>",
    )
    .join("");
  const ring =
    '<div class="ring" style="background:conic-gradient(' +
    colors[0] +
    " 0 " +
    first +
    "%," +
    colors[1] +
    " " +
    first +
    "% " +
    second +
    "%," +
    colors[2] +
    " " +
    second +
    '% 100%)"><div><b>' +
    num(total) +
    "</b><small>" +
    t("scans") +
    "</small></div></div>";
  function bars(map) {
    const max = Math.max(1, ...map.values());
    return (
      [...map]
        .sort((a, b) => b[1] - a[1])
        .map(
          ([name, count]) =>
            '<div class="row"><span>' +
            esc(name) +
            "</span><b>" +
            num(count) +
            '</b></div><div class="track"><i style="width:' +
            (100 * count) / max +
            '%"></i></div>',
        )
        .join("") || para("noIssues")
    );
  }
  const peak = Math.max(...periods.values());
  const activity = [...periods]
    .map(
      ([date, count]) =>
        '<div class="column"><b>' +
        num(count) +
        '</b><i style="height:' +
        (100 * count) / peak +
        'px"></i><small>' +
        esc(date) +
        "</small></div>",
    )
    .join("");
  const card = (title, body) =>
    "<article><h3>" + t(title) + "</h3>" + body + "</article>";
  $("metrics").innerHTML =
    card(
      "outcomes",
      '<div class="distribution">' + ring + "<div>" + legend + "</div></div>",
    ) +
    card(
      days ? "daily" : "trend",
      '<div class="activity" tabindex="0">' + activity + "</div>",
    ) +
    card("crop", bars(crops)) +
    card("flagged", bars(problems));
  const timeline = $("metrics").querySelector(".activity");
  timeline.scrollLeft = timeline.scrollWidth;
}

for (const row of `
settings|Settings|సెట్టింగ్‌లు|सेटिंग्स|அமைப்புகள்|ക്രമീകരണങ്ങൾ|ಸೆಟ್ಟಿಂಗ್‌ಗಳು
appInfo|App info|యాప్ వివరాలు|ऐप की जानकारी|செயலி விவரம்|ആപ്പ് വിവരം|ಆ್ಯಪ್ ಮಾಹಿತಿ
theme|Theme|థీమ్|थीम|தோற்றம்|തീം|ಥೀಮ್
switchLang|Change language|భాష మార్చండి|भाषा बदलें|மொழியை மாற்று|ഭാഷ മാറ്റുക|ಭಾಷೆ ಬದಲಿಸಿ
faq|FAQs|తరచూ అడిగే ప్రశ్నలు|आम सवाल|பொதுவான கேள்விகள்|പതിവു ചോദ്യങ്ങൾ|ಸಾಮಾನ್ಯ ಪ್ರಶ್ನೆಗಳು
terms|Terms of use|వినియోగ నిబంధనలు|उपयोग की शर्तें|பயன்பாட்டு விதிகள்|ഉപയോഗ നിബന്ധനകൾ|ಬಳಕೆಯ ನಿಯಮಗಳು
policies|Privacy policy|గోప్యతా విధానం|गोपनीयता नीति|தனியுரிமைக் கொள்கை|സ്വകാര്യതാ നയം|ಗೌಪ್ಯತಾ ನೀತಿ
dismiss|Close|మూసివేయండి|बंद करें|மூடு|അടയ്ക്കുക|ಮುಚ್ಚಿ
bright|Light|లైట్|लाइट|வெளிர்|ലൈറ്റ്|ಲೈಟ್
night|Dark|డార్క్|डार्क|இருள்|ഡാർക്ക്|ಡಾರ್ಕ್
device|Use device theme|పరికరం థీమ్|डिवाइस की थीम|சாதனத் தோற்றம்|ഉപകരണത്തിന്റെ തീം|ಸಾಧನದ ಥೀಮ್
tipsPref|Show “How it works” on Home|హోమ్‌లో సూచనలు చూపండి|होम पर निर्देश दिखाएँ|முகப்பில் வழிமுறைகளைக் காட்டு|ഹോമിൽ നിർദ്ദേശങ്ങൾ കാണിക്കുക|ಮುಖಪುಟದಲ್ಲಿ ಸೂಚನೆ ತೋರಿಸಿ
qualityPref|Show photo quality checks|ఫోటో నాణ్యత చూపండి|फोटो की गुणवत्ता दिखाएँ|படத் தரத்தைக் காட்டு|ഫോട്ടോ നിലവാരം കാണിക്കുക|ಚಿತ್ರದ ಗುಣಮಟ್ಟ ತೋರಿಸಿ
aboutFarm|A crop health assistant for 8 crops, with 40 leaf categories and 6 languages.|8 పంటలు, 40 ఆకు వర్గాలు, 6 భాషలతో పంట ఆరోగ్య సహాయకం.|8 फसलों, 40 पत्ती वर्गों और 6 भाषाओं वाला कृषि सहायक।|8 பயிர்கள், 40 இலை வகைகள், 6 மொழிகளுக்கான விவசாய உதவியாளர்.|8 വിളകൾ, 40 ഇല വിഭാഗങ്ങൾ, 6 ഭാഷകൾ ഉള്ള കൃഷി സഹായി.|8 ಬೆಳೆಗಳು, 40 ಎಲೆ ವರ್ಗಗಳು, 6 ಭಾಷೆಗಳ ಕೃಷಿ ಸಹಾಯಕ.
qPhoto|How do I take a good photo?|మంచి ఫోటో ఎలా తీయాలి?|अच्छी फोटो कैसे लें?|நல்ல படம் எடுப்பது எப்படி?|നല്ല ഫോട്ടോ എങ്ങനെ എടുക്കാം?|ಉತ್ತಮ ಚಿತ್ರ ತೆಗೆಯುವುದು ಹೇಗೆ?
qScore|What does “Needs review” mean?|సమీక్ష ఎందుకు అవసరం?|समीक्षा क्यों ज़रूरी है?|மீளாய்வு ஏன் தேவை?|പരിശോധന വേണ്ടത് എന്തിന്?|ಪರಿಶೀಲನೆ ಏಕೆ ಬೇಕು?
qHistory|Where is my history?|నా చరిత్ర ఎక్కడ ఉంది?|मेरा इतिहास कहाँ है?|வரலாறு எங்கே?|ചരിത്രം എവിടെയാണ്?|ಇತಿಹಾಸ ಎಲ್ಲಿದೆ?
historyPath|Open ☰ and select History to view or clear your records.|☰ మెనూలో చరిత్రను ఎంచుకొని రికార్డులు చూడండి లేదా తొలగించండి.|☰ में इतिहास चुनकर रिकॉर्ड देखें या हटाएँ।|☰ பட்டியில் வரலாற்றைத் தேர்ந்து பதிவுகளைப் பார்க்கலாம் அல்லது நீக்கலாம்.|☰ തുറന്ന് ചരിത്രം തിരഞ്ഞെടുത്ത് രേഖകൾ കാണുകയോ നീക്കുകയോ ചെയ്യാം.|☰ ತೆರೆಯಿರಿ. ಇತಿಹಾಸ ಆಯ್ಕೆ ಮಾಡಿ ದಾಖಲೆ ನೋಡಿ ಅಥವಾ ಅಳಿಸಿ.
termsText|Use this educational app for initial checks. Only upload photos you have permission to use. Predictions can be wrong.|ప్రాథమిక పరీక్షలకు ఈ విద్యా యాప్ వాడండి. అనుమతి ఉన్న ఫోటోలే పంపండి. అంచనా తప్పవచ్చు.|शुरुआती जाँच के लिए इस शैक्षिक ऐप का उपयोग करें। केवल अनुमति वाली तस्वीरें डालें। अनुमान गलत हो सकते हैं।|முதற்கட்ட ஆய்வுக்கு இந்தக் கல்விச் செயலியைப் பயன்படுத்தவும். அனுமதியுள்ள படங்களை மட்டும் பதிவேற்றவும். கணிப்பு தவறலாம்.|പ്രാഥമിക പരിശോധനയ്ക്കുള്ള പഠന ആപ്പാണിത്. അനുമതിയുള്ള ചിത്രങ്ങൾ മാത്രം നൽകുക. പ്രവചനങ്ങൾ തെറ്റാം.|ಪ್ರಾಥಮಿಕ ಪರಿಶೀಲನೆಗೆ ಈ ಶೈಕ್ಷಣಿಕ ಆ್ಯಪ್ ಬಳಸಿ. ಅನುಮತಿ ಇರುವ ಚಿತ್ರ ಮಾತ್ರ ಸೇರಿಸಿ. ಅಂದಾಜು ತಪ್ಪಬಹುದು.
policyText|This server stores usernames, password hashes, scan results and chats. Weather searches send place names or coordinates to Open-Meteo. Preferences stay in this browser.|ఈ సర్వర్‌లో పేర్లు, పాస్‌వర్డ్ హాష్‌లు, ఫలితాలు, చాట్‌లు ఉంటాయి. వాతావరణం కోసం స్థలం లేదా స్థానాంకాలు Open-Meteoకి వెళ్తాయి. ఎంపికలు బ్రౌజర్‌లో ఉంటాయి.|सर्वर नाम, पासवर्ड हैश, नतीजे और चैट रखता है। मौसम के लिए जगह या निर्देशांक Open-Meteo को भेजे जाते हैं। सेटिंग्स ब्राउज़र में रहती हैं।|சேவையகம் பெயர், கடவுச்சொல் ஹாஷ், முடிவுகள், உரையாடல்களைச் சேமிக்கும். வானிலைக்காக இடம் அல்லது ஆயத்தொலைவுகள் Open-Meteoக்கு அனுப்பப்படும். அமைப்புகள் உலாவியில் இருக்கும்.|പേര്, പാസ്‌വേഡ് ഹാഷ്, ഫലങ്ങൾ, ചാറ്റുകൾ സെർവറിൽ സൂക്ഷിക്കും. കാലാവസ്ഥയ്ക്ക് സ്ഥലമോ സ്ഥാനാങ്കങ്ങളോ Open-Meteoയ്ക്ക് അയയ്ക്കും. ക്രമീകരണങ്ങൾ ബ്രൗസറിൽ തുടരും.|ಸರ್ವರ್ ಹೆಸರು, ಗುಪ್ತಪದ ಹ್ಯಾಶ್, ಫಲಿತಾಂಶ ಮತ್ತು ಚಾಟ್ ಉಳಿಸುತ್ತದೆ. ಹವಾಮಾನಕ್ಕೆ ಸ್ಥಳ ಅಥವಾ ನಿರ್ದೇಶಾಂಕ Open-Meteo ಗೆ ಹೋಗುತ್ತದೆ. ಆಯ್ಕೆಗಳು ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಇರುತ್ತವೆ.
`.trim().split("\n")) {
 const [key,...values]=row.split("|");
 homeLabels[key]=values;
}
