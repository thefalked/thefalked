/** Portrait glass opening for the mobile phone shell. */
export const PHONE_GLASS_WIDTH = 1.28;
export const PHONE_GLASS_HEIGHT = 2.48;
export const PHONE_GLASS_Y = 0.06;
export const PHONE_GLASS_Z = 0.12;

const BEZEL = 0.14;

/** Full chassis bounds used for viewport fit scaling. */
export const PHONE_BODY_WIDTH = PHONE_GLASS_WIDTH + BEZEL * 2;
export const PHONE_BODY_HEIGHT = PHONE_GLASS_HEIGHT + BEZEL * 2 + 0.08;
