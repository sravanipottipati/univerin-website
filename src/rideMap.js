// The scooter's route in the 3D town (townScene.js), for the small map on the phone.
export const RIDE = [0.36, 0.86];   // where on the scroll the ride starts and ends
export const ROUTE = 'M-30 10 H-3.2 Q0 10 0 6.8 V-6.8 Q0 -10 3.2 -10 H16.8 Q20 -10 20 -13.2 V-26.8 Q20 -30 23.2 -30 H27.2';
export function rideAt(progress) {
  const x = Math.min(1, Math.max(0, (progress - RIDE[0]) / (RIDE[1] - RIDE[0])));
  return x * x * (3 - 2 * x);
}
