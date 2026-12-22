using UnityEngine;
public class CameraController : MonoBehaviour {
    public Transform target;
    public Vector3 followOffset = new Vector3(0, 3, -6);
    public Vector3 orbitOffset = new Vector3(0, 12, -10);
    public bool orbitMode = false;
    public void SwitchMode() { orbitMode = !orbitMode; }
    void LateUpdate() {
        if (target == null) return;
        Vector3 off = orbitMode ? orbitOffset : followOffset;
        transform.position = Vector3.Lerp(transform.position, target.TransformPoint(off), Time.deltaTime * 8f);
        transform.LookAt(target.position + Vector3.up * 1.5f);
    }
}
