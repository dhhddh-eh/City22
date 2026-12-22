using System;
using System.Collections.Generic;
using UnityEngine;
[Serializable] public class CityPoi { public string id, name, type; public float lat, lon; }
[Serializable] public class CityData { public string id, name, name_ba; public Coord center, spawn; public List<string> districts; public List<CityPoi> pois; }
[Serializable] public class Coord { public float lat, lon, heading; }
[Serializable] public class CityFile { public List<CityData> cities; public List<RouteData> routes; }
[Serializable] public class RouteData { public string from, to; public float real_km, game_km; }
public class CityLoader : MonoBehaviour {
    public TextAsset citiesJson;
    public CityFile data;
    void Awake() { if (citiesJson != null) data = JsonUtility.FromJson<CityFile>(citiesJson.text); }
    public CityData GetCity(string id) { return data.cities.Find(c => c.id == id); }
}
