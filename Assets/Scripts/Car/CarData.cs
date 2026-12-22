using System;
using UnityEngine;
[Serializable] public class CarData {
    public string id, brand, model, body, trim;
    public int year;
    public EngineData engine;
    public TransmissionData transmission;
    public float mass_kg, top_speed_kmh, accel_0_100;
    public DimsData dims;
}
[Serializable] public class EngineData { public string type; public float power_hp, torque_nm, rpm_peak; }
[Serializable] public class TransmissionData { public string gearbox, drivetrain; }
[Serializable] public class DimsData { public float length_mm, width_mm, height_mm, wheelbase_mm, clearance_mm; }
