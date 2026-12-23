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
