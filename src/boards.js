const short={speed:1,stability:1,response:1,carry:.88,drag:1};
const fish={speed:1.04,stability:1.09,response:1.23,carry:.90,drag:.93};
const long={speed:1.10,stability:1.36,response:.72,carry:.85,drag:.81};
const cruiser={speed:1.06,stability:1.20,response:.85,carry:.87,drag:.90};
const stepUp={speed:1.12,stability:.89,response:.88,carry:.91,drag:1.05};
const wood={speed:.93,stability:1.08,response:.86,carry:.92,drag:1.27};
const foam={speed:1.08,stability:1,response:1.15,carry:.95,drag:.82};

export function boardHandling(choice) {
  if([6,14,20].includes(choice))return fish;
  if([7,15,22].includes(choice))return long;
  if(choice===19)return stepUp;
  if(choice===21)return cruiser;
  if(choice===16)return wood;
  if([17,18,24,25].includes(choice))return foam;
  return short;
}
