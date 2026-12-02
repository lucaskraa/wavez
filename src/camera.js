export function clearCamera(eye, aim, minHeight, barrier) {
  let result = eye.slice();
  for (let i = 1; i <= 12; i++) {
    const u = i / 12;
    const point = aim.map((value, axis) => value + (eye[axis] - value) * u);
    if (barrier(point) || point[1] < minHeight(point[0], point[2])) {
      const distance = Math.max(.08, (i - 1) / 12);
      result = aim.map((value, axis) => value + (eye[axis] - value) * distance);
      break;
    }
  }
  result[1] = Math.max(result[1], minHeight(result[0], result[2]));
  return result;
}
