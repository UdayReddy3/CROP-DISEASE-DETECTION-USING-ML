"""Open-Meteo data and conservative screening rules for a local demonstration."""

import json, math, time
from urllib.parse import urlencode
from urllib.request import urlopen


def fetch(url, params):
    with urlopen(url + "?" + urlencode(params), timeout=12) as response:
        return json.load(response)


def places(query, lang):
    data = fetch(
        "https://geocoding-api.open-meteo.com/v1/search",
        dict(name=query, count=6, language=lang),
    )
    return [
        dict(
            name=", ".join(
                dict.fromkeys(
                    str(x) for x in (p["name"], p.get("admin1"), p.get("country")) if x
                )
            ),
            lat=p["latitude"],
            lon=p["longitude"],
        )
        for p in data.get("results", [])
    ]


def screen(data, now):
    c, h = data["current"], data["hourly"]
    if abs(now - c["time"]) > 3600:
        raise ValueError("stale")
    start = int(now // 3600) * 3600
    if h["time"][:25] != [start + i * 3600 for i in range(25)]:
        raise ValueError("incomplete")

    def check(values, low, high):
        if not all(
            isinstance(v, (float, int)) and math.isfinite(v) and low <= v <= high
            for v in values
        ):
            raise ValueError("invalid")
        return values

    def hours(key, lo, hi):
        vals = h[key][:25]
        if len(vals) != 25:
            raise ValueError("missing")
        return check(vals, lo, hi)[1:]

    rain = hours("precipitation", 0, 1000)
    prob = hours("precipitation_probability", 0, 100)
    winds = hours("wind_speed_10m", 0, 500)[:6] + check([c["wind_speed_10m"]], 0, 500)
    gust = hours("wind_gusts_10m", 0, 600)[:6]
    temp = hours("temperature_2m", -100, 75)[:6] + check(
        [c["temperature_2m"]], -100, 75
    )
    wet = check([c["precipitation"]], 0, 1000)[0] > 0
    spray = []
    if wet or sum(rain[:6]) > 0 or max(prob[:6]) >= 40:
        spray.append("rainRisk")
    if min(winds) < 5 or max(winds) > 16 or max(gust) > 20:
        spray.append("windRisk")
    if max(temp) > 30 or min(temp) < 5:
        spray.append("heatRisk")
    soil = []
    if wet or sum(rain) >= 10 or max(rain) >= 5 or max(prob) >= 70:
        soil.append("runoff")
    watch = {}
    if "relative_humidity_2m" in h:
        try:
            rh = hours("relative_humidity_2m", 0, 100)
            tc = hours("temperature_2m", -100, 75)
            for crop, low, high in [("rice", 20, 30), ("potato", 10, 25)]:
                watch[crop] = sum(
                    1 for a, b in zip(rh, tc) if a > 90 and low <= b <= high
                )
        except (ValueError, TypeError):
            watch = {}
    return dict(
        watch=watch,
        at=c["time"],
        temp=temp[-1],
        wind=winds[-1],
        chance=max(prob[:6]),
        rain=round(sum(rain), 1),
        spray=spray,
        soil=soil,
    )


def forecast(lat, lon):
    if not (-90 <= lat <= 90 and -180 <= lon <= 180):
        raise ValueError("coordinates")
    data = fetch(
        "https://api.open-meteo.com/v1/forecast",
        dict(
            latitude=round(lat, 2),
            longitude=round(lon, 2),
            current="temperature_2m,wind_speed_10m,precipitation",
            hourly="precipitation_probability,precipitation,wind_speed_10m,wind_gusts_10m,temperature_2m,relative_humidity_2m",
            forecast_hours=25,
            timeformat="unixtime",
        ),
    )
    return screen(data, time.time())
