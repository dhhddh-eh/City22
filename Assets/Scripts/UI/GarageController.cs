using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;
public class GarageController : MonoBehaviour {
    public TextAsset[] ladaJsonFiles;
    public Text carNameText;
    List<CarData> allCars = new List<CarData>();
    int index = 0;
    void Start() {
        foreach (var ta in ladaJsonFiles) if (ta != null) allCars.Add(JsonUtility.FromJson<CarData>(ta.text));
        Show();
    }
    void Show() {
        if (allCars.Count == 0) return;
        var c = allCars[index];
        if (carNameText) carNameText.text = c.brand + " " + c.model + " (" + c.body + ") — " + c.engine.power_hp + " л.с.";
    }
    public void Prev() { index = (index - 1 + allCars.Count) % allCars.Count; Show(); }
    public void Next() { index = (index + 1) % allCars.Count; Show(); }
    public void Select() { PlayerPrefs.SetString("selectedCar", allCars[index].id); }
}
