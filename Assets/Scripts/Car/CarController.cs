using UnityEngine;
public class CarController : MonoBehaviour {
    public WheelCollider[] wheels;
    public Transform[] visualWheels;
    public CarData data;
    public float motorTorque, brakeTorque, steerAngle, speedKmh, maxSteer = 32f, motorScale = 1f;
    public int currentGear = 1;
    public bool handbrake;
    void FixedUpdate() {
        Rigidbody rb = GetComponent<Rigidbody>();
        if (rb != null) speedKmh = rb.velocity.magnitude * 3.6f;
        float dir = currentGear < 0 ? -1f : 1f;
        for (int i = 0; i < wheels.Length; i++) {
            if (i < 2) {
                wheels[i].steerAngle = steerAngle * maxSteer;
                wheels[i].motorTorque = (motorTorque / 2f) * dir;
                wheels[i].brakeTorque = brakeTorque;
            } else {
                wheels[i].brakeTorque = handbrake ? 3000f : brakeTorque;
            }
        }
    }
    public void SetGas(float v) { motorTorque = v * MaxTorque(); }
    public void SetBrake(float v) { brakeTorque = v * 3000f; }
    public void SetSteer(float v) { steerAngle = Mathf.Clamp(v, -1f, 1f); }
    public void SetHandbrake(bool b) { handbrake = b; }
    float MaxTorque() {
        if (data == null || data.engine == null) return 150f;
        float kw = data.engine.power_hp * 0.746f;
        return Mathf.Clamp(kw * 9549f / Mathf.Max(data.engine.rpm_peak, 2000f), 80f, 350f) * motorScale;
    }
}
