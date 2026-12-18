import { RIDE, rideAt } from './rideMap';
import { chapters, foods } from './homeText';

test('the ride starts at the restaurant and ends at the home', () => {
  expect(rideAt(0)).toBe(0);
  expect(rideAt(RIDE[0])).toBe(0);
  expect(rideAt(RIDE[1])).toBe(1);
  expect(rideAt(1)).toBe(1);
});

test('the story has its four parts and every food has a picture name', () => {
  expect(chapters).toHaveLength(4);
  foods.forEach(([id]) => expect(id).toMatch(/^[a-z_]+$/));
});
