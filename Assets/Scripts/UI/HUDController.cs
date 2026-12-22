using UnityEngine;
using UnityEngine.UI;
public class HUDController : MonoBehaviour {
    public CarController car;
    public Text speedText, gearText, rpmText;
    public Image steerIndicator;
    void Update() {
        if (car == null) return;
        if (speedText) speedText.text = Mathf.RoundToInt(car.speedKmh) + " км/ч";
        if (gearText) gearText.text = car.currentGear < 0 ? "R" : (car.currentGear == 0 ? "N" : "D" + car.currentGear);
        if (rpmText) rpmText.text = Mathf.RoundToInt(car.speedKmh * 90f) + " об/мин";
        if (steerIndicator) steerIndicator.fillAmount = (car.steerAngle + 1f) * 0.5f;
    }
    public void OnGasDown() { if (car) car.SetGas(1f); }
    public void OnGasUp() { if (car) car.SetGas(0f); }
    public void OnBrakeDown() { if (car) car.SetBrake(1f); }
    public void OnBrakeUp() { if (car) car.SetBrake(0f); }
    public void OnHandbrake() { if (car) car.SetHandbrake(!car.handbrake); }
    public void OnSteer(float v) { if (car) car.SetSteer(v); }
    public void OnGearDrive() { if (car) car.currentGear = 1; }
    public void OnGearReverse() { if (car) car.currentGear = -1; }
}
